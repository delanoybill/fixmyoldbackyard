"use client";

import { useState } from "react";
import { upload } from "@vercel/blob/client";
import { UPLOAD_LIMITS } from "@/lib/contractor-program";

const input =
  "w-full rounded-md border border-border bg-white px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-emerald-500";
const labelCls = "block text-sm font-semibold";

async function send(file: File, kind: string) {
  if (file.size > UPLOAD_LIMITS.maxBytes) throw new Error(`${file.name} is over 15 MB. Please send a smaller copy.`);
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const res = await upload(`contractor-uploads/${kind}-${safe}`, file, {
    access: "public",
    handleUploadUrl: "/api/contractors/upload",
  });
  return res.url;
}

type Props = {
  id: string;
  token: string;
  have: {
    headshot: boolean;
    logo: boolean;
    photos: number;
    forewordWords: number;
    foreword: string;
    tagline?: string;
    license?: string;
    website?: string;
  };
};

export function ContractorUpdateForm({ id, token, have }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [stillMissing, setStillMissing] = useState<string[]>([]);
  const [words, setWords] = useState(have.forewordWords);
  const roomForPhotos = Math.max(0, UPLOAD_LIMITS.maxProjectPhotos - have.photos);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const headshot = fd.get("headshot") as File | null;
      const logo = fd.get("logo") as File | null;
      const photos = (fd.getAll("photos") as File[]).filter((f) => f && f.size > 0).slice(0, roomForPhotos);
      const total = (headshot?.size ? 1 : 0) + (logo?.size ? 1 : 0) + photos.length;
      let n = 0;
      const step = () => setProgress(`Uploading photos ${++n} of ${total}…`);
      let headshotUrl: string | undefined;
      let logoUrl: string | undefined;
      const projectPhotoUrls: string[] = [];
      if (headshot && headshot.size) { step(); headshotUrl = await send(headshot, "headshot"); }
      if (logo && logo.size) { step(); logoUrl = await send(logo, "logo"); }
      for (const p of photos) { step(); projectPhotoUrls.push(await send(p, "project")); }

      setProgress("Saving…");
      const foreword = String(fd.get("foreword") || "");
      const res = await fetch("/api/contractors/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          token,
          foreword: foreword.trim() !== have.foreword.trim() ? foreword : "",
          backCoverTagline: fd.get("backCoverTagline"),
          license: fd.get("license"),
          website: fd.get("website"),
          notes: fd.get("notes"),
          headshotUrl,
          logoUrl,
          projectPhotoUrls,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      setStillMissing(data.missing || []);
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    } finally {
      setProgress("");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8">
        <h3 className="text-2xl font-bold">Thanks, your application is updated.</h3>
        {stillMissing.length ? (
          <>
            <p className="mt-3 text-muted-foreground">Still to send when you can (use this same link):</p>
            <ul className="mt-2 list-disc pl-6 text-sm">{stillMissing.map((m) => <li key={m}>{m}</li>)}</ul>
          </>
        ) : (
          <p className="mt-3 text-muted-foreground">That&apos;s everything we need. Billy will send your proof and quote.</p>
        )}
        <button onClick={() => location.reload()} className="mt-6 text-sm font-semibold text-emerald-700 underline">
          Add something else
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {!have.headshot && (
        <div><label className={labelCls} htmlFor="headshot">Headshot (for your foreword page)</label><input id="headshot" name="headshot" type="file" accept="image/*" className="mt-1 block w-full text-sm" /></div>
      )}
      {!have.logo && (
        <div><label className={labelCls} htmlFor="logo">Company logo</label><input id="logo" name="logo" type="file" accept="image/*,application/pdf" className="mt-1 block w-full text-sm" /></div>
      )}
      {roomForPhotos > 0 && (
        <div>
          <label className={labelCls} htmlFor="photos">
            Project photos ({have.photos} sent; add up to {roomForPhotos} more)
          </label>
          <input id="photos" name="photos" type="file" accept="image/*" multiple className="mt-1 block w-full text-sm" />
        </div>
      )}
      <div>
        <label className={labelCls} htmlFor="foreword">Foreword / bio (page 2)</label>
        <p className="mb-2 text-sm text-muted-foreground">
          150–250 words in your own voice: who you are, how long you&apos;ve been building, what you specialize in,
          and why you hand homeowners this guide.
        </p>
        <textarea
          id="foreword" name="foreword" rows={8} className={input} maxLength={3000} defaultValue={have.foreword}
          onChange={(e) => setWords(e.target.value.trim().split(/\s+/).filter(Boolean).length)}
        />
        <p className="mt-1 text-xs text-muted-foreground">{words} words</p>
      </div>
      <div>
        <label className={labelCls} htmlFor="backCoverTagline">Back cover tagline</label>
        <input id="backCoverTagline" name="backCoverTagline" defaultValue={have.tagline} className={input} maxLength={200} placeholder="e.g. Family-owned pool builders since 1998. Free in-home design consultation." />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelCls} htmlFor="license">CSLB license #</label><input id="license" name="license" defaultValue={have.license} className={input} /></div>
        <div><label className={labelCls} htmlFor="website">Website</label><input id="website" name="website" defaultValue={have.website} className={input} placeholder="yourcompany.com" /></div>
      </div>
      <div>
        <label className={labelCls} htmlFor="notes">Anything else for Billy?</label>
        <textarea id="notes" name="notes" rows={3} className={input} />
      </div>
      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={status === "sending"} className="rounded-md bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
        {status === "sending" ? progress || "Saving…" : "Update My Application"}
      </button>
    </form>
  );
}

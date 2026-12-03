"use client";

import { useState } from "react";
import { upload } from "@vercel/blob/client";
import { CONTRACTOR_PROGRAM, UPLOAD_LIMITS } from "@/lib/contractor-program";

const input =
  "w-full rounded-md border border-border bg-white px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-emerald-500";
const labelCls = "block text-sm font-semibold";

async function send(file: File, kind: string) {
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const res = await upload(`contractor-uploads/${kind}-${safe}`, file, {
    access: "public",
    handleUploadUrl: "/api/contractors/upload",
  });
  return res.url;
}

export function ContractorApplicationForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [forewordWords, setForewordWords] = useState(0);
  const [result, setResult] = useState<{ missing: string[]; updateLink?: string } | null>(null);

  function checkFile(f: File | undefined | null) {
    if (!f) return;
    if (f.size > UPLOAD_LIMITS.maxBytes) throw new Error(`${f.name} is over 15 MB. Please send a smaller copy.`);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const headshot = fd.get("headshot") as File | null;
      const logo = fd.get("logo") as File | null;
      const photos = (fd.getAll("photos") as File[]).filter((f) => f && f.size > 0);
      if (photos.length > UPLOAD_LIMITS.maxProjectPhotos) throw new Error("Please choose up to 6 project photos.");
      [headshot, logo, ...photos].forEach((f) => f && f.size > 0 && checkFile(f));

      let headshotUrl: string | undefined;
      let logoUrl: string | undefined;
      const projectPhotoUrls: string[] = [];
      const total = (headshot?.size ? 1 : 0) + (logo?.size ? 1 : 0) + photos.length;
      let n = 0;
      const step = () => setProgress(total ? `Uploading photos ${++n} of ${total}…` : "");
      if (headshot && headshot.size) { step(); headshotUrl = await send(headshot, "headshot"); }
      if (logo && logo.size) { step(); logoUrl = await send(logo, "logo"); }
      for (const p of photos) { step(); projectPhotoUrls.push(await send(p, "project")); }

      setProgress("Sending your application…");
      const res = await fetch("/api/contractors/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: fd.get("company"),
          contactName: fd.get("contactName"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          website: fd.get("website"),
          license: fd.get("license"),
          trade: fd.get("trade"),
          serviceArea: fd.get("serviceArea"),
          guides: fd.getAll("guides"),
          quantity: fd.get("quantity"),
          foreword: fd.get("foreword"),
          backCoverTagline: fd.get("backCoverTagline"),
          notes: fd.get("notes"),
          website_hp: fd.get("website_hp"),
          photoRightsConfirmed: fd.get("photoRights") === "on",
          headshotUrl,
          logoUrl,
          projectPhotoUrls,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      setResult({ missing: data.missing || [], updateLink: data.updateLink });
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
    const missing = result?.missing || [];
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8">
        <h3 className="text-2xl font-bold">Thanks, we&apos;ve got it.</h3>
        <p className="mt-3 text-muted-foreground">
          A confirmation is on its way to your inbox. Billy will review your foreword and photos and get back to you
          with a proof and a quote.
        </p>
        {missing.length > 0 && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-left">
            <p className="font-semibold">To finish your edition we still need:</p>
            <ul className="mt-2 list-disc pl-6 text-sm">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
            {result?.updateLink && (
              <a href={result.updateLink} className="mt-4 inline-block rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                Add them now
              </a>
            )}
            <p className="mt-2 text-xs text-muted-foreground">The same link is in your confirmation email, so you can come back later.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="text-lg font-bold">Your company</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls} htmlFor="company">Company name *</label><input id="company" name="company" required className={input} /></div>
          <div><label className={labelCls} htmlFor="contactName">Your name *</label><input id="contactName" name="contactName" required autoComplete="name" className={input} /></div>
          <div><label className={labelCls} htmlFor="email">Email *</label><input id="email" name="email" type="email" required autoComplete="email" className={input} /></div>
          <div><label className={labelCls} htmlFor="phone">Phone *</label><input id="phone" name="phone" type="tel" required autoComplete="tel" className={input} /></div>
          <div><label className={labelCls} htmlFor="website">Website</label><input id="website" name="website" className={input} placeholder="yourcompany.com" /></div>
          <div><label className={labelCls} htmlFor="license">CSLB license #</label><input id="license" name="license" className={input} /></div>
          <div>
            <label className={labelCls} htmlFor="trade">Your trade *</label>
            <select id="trade" name="trade" required className={input} defaultValue="">
              <option value="" disabled>Choose one</option>
              {CONTRACTOR_PROGRAM.trades.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label className={labelCls} htmlFor="serviceArea">Cities you serve</label><input id="serviceArea" name="serviceArea" className={input} placeholder="e.g. Temecula, Murrieta, Menifee" /></div>
        </div>
        <input name="website_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-bold">Your edition</legend>
        <div>
          <p className={labelCls}>Which guide(s)? *</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {CONTRACTOR_PROGRAM.guides.map((g) => (
              <label key={g} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="guides" value={g} className="h-4 w-4" /> {g}
              </label>
            ))}
          </div>
        </div>
        <div className="max-w-xs">
          <label className={labelCls} htmlFor="quantity">First order</label>
          <select id="quantity" name="quantity" className={input} defaultValue="25 copies">
            {CONTRACTOR_PROGRAM.tiers.map((t) => <option key={t.qty}>{t.qty} copies</option>)}
            <option>More than 100</option>
            <option>Not sure yet</option>
          </select>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-bold">Your foreword and back cover</legend>
        <div>
          <label className={labelCls} htmlFor="foreword">Foreword / bio (page 2) *</label>
          <p className="mb-2 text-sm text-muted-foreground">
            150–250 words in your own voice: who you are, how long you&apos;ve been building, what you
            specialize in, and why you hand homeowners this guide. We&apos;ll tidy the grammar and send you a proof.
          </p>
          <textarea
            id="foreword" name="foreword" required rows={8} className={input} maxLength={3000}
            onChange={(e) => setForewordWords(e.target.value.trim().split(/\s+/).filter(Boolean).length)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{forewordWords} words</p>
        </div>
        <div>
          <label className={labelCls} htmlFor="backCoverTagline">Back cover tagline</label>
          <input id="backCoverTagline" name="backCoverTagline" className={input} maxLength={200} placeholder="e.g. Family-owned pool builders since 1998. Free in-home design consultation." />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-bold">Photos</legend>
        <p className="text-sm text-muted-foreground">JPG, PNG, HEIC or PDF, up to 15 MB each. Phone photos are fine; larger is better for print.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls} htmlFor="headshot">Headshot (for your foreword)</label><input id="headshot" name="headshot" type="file" accept="image/*" className="mt-1 block w-full text-sm" /></div>
          <div><label className={labelCls} htmlFor="logo">Company logo</label><input id="logo" name="logo" type="file" accept="image/*,application/pdf" className="mt-1 block w-full text-sm" /></div>
        </div>
        <div>
          <label className={labelCls} htmlFor="photos">Project photos (up to 6, for the back cover)</label>
          <input id="photos" name="photos" type="file" accept="image/*" multiple className="mt-1 block w-full text-sm" />
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="photoRights" required className="mt-0.5 h-4 w-4" />
          <span>I own these photos and logo (or have permission to use them), and they show our own work. *</span>
        </label>
      </fieldset>

      <div>
        <label className={labelCls} htmlFor="notes">Anything else?</label>
        <textarea id="notes" name="notes" rows={3} className={input} />
      </div>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-md bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? progress || "Sending…" : "Send My Application"}
      </button>
      <p className="text-xs text-muted-foreground">No payment now. Billy sends a proof and an invoice before anything prints.</p>
    </form>
  );
}

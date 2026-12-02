/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { list } from "@vercel/blob";
import type { ContractorApplication } from "@/app/api/contractors/apply/route";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contractor applications", robots: { index: false, follow: false } };

// Private list of contractor applications. Open /contractors/admin?key=YOUR_KEY
// where YOUR_KEY is the CONTRACTOR_ADMIN_KEY environment variable in Vercel.
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  const expected = process.env.CONTRACTOR_ADMIN_KEY;
  if (!expected || key !== expected) {
    return <main className="mx-auto max-w-xl px-6 py-24 text-center text-muted-foreground">Not found.</main>;
  }

  const { blobs } = await list({ prefix: "contractor-applications/", limit: 500 });
  const apps = (
    await Promise.all(
      blobs.map(async (b) => {
        try {
          const r = await fetch(b.url, { cache: "no-store" });
          return { ...(await r.json()), _url: b.url } as ContractorApplication & { _url: string };
        } catch {
          return null;
        }
      }),
    )
  )
    .filter(Boolean)
    .sort((a, b) => (a!.submittedAt < b!.submittedAt ? 1 : -1)) as (ContractorApplication & { _url: string })[];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold">Contractor applications ({apps.length})</h1>
      <div className="mt-8 space-y-8">
        {apps.map((a) => (
          <article key={a._url} className="rounded-xl border border-border p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold">{a.company}</h2>
              <span className="text-sm text-muted-foreground">{new Date(a.submittedAt).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })}</span>
            </div>
            <p className="mt-1 text-sm">
              {a.contactName} · <a className="text-emerald-600" href={`mailto:${a.email}`}>{a.email}</a> · <a className="text-emerald-600" href={`tel:${a.phone}`}>{a.phone}</a>
              {a.website && <> · {a.website}</>}
              {a.license && <> · CSLB {a.license}</>}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {a.trade}{a.serviceArea && <> · {a.serviceArea}</>} · {a.quantity} · {a.guides.join(", ")}
            </p>
            <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Foreword</h3>
            <p className="mt-1 whitespace-pre-wrap">{a.foreword}</p>
            {a.backCoverTagline && (<><h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Back cover tagline</h3><p className="mt-1">{a.backCoverTagline}</p></>)}
            {a.notes && (<><h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Notes</h3><p className="mt-1 whitespace-pre-wrap">{a.notes}</p></>)}
            <div className="mt-4 flex flex-wrap gap-3">
              {[a.headshotUrl && ["Headshot", a.headshotUrl], a.logoUrl && ["Logo", a.logoUrl], ...a.projectPhotoUrls.map((u, i) => [`Project ${i + 1}`, u])]
                .filter(Boolean)
                .map((x) => {
                  const [label, url] = x as string[];
                  return (
                    <a key={url} href={url} target="_blank" className="block w-32 text-center text-xs">
                      {url.endsWith(".pdf") ? <div className="flex h-32 items-center justify-center rounded border">PDF</div> : <img src={url} alt={label} className="h-32 w-32 rounded border object-cover" />}
                      <span className="mt-1 block">{label} (download)</span>
                    </a>
                  );
                })}
            </div>
          </article>
        ))}
        {apps.length === 0 && <p className="text-muted-foreground">No applications yet.</p>}
      </div>
    </main>
  );
}

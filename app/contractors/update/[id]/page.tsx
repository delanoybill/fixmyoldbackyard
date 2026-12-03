import type { Metadata } from "next";
import { timingSafeEqual } from "crypto";
import { loadApplication, missingItems, wordCount } from "@/lib/contractor-store";
import { ContractorUpdateForm } from "@/components/contractor-update-form";
import { SITE } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Complete your custom edition", robots: { index: false, follow: false } };

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async function UpdatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t = "" } = await searchParams;
  const app = await loadApplication(id);

  if (!app || !app.token || !same(t, app.token)) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="text-2xl font-bold">This link isn&apos;t valid</h1>
        <p className="mt-3 text-muted-foreground">
          Please call Billy at <a className="font-semibold text-emerald-600" href={SITE.phoneHref}>{SITE.phone}</a>.
        </p>
      </main>
    );
  }

  const missing = missingItems(app);
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Custom edition for {app.company}</p>
      <h1 className="mt-2 text-3xl font-bold">Complete your application</h1>
      {missing.length ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <p className="font-semibold">To lay out your foreword page and back cover, we still need:</p>
          <ul className="mt-2 list-disc pl-6 text-sm">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      ) : (
        <p className="mt-4 text-muted-foreground">Your application is complete. You can still change anything below.</p>
      )}
      <div className="mt-10">
        <ContractorUpdateForm
          id={id}
          token={t}
          have={{
            headshot: Boolean(app.headshotUrl),
            logo: Boolean(app.logoUrl),
            photos: (app.projectPhotoUrls || []).length,
            forewordWords: wordCount(app.foreword),
            foreword: app.foreword,
            tagline: app.backCoverTagline,
            license: app.license,
            website: app.website,
          }}
        />
      </div>
    </main>
  );
}

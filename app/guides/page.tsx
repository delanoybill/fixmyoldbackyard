import type { Metadata } from "next";
import { GUIDES, BUILD_GUIDES } from "@/lib/site-data";
import { GuideCard } from "@/components/guide-card";
import { BookPromo } from "@/components/book-promo";
import { NewsletterSection } from "@/components/newsletter-section";

export const metadata: Metadata = {
  title: "Fix My Old Backyard Guides | Short, Practical PDF Guides",
  description:
    "32-page guides on outdoor kitchens, patio covers, landscaping, pools, decks, fences, sunrooms and ADUs: real costs, layouts, permits and checklists from a builder with 1,500+ backyards behind him.",
};

export default function GuidesPage() {
  return (
    <main>
      <section className="border-b border-border bg-gradient-to-b from-emerald-50 to-background">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">The Fix My Old &amp; Build My New Series</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">
            Short guides that pay for themselves on the first decision
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Each guide covers one project start to finish: what it really costs, how to lay it out,
            which permits you need, and a checklist to hold your contractor to. 32 pages,
            $14.95, as an instant PDF or a printed paperback.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-2xl font-bold">Fix My Old Backyard</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Fixing or upgrading what you already have.</p>
        <div className="mt-8 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <GuideCard key={g.number} guide={g} />
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <h2 className="text-2xl font-bold">Build My New Backyard</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Planning something new, from the ground up.</p>
        <div className="mt-8 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BUILD_GUIDES.map((g) => (
            <GuideCard key={`build-${g.number}`} guide={g} />
          ))}
        </div>
      </section>
      <NewsletterSection source="guides" />
      <BookPromo />
    </main>
  );
}

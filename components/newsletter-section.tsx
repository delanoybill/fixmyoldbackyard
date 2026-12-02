/* eslint-disable @next/next/no-img-element */
import { NEWSLETTER_ON, NEWSLETTER_OFFER } from "@/lib/newsletter";
import { NewsletterSignupForm } from "@/components/newsletter-signup";

// variant "band": full-width dark section (homepage, guides page)
// variant "card": compact box inside an article
export function NewsletterSection({ source, variant = "band" }: { source: string; variant?: "band" | "card" }) {
  if (!NEWSLETTER_ON) return null;

  if (variant === "card") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <h3 className="font-semibold">{NEWSLETTER_OFFER.headline}</h3>
        <p className="mt-2 mb-4 text-sm text-muted-foreground">{NEWSLETTER_OFFER.body}</p>
        <NewsletterSignupForm source={source} />
      </div>
    );
  }

  return (
    <section className="bg-neutral-950 text-white">
      <div className="mx-auto grid max-w-5xl items-center gap-8 px-6 py-14 md:grid-cols-[180px_1fr]">
        <img
          src="/images/guide-outdoor-kitchen.jpg"
          alt="Fix My Old guide covers"
          className="mx-auto hidden w-40 rotate-[-3deg] rounded-md shadow-2xl ring-1 ring-white/10 md:block"
        />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">Free download</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">{NEWSLETTER_OFFER.headline}</h2>
          <p className="mt-2 mb-5 text-neutral-300">{NEWSLETTER_OFFER.body}</p>
          <NewsletterSignupForm source={source} dark />
        </div>
      </div>
    </section>
  );
}

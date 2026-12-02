/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { GUIDES, SITE } from "@/lib/site-data";
import { CONTRACTOR_PROGRAM, APPLICATIONS_ON } from "@/lib/contractor-program";
import { ContractorApplicationForm } from "@/components/contractor-application-form";

export const metadata: Metadata = {
  title: "Contractor Custom Editions | Fix My Old Backyard Guides",
  description:
    "Put your name on the guide homeowners keep. Custom printed Fix My Old guides with your foreword and a back-cover ad, from 25 copies.",
};

const STEPS = [
  { t: "Apply below", d: "Send your foreword, headshot, logo and a few project photos." },
  { t: "Get a proof", d: "Billy lays out your foreword page and back cover and sends a PDF proof with your quote." },
  { t: "Approve and pay", d: "One round of changes is included. Nothing prints until you approve." },
  { t: "Hand them out", d: "Booklets ship to your office. Leave one at every estimate, home show and showroom visit." },
];

export default function ContractorsPage() {
  return (
    <main>
      <section className="border-b border-border bg-gradient-to-b from-emerald-50 to-background">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">For contractors</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">
              Put your name on the guide homeowners keep
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">
              A custom printed edition of a Fix My Old guide with your foreword on page 2 and your
              company on the back cover. Hand it to every lead: it answers their questions, shows you
              know your trade, and stays on the kitchen counter long after the other bids are recycled.
            </p>
            <a href="#apply" className="mt-8 inline-block rounded-md bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
              Apply for your edition
            </a>
          </div>
          <div className="flex justify-center gap-3">
            {GUIDES.filter((g) => g.cover).slice(0, 3).map((g, i) => (
              <img
                key={g.number}
                src={g.cover}
                alt={g.title}
                className={`w-32 rounded-md shadow-xl ring-1 ring-black/10 md:w-40 ${i === 1 ? "-translate-y-4" : ""}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-2xl font-bold">What you get</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            { t: "Your foreword, page 2", d: "Your photo and a 150–250 word introduction in your own voice, right before Billy's guide begins." },
            { t: "Your back cover", d: "Logo, phone, website, license number, a tagline and your project photos on the full back cover." },
            { t: "Printed copies", d: CONTRACTOR_PROGRAM.printNote + " Choose any of the five guides." },
          ].map((x) => (
            <div key={x.t} className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-semibold">{x.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">Pricing</h2>
            <p className="mt-2 text-muted-foreground">
              {CONTRACTOR_PROGRAM.setupFee} one-time setup per guide, then a price per copy.{" "}
              {CONTRACTOR_PROGRAM.reorderNote}
            </p>
            <table className="mt-6 w-full overflow-hidden rounded-xl border border-border bg-background text-left text-sm">
              <thead className="bg-neutral-950 text-white">
                <tr><th className="px-4 py-3">Copies</th><th className="px-4 py-3">Per copy</th><th className="px-4 py-3">Copies total</th></tr>
              </thead>
              <tbody>
                {CONTRACTOR_PROGRAM.tiers.map((t) => (
                  <tr key={t.qty} className="border-t border-border">
                    <td className="px-4 py-3 font-semibold">{t.qty}</td>
                    <td className="px-4 py-3">${t.each}</td>
                    <td className="px-4 py-3">${(t.qty * t.each).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted-foreground">
              Plus the setup fee and shipping. More than 100 copies or several guides? Ask for a quote.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">How it works</h2>
            <ol className="mt-6 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{s.t}</p>
                    <p className="text-sm text-muted-foreground">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="apply" className="mx-auto max-w-3xl scroll-mt-20 px-6 py-16">
        <h2 className="text-3xl font-bold">Apply for your custom edition</h2>
        <p className="mt-2 mb-8 text-muted-foreground">
          No payment now. Takes about 10 minutes; have your logo and a few photos handy.
        </p>
        {APPLICATIONS_ON ? (
          <ContractorApplicationForm />
        ) : (
          <div className="rounded-xl border border-border bg-muted/40 p-6">
            <p>
              Call Billy at{" "}
              <a href={SITE.phoneHref} className="font-semibold text-emerald-600">{SITE.phone}</a> or email{" "}
              <a href={`${SITE.emailHref}?subject=Contractor%20custom%20edition`} className="font-semibold text-emerald-600">
                {SITE.email}
              </a>{" "}
              with your company name, trade, and which guide you want.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

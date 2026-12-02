"use client";

import { useState } from "react";
import { CHECKLIST_URL } from "@/lib/newsletter";

type Status = "idle" | "sending" | "done" | "error";

export function NewsletterSignupForm({ source, dark = false }: { source: string; dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, company }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className={dark ? "text-white" : ""}>
        <p className="font-semibold">You&apos;re in. Your 20% code is on its way to your inbox.</p>
        <a
          href={CHECKLIST_URL}
          className="mt-4 inline-block rounded-md bg-orange-600 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700"
        >
          Download the free checklist (PDF)
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`nl-${source}`} className="sr-only">
          Email address
        </label>
        <input
          id={`nl-${source}`}
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-border bg-white px-4 py-3 text-base text-neutral-900 outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {/* honeypot, hidden from people */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="hidden"
          name="company"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-md bg-orange-600 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send My Checklist"}
        </button>
      </div>
      {status === "error" && <p className="mt-2 text-sm text-red-500">{error}</p>}
      <p className={`mt-2 text-xs ${dark ? "text-neutral-400" : "text-muted-foreground"}`}>
        One or two emails a month. Unsubscribe anytime.
      </p>
    </form>
  );
}

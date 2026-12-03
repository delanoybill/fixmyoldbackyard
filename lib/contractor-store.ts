import { put, head, list } from "@vercel/blob";
import { randomBytes } from "crypto";

export type ContractorApplication = {
  id?: string;
  token?: string;
  submittedAt: string;
  updatedAt?: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  website?: string;
  license?: string;
  trade: string;
  serviceArea?: string;
  guides: string[];
  quantity: string;
  foreword: string;
  backCoverTagline?: string;
  notes?: string;
  headshotUrl?: string;
  logoUrl?: string;
  projectPhotoUrls: string[];
  photoRightsConfirmed: boolean;
};

export const SITE_URL = "https://fixmyoldbackyard.com";
const PREFIX = "contractor-applications/";

export const newId = () => randomBytes(9).toString("base64url");
export const newToken = () => randomBytes(18).toString("base64url");

export const wordCount = (s?: string) => (s || "").trim().split(/\s+/).filter(Boolean).length;

/** What a printable custom edition still needs. */
export function missingItems(a: ContractorApplication): string[] {
  const m: string[] = [];
  if (!a.headshotUrl) m.push("Headshot photo for your foreword page");
  if (!a.logoUrl) m.push("Company logo for the back cover");
  if ((a.projectPhotoUrls || []).length < 3) m.push("At least 3 project photos for the back cover");
  if (wordCount(a.foreword) < 120) m.push("A longer foreword/bio (150–250 words)");
  if (!a.backCoverTagline) m.push("A back-cover tagline");
  if (!a.license) m.push("Your CSLB license number");
  if (!a.website) m.push("Your website address");
  return m;
}

export const updateLink = (a: ContractorApplication) =>
  a.id && a.token ? `${SITE_URL}/contractors/update/${a.id}?t=${a.token}` : undefined;

export async function saveApplication(a: ContractorApplication) {
  if (!a.id) throw new Error("missing id");
  await put(`${PREFIX}${a.id}.json`, JSON.stringify(a, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
}

export async function loadApplication(id: string): Promise<ContractorApplication | null> {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(id)) return null;
  try {
    const meta = await head(`${PREFIX}${id}.json`);
    const r = await fetch(`${meta.url}?v=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return null;
    return (await r.json()) as ContractorApplication;
  } catch {
    return null;
  }
}

export async function listApplications() {
  const { blobs } = await list({ prefix: PREFIX, limit: 1000 });
  const apps = await Promise.all(
    blobs.map(async (b) => {
      try {
        const r = await fetch(`${b.url}?v=${Date.now()}`, { cache: "no-store" });
        return { ...((await r.json()) as ContractorApplication), _url: b.url };
      } catch {
        return null;
      }
    }),
  );
  return apps
    .filter(Boolean)
    .sort((a, b) => ((a!.updatedAt || a!.submittedAt) < (b!.updatedAt || b!.submittedAt) ? 1 : -1)) as (ContractorApplication & {
    _url: string;
  })[];
}

/** Adds/updates the contractor in MailerLite's Contractors group (never the homeowner newsletter). */
export async function syncContractorToMailerLite(a: ContractorApplication) {
  const key = process.env.MAILERLITE_API_KEY?.trim();
  const group = process.env.MAILERLITE_CONTRACTORS_GROUP_ID?.trim();
  if (!key || !group) return;
  const missing = missingItems(a);
  try {
    const res = await fetch("https://connect.mailerlite.com/api/subscribers", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        email: a.email,
        groups: [group],
        fields: {
          name: a.contactName,
          company: a.company,
          phone: a.phone,
          update_link: updateLink(a) || "",
          missing_items: missing.length ? missing.map((x) => `• ${x}`).join("\n") : "Nothing. Your application is complete.",
          signup_source: "contractor-application",
        },
      }),
    });
    if (!res.ok) console.error("MailerLite contractor error", res.status, await res.text().catch(() => ""));
  } catch (err) {
    console.error("MailerLite contractor unreachable", err);
  }
}

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const cleanStr = str;
export const blobUrl = (v: unknown) =>
  typeof v === "string" && /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(v) ? v : undefined;

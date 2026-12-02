import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export type ContractorApplication = {
  submittedAt: string;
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

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const blobUrl = (v: unknown) =>
  typeof v === "string" && /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(v) ? v : undefined;

export async function POST(req: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ ok: false, error: "Applications aren't switched on yet." }, { status: 503 });
  }
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  if (b.website_hp) return NextResponse.json({ ok: true }); // honeypot

  const app: ContractorApplication = {
    submittedAt: new Date().toISOString(),
    company: str(b.company, 120),
    contactName: str(b.contactName, 120),
    email: str(b.email, 254).toLowerCase(),
    phone: str(b.phone, 40),
    website: str(b.website, 200) || undefined,
    license: str(b.license, 40) || undefined,
    trade: str(b.trade, 80),
    serviceArea: str(b.serviceArea, 200) || undefined,
    guides: Array.isArray(b.guides) ? b.guides.map((g) => str(g, 80)).filter(Boolean).slice(0, 6) : [],
    quantity: str(b.quantity, 40),
    foreword: str(b.foreword, 3000),
    backCoverTagline: str(b.backCoverTagline, 200) || undefined,
    notes: str(b.notes, 2000) || undefined,
    headshotUrl: blobUrl(b.headshotUrl),
    logoUrl: blobUrl(b.logoUrl),
    projectPhotoUrls: Array.isArray(b.projectPhotoUrls)
      ? (b.projectPhotoUrls.map(blobUrl).filter(Boolean) as string[]).slice(0, 6)
      : [],
    photoRightsConfirmed: b.photoRightsConfirmed === true,
  };

  const missing = [
    !app.company && "company name",
    !app.contactName && "your name",
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(app.email) && "a valid email",
    !app.phone && "phone",
    !app.trade && "your trade",
    app.guides.length === 0 && "at least one guide",
    !app.foreword && "your foreword / bio",
    !app.photoRightsConfirmed && "the photo rights checkbox",
  ].filter(Boolean);
  if (missing.length) {
    return NextResponse.json({ ok: false, error: `Please add ${missing.join(", ")}.` }, { status: 400 });
  }

  const slug = app.company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "contractor";
  await put(`contractor-applications/${app.submittedAt.slice(0, 10)}-${slug}.json`, JSON.stringify(app, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: true,
  });
  return NextResponse.json({ ok: true });
}

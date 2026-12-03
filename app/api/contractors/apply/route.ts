import { NextResponse } from "next/server";
import {
  type ContractorApplication,
  blobUrl,
  cleanStr as str,
  missingItems,
  newId,
  newToken,
  saveApplication,
  syncContractorToMailerLite,
  updateLink,
} from "@/lib/contractor-store";

export type { ContractorApplication };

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
    id: newId(),
    token: newToken(),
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

  await saveApplication(app);
  await syncContractorToMailerLite(app);
  return NextResponse.json({ ok: true, missing: missingItems(app), updateLink: updateLink(app) });
}

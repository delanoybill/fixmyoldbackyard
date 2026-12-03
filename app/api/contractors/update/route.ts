import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import {
  blobUrl,
  cleanStr as str,
  loadApplication,
  missingItems,
  saveApplication,
  syncContractorToMailerLite,
} from "@/lib/contractor-store";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Lets a contractor fill in what was missing from their application, using the private link in their email.
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  const id = str(b.id, 40);
  const token = str(b.token, 60);
  const app = await loadApplication(id);
  if (!app || !app.token || !same(token, app.token)) {
    return NextResponse.json({ ok: false, error: "This link isn't valid. Please call Billy." }, { status: 403 });
  }

  const set = (k: "website" | "license" | "serviceArea" | "backCoverTagline" | "notes", max: number) => {
    const v = str(b[k], max);
    if (v) app[k] = v;
  };
  set("website", 200);
  set("license", 40);
  set("serviceArea", 200);
  set("backCoverTagline", 200);
  const foreword = str(b.foreword, 3000);
  if (foreword) app.foreword = foreword;
  const notes = str(b.notes, 2000);
  if (notes) app.notes = [app.notes, `Update ${new Date().toLocaleDateString("en-US")}: ${notes}`].filter(Boolean).join("\n\n");
  const headshot = blobUrl(b.headshotUrl);
  if (headshot) app.headshotUrl = headshot;
  const logo = blobUrl(b.logoUrl);
  if (logo) app.logoUrl = logo;
  if (Array.isArray(b.projectPhotoUrls)) {
    const added = b.projectPhotoUrls.map(blobUrl).filter(Boolean) as string[];
    app.projectPhotoUrls = [...(app.projectPhotoUrls || []), ...added].slice(0, 6);
  }
  app.updatedAt = new Date().toISOString();

  await saveApplication(app);
  await syncContractorToMailerLite(app);
  return NextResponse.json({ ok: true, missing: missingItems(app) });
}

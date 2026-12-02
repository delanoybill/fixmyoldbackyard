import { NextResponse } from "next/server";

// Newsletter signup -> MailerLite.
// Needs two environment variables in Vercel (Project Settings -> Environment Variables):
//   MAILERLITE_API_KEY   MailerLite -> Integrations -> API -> Generate new token
//   MAILERLITE_GROUP_ID  MailerLite -> Subscribers -> Groups -> the "Newsletter" group's ID
// bbqingwithbilly.com posts here too, so cross-origin requests from it are allowed.

const ALLOWED_ORIGINS = [
  "https://fixmyoldbackyard.com",
  "https://www.fixmyoldbackyard.com",
  "https://bbqingwithbilly.com",
  "https://www.bbqingwithbilly.com",
  "https://bbqingwithbilly.online",
  "https://www.bbqingwithbilly.online",
];

function cors(origin: string | null) {
  const allow = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: cors(req.headers.get("origin")) });
}

export async function POST(req: Request) {
  const headers = cors(req.headers.get("origin"));
  let body: { email?: string; source?: string; company?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400, headers });
  }

  // Honeypot: real people never fill in the hidden "company" field.
  if (body.company) return NextResponse.json({ ok: true }, { headers });

  const email = (body.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400, headers });
  }

  const key = process.env.MAILERLITE_API_KEY?.trim();
  const group = process.env.MAILERLITE_GROUP_ID?.trim();
  if (!key) {
    return NextResponse.json({ ok: false, error: "Signup isn't switched on yet." }, { status: 503, headers });
  }

  let res: Response;
  try {
  res = await fetch("https://connect.mailerlite.com/api/subscribers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      email,
      ...(group ? { groups: [group] } : {}),
      fields: { signup_source: (body.source || "website").slice(0, 60) },
    }),
  });
  } catch (err) {
    console.error("MailerLite unreachable", err);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again in a minute." },
      { status: 502, headers },
    );
  }

  if (!res.ok) {
    console.error("MailerLite error", res.status, await res.text().catch(() => ""));
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again in a minute." },
      { status: 502, headers },
    );
  }
  return NextResponse.json({ ok: true }, { headers });
}

// bbqingwithbilly.com asks this before showing its signup box.
export async function GET(req: Request) {
  return NextResponse.json(
    { on: Boolean(process.env.MAILERLITE_API_KEY) },
    { headers: { ...cors(req.headers.get("origin")), "Cache-Control": "no-store" } },
  );
}

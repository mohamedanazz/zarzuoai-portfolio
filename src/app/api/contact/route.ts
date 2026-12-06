import { NextResponse } from "next/server";
import { normalise, summarise, validate } from "@/lib/enquiry";

/**
 * POST /api/contact
 * Validates an enquiry server-side and delivers it by email through Resend.
 * Returns 503 { code: "not_configured" } when RESEND_API_KEY is missing so the
 * client can offer WhatsApp / email instead of pretending it was sent.
 */

export const runtime = "nodejs";

// Best-effort, per-instance rate limit. On serverless each instance keeps its own
// window; for stricter guarantees use a shared store (e.g. Upstash Redis).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 400 });
  }

  // Abuse protection: honeypot field and minimum time-to-submit.
  const startedAt = Number(body.startedAt);
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true }); // silently accept bots
  }
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 3000) {
    return NextResponse.json({ ok: false, code: "too_fast" }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, code: "rate_limited" }, { status: 429 });
  }

  const enquiry = normalise(body);
  const errors = validate(enquiry);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, code: "invalid", errors }, { status: 422 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || "zarzuo.com@gmail.com";
  const from = process.env.CONTACT_FROM_EMAIL || "ZarzuoAI Website <onboarding@resend.dev>";

  if (!apiKey) {
    return NextResponse.json({ ok: false, code: "not_configured" }, { status: 503 });
  }

  const text = summarise(enquiry);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject: `New enquiry: ${enquiry.projectType} — ${enquiry.name}`,
        text,
        html: `<pre style="font-family:ui-sans-serif,system-ui,sans-serif;white-space:pre-wrap;font-size:14px">${escapeHtml(text)}</pre>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] Resend rejected the request", res.status);
      return NextResponse.json({ ok: false, code: "delivery_failed" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[contact] Resend request failed");
    return NextResponse.json({ ok: false, code: "delivery_failed" }, { status: 502 });
  }
}

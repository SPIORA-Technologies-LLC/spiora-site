import { NextResponse } from "next/server";
import { getDictionary } from "@/content";
import { defaultLocale, isLocale } from "@/i18n/config";
import { validateDemo, hasErrors, type DemoInput } from "@/lib/demo";
import { demoChannel, emailChannel } from "@/lib/site";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const SUCCESS_TTL_MS = 10 * 60 * 1000;
const MAX_BODY = 4000;
const KEY_PATTERN = /^[A-Za-z0-9_-]{8,80}$/;

const hits = new Map<string, number[]>();
const successKeys = new Map<string, number>();
const pendingKeys = new Set<string>();

type DemoResponse = {
  ok: boolean;
  error?: string;
  message?: string;
  fields?: Partial<Record<keyof DemoInput, string>>;
};

function json(body: DemoResponse, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 80);
  }
  return request.headers.get("x-real-ip")?.slice(0, 80) || "unknown";
}

function limited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function remembered(key: string): boolean {
  const now = Date.now();
  if (successKeys.size > 5000) successKeys.clear();
  const expiry = successKeys.get(key);
  if (!expiry) return false;
  if (expiry < now) {
    successKeys.delete(key);
    return false;
  }
  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

type Lead = DemoInput & { locale: string };

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

async function sendWebhook(channel: { url: string; secret: string }, lead: Lead, key: string): Promise<boolean> {
  const response = await fetch(channel.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${channel.secret}`,
      "Idempotency-Key": key,
    },
    body: JSON.stringify({ ...lead, source: "spiora-marketing-site" }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  return response.ok;
}

async function sendEmail(
  channel: { apiKey: string; to: string[]; from: string },
  lead: Lead,
  key: string,
): Promise<boolean> {
  const rows: [string, string][] = [
    ["Имя / Name", lead.name],
    ["Компания / Company", lead.company],
    ["Почта / Email", lead.email],
    ["Язык сайта / Site language", lead.locale],
  ];
  const text = `${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nОтветить клиенту: просто ответьте на это письмо.`;
  const html = `<p>Новая заявка на демо с сайта SPIORA.</p><table cellpadding="6">${rows
    .map(([label, value]) => `<tr><td style="color:#666">${escapeHtml(label)}</td><td><b>${escapeHtml(value)}</b></td></tr>`)
    .join("")}</table><p style="color:#666">Чтобы ответить клиенту, просто ответьте на это письмо.</p>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${channel.apiKey}`,
      "Idempotency-Key": key,
    },
    body: JSON.stringify({
      from: channel.from,
      to: channel.to,
      reply_to: lead.email,
      subject: `Заявка на демо: ${lead.company} — ${lead.name}`,
      text,
      html,
    }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  return response.ok;
}

export async function POST(request: Request) {
  let copy = getDictionary(defaultLocale).copy;
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return json({ ok: false, error: "validation", message: copy.demo.checkFields }, 400);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "validation", message: copy.demo.checkFields }, 400);
  }

  if (!isRecord(parsed)) {
    return json({ ok: false, error: "validation", message: copy.demo.checkFields }, 400);
  }

  const locale = isLocale(parsed.locale) ? parsed.locale : defaultLocale;
  copy = getDictionary(locale).copy;

  const { errors, value } = validateDemo(
    {
      name: asText(parsed.name),
      company: asText(parsed.company),
      email: asText(parsed.email),
    },
    copy.demo.errors,
  );

  if (hasErrors(errors)) {
    return json({ ok: false, error: "validation", message: copy.demo.checkFields, fields: errors }, 400);
  }

  const headerKey = request.headers.get("idempotency-key")?.trim() ?? "";
  const key = KEY_PATTERN.test(headerKey) ? headerKey : crypto.randomUUID();

  if (remembered(key)) {
    return json({ ok: true, message: copy.demo.success }, 200);
  }

  if (limited(clientIp(request))) {
    return json({ ok: false, error: "rate_limit", message: copy.demo.rateLimit }, 429);
  }

  if (pendingKeys.has(key)) {
    return json({ ok: false, error: "in_progress", message: copy.demo.inProgress }, 409);
  }

  const webhook = demoChannel();
  const email = emailChannel();
  if (!webhook && !email) {
    return json({ ok: false, error: "unavailable", message: copy.demo.unavailable }, 503);
  }

  const lead: Lead = { ...value, locale };

  pendingKeys.add(key);
  try {
    // Every configured channel gets the lead; it counts as delivered if at least one accepted it.
    const results = await Promise.allSettled([
      webhook ? sendWebhook(webhook, lead, key) : Promise.resolve(false),
      email ? sendEmail(email, lead, key) : Promise.resolve(false),
    ]);
    const delivered = results.some((result) => result.status === "fulfilled" && result.value);

    if (!delivered) {
      return json({ ok: false, error: "delivery", message: copy.demo.failed }, 502);
    }

    successKeys.set(key, Date.now() + SUCCESS_TTL_MS);
    return json({ ok: true, message: copy.demo.success }, 200);
  } catch {
    return json({ ok: false, error: "delivery", message: copy.demo.failed }, 502);
  } finally {
    pendingKeys.delete(key);
  }
}

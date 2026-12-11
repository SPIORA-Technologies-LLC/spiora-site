function clean(value: string | undefined): string {
  return value?.trim() ?? "";
}

export function publicSite() {
  // An explicit address wins; on Vercel the production domain is known without any setup,
  // and it follows the project's custom domain once one is attached.
  const vercelDomain = clean(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  const siteUrl = (clean(process.env.NEXT_PUBLIC_SITE_URL) || (vercelDomain ? `https://${vercelDomain}` : "")).replace(/\/$/, "");
  const loginUrl = clean(process.env.NEXT_PUBLIC_PLATFORM_LOGIN_URL);
  const salesEmail = clean(process.env.NEXT_PUBLIC_SALES_EMAIL);

  return { siteUrl, loginUrl, salesEmail };
}

export function demoChannel(): { url: string; secret: string } | null {
  const url = clean(process.env.DEMO_WEBHOOK_URL);
  const secret = clean(process.env.DEMO_WEBHOOK_SECRET);
  if (!url || !secret) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
  } catch {
    return null;
  }

  return { url, secret };
}

/**
 * Demo requests by email through Resend (https://resend.com).
 * RESEND_API_KEY is required; the recipient defaults to info@spiora.ai.
 * The sender must be on a domain verified in Resend; until then Resend's test sender works,
 * but it delivers only to the address the Resend account was registered with.
 */
export function emailChannel(): { apiKey: string; to: string[]; from: string } | null {
  const apiKey = clean(process.env.RESEND_API_KEY);
  if (!apiKey) return null;

  const to = clean(process.env.DEMO_EMAIL_TO || "info@spiora.ai")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const from = clean(process.env.DEMO_EMAIL_FROM) || "SPIORA <onboarding@resend.dev>";
  if (!to.length) return null;

  return { apiKey, to, from };
}

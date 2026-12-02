export const SITE_URL = "https://dardanex.com";
export const CONTACT_URL = "https://dardanex.com/contact";
/** Check this page exists on dardanex.com; it's linked from the GDPR consent checkbox. */
export const PRIVACY_URL = "https://dardanex.com/privacy";

export function contactUrl(auditedUrl?: string): string {
  const params = new URLSearchParams({ utm_source: "speed-audit", utm_medium: "cta" });
  if (auditedUrl) params.set("website", auditedUrl);
  return `${CONTACT_URL}?${params.toString()}`;
}

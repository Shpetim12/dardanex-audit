/**
 * Normalizes user input into an absolute http(s) URL, or returns null if invalid.
 * Shared between the client (instant validation) and the server (authoritative check).
 */
export function normalizeUrl(input: string): string | null {
  let raw = (input ?? "").trim();
  if (!raw || raw.length > 2000 || /\s/.test(raw)) return null;

  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    raw = raw.replace(/^\/+/, "");
    raw = `https://${raw}`;
  }

  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }

  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (u.username || u.password) return null;

  const host = u.hostname.toLowerCase();
  if (!host.includes(".") || host.endsWith(".")) return null;
  if (isPrivateHost(host)) return null;

  // TLD must be letters (or punycode), at least 2 chars.
  const tld = host.split(".").pop() ?? "";
  if (!/^(xn--[a-z0-9-]+|[a-z]{2,63})$/.test(tld)) return null;

  u.hash = "";
  let out = u.toString();
  // Strip trailing slash on bare origins so "example.com" and "example.com/" share a cache entry.
  if (u.pathname === "/" && !u.search) out = out.replace(/\/$/, "");
  return out;
}

function isPrivateHost(host: string): boolean {
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return true;
  }
  // Bare IPv4 addresses (PageSpeed can't audit private ones; public IPs are rare and allowed to fail upstream).
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true;
  }
  return false;
}

export function displayHost(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "") + (u.pathname !== "/" ? u.pathname : "");
  } catch {
    return url;
  }
}

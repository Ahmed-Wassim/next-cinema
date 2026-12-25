export function isLocalHostname(hostname: string): boolean {
  const host = hostname.split(":")[0];
  return host === "localhost" || host === "127.0.0.1" || host.endsWith(".test");
}

export function getTenantFromHostname(hostname: string): string | null {
  if (!hostname) return null;

  const cleanHostname = hostname.split(":")[0];
  const parts = cleanHostname.split(".");

  // Example: analytics.foo.cinema.test
  if (parts[0] === "analytics" && parts.length >= 4) {
    const tenant = parts[1];
    return tenant.endsWith("-cinema") ? tenant.slice(0, -7) : tenant;
  }

  // Example: foo.cinema.test or galaxy-cinema.ahmedwassim.com
  if (parts.length >= 3 && parts[0] !== "www") {
    const tenant = parts[0];
    return tenant.endsWith("-cinema") ? tenant.slice(0, -7) : tenant;
  }

  return null;
}

export function getCookieDomain(hostname: string): string {
  const host = hostname.split(":")[0];
  if (host === "localhost" || host === "127.0.0.1") return "localhost";
  if (host.endsWith(".cinema.test")) return ".cinema.test";
  return host;
}

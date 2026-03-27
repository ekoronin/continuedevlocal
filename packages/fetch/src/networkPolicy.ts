export const SECURE_NETWORK_ALLOWED_HOSTS: string[] = [
  "127.0.0.1",
  "::1",
  "localhost",
];

export const SECURE_NETWORK_ALLOWED_HOSTNAMES: string[] = [
  // Add approved LAN DNS names here before building.
];

export const SECURE_NETWORK_ALLOWED_IPV4_CIDRS: string[] = [
  "10.0.0.0/8",
  "172.16.0.0/12",
  "192.168.0.0/16",
  "169.254.0.0/16",
];

export const SECURE_NETWORK_ALLOWED_IPV6_CIDRS: string[] = [
  "fc00::/7",
  "fe80::/10",
];

function ipv4ToNumber(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) {
    return null;
  }

  let value = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) {
      return null;
    }
    const octet = Number(part);
    if (octet < 0 || octet > 255) {
      return null;
    }
    value = (value << 8) + octet;
  }

  return value >>> 0;
}

function expandIpv6(ip: string): string[] | null {
  const zoneIndex = ip.indexOf("%");
  const sanitized = zoneIndex >= 0 ? ip.slice(0, zoneIndex) : ip;
  if (sanitized === "::") {
    return new Array(8).fill("0");
  }

  const [left, right] = sanitized.split("::");
  const leftParts = left ? left.split(":") : [];
  const rightParts = right ? right.split(":") : [];

  if (sanitized.includes("::")) {
    const missing = 8 - (leftParts.length + rightParts.length);
    if (missing < 0) {
      return null;
    }
    return [...leftParts, ...new Array(missing).fill("0"), ...rightParts].map(
      (part) => part || "0",
    );
  }

  if (leftParts.length !== 8) {
    return null;
  }

  return leftParts.map((part) => part || "0");
}

function ipv6ToBigInt(ip: string): bigint | null {
  const groups = expandIpv6(ip);
  if (!groups || groups.length !== 8) {
    return null;
  }

  let value = 0n;
  for (const group of groups) {
    if (!/^[0-9a-fA-F]{0,4}$/.test(group)) {
      return null;
    }
    value = (value << 16n) + BigInt(parseInt(group || "0", 16));
  }
  return value;
}

function isIpv4InCidr(ip: string, cidr: string): boolean {
  const [base, prefix] = cidr.split("/");
  const ipValue = ipv4ToNumber(ip);
  const baseValue = ipv4ToNumber(base);
  const prefixValue = Number(prefix);

  if (
    ipValue === null ||
    baseValue === null ||
    Number.isNaN(prefixValue) ||
    prefixValue < 0 ||
    prefixValue > 32
  ) {
    return false;
  }

  const mask =
    prefixValue === 0 ? 0 : ((0xffffffff << (32 - prefixValue)) >>> 0) >>> 0;
  return (ipValue & mask) === (baseValue & mask);
}

function isIpv6InCidr(ip: string, cidr: string): boolean {
  const [base, prefix] = cidr.split("/");
  const ipValue = ipv6ToBigInt(ip);
  const baseValue = ipv6ToBigInt(base);
  const prefixValue = Number(prefix);

  if (
    ipValue === null ||
    baseValue === null ||
    Number.isNaN(prefixValue) ||
    prefixValue < 0 ||
    prefixValue > 128
  ) {
    return false;
  }

  const shift = 128n - BigInt(prefixValue);
  const mask =
    prefixValue === 0 ? 0n : ((1n << 128n) - 1n) ^ ((1n << shift) - 1n);
  return (ipValue & mask) === (baseValue & mask);
}

function isExplicitlyAllowedHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return (
    SECURE_NETWORK_ALLOWED_HOSTS.includes(normalized) ||
    SECURE_NETWORK_ALLOWED_HOSTNAMES.some(
      (allowed) => allowed.toLowerCase() === normalized,
    )
  );
}

export function isUrlAllowedBySecureNetworkPolicy(url: URL): boolean {
  if (!["http:", "https:"].includes(url.protocol)) {
    return false;
  }

  const hostname = url.hostname.toLowerCase();
  if (isExplicitlyAllowedHostname(hostname)) {
    return true;
  }

  if (hostname.includes(":")) {
    return SECURE_NETWORK_ALLOWED_IPV6_CIDRS.some((cidr) =>
      isIpv6InCidr(hostname, cidr),
    );
  }

  return SECURE_NETWORK_ALLOWED_IPV4_CIDRS.some((cidr) =>
    isIpv4InCidr(hostname, cidr),
  );
}

export function assertUrlAllowedBySecureNetworkPolicy(url: URL): void {
  if (!isUrlAllowedBySecureNetworkPolicy(url)) {
    throw new Error(
      `Blocked outbound network request to disallowed host: ${url.hostname}`,
    );
  }
}

// A seeded hash for code-drawn art: small, stable variations from an id, so
// no two drawings of different things come out the same (SPEC §10).

/** FNV-1a over the string, finished with a mix. */
export function hashId(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  return (h ^ (h >>> 12)) >>> 0;
}

/** A number in [lo, hi) from the hash and a salt, rounded to 0.1. */
export function pick(hash: number, salt: number, lo: number, hi: number): number {
  const x = hashId(`${hash}:${salt}`) / 4294967296;
  return Math.round((lo + (hi - lo) * x) * 10) / 10;
}

export function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

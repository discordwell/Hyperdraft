// What a variant's name and its values may be. In a file of its own, for a page's first script reads the deals a player has
// (deals.ts) before the game is here, and variant.ts brings the whole engine with it.

import type { TuningValue } from "./tunings.ts";

/** Lower-case words of letters and digits joined by single hyphens ("extra-loose"). */
export function isVariantName(name: string): boolean {
  return name.split("-").every((w) => w.length > 0 && [...w].every((c) => (c >= "a" && c <= "z") || (c >= "0" && c <= "9")));
}

export function isTuningValue(v: unknown): v is TuningValue {
  if (typeof v === "number") return Number.isFinite(v);
  if (typeof v === "string" || typeof v === "boolean") return true;
  return Array.isArray(v) && v.every((x) => (typeof x === "number" && Number.isFinite(x)) || typeof x === "string");
}

// A state's hash for the play log: SHA-256 of canonical JSON (object keys
// sorted), so it depends on the state's values and never on the order its
// fields were built in.

import { createHash } from "node:crypto";
import type { GameState } from "@yard/core";

function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v !== null && typeof v === "object") {
    const keys = Object.keys(v).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(",")}}`;
  }
  return JSON.stringify(v);
}

/** The first 16 hex digits of the state's SHA-256. */
export function stateHash(state: GameState): string {
  return createHash("sha256").update(canonical(state)).digest("hex").slice(0, 16);
}

// Where a game says its terms, and their reading in Node (the harness, the builds): `yard/games/<id>/wiki/terms.ts`,
// exporting `terms: GameTerms` (registry.ts). The same module is plain TypeScript a game's client imports.
//
// The manifest names it by a `terms` key once core's manifest takes one (packages/core/src/manifest.ts holds the keys a
// manifest may have, and refuses any other); until then the file at its place is the game's registry, and a game with no
// such file has none and builds as before. The `wiki` key is not it: that one switches the whole static wiki's build on.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "@yard/core";
import type { GameTerms } from "./registry.ts";
import { TERM_ID } from "./registry.ts";
import type { RoleReading } from "./roles.ts";

/** The file a game's terms are in, from the repository's root, by its place. */
export const termsFileOf = (id: string): string => `yard/games/${id}/wiki/terms.ts`;

/** The game's terms file from the repository's root: the manifest's `terms` where it names one, else its place; null when there is none. */
export function termsPath(m: Manifest): string | null {
  const named = (m as Manifest & { readonly terms?: string }).terms;
  const path = named ?? termsFileOf(m.id);
  return existsSync(join(m.root, path)) ? path : null;
}

const KINDS = ["status", "keyword", "symbol", "term"];
const REFS = ["card", "trophy", "foe", "status", "rule"];
const isStrings = (v: unknown): v is readonly string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

/** Why a value is not a game's terms (registry.ts `GameTerms`), a line each; empty when it is. */
export function termsShapeFaults(v: unknown): string[] {
  if (typeof v !== "object" || v === null) return ["`terms` is not an object { game, terms }"];
  const o = v as Record<string, unknown>;
  const out: string[] = [];
  if (typeof o["game"] !== "string" || o["game"] === "") out.push("`terms.game` is not the game's id");
  if (!Array.isArray(o["terms"])) return [...out, "`terms.terms` is not a list"];
  o["terms"].forEach((t: unknown, i) => {
    const at = `terms[${i}]`;
    if (typeof t !== "object" || t === null) return void out.push(`${at} is not an object`);
    const x = t as Record<string, unknown>;
    const name = typeof x["name"] === "string" && x["name"] !== "" ? x["name"] : null;
    const was = name === null ? at : `${at} (${name})`;
    if (typeof x["id"] !== "string" || !TERM_ID.test(x["id"])) out.push(`${was}: its id is not lower case words joined by hyphens`);
    if (name === null) out.push(`${was}: it has no name`);
    if (!KINDS.includes(x["kind"] as string)) out.push(`${was}: its kind is not one of ${KINDS.join(", ")}`);
    if (x["forms"] !== undefined && (!isStrings(x["forms"]) || x["forms"].length === 0)) out.push(`${was}: its forms are not a list of words`);
    if (typeof x["short"] !== "string" || x["short"].trim() === "") out.push(`${was}: it has no short line`);
    if (!isStrings(x["page"])) out.push(`${was}: its page is not a list of lines`);
    if (!isStrings(x["rules"])) out.push(`${was}: its rules are not a list of rule ids`);
    for (const k of ["makes", "reads"] as const) {
      const refs = x[k];
      if (!Array.isArray(refs) || !refs.every((r) => typeof r === "object" && r !== null && REFS.includes((r as Record<string, unknown>)["kind"] as string) && typeof (r as Record<string, unknown>)["id"] === "string"))
        out.push(`${was}: its ${k} are not a list of { kind, id }`);
    }
  });
  return out;
}

/**
 * The game's terms and its reading of its own ops (roles.ts `RoleReading`, `{}` where the file exports none), or null
 * for a game with none. `file`, from the repository's root or absolute, reads another file in place of the game's (a
 * draft's). Throws when the module exports no `terms`, or terms of the wrong shape or game.
 */
export async function loadTermsFile(m: Manifest, file?: string): Promise<{ readonly terms: GameTerms; readonly reading: RoleReading } | null> {
  const path = file ?? termsPath(m);
  if (path === null) return null;
  const abs = path.startsWith("/") ? path : join(m.root, path);
  const mod = (await import(pathToFileURL(abs).href)) as { readonly terms?: unknown; readonly reading?: RoleReading };
  if (mod.terms === undefined) throw new Error(`${path} exports no \`terms\` (packages/wiki/src/registry.ts GameTerms)`);
  const faults = termsShapeFaults(mod.terms);
  if (faults.length > 0) throw new Error(`${path}: ${faults.slice(0, 5).join("; ")}`);
  const terms = mod.terms as GameTerms;
  if (terms.game !== m.id) throw new Error(`${path} gives the terms of ${terms.game}, not of ${m.id}`);
  return { terms, reading: mod.reading ?? {} };
}

/** The game's terms, or null for a game with none (`loadTermsFile`). */
export async function loadTerms(m: Manifest, file?: string): Promise<GameTerms | null> {
  return (await loadTermsFile(m, file))?.terms ?? null;
}

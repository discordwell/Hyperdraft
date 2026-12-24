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
import type { AskRule, GameTerms } from "./registry.ts";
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
  return [...out, ...questionFaults(o["questions"])];
}

/** Why a value is not a game's questions (registry.ts `Question`, by the page that answers them), a line each. */
function questionFaults(v: unknown): string[] {
  if (v === undefined) return [];
  if (typeof v !== "object" || v === null || Array.isArray(v)) return ["`terms.questions` is not an object of lists by page"];
  const out: string[] = [];
  const ids = new Set<string>();
  for (const [page, list] of Object.entries(v)) {
    if (!Array.isArray(list)) {
      out.push(`questions[${page}] is not a list`);
      continue;
    }
    list.forEach((x: unknown, i) => {
      const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
      const at = `questions[${page}][${i}]`;
      const id = o["id"];
      if (typeof id !== "string" || !TERM_ID.test(id)) out.push(`${at}: its id is not lower case words joined by hyphens`);
      else if (ids.has(id)) out.push(`${at}: two questions have the id ${id}`);
      else ids.add(id);
      // One line each: a page's text is read a line at a time.
      if (typeof o["q"] !== "string" || !/^[^\n]*\?$/.test(o["q"])) out.push(`${at}: its question is not one line that ends in "?"`);
      if (typeof o["a"] !== "string" || o["a"].trim() === "" || o["a"].includes("\n")) out.push(`${at}: its answer is not one line`);
      if (o["also"] !== undefined && !isStrings(o["also"])) out.push(`${at}: its other wordings are not a list of words`);
    });
  }
  return out;
}

/** Why a value is not a game's rules as pages (registry.ts `AskRule`), a line each. */
function rulesFaults(v: unknown): string[] {
  if (v === undefined) return [];
  if (!Array.isArray(v)) return ["`rules` is not a list of { id, title, text }"];
  const ids = v.map((r: unknown) => (r as { readonly id?: unknown } | null)?.id);
  return v.flatMap((r: unknown, i) => {
    const o = (typeof r === "object" && r !== null ? r : {}) as Record<string, unknown>;
    if (["id", "title", "text"].some((k) => typeof o[k] !== "string" || o[k] === "")) return [`rules[${i}] is not { id, title, text }`];
    return ids.indexOf(o["id"]) === i ? [] : [`rules[${i}]: two rules have the id ${String(o["id"])}`];
  });
}

/**
 * The game's terms, its reading of its own ops (roles.ts `RoleReading`, `{}` where the file exports none) and the rules
 * its terms name where they are no module's (a game whose rules are a numbered book: `rules`), or null for a game with none. `file`, from the repository's root or absolute, reads another file in place of the game's (a
 * draft's). Throws when the module exports no `terms`, or terms of the wrong shape or game.
 */
export async function loadTermsFile(m: Manifest, file?: string): Promise<{ readonly terms: GameTerms; readonly reading: RoleReading; readonly rules?: readonly AskRule[] } | null> {
  const path = file ?? termsPath(m);
  if (path === null) return null;
  const abs = path.startsWith("/") ? path : join(m.root, path);
  const mod = (await import(pathToFileURL(abs).href)) as { readonly terms?: unknown; readonly reading?: RoleReading; readonly rules?: unknown };
  if (mod.terms === undefined) throw new Error(`${path} exports no \`terms\` (packages/wiki/src/registry.ts GameTerms)`);
  const faults = [...termsShapeFaults(mod.terms), ...rulesFaults(mod.rules)];
  if (faults.length > 0) throw new Error(`${path}: ${faults.slice(0, 5).join("; ")}`);
  const terms = mod.terms as GameTerms;
  if (terms.game !== m.id) throw new Error(`${path} gives the terms of ${terms.game}, not of ${m.id}`);
  return { terms, reading: mod.reading ?? {}, ...(mod.rules === undefined ? {} : { rules: mod.rules as readonly AskRule[] }) };
}

/** The game's terms, or null for a game with none (`loadTermsFile`). */
export async function loadTerms(m: Manifest, file?: string): Promise<GameTerms | null> {
  return (await loadTermsFile(m, file))?.terms ?? null;
}

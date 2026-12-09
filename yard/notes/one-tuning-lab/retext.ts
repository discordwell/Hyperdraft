// The one tuning's text lever (2026-12-08): the bible's card and relic tables, and the tests' copies of them, rewritten
// to the content's rendered text where a row differs from it only in its numbers. A row that differs in its words is
// printed for a hand edit, never rewritten.
//
//   node notes/one-tuning-lab/retext.ts FILE...        rewrite the files in place, then list what it left
//   node notes/one-tuning-lab/retext.ts --dry FILE...  list only

import { readFileSync, writeFileSync } from "node:fs";
import type { CardDef, RelicDef } from "../../packages/core/src/index.ts";
import { cardText, relicText, upgradeText } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";

const tc = { game: noir, combat: null };
const cards = Object.values(noir.content.cards).filter((c): c is Exclude<CardDef, { type: "junk" }> => c.type !== "junk");
const relics = Object.values(noir.content.relics) as RelicDef[];
type Now = { readonly base: string; readonly up: string | null; readonly rarity: string; readonly cost: number | null };
const byId = new Map<string, Now>();
const byName = new Map<string, Now>();
for (const c of cards) {
  const now = { base: cardText(tc, c, false), up: upgradeText(tc, c), rarity: c.rarity, cost: c.base.cost };
  byId.set(c.id, now);
  byName.set(c.name.toLowerCase(), now);
}
for (const r of relics) {
  const now = { base: relicText(tc, r), up: null, rarity: r.rarity, cost: null };
  byId.set(r.id, now);
  byName.set(r.name.toLowerCase(), now);
}

/** The words of a text with its numbers masked, so two faces of one card read the same. */
const mask = (s: string): string =>
  s
    .replace(/\b(once|twice|\d+ times)\b/g, "N times")
    .replace(/\b\d+\b/g, "#")
    .replace(/\b(cards?)\b/g, "card(s)")
    .replace(/\b(rares?)\b/g, "rare(s)");

const left: string[] = [];
const dry = process.argv.includes("--dry");

/** One text cell: the new text when only its numbers differ, else the old (and a note when its words differ). */
function fix(where: string, old: string, now: string): string {
  if (old === now) return old;
  if (mask(old) === mask(now)) return now;
  left.push(`${where}: "${old}" / now "${now}"`);
  return old;
}

function md(file: string, src: string): string {
  let header: string[] = [];
  return src
    .split("\n")
    .map((line, i) => {
      if (!line.startsWith("| ")) return line;
      const cells = line.split("|").slice(1, -1);
      const name = cells[0]!.trim().replace(/\s*×\d+$/, "").toLowerCase();
      if (["card", "relic", "name"].includes(name)) {
        header = cells.map((c) => c.trim().toLowerCase());
        return line;
      }
      const now = byName.get(name);
      if (now === undefined) return line;
      let texts = 0;
      const out = cells.map((cell, k) => {
        const col = header[k] ?? "";
        const inner = cell.trim();
        if (col === "rarity" && /^(Common|Uncommon|Rare|Boss|Starter|Fence|Shop|Special|Event)$/i.test(inner)) {
          const r = now.rarity[0]!.toUpperCase() + now.rarity.slice(1);
          return inner === r ? cell : cell.replace(inner, r);
        }
        if (col === "cost" && now.cost !== null && /^\d+$/.test(inner)) return inner === String(now.cost) ? cell : cell.replace(inner, String(now.cost));
        const tag = /\s*\*\*\(V[^)]*\)\*\*$/.exec(inner)?.[0] ?? "";
        const text = inner.slice(0, inner.length - tag.length);
        // A text cell reads as one of the faces with its numbers masked; the first is the base, the second the upgrade.
        const isText = /[.]$/.test(text) && (mask(text) === mask(now.base) || (now.up !== null && mask(text) === mask(now.up)));
        const target = texts === 0 ? now.base : now.up;
        if (!isText || target === null) return cell;
        texts++;
        const fixed = fix(`${file}:${i + 1} ${name}`, text, target);
        return fixed === text ? cell : cell.replace(text, fixed);
      });
      return `|${out.join("|")}|`;
    })
    .join("\n");
}

const STR = String.raw`"((?:[^"\\]|\\.)*)"`;
function ts(file: string, src: string): string {
  // ["id", "base", "upgraded"] and ["id", "text"].
  src = src.replace(new RegExp(String.raw`\[\s*"([\w' -]+)",\s*${STR}(?:,\s*${STR})?\s*\]`, "g"), (all, id: string, a: string, b: string | undefined) => {
    const now = byId.get(id) ?? byName.get(id.toLowerCase());
    if (now === undefined) return all;
    const na = fix(`${file} ${id}`, a, now.base);
    const nb = b === undefined || now.up === null ? b : fix(`${file} ${id} upgraded`, b, now.up);
    return b === undefined ? `["${id}", "${na}"]` : `["${id}", "${na}", "${nb}"]`;
  });
  // id: ["base", "upgraded"], a record's row.
  src = src.replace(new RegExp(String.raw`\b(\w+): \[\s*${STR},\s*${STR},?\s*\]`, "g"), (all, id: string, a: string, b: string) => {
    const now = byId.get(id);
    if (now === undefined || now.up === null) return all;
    const head = all.slice(0, all.indexOf("["));
    return `${head}["${fix(`${file} ${id}`, a, now.base)}", "${fix(`${file} ${id} upgraded`, b, now.up)}"]`;
  });
  // id: "text", a record's row (a relic's text, or a card's base face).
  src = src.replace(new RegExp(String.raw`(\n\s+)(\w+): ${STR}(,?)(?=\n)`, "g"), (all, lead: string, id: string, a: string, comma: string) => {
    const now = byId.get(id);
    if (now === undefined) return all;
    return `${lead}${id}: "${fix(`${file} ${id}`, a, now.base)}"${comma}`;
  });
  // { id: "x", rarity: "...", cost: N, ..., text: "...", upgraded: "..." }
  src = src.replace(/\{\s*id: "(\w+)",[^{}]*?\}/g, (row, id: string) => {
    const now = byId.get(id);
    if (now === undefined) return row;
    return row
      .replace(new RegExp(String.raw`\btext: ${STR}`), (m, t: string) => `text: "${fix(`${file} ${id}`, t, now.base)}"`)
      .replace(new RegExp(String.raw`\bupgraded: ${STR}`), (m, t: string) => (now.up === null ? m : `upgraded: "${fix(`${file} ${id} upgraded`, t, now.up)}"`))
      .replace(/\brarity: "(common|uncommon|rare)"/, () => `rarity: "${now.rarity}"`)
      .replace(/\bcost: (\d+)/, (m) => (now.cost === null ? m : `cost: ${now.cost}`));
  });
  return src;
}

for (const file of process.argv.slice(2).filter((a) => a !== "--dry")) {
  const src = readFileSync(file, "utf8");
  const out = file.endsWith(".md") ? md(file, src) : ts(file, src);
  if (out !== src && !dry) writeFileSync(file, out);
  console.log(`${file}: ${out === src ? "unchanged" : dry ? "would change" : "rewritten"}`);
}
for (const l of left) console.log(`LEFT ${l}`);

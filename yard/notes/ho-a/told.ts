// HO-A's migration (2026-12-10): the every-game rows that waited on a check or a default with nothing told, each told now
// in the briefs of the stages that decide it and whose own text does not say it already (DESIGN 1.5, "Told while it
// waits"). A row every deciding stage's text says already is left as it is: a brief says no rule twice. Run from yard/:
//   node notes/ho-a/told.ts            writes rows.json and carry.json (run twice, the second changes nothing)
//   node notes/ho-a/told.ts --check    prints the table and exits 1 when a row of it is not told as listed
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readCarry, writeCarry } from "../../harness/intake/carry.ts";
import { parseRows } from "../../harness/ledger/schema.ts";

const H = join(import.meta.dirname, "..", "..", "harness");
const LEDGER = join(H, "ledger", "rows.json");

/** Each row told, the stages it is carried to, and the deciding stages whose text says it already (left out). */
export const TOLD: Readonly<Record<string, { readonly to: readonly string[]; readonly said: readonly string[]; readonly why: string }>> = {
  L26: { to: ["T3"], said: ["A1"], why: "the mechanic decides whether deck manipulation stacks; A1 plays each stacking promise twice" },
  L34: { to: ["A3"], said: ["A6", "F3"], why: "the pool decides how many cards are always picked; A6 and F3 buff an always-pick's rivals" },
  L42: { to: ["T2", "T3"], said: [], why: "the run between fights (what the player carries and can lose) and the mechanic decide whether death restarts the run" },
  L43: { to: ["F3"], said: [], why: "F3 reads the newcomer rung on the easier setting and names no share it should win" },
  L75: { to: ["T2", "T3"], said: ["A4", "G2"], why: "the first game's bible and mechanic made its clock; A4 and G2 say no timer" },
  L76: { to: ["T3"], said: ["A4"], why: "the mechanic decides what a fight pays for lingering; A4 says lingering earns nothing" },
  L84: { to: ["W1"], said: ["F5"], why: "W1 pages each encounter and form, and does not say what selects a form" },
  L112: { to: ["W1"], said: [], why: "W1 pages the starter deck, and does not say where its cards stand" },
  L116: { to: ["A3"], said: ["A6"], why: "the pool designs each status; A6 bands status.not-dead" },
  L141: { to: ["A1"], said: ["G2"], why: "the engine offers a choice of several cards as one decision; G2 draws it as one panel" },
  L142: { to: ["A1"], said: [], why: "the engine builds each operation that reads a pile; no stage text names a second look at what the first placed" },
  L143: { to: ["G2", "G4"], said: [], why: "G2 lists every input affordance but this one" },
};

const raw = JSON.parse(readFileSync(LEDGER, "utf8")) as Record<string, unknown>[];
const { rows } = parseRows(raw);
const carry = readCarry();
const check = process.argv.includes("--check");
let wrong = 0;
for (const [id, t] of Object.entries(TOLD)) {
  const r = rows.find((x) => x.id === id);
  const h = r?.holder;
  if (r === undefined || h?.kind !== "pending") {
    console.log(`${id}\tnot pending now (${h?.kind ?? "no row"}): left as it is`);
    continue;
  }
  const ok = h.told !== undefined && JSON.stringify(carry[id]) === JSON.stringify(t.to);
  console.log(`${id}\t${t.to.join(" ")}\t${t.said.length ? `said by ${t.said.join(" ")}` : "said by no stage text"}\t${ok ? "told" : "not told"}\t${r.rule}`);
  if (check) {
    if (!ok) wrong++;
    continue;
  }
  const i = raw.findIndex((x) => x["id"] === id);
  raw[i] = { ...raw[i], holder: { ...h, told: h.told ?? r.rule } };
  writeCarry({ [id]: t.to });
}
if (!check) {
  writeFileSync(`${LEDGER}.tmp`, `${JSON.stringify(raw, null, 2)}\n`);
  renameSync(`${LEDGER}.tmp`, LEDGER);
}
process.exitCode = wrong > 0 ? 1 : 0;

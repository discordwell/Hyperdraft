// A played run told again, from its record: every stop, every choice, every turn of every fight.
//
//   node players/retell.ts <record.jsonl> [--ahead 0]
//
// With --ahead N each turn is also played on N times from there, by the plain test player, with the deck and the dice it could not know dealt anew:
// how often she lives and with how much blood. Where that number falls, the fight was decided. The build must have the content the run was played on.

import { readFileSync } from "node:fs";
import { readRunLog } from "../../../packages/protocol/src/index.ts";
import { replayShellRun } from "../../../packages/shell/node/replay.ts";
import { engine } from "../client/engine.ts";
import { book, run } from "../content/index.ts";
import type { Act, RunState } from "../rules/types.ts";
import type { Fighter } from "./fighter.ts";
import { HABITS } from "./captain.ts";
import { pilot } from "./run.ts";

/** What the retelling reads of a fight's own state. */
type Seen = { readonly blood: number; readonly turn: number; readonly foes: readonly { readonly kind: string; readonly hull: number }[]; readonly wounds: readonly { readonly n: number }[] };
const file = process.argv[2], at = process.argv.indexOf("--ahead"), ahead = at < 0 ? 0 : Number(process.argv[at + 1]);
if (file === undefined) throw new Error("Which record?");
const inFight = (s: RunState): boolean => s.place.at === "fight" && s.asks.length === 0;
const seen = (s: RunState): Seen => (s.place as { fight: Seen }).fight;

/** Played on from here to the end of the fight, `n` times: how many of them she lived through, and the blood left then. */
function onward(from: RunState, n: number, who: Fighter = "QUICK"): string {
  let lives = 0, blood = 0;
  for (let i = 0; i < n; i++) {
    const place = from.place as Extract<RunState["place"], { at: "fight" }>, next = pilot(HABITS, who, i + 1);
    let s: RunState = { ...from, place: { ...place, fight: (book.door as { guess(f: unknown, seed: number): unknown }).guess(place.fight, i * 7919 + 1) } };
    for (let k = 0; k < 900 && inFight(s); k++) { const r = run.step(s, next(s)); if (!r.ok) break; s = r.state; }
    if (run.ended(s) !== "lost" && !inFight(s)) { lives++; blood += s.blood; }
  }
  return `lives ${lives} of ${n}${lives > 0 ? `, with ${Math.round(blood / lives)}` : ""}`;
}

const { log } = readRunLog(readFileSync(file, "utf8")), out: string[] = [];
let turn: string[] = [], undone = 0, ms = 0;
const told = replayShellRun({ id: "viviston", engine }, log, null, ({ entry, before, after }) => {
  undone += entry.undo?.length ?? 0;
  ms += Math.max(0, (entry.ms ?? 0) - (entry.wait ?? 0));
  const name = engine.name(engine.observe(before), entry.key as never), mark = undone > 0 ? ` (${undone} taken back)` : "";
  if (!inFight(before)) {
    out.push(`  ${name || entry.key}${mark}`);
    undone = 0;
  } else {
    turn.push(name);
    if ((run.legal(before) as readonly Act[]).length > 0 && entry.key === "f:end") {
      const [a, b] = [seen(before), inFight(after) ? seen(after) : null];
      out.push(`    turn ${a.turn}: ${turn.slice(0, -1).join("; ") || "nothing"}${mark} · ${Math.round(ms / 1000)} s · blood ${a.blood} to ${b?.blood ?? after.blood}${b === null ? "" : ` · ${b.foes.map((f) => `${f.kind} ${f.hull}`).join(", ")} · wounds ${b.wounds.map((w) => w.n).join(" ")}`}${b !== null && ahead > 0 ? ` · ${onward(after, ahead)}` : ""}`);
      turn = []; undone = 0; ms = 0;
    }
  }
  if (after.day !== before.day || after.act !== before.act) out.push(`Act ${after.act}, day ${after.day}: ${after.lights} lights, ${after.blood}/${after.bloodMax} blood, ${after.containers} containers, ${after.deck.length} parts, ${after.people.length} people`);
  if (inFight(after) && !inFight(before)) { const p = after.place as Extract<RunState["place"], { at: "fight" }>; out.push(`  FIGHT ${p.group} (${p.rank})${ahead > 0 ? `: ${onward(after, ahead)}` : ""}`); ms = 0; }
});
if (!told.ok) throw new Error(`${told.refusal.reason} (at ${told.refusal.at})`);
const { final, result } = told.run;
console.log(out.join("\n"));
console.log(`\n${result} · act ${final.act}, day ${final.day}, ${final.lights} lights, ${final.containers} containers, ${final.blood}/${final.bloodMax} blood\ndeck: ${final.deck.map((c) => (c.way === null ? c.id : `${c.id}/${c.way}`)).join(" ")}\npeople: ${final.people.map((p) => p.id).join(" ")}\narms: ${final.arms.join(" ")}\n${JSON.stringify(final.tally)}`);

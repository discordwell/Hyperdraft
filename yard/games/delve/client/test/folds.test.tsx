// A step's shown log, folded from the view before it, ends on the new state's view (engine.tsx `differ`) in every fight of
// the game, on Hard, with mixed cards laid at random and the noise's arrivals coming in. Regression (2026-12-22, a run
// played through in the browser): a Hall Miner brought into the King's fight stands in front of him, and nothing told his
// place, so the replay ended with the two the wrong way round (mechanics/course/foes/arrive.ts). At each step the page's
// whole reading of the fight is made too, its forecast of the row as it lies in it: a Horn-blower whose call the dark hid
// stopped that (2026-12-22, foes/hornblower.ts).

import { describe, expect, it } from "vitest";
import type { ActionKey, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { CASES } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { engine } from "../engine.tsx";
import type { DelveEvent, DelveState } from "../shape.tsx";

const events = (log: Log<DelveEvent>): DelveEvent[] => log.flatMap((x: LogEntry<DelveEvent>): DelveEvent[] => ("children" in x ? events(x.children) : [x]));
const kinds = (Object.keys(KINDS) as KindKey[]).filter((k) => kindId(k) in game.content.cards);

/** Plays `steps` actions of a fight, most of them cards laid, and gives the kinds of foe that came in on the way; every step is held to its state's view. */
function played(caseId: (typeof CASES)[number]["id"], seed: number, steps: number): readonly string[] {
  let roll = seed * 7919 + caseId.length;
  const next = (): number => (roll = (roll * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = <T,>(from: readonly T[]): T => from[Math.floor(next() * from.length)]!;
  const deck = Array.from({ length: 16 }, () => pick([1, 1, 2, 2, 3])).map((tier) => ({ card: kindId(pick(kinds)), upgraded: tier > 1, tier }));
  const inner = encounterState(game, { caseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, seed);
  // Health for every turn: most hits are heavier than a mixed deck can hold.
  let s: DelveState = { inner: { ...inner, run: { ...inner.run, hp: 9000, maxHp: 9000 } }, row: [] };
  const came: string[] = [];
  // Each state's page is read once: what a step ends on is what the next begins with (2026-12-23).
  let before = engine.observe(s);
  for (let n = 0; n < steps; n++) {
    if (before.inner.screen.view !== "encounter") break;
    const legal = before.legal.map((l) => l.key);
    const lays = legal.filter((k) => /^lay/.test(k)), work = legal.filter((k) => /^work/.test(k));
    const key: ActionKey = lays.length > 0 && next() < 0.7 ? pick(lays) : (work[0] ?? pick(legal));
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
    const after = engine.observe(r.state);
    const shown = events(engine.shown(r.log, before, after));
    came.push(...shown.flatMap((e) => (e.e === "arrived" ? [(e as DelveEvent & { readonly def: string }).def] : [])));
    expect(engine.differ(shown.reduce((v, e) => engine.fold(v, e), engine.present(s)), engine.present(r.state)), `${caseId} seed ${seed}, step ${n}: ${key}`).toBeNull();
    s = r.state;
    before = after;
  }
  return came;
}

describe("the replay ends where the fight is", () => {
  it.each(CASES.map((c) => [c.id]))("%s", (id) => void played(id, 3, 40));

  it("the King's own call and the noise each bring a Hall Miner in front of him", () => {
    const king = CASES.find((c) => c.tier === "boss" && c.enemies.some((e) => e.enemy === "delve_stowe"))!;
    const came = [31, 32, 33].flatMap((seed) => played(king.id, seed, 90));
    expect(came.filter((k) => k === "delve_hallminer").length).toBeGreaterThan(3);
  });
});

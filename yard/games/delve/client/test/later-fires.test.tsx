// A later firing is never lost (A4 r2; LN447, LN458). The owner, on Hard (BRIEF 5.50): "Things that promise firing
// twice should, if the first fire would mine the ore out, fire after that as well". The ruling (this seat's, as LN458
// asks): a later fire lands on what stands next. On the face that is the seam's next ore while the seam holds any; with
// none left the card does what it does (work.ts `faceOf`: a seam dug out has no face), so a Pick fired twice on a
// one-ore seam digs the ore, then hits its foe. Off the face, a fire whose first felled its foe hits the next foe.
//
// The fight already did so (scratch probe, 10,152 fights on every case: no fire lost). What failed the player was the
// page and the words: the face showed one hit, the card's size, whatever its later fires dealt, and no word said what a
// digger does once the seam is out. Held here over every repeat effect in the pool, found by its op, and every keepsake
// that fires a card again: each later fire lands, the preview's face shows every hit, and the seam's words say the rule.

import { describe, expect, it } from "vitest";
import type { CaseId, GameEvent, GameState, LogEntry, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { KEEP, keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import type { CourseCardData, CourseState, NoiseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { words } from "../index.tsx";
import { faceOf } from "../table.tsx";
import { dealtOf } from "../turn.tsx";
import { shown, strikes } from "./strikes.ts";

const flat = (l: readonly LogEntry[]): GameEvent[] => l.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** The ops that promise a card or a thing more fires than one (work.ts `extra`, ops/row.ts `again`). */
const REPEAT_OPS: ReadonlySet<string> = new Set(["twice", "twiceIf", "timesPer", "repeat", "refire", "again"]);

const kinds = (Object.keys(KINDS) as KindKey[]).filter((k) => game.content.cards[kindId(k)] !== undefined);
/** A kind's course data, as the module reads it. */
const dataOf = (k: KindKey): CourseCardData => KINDS[k].course;
/** Every card in the pool that fires another again, by its op. */
const SOURCES: readonly KindKey[] = kinds.filter((k) => dataOf(k).ops.some((op) => REPEAT_OPS.has(op.op)));
/** Every keepsake that fires a card again (keepsakes.ts `KEEP`: a `fires`). */
const KEEPSAKES: readonly string[] = Object.entries(KEEP).flatMap(([k, v]) => ("fires" in v ? [keepsakeId(k as never)] : []));
/** Every card that digs. */
const DIGGERS: readonly KindKey[] = kinds.filter((k) => dataOf(k).digs !== undefined);

/** The first act's first fight with two foes or more, so a later fire has a foe to land on once the first falls. */
const TWO_FOES: string = Object.values(game.content.cases)
  .filter((c) => c.act === 1)
  .map((c) => c.id)
  .find((id) => {
    const s = encounterState(game, { caseId: id as CaseId, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 90 }, 1);
    return s.screen.screen === "encounter" && s.screen.enc.enemies.length >= 2;
  })!;

type Aim = "ore" | "foe";
type Lay = { readonly row: readonly KindKey[]; readonly target: number; readonly tier: number; readonly relics: readonly string[]; readonly marks: number; readonly aim: Aim };

/**
 * A fight holding the row's cards in its hand, its course long enough for the row to end on the face, the seam at one
 * ore of the softest metal (every digger's first fire digs it out), the front foe at 1 health (every hit fells it), and
 * the dark's marks at `marks` (Deep Echo's count). Null when the pack refuses the row.
 */
function laid(l: Lay): { readonly s: GameState; readonly payload: string; readonly target: number } | null {
  const deck = [...l.row, "brace", "brace", "brace", "brace", "brace"].slice(0, Math.max(5, l.row.length)).map((k) => ({ card: kindId(k as KindKey) as never, upgraded: true, tier: l.tier }));
  const s = cloneState(encounterState(game, { caseId: TWO_FOES as CaseId, difficulty: "hard", soured: false, deck, relics: l.relics as RelicId[], flags: [], hp: 90 }, 7));
  if (s.screen.screen !== "encounter") return null;
  const enc = s.screen.enc;
  const c = enc.mech![COURSE] as unknown as CourseState;
  const widths = l.row.map((k) => KINDS[k].width as number);
  const span = widths.reduce((a, b) => a + b, 0);
  if (span > c.len) return null;
  c.seam = { metal: 1, ore: 1, start: 1 };
  if (l.aim === "foe") enc.enemies[0]!.hp = 1;
  const noise = enc.mech?.[NOISE] as unknown as NoiseState | undefined;
  if (noise !== undefined) (noise as { marks: number }).marks = l.marks;
  const hand = enc.piles.hand.map((h) => h.uid as unknown as number);
  const used = new Set<number>();
  // On the face the row ends on the last block; off it, the row starts on the first (Double Hook fires block 0 again).
  if (l.aim === "foe" && span >= c.len) return null;
  let at = l.aim === "ore" ? c.len - span : 0;
  const row = l.row.map((k, i) => {
    const uid = hand.find((u) => !used.has(u) && s.run.deck[u as never]?.card === kindId(k));
    used.add(uid ?? -1);
    const spot = { uid: uid ?? -1, at };
    at += widths[i]!;
    return spot;
  });
  if (row.some((x) => x.uid < 0)) return null;
  return { s, payload: payloadOf(row), target: row[l.target]!.uid };
}

/** Each fire of `card` in the step's Work: what it did (dug ore, hit a foe), or nothing. */
function firesOf(s: GameState, payload: string, card: number): { readonly fires: readonly string[][]; readonly ok: boolean } {
  const r = step(game, s, { t: "endTurn", payload });
  if (!r.ok) return { fires: [], ok: false };
  const end = r.events.find((b) => b.block === "endTurn");
  const out: string[][] = [];
  let mine = false;
  for (const e of end === undefined ? [] : flat(end.children)) {
    if (e.e === "mech" && e.by === COURSE && e.ev === "fired") {
      mine = (e.about?.card as number | undefined) === card;
      if (mine) out.push([]);
    } else if (mine && e.e === "hit" && e.target.unit === "enemy") out.at(-1)!.push(`hit ${e.amount}`);
    else if (mine && e.e === "mech" && e.by === COURSE && (e.ev === "dug" || e.ev === "quiet")) out.at(-1)!.push(`dug ${e.n}`);
    else if (mine && e.e === "mech" && e.by === COURSE && (e.ev === "built" || e.ev === "mended" || e.ev === "stood")) out.at(-1)!.push(e.ev);
  }
  return { fires: out, ok: true };
}

/** The rows that try each source's promise: its own conditions met every way the pool meets them. */
function laysOf(source: KindKey | null, relic: string | null): Lay[] {
  const out: Lay[] = [];
  const ops = source === null ? [] : dataOf(source).ops;
  const walls = ops.some((op) => op.op === "refire" || op.op === "again");
  for (const tier of [1, 3])
    for (const relics of [[], [keepsakeId("stamp")]])
      for (const marks of [0, 3]) {
        const held = relic === null ? relics : [...relics, relic];
        if (walls) {
          // Staggered Stones fires the walls to its right again; Long Shift every thing standing once more.
          const row: KindKey[] = ops.some((op) => op.op === "again") ? ["wall", source!] : [source!, "wall"];
          out.push({ row, target: row.indexOf("wall"), tier, relics: held, marks, aim: "foe" });
          continue;
        }
        for (const aim of ["ore", "foe"] as const)
          for (const target of aim === "ore" ? DIGGERS : (["pick"] as KindKey[])) {
            const lead: KindKey[] = source === null ? (relic === keepsakeId("bellows") ? ["temper"] : []) : [source];
            for (const mark of [false, true]) {
              const row: KindKey[] = [...(mark ? (["mark"] as KindKey[]) : []), ...lead, target];
              out.push({ row, target: row.length - 1, tier, relics: held, marks, aim });
            }
          }
      }
  return out;
}

describe("a later firing is never lost (LN447, LN458)", () => {
  it("finds every repeat effect of the pool and every keepsake that fires a card again", () => {
    expect(SOURCES.map((k) => KINDS[k].name).sort()).toEqual(expect.arrayContaining(["Double Shift", "Swing Through"]));
    expect(KEEPSAKES).toEqual(expect.arrayContaining([keepsakeId("bellows"), keepsakeId("doublehook")]));
    expect(DIGGERS.length).toBeGreaterThan(3);
  });

  it("each later fire of every repeat effect lands on what stands next, and the card's face shows every hit it deals", () => {
    const lost: string[] = [];
    const faces: string[] = [];
    const kept = new Map<string, number>();
    const tries: [string, KindKey | null, string | null][] = [...SOURCES.map((k): [string, KindKey, null] => [KINDS[k].name, k, null]), ...KEEPSAKES.map((r): [string, null, string] => [r, null, r])];
    for (const [name, source, relic] of tries) {
      kept.set(name, 0);
      for (const l of laysOf(source, relic)) {
        const fight = laid(l);
        if (fight === null) continue;
        const { s, payload, target } = fight;
        const p = preview(game, s, payload);
        if (p === null) continue;
        const { fires, ok } = firesOf(s, payload, target);
        if (!ok || fires.length < 2) continue;
        kept.set(name, kept.get(name)! + 1);
        const where = `${name}: ${l.row.join(", ")} t${l.tier} ${l.relics.join()} marks ${l.marks} (${l.aim})`;
        // Every fire did something: dug the next ore, hit the foe standing next, or built or mended its wall. The Work
        // stops only when the fight is won.
        fires.forEach((f, i) => {
          if (f.length === 0) lost.push(`${where}: fire ${i + 1} of ${fires.length} did nothing (${JSON.stringify(fires)})`);
        });
        // The face shows each hit the card deals, the later fires' with the first's.
        const o = observe(game, s);
        const card = o.run.deck.find((x) => (x.uid as unknown as number) === target)!;
        const tiers = p.fires.filter((f) => f.uid === target).map((f) => f.tier);
        const dealt = dealtOf(p)[target] ?? [];
        const face = faceOf(card, target, o, undefined, Math.max(...tiers), undefined, null, dealt).face.text;
        const hits = fires.flatMap((f) => f.flatMap((x) => (x.startsWith("hit ") ? [Number(x.slice(4))] : [])));
        // The step's own hits are the preview's (the whole-pool test holds the order); the face shows them all.
        if (JSON.stringify(dealt.map((d) => d.amount)) !== JSON.stringify(hits)) faces.push(`${where}: previewed ${dealt.map((d) => d.amount)}, its fires hit ${hits}`);
        if (JSON.stringify(shown(face)) !== JSON.stringify(strikes(dealt, dataOf(l.row[l.target]!).ops))) faces.push(`${where}: face ${face} shows ${shown(face)}, its fires hit ${hits}`);
      }
    }
    expect(lost).toEqual([]);
    expect(faces.slice(0, 10), `${faces.length} faces`).toEqual([]);
    // Every source and keepsake kept its promise on some row: a card fired more than once.
    expect([...kept].filter(([, n]) => n === 0).map(([k]) => k)).toEqual([]);
  });

  it("the seam's words say the rule: a digger digs while the seam holds ore, and a fire after it is dug out does what the card does", () => {
    const seam = words.keywords?.["seam"] ?? "";
    expect(seam).toContain("while the seam holds ore");
    expect(seam).toContain("A fire after the seam is dug out does what the card does");
  });
});

// One foe, one column of a phone's page: his figure, what stands over his head, his health and the landing on him have one
// middle (phone/table.ts `columnsOf`), at every size of phone, in every fight, however many are owed and come with it.
// Regression (2026-12-24, the Last Park with five of them, somebody new, by thumb): the figures stood 70 px apart and what
// was theirs 83, so that signs hung over the next man, and one covered the head of the last boss.
// At a desk, what the debts of those who came for them ask.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { engine } from "../engine.tsx";
import { debtOn, asksSize } from "../asks.tsx";
import { overHigh, overWide, rowsApart } from "../does.tsx";
import { endsOn, overHead, pricesWorn, roomBeside } from "../fight.tsx";
import { Scrape } from "../land.tsx";
import { cornerSizes } from "../margins.ts";
import { nextAt } from "../next-in.tsx";
import { overRows } from "../phone/fight.tsx";
import type { FightLayout, SkateObs } from "../shape.tsx";
import { DRAWN_SHARE, FEET_DROP, FORMS_LAID, mechOf } from "../shape.tsx";
import { crestOf, encounterOf, foesLaid, layoutFor, overTo, placeIn } from "../table.tsx";

const SIZES = [[844, 390], [750, 340], [932, 430]] as const;
const GODS = ["spin", "flip", "hands", "grind"] as const;
type Enc = NonNullable<ReturnType<typeof encounterOf>>;
const boxAt = (w: number, h: number): DesignBox => { const b = boxOf({ w, h }, FORMS_LAID); if (!b.ok) throw new Error(`${w}x${h} draws no box`); return b.box; };

/** The turns of a fight she only rides through, with so many debts called in: everyone who can stand in it comes. */
function* turns(key: (typeof FIGHT_KEYS)[number], owed: number): Generator<{ readonly o: SkateObs; readonly enc: Enc }> {
  let s: GameState = fightOf(game, fight(key), STARTER, { seed: 1, hp: 999, act: Number(key[1]) as 1 | 2 | 3 | 4, difficulty: "hard", debt: (r) => ({ ...r, owed: GODS.slice(0, owed).map((god, i) => ({ id: i + 1, god, blessing: null, act: 1, from: "foe" as const })), nextId: 9 }) });
  const g = gameForRun(game, s.run);
  for (let i = 0; i < 9 && s.screen.screen === "encounter"; i++) {
    const o = engine.observe(s) as SkateObs;
    yield { o, enc: encounterOf(o)! };
    const legal = legalActions(g, s), on = legal.find((x) => x.key === "endTurn:ride") ?? legal.find((x) => x.action.t === "endTurn")!;
    const rode = step(g, s, on.action, { events: false });
    if (!rode.ok) throw new Error(`${key}: ${rode.rejected}`);
    s = rode.state;
    s = { ...s, run: { ...s.run, hp: 999 } };
  }
}

/** Each of them as he is drawn: where his figure stands, his head, and the sign over it. */
function drawn(l: FightLayout, o: SkateObs, enc: Enc, W: number) {
  const { costs, moves, lost, stops } = endsOn(o, enc, null, { theirs: false, line: null, ride: false, thing: false, foe: null }), standing = enc.enemies.filter((e) => e.hp > 0), laid = foesLaid(enc);
  const { does, rows } = overRows(l, standing.map((e) => ({ uid: e.uid as number, intent: overHead(e, enc, { costs, lost, moves }), over: costs.blows.get(e.uid as number), stops: stops.has(e.uid as number) })), W);
  return standing.map((e) => {
    const uid = e.uid as number, f = l.foes.find((x) => x.uid === uid)!, him = f.height * DRAWN_SHARE, sign = does.get(uid)!, x = rows.get(uid)!;
    const top = f.feet.y - FEET_DROP * him - him * crestOf(e.enemy as string) * (laid.find((x) => x.uid === uid)!.head ?? 1);
    return { name: e.enemy as string, f, him, head: { x: f.feet.x - him * 0.1, y: top + 2, w: him * 0.2, h: him * 0.16 }, sign: { x: x - sign.wide / 2, y: sign.foot - sign.high, w: sign.wide, h: sign.high }, middle: x };
  });
}
const meet = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }): boolean => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

describe("a foe's column on a phone", () => {
  it.each(SIZES)("has all that is his, and nothing of another's, in every fight at %d by %d", { timeout: 120_000 }, (w, h) => {
    const box = boxAt(w, h), wrong = new Set<string>();
    let crowds = 0;
    for (const key of FIGHT_KEYS) for (const owed of [0, 2, 4]) for (const { o, enc } of turns(key, owed)) {
      const l = layoutFor(box, enc), all = drawn(l, o, enc, box.size.w), here = `${key}, ${owed} owed, turn ${enc.turn}, ${all.length} standing`;
      crowds += all.length >= 4 ? 1 : 0;
      for (const [i, a] of all.entries()) {
        const mid = a.f.plate.x + a.f.plate.w / 2, who = `${here}: ${a.name} ${i + 1}`;
        if (Math.abs(mid - a.f.feet.x) > 1) wrong.add(`${who}'s health is ${Math.round(mid - a.f.feet.x)} off his feet`);
        for (const [j, b] of all.entries()) {
          if (a.sign.w > 0 && meet(a.sign, b.head)) wrong.add(`${who}'s sign lies on the head of ${b.name} ${j + 1}, ${Math.round(a.sign.y + a.sign.h - b.head.y)} px down it`);
          if (j !== i && a.sign.w > 0 && Math.abs(a.middle - b.f.feet.x) <= Math.abs(a.middle - a.f.feet.x)) wrong.add(`${who}'s sign stands ${Math.round(a.middle - a.f.feet.x)} from him and ${Math.round(a.middle - b.f.feet.x)} from ${b.name} ${j + 1}`);
          if (j > i && b.f.feet.x <= a.f.feet.x) wrong.add(`${who} stands behind ${b.name} ${j + 1}`);
          if (j > i && a.sign.w > 0 && b.sign.w > 0 && meet(a.sign, b.sign)) wrong.add(`${who}'s sign lies on that of ${b.name} ${j + 1}`);
        }
      }
    }
    expect([...wrong].slice(0, 20)).toEqual([]);
    expect(crowds).toBeGreaterThan(100);
  });

  // Regression (2026-12-24, the same fight at 750 by 340): what a landing would leave a Bailiff ran past the end of his bar and over the next one's health.
  it("has what a landing leaves him on his own bar, however short that is", () => {
    const f = 12, over: string[] = [];
    for (const wide of [43, 50, 60, 75, 96]) for (const max of [60, 200, 400]) for (let leaves = 1; leaves < max; leaves += 6) {
      const m = renderToStaticMarkup(<Scrape of={{ hp: max, max, leaves, falls: false, nth: 0, signs: [], up: null, would: false }} wide={wide} high={13} f={f} />), left = /;left:(-?[\d.]+)px;background/.exec(m);
      const ends = left === null ? 0 : Number(left[1]) + 6 + String(leaves).length * f * 0.52;
      if (ends > wide + 0.5) over.push(`${leaves} of ${max} on ${wide}: ends at ${ends}`);
    }
    expect(over.slice(0, 5)).toEqual([]);
  });
});

// Regression (2026-12-24, the last boss at a desk with four debts): nobody asked what a debt's price lay on. From two Bailiffs on
// the price of one lay on that of the next, on 634 of 1416 pages, and those of the ones still to come ran over the first foe.
describe("what the debts ask at a desk", () => {
  it("lies on nothing, over a Bailiff's head or beside her, in every fight at two sizes of window", { timeout: 120_000 }, () => {
    const boxes = [boxAt(1728, 934), boxAt(1024, 768)], wrong = new Set<string>();
    let worn = 0, beside = 0;
    for (const key of FIGHT_KEYS) for (const owed of [2, 4]) for (const { o, enc } of turns(key, owed)) for (const box of boxes) {
      const W = box.size.w, l = layoutFor(box, enc), mech = mechOf(o)!, { costs, moves, lost, stops } = endsOn(o, enc, null, { theirs: false, line: null, ride: false, thing: false, foe: null });
      const signs = enc.enemies.filter((e) => e.hp > 0).map((e) => { const uid = e.uid as number, f = l.foes.find((x) => x.uid === uid)!, is = [overHead(e, enc, { costs, lost, moves }), costs.blows.get(uid), stops.has(uid), 68, 42] as const; return { uid, x: f.intent.x, foot: f.intent.y, wide: overWide(...is) * l.u, high: overHigh(...is) * l.u }; });
      const rows = rowsApart(signs.map((s) => ({ ...s, high: 68 * l.u, from: 0, to: overTo(s.foot - 68 * l.u, box) })), W - 8, 8 * l.u), over = signs.map((s) => ({ ...s, x: rows.get(s.uid)! }));
      const at = pricesWorn(over, mech, l, placeIn(enc), nextAt(box, l.foes, mech.line), box), room = roomBeside(l, box), corner = cornerSizes(W, false);
      const prices = over.flatMap((s) => { const p = at.get(s.uid); if (p === undefined) return []; const { w, h } = asksSize(debtOn(mech, s.uid)!, 20); return [{ uid: s.uid, x: s.x + p.side - w / 2, y: s.foot - s.high - p.up - h, w, h }]; });
      const here = `${key}, ${owed} owed, turn ${enc.turn}, ${W} wide`;
      worn += prices.length;
      for (const [i, a] of prices.entries()) {
        if (a.x < 0 || a.x + a.w > W || a.y < 0 || meet(a, { x: corner.x, y: 0, w: W, h: corner.foot })) wrong.add(`${here}: ${a.uid}'s price is off the page or under its corner`);
        if (prices.some((b, j) => j > i && meet(a, b))) wrong.add(`${here}: ${a.uid}'s price lies on another`);
        if (over.some((s) => meet(a, { x: s.x - s.wide / 2, y: s.foot - s.high, w: s.wide, h: s.high }))) wrong.add(`${here}: ${a.uid}'s price lies on what somebody will do`);
      }
      for (const d of mech.debt.owed) if (d.ways.length > 0 && (d.stands === null || !at.has(d.stands))) {
        beside++;
        if (box === boxes[0] && asksSize(d, 17).w + 19 > room.to - room.from) wrong.add(`${here}: a price beside her reaches the first of them`);
      }
    }
    expect([...wrong].slice(0, 20)).toEqual([]);
    expect([worn > 1000, beside > 100]).toEqual([true, true]);
  });
});

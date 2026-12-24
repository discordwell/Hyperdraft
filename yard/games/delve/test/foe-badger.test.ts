// The Badger's rule (2026-12-24): at each notch of his health he digs in and sleeps and heals, and what wakes him makes
// him hit harder. Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { enemyId } from "../../../packages/core/src/index.ts";
import { BADGER } from "../content/act1/foes.ts";
import { game } from "../content/index.ts";
import { CRACKS, RISE } from "../content/statuses.ts";
import { ruleOf, saysOf } from "../mechanics/course/foes/index.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoeFight, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

const CLAW = 21, FULL = 400, NOTCH = FULL / BADGER.parts;
const { heals, sleeps, angrier } = BADGER;

/** Awake with this health of 400, a fight no card of these ends. */
const awake = (hp: number, row: Row, dug = 0): FoeFight => foeFight([{ key: "badger", full: FULL, hp }], row, { meadow: true, before: (es, c) => void (c.foes![es.enc.enemies[0]!.uid]!.own = { dug }) });
/** Asleep at the notch he dug in at last, `dug` of them so far. */
const asleep = (hp: number, row: Row, { dug = 1, turns = sleeps as number, rise = 0, cracks = 0, stilled = false } = {}): FoeFight =>
  foeFight([{ key: "badger", full: FULL, hp, move: "Sleep", ...(stilled ? { stilled: true as const } : {}) }], row, {
    meadow: true,
    before: (es, c) => {
      const e = es.enc.enemies[0]!;
      Object.assign(c.foes![e.uid]!, { own: { dug }, asleep: { heals, turns, woken: 0 } });
      Object.assign(e.statuses, { [RISE]: rise, ...(cracks === 0 ? {} : { [CRACKS]: cracks }) });
    },
  });

const turnOf = (f: FoeFight) => {
  const head = headOf(f)?.name, t = asShown(f);
  return { ...t, head, ...after(f, t.next) };
};
const after = (f: FoeFight, s: GameState) => {
  const e = read(s, game).enc.enemies[0]!;
  return { hp: e.hp, rise: e.statuses[RISE] ?? 0, me: stateOfFoe(s, f.foes[0]!, game)! };
};
const kinds = (t: { readonly signs: readonly { readonly kind: string }[] }) => t.signs.map((s) => s.kind);

describe("The Badger", () => {
  it("strikes while he is over his first notch", () => {
    const t = turnOf(awake(FULL, ["pick"]));
    expect([t.head, t.lost, kinds(t), t.me.asleep]).toEqual(["Claw", CLAW, [], undefined]);
  });

  // 2026-12-24, as asked: "He digs in after his blow and not in place of it". With the blow left out each notch she passed saved her one.
  it("strikes when her Work brings him down to a notch as he would have, and then digs in, which is said before the Work", () => {
    const f = awake(3 * NOTCH + 1, ["pick"]), t = turnOf(f), over = awake(FULL, ["pick"]);
    expect([t.head, t.lost, kinds(t)]).toEqual(["Claw", turnOf(over).lost, ["beds"]]);
    expect(t.me.asleep).toEqual({ heals, turns: sleeps, woken: CLAW + angrier });
    expect(kinds(turnOf(awake(3 * NOTCH + 1, [])))).toEqual([]);
  });

  it("asleep and left alone heals each turn, strikes nobody, and is up by himself no angrier", () => {
    let f = asleep(2 * NOTCH + 20, ["wall"]);
    for (let left = sleeps - 1; left >= 0; left--) {
      const was = after(f, f.s).hp, t = turnOf(f);
      expect([t.head, t.lost, t.hp - was, t.me.asleep?.turns]).toEqual(["Sleep", 0, heals, left === 0 ? undefined : left]);
      f = nextTurn(f, t.next, left === 0 ? [] : [...Array.from({ length: sleeps - left }, () => null), "cairn"]);
    }
    // The walls laid meanwhile meet the blow he wakes with.
    expect([headOf(f)?.name, after(f, f.s).rise]).toEqual(["Claw", 0]);
  });

  it.each([["a hit", ["pick"]], ["ore dug", [null, null, null, "pick"]]] as const)("is woken by %s, and strikes that same turn for what stood on him", (_, row) => {
    const f = asleep(2 * NOTCH + 60, row as Row), said = stateOfFoe(f.s, f.foes[0]!, game)!.asleep!.woken, t = turnOf(f);
    expect(said).toBe(CLAW + angrier);
    expect([t.head, t.lost, kinds(t), t.rise, t.me.asleep]).toEqual(["Claw", said, ["wakes"], angrier, undefined]);
    expect(t.signs[0]).toMatchObject({ on: { card: f.uids.find((u) => u !== null) }, n: angrier });
  });

  it("sleeps on through what makes no noise and does not hit, and through Cracks", () => {
    const t = turnOf(asleep(2 * NOTCH + 60, ["wall", "brace", "cairn"], { cracks: 7 }));
    expect([t.head, kinds(t), t.hp, t.rise]).toEqual(["Sleep", [], 2 * NOTCH + 60 - 7 + heals, 0]);
  });

  it("woken by a Work that takes him past the next notch strikes, and then digs in again", () => {
    const t = turnOf(asleep(2 * NOTCH + 1, ["pick"], { rise: angrier }));
    expect([t.head, t.lost, kinds(t), t.me.own, t.me.asleep?.woken]).toEqual(["Claw", CLAW + 2 * angrier, ["wakes", "beds"], { dug: 2 }, CLAW + 3 * angrier]);
  });

  // Healed back over the second notch by the first sleep, he goes down there once she has brought him to it again.
  it.each([["still below the second as he is up digs in again, with a blow between", 2 * NOTCH - heals * sleeps - 5, "beds"], ["healed back over the second strikes on", 2 * NOTCH - 5, undefined]] as const)("down past two notches at once and %s", (_, hp, then) => {
    let f = awake(hp, ["wall"]);
    const seen: (readonly (string | undefined)[])[] = [];
    for (let i = 0; i < sleeps + 2; i++) {
      const t = turnOf(f);
      seen.push([t.head, ...kinds(t)]);
      f = nextTurn(f, t.next, []);
    }
    const rest = Array.from({ length: sleeps }, (_, i) => ["Sleep", ...(i === sleeps - 1 ? ["up"] : [])]);
    expect(seen).toEqual([["Claw", "beds"], ...rest, ["Claw", ...(then === undefined ? [] : [then])]]);
  });

  it("goes down once at each notch, though he has healed back over it", () => {
    const t = turnOf(awake(3 * NOTCH + 1, ["pick"], 1));
    expect([t.head, kinds(t)]).toEqual(["Claw", []]);
    expect(turnOf(awake(1, ["wall"], BADGER.parts - 1)).head).toBe("Claw");
  });

  it("sleeps on, and no longer or shorter, when he loses his move; a hit still wakes him", () => {
    const t = turnOf(asleep(2 * NOTCH + 60, ["wall"], { stilled: true }));
    expect([t.lost, t.hp, t.me.asleep?.turns]).toEqual([0, 2 * NOTCH + 60, sleeps]);
    expect(turnOf(asleep(2 * NOTCH + 60, ["pick"], { stilled: true }))).toMatchObject({ lost: 0, rise: angrier });
  });

  it("goes on in a fight saved before he struck at a notch: digging in he strikes, and asleep he sleeps", () => {
    expect(game.content.enemies[enemyId("delve_badger")]!.pattern.actions.map((a) => [a.id, a.name])).toEqual([["badger_1", "Claw"], ["badger_2", "Claw"], ["badger_3", "Sleep"]]);
  });

  it("says so", () => {
    expect(turnOf(awake(3 * NOTCH + 1, ["pick"])).said).toEqual(["The Badger digs in and falls asleep."]);
    expect(turnOf(asleep(2 * NOTCH + 60, ["pick"])).said).toEqual(["The Badger is woken by Pick, and hits 4 harder from now on."]);
    expect(turnOf(asleep(2 * NOTCH + 60, [], { turns: 1 })).said).toEqual(["The Badger has slept enough and is up."]);
    expect(saysOf("delve_badger", true)).toBe(saysOf("delve_badger", false));
    expect(ruleOf("delve_badger")).toHaveLength(5);
  });
});

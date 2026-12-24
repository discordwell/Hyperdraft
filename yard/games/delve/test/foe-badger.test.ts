// The Badger's rule (2026-12-24): at each notch of his health he digs in and sleeps and heals, and what wakes him makes
// him hit harder. Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { enemyId } from "../../../packages/core/src/index.ts";
import { BADGER } from "../content/act1/foes.ts";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import { ruleOf, saysOf } from "../mechanics/course/foes/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoeFight, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

const CLAW = 18, FULL = 400, NOTCH = FULL / BADGER.parts;
const { heals, sleeps, angrier } = BADGER, of = NOISE_TUNING.mark;
/** What he comes up for, woken after so many whole turns of the `nth` time he digs in: 2026-12-24, as asked. */
const WOKEN = [[13, 8, 3], [17, 12, 7], [21, 16, 11]] as const;
const woken = (nth: 1 | 2 | 3, slept: 0 | 1 | 2 = 0): number => WOKEN[nth - 1]![slept];

/** Awake with this health of 400, a fight no card of these ends. */
const awake = (hp: number, row: Row, dug = 0): FoeFight => foeFight([{ key: "badger", full: FULL, hp }], row, { meadow: true, before: (es, c) => void (c.foes![es.enc.enemies[0]!.uid]!.own = { dug }) });
/** Asleep at the notch he dug in at last, `dug` of them so far, with this much noise heard since. */
const asleep = (hp: number, row: Row, { dug = 1, turns = sleeps as number, woken = 0, cracks = 0, stilled = false, heard = 0 } = {}): FoeFight =>
  foeFight([{ key: "badger", full: FULL, hp, move: "Sleep", ...(stilled ? { stilled: true as const } : {}) }], row, {
    meadow: true,
    before: (es, c) => {
      const e = es.enc.enemies[0]!;
      Object.assign(c.foes![e.uid]!, { own: { dug }, asleep: { heals, turns, woken: 0, heard, of }, ...(woken === 0 ? {} : { n: woken }) });
      if (cracks > 0) Object.assign(e.statuses, { [CRACKS]: cracks });
    },
  });

const turnOf = (f: FoeFight) => {
  const head = headOf(f)?.name, t = asShown(f);
  return { ...t, head, ...after(f, t.next) };
};
const after = (f: FoeFight, s: GameState) => {
  const e = read(s, game).enc.enemies[0]!;
  const me = stateOfFoe(s, f.foes[0]!, game)!;
  return { hp: e.hp, woken: me.n ?? 0, me };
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
    expect(t.me.asleep).toEqual({ heals, turns: sleeps, woken: woken(1), heard: 0, of });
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
    expect([headOf(f)?.name, after(f, f.s).woken]).toEqual(["Claw", 0]);
  });

  it.each([["a hit", ["pick"], []], ["the mark's noise in one Work", [null, null, "mattock"], ["stirs"]]] as const)("is woken by %s, and strikes that same turn for what stood on him", (_, row, heard) => {
    const f = asleep(2 * NOTCH + 60, row as Row), said = stateOfFoe(f.s, f.foes[0]!, game)!.asleep!.woken, t = turnOf(f);
    expect(said).toBe(woken(1));
    expect([t.head, t.lost, kinds(t), t.woken, t.me.asleep]).toEqual(["Burst Up", said, [...heard, "wakes", "tunnels"], 1, undefined]);
    const at = f.uids.findIndex((u) => u !== null);
    expect(t.signs.slice(heard.length)).toMatchObject([{ on: { card: f.uids[at] }, n: angrier }, { on: { block: at }, n: said }]);
  });

  // 2026-12-24, as asked: "The noise of her Works wakes him when it has reached 3 since he dug in, whoever makes it: ore, a
  // ring, what stands." While any noise woke him, a Fold that stood did it in every Work, and he slept on in no turn of hers.
  it("hears a thing that rings where it stands, 1 more each Work, and is up in the third by it, at its own block", () => {
    let f = asleep(2 * NOTCH + 60, [null, { stands: "fold" }]);
    const fold = f.uids[1], seen = [1, 2, 3].map(() => {
      const t = turnOf(f), row = [t.me.asleep?.heard, t.head, t.signs.map((s) => [s.kind, s.on, s.n])];
      f = nextTurn(f, t.next, []);
      return row;
    });
    const stirs = (n: number) => ["stirs", { foe: f.foes[0] }, n];
    expect(seen.slice(0, 2)).toEqual([[1, "Sleep", [stirs(1)]], [2, "Sleep", [stirs(2)]]]);
    expect(seen[2]).toEqual([undefined, "Burst Up", [stirs(3), ["wakes", { card: fold }, angrier], ["tunnels", { block: 1 }, woken(1, 2)]]]);
  });

  it("adds ore dug to what he has heard, and counts from nothing each time he digs in", () => {
    const pick = [null, null, null, "pick"] as const;
    expect(turnOf(asleep(2 * NOTCH + 60, pick)).me.asleep?.heard).toBe(2);
    expect(turnOf(asleep(2 * NOTCH + 60, pick, { heard: 1 })).head).toBe("Burst Up");
    // Woken by a hit past the next notch, he is down again with nothing heard.
    expect(turnOf(asleep(2 * NOTCH + 1, ["pick"], { heard: 2 })).me.asleep?.heard).toBe(0);
  });

  // 2026-12-24, as asked: "13, 8, 3; 17, 12, 7; 21, 16, 11", and "his 4 harder for good stays in the Claw only (18, 22, 26, 30)".
  it("comes up weaker the longer he has slept, however often he was woken before, and his Claw is harder for each waking", () => {
    for (const nth of [1, 2, 3] as const)
      for (const slept of [0, 1, 2] as const)
        for (const before of [0, nth - 1]) {
          const f = asleep(60, ["pick"], { dug: nth, turns: sleeps - slept, woken: before });
          expect([stateOfFoe(f.s, f.foes[0]!, game)!.asleep!.woken, turnOf(f).lost], `${nth} ${slept} ${before}`).toEqual([woken(nth, slept), woken(nth, slept)]);
        }
    const f = asleep(2 * NOTCH + 60, ["pick"], { woken: 1 }), then = nextTurn(f, turnOf(f).next, []);
    expect([headOf(then)?.name, turnOf(then).lost]).toEqual(["Claw", CLAW + 2 * angrier]);
  });

  // 2026-12-24, as asked: "When he is woken he comes up from below, past her walls. Guard still meets it". A wall took the
  // whole of his Claw, so nobody was afraid of the blow that comes for waking him.
  it("comes up past her walls as he is woken, and Guard meets it; his Claw a turn later meets the wall", () => {
    const wall = { stands: { kind: "wall", health: 40 } } as const, row = [wall, null, "pick"] as const;
    const f = asleep(2 * NOTCH + 60, row), bare = turnOf(f), guarded = turnOf(asleep(2 * NOTCH + 60, [wall, "brace", "pick"]));
    expect(bare.lost).toBe(woken(1));
    expect(guarded.lost).toBeLessThan(bare.lost);
    const then = nextTurn(f, bare.next, []);
    expect([headOf(then)?.name, turnOf(then).lost]).toEqual(["Claw", 0]);
  });

  it("woken once he has slept through his turn, comes up in his next one, that turn's sleep off his blow", () => {
    const f = asleep(2 * NOTCH + 60, [{ stands: { kind: "wall", health: 40 } }, "getbehind"]), t = turnOf(f), then = nextTurn(f, t.next, []);
    expect([t.head, t.lost, kinds(t)]).toEqual(["Sleep", 0, ["wakes"]]);
    expect([headOf(then)?.name, turnOf(then).lost]).toEqual(["Burst Up", woken(1, 1)]);
  });

  it("sleeps on through what makes no noise and does not hit, and through Cracks", () => {
    const t = turnOf(asleep(2 * NOTCH + 60, ["wall", "brace", "cairn"], { cracks: 7 }));
    expect([t.head, kinds(t), t.hp, t.woken]).toEqual(["Sleep", [], 2 * NOTCH + 60 - 7 + heals, 0]);
  });

  it("woken by a Work that takes him past the next notch strikes, and then digs in again", () => {
    const t = turnOf(asleep(2 * NOTCH + 1, ["pick"], { woken: 1 }));
    expect([t.head, t.lost, kinds(t), t.me.own, t.me.asleep?.woken]).toEqual(["Burst Up", woken(1), ["wakes", "tunnels", "beds"], { dug: 2 }, woken(2)]);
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

  it("sleeps on, and no longer or shorter, when he loses his move; a hit still wakes him, and he comes up a turn later", () => {
    const t = turnOf(asleep(2 * NOTCH + 60, ["wall"], { stilled: true }));
    expect([t.lost, t.hp, t.me.asleep?.turns]).toEqual([0, 2 * NOTCH + 60, sleeps]);
    const f = asleep(2 * NOTCH + 60, ["pick"], { stilled: true }), hit = turnOf(f);
    expect(hit).toMatchObject({ lost: 0, woken: 1 });
    expect(headOf(nextTurn(f, hit.next, []))?.name).toBe("Burst Up");
    expect(turnOf(asleep(2 * NOTCH + 60, ["fold"], { stilled: true })).me.asleep?.heard).toBe(1);
  });

  it("goes on in a fight saved before he struck at a notch: digging in he strikes, and asleep he sleeps", () => {
    expect(game.content.enemies[enemyId("delve_badger")]!.pattern.actions.map((a) => [a.id, a.name])).toEqual([["badger_1", "Claw"], ["badger_2", "Claw"], ["badger_3", "Sleep"], ["badger_4", "Burst Up"]]);
  });

  it("says so", () => {
    expect(turnOf(awake(3 * NOTCH + 1, ["pick"])).said).toEqual(["The Badger digs in and falls asleep."]);
    expect(turnOf(asleep(2 * NOTCH + 60, ["pick"])).said).toEqual(["The Badger is woken by Pick, and his Claw hits 4 harder from now on.", "The Badger comes up from below at block 1 for 13, past your walls."]);
    expect(turnOf(asleep(2 * NOTCH + 60, ["fold"])).said).toEqual(["The Badger has heard 1 of 3 noise."]);
    expect(saysOf("delve_badger", false)).toContain("Any hit wakes him, and so does 3 noise.");
    expect(turnOf(asleep(2 * NOTCH + 60, [], { turns: 1 })).said).toEqual(["The Badger has slept enough and is up."]);
    expect(saysOf("delve_badger", true)).toBe(saysOf("delve_badger", false));
    expect(ruleOf("delve_badger")).toHaveLength(7);
  });
});

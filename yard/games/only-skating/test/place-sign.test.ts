// The sign of every place (mechanics/line/spots*.ts `sign`; docs/yard/only-skating/signs.md): few enough pictures to be
// taken in, the same on the map as in the fight as it opens, and each number on it what the engine then does.
//   node_modules/.bin/vitest run games/only-skating/test/place-sign.test.ts

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { KINDS } from "../mechanics/types.ts";
import type { Kind, SpotDoes, SpotFigure } from "../mechanics/types.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { landCosts, spotKeys, spotSign, targetNow } from "../mechanics/line/spots.ts";
import { edit, endTurn, lineIn, play, read } from "./helpers/fight.ts";
import { spotFight, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const signIn = (s: GameState): SpotFigure => viewOf(s).spot.trick!.sign;
const mark = (f: SpotFigure, does: SpotDoes): string | undefined => f.marks.find((m) => m.does === does)?.n;
/** With these cards of her deck alone in the hand, by their names, and enough energy for them; and with the one card, wherever it lies. */
const holding = (s: GameState, keys: readonly string[]): GameState =>
  edit(game, s, (es) => {
    es.enc.player.energy = 9;
    const uids = Object.keys(es.run.deck).map((x) => Number(x) as CardUid);
    held(es, keys.map((k) => uids.find((u) => (es.run.deck[u]!.card as string) === k)!));
  });
const again = (s: GameState, uid: CardUid): GameState => edit(game, s, (es) => (void (es.enc.player.energy = 9), held(es, [uid])));
const held = (es: EncSim, uids: readonly CardUid[]): void => {
  const p = es.enc.piles, rest = [...p.unseen, ...p.window, ...p.discard, ...p.hand.map((h) => h.uid)].filter((u) => !uids.includes(u));
  Object.assign(p, { hand: uids.map((uid) => ({ uid, paired: false })), window: [], unseen: [], discard: rest });
};
const uidsIn = (s: GameState): readonly CardUid[] => read(game, s).enc.piles.hand.map((h) => h.uid);
const least = (n: number): string => `\u2212${n}`;

describe("a place's sign", () => {
  it("has a thing, a number at most, and no more than four pictures with what it pays", () => {
    for (const key of spotKeys())
      for (const hard of [true, false]) {
        const { thing, figure, pays } = spotSign(key, hard)!;
        expect(thing, key).not.toBe("");
        expect(1 + figure.marks.length + (pays.some((p) => p.pays !== "here" || p.mark !== undefined) ? 1 : 0), key).toBeLessThanOrEqual(4);
        expect(new Set(figure.marks.map((m) => m.does)).size, key).toBe(figure.marks.length);
        expect((figure.n ?? "").length, key).toBeLessThanOrEqual(8);
        // A sign that is its thing alone pays something, or has its prices on tags, or the thing is all there is to say.
        expect(figure.n !== undefined || figure.marks.length > 0 || figure.tags !== undefined || figure.priced !== undefined || pays.length > 0, key).toBe(true);
      }
  });

  // The owner, 2026-12-23: one or two plain sentences under the pointer, and the wiki has the rest.
  it("is explained in two sentences at most, that stand beside its own", () => {
    for (const key of spotKeys())
      for (const hard of [true, false]) {
        const { rule, says, sign } = viewOf(spotFight(key, { difficulty: hard ? "hard" : "regular" })).spot.trick!, tag = sign.priced;
        // A price tag says its own under the pointer, and where a place has nothing else the tag speaks for it.
        for (const x of [rule, ...(tag === undefined ? [] : [`${tag.rule} ${tag.says}`])]) {
          expect(x.split(/[.!?](?:\s|$)/).filter((y) => y !== "").length, `${key}: ${x}`).toBeLessThanOrEqual(2);
          expect(x.length, `${key}: ${x}`).toBeLessThanOrEqual(160);
        }
        expect(rule === says && tag === undefined, key).toBe(false);
      }
  });

  // What hangs on her run (the kind she does most, her best landing, the cards of the last fight) is not on the map; and
  // the Lord's floor is clean as his fight opens, where the map says what one mark does, and in his Deep End she begins on
  // the first step, where the map has the next three.
  const HERS: ReadonlySet<string> = new Set(["a1-poster", "a3-famous", "a3-first-brooms", "a3-first-play", "a4-park", "a3-rewrite", "a3-boss", "a3-deep"]);
  // In a fight whoever it counts stands there, or wears the number: the map has to say it, where nobody does.
  const STANDS_THERE: ReadonlySet<string> = new Set(["a1-first-boots", "a1-first-shrine", "a1-sacks", "a1-under-robe", "a1-under-last", "a1-boss", "a2-ring", "a2-plank", "a3-collection"]);
  it("says on the map what it says as the fight opens", () => {
    for (const key of spotKeys()) {
      if (HERS.has(key)) continue;
      const opens = signIn(spotFight(key)), map = spotSign(key, true)!.figure;
      expect([key, opens.n], key).toEqual([key, STANDS_THERE.has(key) ? undefined : map.n]);
      expect([key, opens.marks.map((m) => m.does)], key).toEqual([key, map.marks.map((m) => m.does)]);
    }
  });

  // The price on the sign is the landing's: a place's price that hangs on the line moves with every card.
  it("shows what a landing here costs her, whatever is on the line", () => {
    const line = (n: number, kind: Kind): readonly (readonly [number, Kind])[] => Array.from({ length: n }, () => [3, kind] as const);
    for (const key of ["a3-ledges", "a3-seen", "a3-famous", "a2-seal", "a3-blind", "a2-first-scouts"])
      for (const n of [1, 3, 5, 6, 8])
        for (const kind of KINDS) {
          const s = tricksFor(unhurt(spotFight(key)), line(n, kind));
          const es = read(game, s), l = lineIn(game, s);
          const takes = landCosts(es, l, landingOf(es, l, es.enc.enemies[0]!.uid as number))?.n ?? 0;
          const says = mark(signIn(s), "costs");
          if (takes > 0) expect([key, n, kind, says]).toEqual([key, n, kind, least(takes)]);
        }
    // Regression (somebody new to it, 2026-12-25): with a plain card alone in the line the Plaza's sign said the price of one trick, and the landing took six times that.
    const plain = holding(unhurt(spotFight("a3-ledges")), ["ollie"]), s = play(game, plain, uidsIn(plain)[0]!).state;
    const es = read(game, s), l = lineIn(game, s);
    expect(mark(signIn(s), "costs")).toBe(least(landCosts(es, l, landingOf(es, l, es.enc.enemies[0]!.uid as number))!.n));
  });

  it("shows what comes down on them: a bell, the pots, whoever has hold of her", () => {
    const bells = tricksFor(unhurt(spotFight("a1-bells")), [[1, "flip"]]);
    const under = read(game, bells).enc.enemies[0]!, on = read(game, bells).enc.enemies[1]!.uid as number;
    const left = read(game, endTurn(game, bells, `land:${on}`).state).enc.enemies.find((e) => e.uid === under.uid);
    expect(under.hp + under.block - (left === undefined ? 0 : left.hp + left.block)).toBe(Math.min(under.hp + under.block, Number(mark(signIn(bells), "strikes"))));

    const pots = tricksFor(unhurt(spotFight("a2-pots")), [[20, "flip"], [9, "grind"]]);
    const es = read(game, pots), l = lineIn(game, pots);
    expect(mark(signIn(pots), "strikes")).toBe(`${landingOf(es, l, null, targetNow(es, l)).deals}`);

    const drag = tricksFor(unhurt(spotFight("a2-first-scouts")), [[20, "flip"]]);
    const him = read(game, drag).enc.enemies[0]!, then = read(game, endTurn(game, drag).state).enc.enemies.find((e) => e.uid === him.uid)!;
    expect(him.hp - then.hp).toBe(Number(mark(signIn(drag), "strikes")));
  });

  // Regression (played by thumb, 2026-12-24): the Wrights' Shrine said 3/3 beside 25 coin for a line that began with a spin and
  // ended with a hand trick, and the landing paid nothing.
  it("is full where the landing then does what the place asks, and nowhere else", () => {
    const full = new Map<string, number>(), short = new Set<string>();
    const lines: (readonly (readonly [number, Kind])[])[] = [];
    // Every line of up to four tricks by its kinds, worth more each time or all the same, and longer ones of a kind and in turn.
    const kinds = (n: number): readonly (readonly Kind[])[] => (n === 0 ? [[]] : kinds(n - 1).flatMap((line) => KINDS.map((k) => [...line, k])));
    for (const n of [1, 2, 3, 4]) for (const line of kinds(n)) for (const up of [0, 3]) lines.push(line.map((k, i) => [4 + up * i, k] as const));
    for (const n of [5, 6, 7]) for (const every of [1, 4]) lines.push(Array.from({ length: n }, (_, i) => [4, KINDS[(i % every) % 4]!] as const));
    for (const key of spotKeys()) {
      const fight = unhurt(spotFight(key));
      if (!/^\d+\/\d+$/.test(signIn(fight).n ?? "")) continue;
      for (const ridden of key === "a2-bowl" ? [0, 1, 2, 3] : [0])
        for (const line of lines) {
          const s = edit(game, tricksFor(fight, line), (es) => void (lineIn(game, es.state).ridden = ridden)), trick = viewOf(s).spot.trick!, count = /^(\d+)\/(\d+)$/.exec(trick.sign.n ?? "");
          // Where the place does it by itself nothing is asked of her: what is counted there is a turn's tricks, or the cards.
          if (count === null || trick.here === "place") continue;
          const es = read(game, s), l = lineIn(game, s), said = `${key}, ${line.map(([n, k]) => `${k} ${n}`).join(", ")}, ${ridden} ridden: ${trick.sign.n}`;
          const does = es.enc.enemies.map((e) => landingOf(es, l, e.uid as number)).some((x) => x.trick !== undefined && x.trick.step !== true);
          if (count[1] === count[2]) {
            expect(does, said).toBe(true);
            expect(trick.sign.bad, said).not.toBe(true);
            full.set(key, (full.get(key) ?? 0) + 1);
          } else {
            short.add(key);
            // Until she lands there each ride up pays more, and the first pays already.
            if (key !== "a2-bowl") expect(does, said).toBe(false);
          }
        }
    }
    expect([...full.keys()].sort()).toEqual(["a1-hung", "a1-pilgrims", "a2-air", "a2-bowl", "a2-larder", "a3-first-play", "a3-ledges"]);
    expect(short.size).toBeGreaterThanOrEqual(full.size);
  });

  it("counts as she plays: what is left, and how far", () => {
    const flight = tricksFor(unhurt(spotFight("a1-knees")), [[7, "flip"]]);
    expect(signIn(flight).n).toBe("0/3");
    const on = endTurn(game, flight, `land:${read(game, flight).enc.enemies[0]!.uid as number}`).state;
    expect(signIn(on).n).toBe(`>${viewOf(on).spot.trick!.on[0]}`);
    expect(signIn(tricksFor(spotFight("a1-hung"), [[2, "spin"], [2, "flip"]])).n).toBe("2/3");
    const wrong = viewOf(tricksFor(spotFight("a1-hung"), [[2, "spin"], [2, "flip"], [2, "hands"]])).spot.trick!;
    expect([wrong.sign.n, wrong.sign.kind, wrong.sign.bad, wrong.note]).toEqual(["2/3", "spin", true, "it starts with a spin, so it has to end with one"]);
    const hush = signIn(edit(game, spotFight("a1-under-hush"), (es) => void (lineIn(game, es.state).tricksThisTurn = 2)));
    expect([hush.n, hush.bad]).toEqual(["2/3", true]);
  });

  // Regression (somebody new to it, 2026-12-24): "While both stand, land four tricks, each worth more", and an Ollie laid among
  // them was counted for one; the Holy Stair said =1 and the Bell Tower 3 whatever lay in the line.
  it("moves with every trick where the place counts them, and the card that would not count says so in the hand", () => {
    const counting: string[] = [];
    for (const key of spotKeys()) {
      const s = holding(spotFight(key), ["ollie_flip", "ollie"]), [flip, ollie] = uidsIn(s), { skipped } = viewOf(s);
      const n = (x: GameState): string => { const { n = "", bad = false } = viewOf(x).spot.trick?.sign ?? {}; return `${n}${bad ? " in red" : ""}`; };
      const [opens, trick, plain] = [n(s), n(play(game, s, flip!).state), n(play(game, s, ollie!).state)];
      expect(skipped[String(flip)], key).toBeUndefined();
      if (skipped[String(ollie)] === undefined) continue;
      counting.push(key);
      expect(skipped[String(ollie)], key).toMatch(/^A plain card is no trick/);
      expect(plain, key).toBe(opens);
      // At More Attendants the first trick is one of the two they would take, and there it says one.
      expect(trick, key).not.toBe(opens);
    }
    expect(counting.length).toBeGreaterThan(0);
  });

  it("starts its count of rising tricks again at one that is worth no more, and says so of it before it is laid", () => {
    const line = (...worth: readonly number[]): GameState => holding(tricksFor(spotFight("a2-air"), worth.map((n) => [n, "flip"] as const)), ["ollie_flip"]);
    const up = line(2, 4), low = line(2, 4, 30), [flip] = uidsIn(up), then = play(game, low, flip!).state, five = viewOf(then).cards.at(-1)!.points;
    expect([up, low, then, line(2, 4, 3)].map((s) => signIn(s).n)).toEqual(["2/4", "3/4", "1/4", "1/4"]);
    expect([up, low].map((s) => viewOf(s).skipped[String(flip)])).toEqual([undefined, `It's worth ${five}, no more than your last trick's 30: the count starts again.`]);
    // Four up are four up, whatever is laid after them.
    expect(signIn(line(2, 4, 9, 10, 1)).n).toBe("4/4");
  });

  // Regression (2026-12-25): a trick done a third and a fourth time, with no symbol left on it, was still two of the Plaza's six.
  it("counts no card that is done so often that no symbol of it is left", () => {
    let s = holding(spotFight("a3-ledges"), ["ollie_flip"]);
    const [flip] = uidsIn(s), said: [string | undefined, boolean][] = [];
    for (let i = 0; i < 4; i++) {
      s = play(game, again(s, flip!), flip!).state;
      said.push([signIn(s).n, viewOf(again(s, flip!)).skipped[String(flip)] !== undefined]);
    }
    expect(said).toEqual([["1/6", false], ["2/6", true], ["2/6", true], ["2/6", true]]);
  });
});

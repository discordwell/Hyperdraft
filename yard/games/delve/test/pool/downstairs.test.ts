// See You Downstairs (2026-12-24): the front foe leaves the fight down a hole and stands in the next one from its first turn,
// as himself, with a part of his full health. Every turn is held to what the page was given before it (`asShown`).

import { describe, expect, it } from "vitest";
import type { EncSim, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, gameForRun, newRun, observe, relicId, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { rowView, rowWords } from "../../mechanics/course/data.ts";
import { fitsBeside, rowProblem } from "../../mechanics/course/row.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { NoiseFight, NoiseView } from "../../mechanics/noise/index.ts";
import { LEAF_PRICES, RISE, nextView, noise as noiseModule, noiseOre, sendAhead } from "../../mechanics/noise/index.ts";
import type { NoiseRun } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { courseIn, edit, flat, read, work } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn, press } from "../helpers/foe-fight.ts";

const HOLE: Thing = "downstairs";
const hole = (tier: number): Thing => ({ kind: "downstairs", tier });
const STRIKES: FoePut = { key: "noonman", move: "Strike", hp: 30, full: 47 };
const WOLF: FoePut = { key: "wolf", hp: 20, full: 21 };
const fight = (row: Row, foes: readonly FoePut[] = [STRIKES, WOLF], opts: Parameters<typeof foeFight>[2] = {}): FoeFight => foeFight(foes, row, { lit: true, ...opts });
const line = (s: GameState) => read(s, game).enc.enemies.map((e) => ({ uid: e.uid as number, kind: e.enemy as string, hp: e.hp, max: e.maxHp }));
const noise = (s: GameState): NoiseFight => read(s, game).enc.mech![NOISE] as unknown as NoiseFight;
const noiseOf = (es: EncSim): NoiseFight => es.enc.mech![NOISE] as unknown as NoiseFight;
const runOf = (s: GameState): NoiseRun => s.run.mech![NOISE] as unknown as NoiseRun;
const seen = (s: GameState): NoiseView => ((o) => (o.screen.view === "encounter" ? (o.screen.mech![NOISE] as unknown as NoiseView) : (null as never)))(observe(game, s));
const won = (s: GameState): boolean => s.screen.screen !== "encounter";
/** The next fight of the run a won one left, the `n`th room of the pack. */
function on(s0: GameState, n: number): GameState {
  const s: GameState = { ...cloneState(s0), screen: { screen: "board" } };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: fightId(n), soured: false, street: null });
  return s;
}
/** Only the front foe is left of the room, and no wave comes. */
const alone = (es: EncSim): void => {
  es.enc.enemies.splice(1);
  es.enc.waves.splice(0);
};
const riseOf = (es: EncSim, uid: number): number => (es.enc.enemies.find((e) => e.uid === uid)!.statuses as Readonly<Record<string, number>>)[RISE] ?? 0;

describe("See You Downstairs", () => {
  it("says who goes, when she meets it again and what is left of it, at every level", () => {
    expect([1, 2, 3, 4].map((tier) => cardText(game, game.content.cards[kindId("downstairs")]!, tier))).toEqual(
      ["full health", "half its health", "a third of its health", "a quarter of its health"].map((left) => `The front foe drops down a hole. You meet it again in your next fight, at ${left}. Once a fight. Takes 2 blocks.`),
    );
  });

  it("takes the front foe out of this fight, felled by nobody, and the fight goes on without him", () => {
    const f = fight([HOLE, null, null, null]), t = asShown(f);
    expect(line(t.next).map((e) => e.uid)).toEqual([f.foes[1]]);
    const { enc } = read(t.next, game);
    expect([enc.defeated.map((d) => d.left), courseIn(t.next, game).felled, enc.piles.exhausted.length]).toEqual([[true], undefined, 1]);
    expect(seen(t.next).down).toMatchObject([{ kind: "delve_noonman", hp: 47, rise: 0 }]);
    const told = flat(work(f.s, f.payload, game).events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "dropped" ? [[e.n, e.about?.foe, e.about?.card, e.about?.block]] : []));
    expect(told).toEqual([[47, f.foes[0], f.uids[0], 0]]);
  });

  it("wins a room it leaves empty, and he stands in front in the next one from its first turn, with his part of his health", () => {
    const plain = on(press(fight([{ kind: "sledge", tier: 4 }], [{ ...WOLF, hp: 1 }])).next, 2), own = line(plain).map((e) => e.kind), sleeper = seen(plain).next;
    expect(sleeper).not.toBeNull();
    for (const [tier, left] of [[1, 47], [2, 24], [3, 16], [4, 12]] as const) {
      const last = press(fight([hole(tier), null, null, null], [STRIKES])).next;
      expect([won(last), last.screen.screen, nextView(game, last.run)]).toMatchObject([true, "reward", [{ kind: "delve_noonman", hp: left }]]);
      const s = on(last, 2), [him, ...rest] = line(s);
      expect([him, rest.map((e) => e.kind)]).toMatchObject([{ kind: "delve_noonman", hp: left, max: 47 }, own]);
      // He is just in: he sits out this turn's foes' turn. Who sleeps there sleeps on beside him, and he waits no more.
      expect(read(s, game).enc.enemies[0]!.justIn).toBe(true);
      expect([seen(s).next, seen(s).told, noise(s).below]).toEqual([sleeper, [], undefined]);
    }
  });

  it("stands beside who sleeps there: the noise wakes that one, a bone turns that one and not him, and he alone keeps the room from being won", () => {
    const s = edit(on(press(fight([HOLE, null, null, null], [STRIKES])).next, 2), alone, game), him = line(s)[0]!.uid, f = { game, s, payload: "", uids: [], foes: [] }, sleeper = seen(s).next!;
    const loud = asShown(nextTurn(f, edit(s, (es) => void (noiseOf(es).heard += 200), game), ["cavein", null, null, null])).next;
    expect([line(loud).map((e) => e.uid === him), seen(loud).next]).toEqual([[false, true], null]);
    const t = asShown(nextTurn(f, s, ["bone", null, null, null])).next;
    expect([line(t).map((e) => e.uid === him), line(t)[1]!.max, seen(t).bone!.foes]).toEqual([[true, false], sleeper.hp, [line(t)[1]!.uid]]);
    const felled = press(nextTurn(f, edit(t, (es) => void (es.enc.enemies[0]!.hp = 1), game), ["pick"]));
    expect(won(felled.next)).toBe(true);
  });

  it("does it again in the next fight, and a third time in the one after", () => {
    let s = press(fight([HOLE, null, null, null], [STRIKES])).next;
    for (const room of [2, 3]) {
      const f = nextTurn({ game, s, payload: "", uids: [], foes: [] }, on(s, room), [HOLE, null]);
      const there = edit(f.s, alone, game);
      s = press({ ...f, s: there }).next;
      expect([won(s), runOf(s).down]).toEqual([true, [{ kind: "delve_noonman", level: 1, rise: 0, max: 47, left: 47 }]]);
    }
    // And one felled there is gone from the run.
    const last = edit(on(s, 2), (es) => { alone(es); es.enc.enemies[0]!.hp = 1; }, game);
    const felled = press(nextTurn({ game, s, payload: "", uids: [], foes: [] }, last, ["pick"])).next;
    expect([won(felled), runOf(felled).down]).toEqual([true, undefined]);
  });

  it("keeps everyone it sends down as himself, beside one woken between fights, and in their order", () => {
    const f = fight(["cast", HOLE, null, null, null], [STRIKES, WOLF, { ...STRIKES, full: 60, hp: 60 }]), s = asShown(f).next;
    expect([won(s), runOf(s).down!.map((d) => [d.kind, d.left])]).toEqual([true, [["delve_noonman", 47], ["delve_wolf", 21], ["delve_noonman", 60]]]);
    sendAhead(s.run, { kind: "delve_wolf", level: 2 }, 1, "next");
    expect(nextView(game, s.run).map((v) => v.hp).slice(1)).toEqual([47, 21, 60]);
    expect(line(on(s, 2)).slice(0, 4).map((e) => e.hp)).toEqual([47, 21, 60, nextView(game, s.run)[0]!.hp]);
    // With the boss too, beside him who waits there; and none of them in a new act.
    expect(line(on(s, 7)).slice(0, 3).map((e) => e.hp)).toEqual([47, 21, 60]);
    expect(nextView(game, { ...s.run, act: 2 as never })).toEqual([]);
  });

  it("keeps the size of one the noise woke, and what pays for him pays where he falls", () => {
    const f = fight([HOLE, null, null, null], [WOLF], { before: (es) => { const n = es.enc.mech![NOISE] as unknown as NoiseFight; n.came = []; n.owed = 4; Object.assign(n, { sends: "delve_wolf" }); } });
    const up = press({ ...f, payload: "" }).next, him = line(up)[0]!, rise = riseOf(read(up, game), him.uid);
    expect(rise).toBeGreaterThan(0);
    const relics = (es: EncSim): void => void es.run.relics.push(relicId(keepsakeId("ropebell")) as RelicId);
    const t = press(nextTurn(f, edit(up, relics, game), [HOLE, null]));
    expect([runOf(t.next), noise(t.next).down, noiseOre(read(t.next, game))]).toMatchObject([{}, [{ level: 4, rise, max: him.max, left: him.max }], 0]);
    const next = on(press(nextTurn(f, edit(t.next, (es) => void (es.enc.enemies[0]!.hp = 1), game), ["pick"])).next, 2);
    expect([line(next)[0]!.hp, riseOf(read(next, game), line(next)[0]!.uid)]).toEqual([him.max, rise]);
    const down = edit(next, (es) => void es.enc.enemies.splice(0, 1), game);
    expect(noiseOre(read(down, game))).toBeGreaterThan(0);
  });

  it("cannot be laid in a boss's room and says why, and drops nobody there from the hand", () => {
    const boss: FoePut = { key: "tor", hp: 4000, full: 4000 };
    const f = foeFight([boss], [HOLE, null, null], { meadow: true, lit: true, room: fightId(7) }), es = read(f.s, game), c = courseIn(f.s, game), v = rowView(es, c), card = v.hand[0]!;
    expect([rowProblem(v, [{ uid: card.uid, at: 0 }], rowWords(es, c)), fitsBeside(v, [], card)]).toEqual(["there is nothing below this room", []]);
    const all = foeFight([boss], ["noon", null, null, null], { meadow: true, lit: true, room: fightId(7), before: (x) => void x.enc.piles.hand.push({ uid: Number(Object.keys(x.run.deck).at(-1)) as never, paired: false }) });
    const s = edit(all.s, (x) => { const uid = x.enc.piles.hand.at(-1)!.uid; x.run.deck[uid] = { ...x.run.deck[uid]!, card: kindId("downstairs") }; }, game);
    expect(line(asShown({ ...all, s }).next).map((e) => e.uid)).toEqual(all.foes);
  });

  it("leaves nobody behind for the Mender to get up", () => {
    const f = fight([HOLE, null, null, null], [STRIKES, { key: "tender" }]), t = asShown(f);
    expect(line(asShown(nextTurn(f, t.next, [null])).next).map((e) => e.uid)).toEqual([f.foes[1]]);
  });

  it("leaves nobody behind for the elder Mender on Hard either, who gets up at once whoever falls to her Work", () => {
    const f = fight([HOLE, null], [{ key: "bearer" }, { key: "tender2" }], { hard: true }), after = asShown(f).next;
    expect([line(after).map((e) => e.uid), seen(after).down!.map((d) => d.kind)]).toEqual([[f.foes[1]], ["delve_bearer"]]);
  });

  it("joins no deck where what she breaks is hers to keep", () => {
    const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: "deal-you-broke-it" }), dealt = gameForRun(game, state.run);
    const f = fight([HOLE, "pick", null, null, null], [STRIKES, { ...WOLF, hp: 1 }, WOLF], { game: dealt, before: (_es, c) => void (c.stood = []) }), before = Object.keys(f.s.run.deck).length;
    const after = press(f).next;
    expect(Object.values(after.run.deck).slice(before).map((c) => c.card)).toMatchObject([expect.stringContaining("wolf")]);
  });

  it("takes who she threw a bone too, and with the last of the others gone he goes as well", () => {
    const f = fight(["bone", null, null, null], [STRIKES], { sleeps: true }), up = asShown(f).next;
    expect(line(up).length).toBe(2);
    const s = press(nextTurn(f, up, [HOLE, null])).next;
    expect([won(s), runOf(s).down!.map((d) => d.kind)]).toEqual([true, ["delve_noonman"]]);
  });

  it("costs the test player what he will be in the next fight, so nothing is won by hiding him", () => {
    const worth = (tier: number, foes: readonly FoePut[]): number => { const s = press(fight([hole(tier), null, null, null], foes)).next, es = read(s, game); return won(s) ? 0 : noiseModule.value!(es, es.enc.mech![NOISE]!, 1); };
    const [full, half] = [worth(1, [STRIKES, WOLF]), worth(2, [STRIKES, WOLF])];
    expect(half - full).toBeCloseTo(LEAF_PRICES.enemyHp * (47 - 24));
    expect(full).toBeLessThan(0 - LEAF_PRICES.enemyHp * 47);
  });

  it("stands every foe of every plain and hard room in another room, for three turns", () => {
    const rooms = Object.values(game.content.cases).filter((c) => c.tier !== "boss");
    const kinds = [...new Set(rooms.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((e) => e.enemy as string)))];
    expect(kinds.length).toBeGreaterThan(20);
    for (const kind of kinds) {
      // One that hangs over a block is no front foe; under Cast the Light it drops with the rest.
      const s0 = press(fight(["cast", HOLE, null, null], [{ key: kind.replace("delve_", "") }])).next;
      expect([kind, won(s0), runOf(s0).down?.[0]?.kind]).toEqual([kind, true, kind]);
      let s = edit(on(s0, 2), (_es, c) => void Object.assign(c, { litAlways: true }), game);
      expect(line(s).map((e) => e.kind), kind).toContain(kind);
      for (let k = 0; k < 3; k++) s = asShown({ game, s: { ...s, run: { ...s.run, hp: 70 } }, payload: "", uids: [], foes: [] }).next;
      expect(won(s), kind).toBe(false);
    }
  });
});

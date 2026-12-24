// Throw It a Bone (2026-12-24): what sleeps by the seam wakes on her side. It stands behind the others, hits the front one of
// them in her place, and leaves once they are down. Every turn is held to what the page was given before it (`asShown`).

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { enemyId, intentNow, observe, relicId } from "../../../../packages/core/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { snapsOf } from "../../mechanics/course/data.ts";
import { foesTurn, preview } from "../../mechanics/course/forecast.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { NoiseFight, NoiseView } from "../../mechanics/noise/index.ts";
import { LEAF_PRICES, noise as noiseModule } from "../../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../../mechanics/noise/tuning.ts";
import type { NoiseRun } from "../../mechanics/types.ts";
import { NOISE } from "../../mechanics/types.ts";
import { edit, read } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn, press } from "../helpers/foe-fight.ts";

const BONE: Thing = "bone";
const bone = (tier: number): Thing => ({ kind: "bone", tier });
const STRIKES: FoePut = { key: "noonman", move: "Strike", hp: 4000, full: 4000 };
const EMPTY: readonly (Thing | null)[] = [null, null, null, null, null];
const line = (s: GameState) => read(s, game).enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp }));
const noise = (s: GameState): NoiseFight => read(s, game).enc.mech![NOISE] as unknown as NoiseFight;
const seen = (s: GameState): NoiseView => ((o) => (o.screen.view === "encounter" ? (o.screen.mech![NOISE] as unknown as NoiseView) : (null as never)))(observe(game, s));
const again = (f: FoeFight, s: GameState, row: readonly (Thing | null)[] = EMPTY): FoeFight => nextTurn(f, { ...s, run: { ...s.run, hp: 70 } }, row);
/** What the hits of the move he shows come to, as he makes it. */
const BLOW = (s: GameState, uid: number): number[] => intentNow(read(s, game), uid as never)!.parts.flatMap((p) => (p.part === "hit" ? Array.from({ length: p.hits }, () => p.perHit) : []));
/** What the leaf charges for the foes who stand (`LEAF_PRICES`). */
const LEAF = (es: EncSim): number => es.enc.enemies.reduce((v, e) => v + LEAF_PRICES.enemyHp * e.hp + LEAF_PRICES.enemyAlive, 0);
const fight = (row: Row, foes: readonly FoePut[] = [STRIKES, STRIKES], sends = "delve_noonman"): FoeFight =>
  foeFight(foes, row, { sleeps: true, lit: true, before: (es) => void Object.assign(es.enc.mech![NOISE]!, { sends }) });

/** Two foes and who the noise woke a turn before, up and in front of them. */
function woken(level: number): FoeFight {
  const f = fight(EMPTY);
  const s = edit(f.s, (es) => void ((es.enc.mech![NOISE] as unknown as NoiseFight).owed = level), game);
  return { ...f, s: asShown({ ...f, s }).next };
}
/** One foe and a foe of `kind` behind him whom she has thrown a bone, up since the turn before. */
function turned(kind: string): { readonly f: FoeFight; readonly s: GameState; readonly him: number } {
  const f = fight([BONE, null, null, null, null], [STRIKES], kind), s = asShown(f).next;
  return { f, s: { ...s, run: { ...s.run, hp: 70 } }, him: line(s)[1]!.uid };
}

describe("Throw It a Bone", () => {
  it("says what it does, and how hard, at every level", () => {
    expect([1, 2, 3, 4].map((tier) => cardText(game, game.content.cards[kindId("bone")]!, tier))).toEqual(["", ", twice as hard,", ", 3 times as hard,", ", 4 times as hard,"].map((n) => `Wake what sleeps here. It hits the front foe instead of you${n === "" ? "," : n} and leaves when the rest are down. Once a fight.`));
  });

  it("wakes who sleeps here as the noise does: he comes in behind the others as the Work ends, and sits that turn out", () => {
    const f = fight([BONE, null, null, null, null]), who = seen(f.s).next!;
    const t = asShown(f), stand = line(t.next);
    expect(stand.map((e) => e.uid).slice(0, 2)).toEqual(f.foes);
    expect([stand.length, stand[2]!.hp, stand[0]!.hp]).toEqual([3, who.hp, 4000]);
    const now = seen(t.next);
    expect([now.next, now.bone, noise(t.next).came?.map((c) => c.level)]).toEqual([null, { times: 1, foes: [stand[2]!.uid] }, [who.level]]);
  });

  it("hits the front foe in her place from the next turn on, as hard as its level says, and none of it reaches her", () => {
    const one = fight(EMPTY, [STRIKES]), alone = press(again(one, press(one).next)).lost;
    for (const tier of [1, 2, 3, 4]) {
      const f = fight([bone(tier), null, null, null, null], [STRIKES]);
      const up = again(f, asShown(f).next), him = line(up.s)[1]!.uid;
      const t = asShown(up), hits = foesTurn(up.game, up.s, up.payload, preview(up.game, up.s, up.payload)!.after).hits;
      const blow = BLOW(up.s, him);
      expect(blow.length).toBeGreaterThan(0);
      expect([tier, t.lost, t.hits]).toEqual([tier, alone, blow.map((n) => [f.foes[0], n * tier])]);
      expect(hits).toEqual(blow.map((n) => ({ foe: f.foes[0], amount: n * tier, by: "bone", from: him })));
    }
  });

  it("turns who is up already, in the same turn, and who stood before the others goes behind them", () => {
    const f = woken(1), him = line(f.s)[0]!.uid, was = asShown(again(f, f.s)).lost;
    const t = asShown(again(f, f.s, [BONE, null, null, null, null]));
    expect(line(t.next).map((e) => e.uid)).toEqual([f.foes[0], f.foes[1], him]);
    expect([t.hits.map(([foe]) => foe).every((foe) => foe === f.foes[0]), t.hits.length > 0, t.lost < was]).toEqual([true, true, true]);
    // Nobody else wakes, however loud it gets.
    const loud = asShown(again(f, edit(t.next, (es) => void ((es.enc.mech![NOISE] as unknown as NoiseFight).heard += 200), game), [null, null, "cavein", null, null]));
    expect([noise(loud.next).marks > 0, noise(loud.next).arrived, noise(loud.next).owed]).toEqual([true, 1, null]);
  });

  it("goes with the last of the others: the fight is won, and it pays for him", () => {
    const f = woken(1), one = edit(f.s, (es) => { es.enc.enemies.splice(2, 1); es.enc.enemies[1]!.hp = 1; }, game);
    const t = press(again(f, one, [BONE, "pick", null, null, null]));
    expect(t.next.screen.screen).not.toBe("encounter");
    // Under Brace the Door he is not in yet, and goes nowhere.
    const s = press(foeFight([{ ...STRIKES, hp: 1 }], [BONE, "door", "pick", null, null], { sleeps: true, lit: true })).next;
    expect((s.run.mech![NOISE] as unknown as NoiseRun).waits).toBeUndefined();
    // With nobody else left he goes at once.
    const last = edit(f.s, (es) => void es.enc.enemies.splice(1, 2), game);
    expect(press(again(f, last, [BONE, null, null, null, null])).next.screen.screen).not.toBe("encounter");
  });

  it("leaves before the next wave, which comes without him", () => {
    const room = Object.values(game.content.cases).find((c) => c.waves.length > 0 && c.tier === "normal" && c.waves[0]!.afterTurnEnd !== true && c.waves[0]!.turn === null)!;
    const f = foeFight([{ ...STRIKES, hp: 5 }], [BONE, null, null, null, null], { sleeps: true, lit: true, room: room.id, before: (es) => void (es.enc.waves[0]!.came = 0) });
    const up = again(f, asShown(f).next, ["pick", null, null, null, null]);
    const then = press(up).next;
    expect(read(then, game).enc.enemies.map((e) => e.enemy)).toEqual(room.waves[0]!.enemies.map((e) => e.enemy));
  });

  it("does nothing where nobody sleeps, and is used up all the same", () => {
    const f = foeFight([STRIKES], [BONE, null, null, null, null], { lit: true }), t = asShown(f);
    expect([line(t.next).length, seen(t.next).bone, noise(t.next).owed]).toEqual([1, undefined, null]);
    expect(read(t.next, game).enc.piles.exhausted.length).toBe(1);
  });

  it("brings who waits with the boss in behind him, and he hits the boss", () => {
    const boss: FoePut = { key: "tor", hp: 4000, full: 4000 };
    const f = foeFight([boss], [BONE, null, null, null, null], { meadow: true, lit: true, room: fightId(7), before: (es) => void ((es.enc.mech![NOISE] as unknown as NoiseFight).told = [{ kind: "delve_wolf", level: 2, due: 2, waited: "boss" }]) });
    const t = asShown(f), stand = line(t.next);
    expect([stand.map((e) => e.uid)[0], stand.length, seen(t.next).told, seen(t.next).bone?.foes]).toEqual([f.foes[0], 2, [], [stand[1]!.uid]]);
    const then = asShown(again(f, t.next));
    expect(then.hits.map(([foe]) => foe)).toEqual(BLOW(t.next, stand[1]!.uid).map(() => f.foes[0]));
    // In the middle of her Work he comes for what the boss has lost, and stands behind him too.
    const low = foeFight([{ ...boss, hp: 2003 }], [BONE, "pick", null, null, null], { meadow: true, lit: true, room: fightId(7), before: (es) => void ((es.enc.mech![NOISE] as unknown as NoiseFight).told = [{ kind: "delve_wolf", level: 2, due: 9, waited: "boss" }]) });
    expect(line(asShown(low).next)[0]!.uid).toBe(low.foes[0]);
  });

  it("wakes one more under Echo Stone each time the dark hears her, and all of them turn", () => {
    const f = fight([BONE, "cavein", null]);
    const s = edit(f.s, (es) => { es.run.relics.push(relicId(keepsakeId("echostone"))); (es.enc.mech![NOISE] as unknown as NoiseFight).heard = NOISE_TUNING.mark * NOISE_TUNING.unit - 1; }, game);
    const t = asShown({ ...f, s });
    expect([seen(t.next).bone!.foes.length, line(t.next).slice(0, 2).map((e) => e.uid)]).toEqual([2, f.foes]);
  });

  it("snaps at the front foe where her Work hits him, and no bridge she burnt stops or strikes him", () => {
    const wolf = turned("delve_wolf");
    const t = asShown(again(wolf.f, wolf.s, ["sledge", null, null]));
    expect(t.hits.filter(([, n]) => n === snapsOf(game, enemyId("delve_wolf"))).map(([foe]) => foe)).toEqual([wolf.f.foes[0]]);
    const b = asShown(again(wolf.f, wolf.s, ["bridge", null, null, null, null]));
    expect(b.hits.filter(([foe]) => foe === wolf.him)).toEqual([]);
    expect(b.hits.filter(([foe]) => foe === wolf.f.foes[0]).length).toBe(1 + BLOW(wolf.s, wolf.him).length);
    expect(b.lost).toBe(0);
  });

  it("weighs more at the leaf the harder he hits, and never less than leaving him asleep", () => {
    const after = (row: Row) => { const f = fight(row), s = press(f).next, es = read(s, game); return noiseModule.value!(es, es.enc.mech![NOISE]!, 1) - LEAF(es); };
    const [none, one, two] = [after(EMPTY), after([BONE, null, null, null, null]), after([bone(2), null, null, null, null])];
    expect([one > none, two > one]).toEqual([true, true]);
  });
});

// Whoever comes in: who he is and when is told before, and he does nothing to her that turn.

import { expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, startEncounter } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../content/keys.ts";
import { edit, endTurn, fightOf, flat, lineIn, read } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

/** The last one of a room felled, so that whoever is next steps in; null where that wins. What the place asks for the landing is given back. */
function clearsRoom(s: GameState): { readonly before: GameState; readonly after: GameState; readonly came: readonly number[] } | null {
  const line = (x: GameState): GameState => tricksFor(x, [[90_000, "spin"]]), reached = viewOf(line(s)).lands[0]?.foe;
  const before = line(edit(game, s, ({ enc }) => {
    enc.enemies = enc.enemies.filter((e) => (e.uid as number) === reached).map((e) => Object.assign(e, { hp: 1, block: 0 }));
    enc.piles.discard.push(...enc.piles.hand.splice(0).map((h) => h.uid));
  })), land = viewOf(before).lands[0];
  if (land === undefined) return null;
  const price = Number(/\d+/.exec(land.costs ?? "0")![0]), { state } = endTurn(game, before, land.payload);
  if (state.screen.screen !== "encounter") return null;
  const had = new Set(standing(before).map((e) => e.uid)), now = standing(state).map((e) => e.uid), came = now.filter((uid) => !had.has(uid));
  return came.length === 0 || came.length < now.length ? null : { before, after: edit(game, state, (es) => void (es.run.hp += price)), came };
}

// Regression (somebody at Act 3, 2027-01-01): felling everybody there was what got her hit. Each of the next ones struck as he stepped in, or took her coin,
// her Block or a card of her next hand, so whoever landed well had to keep a wall up all the time.
it.each(["regular", "hard"] as const)("on %s nobody does anything to her on the turn he comes in", (difficulty) => {
  const fights = Object.values(game.content.cases).filter((k) => k.act <= 3 && k.waves.length + (k.hardWaves?.length ?? 0) > 0), cleared = new Set<string>();
  for (const { id, act } of fights) {
    let s: GameState = unhurt(fightOf(game, id, STARTER, { difficulty, act, gold: 300 }));
    for (let room = 1; room <= 5; room++) {
      const step = clearsRoom(s);
      if (step === null) break;
      const { before, after } = step, line = lineIn(game, after), hand = read(game, after).enc.piles.hand, at = `${id}, room ${room}`;
      cleared.add(id);
      expect({ health: after.run.hp, coin: after.run.gold >= before.run.gold, hand: hand.length >= 5 }, at).toEqual({ health: before.run.hp, coin: true, hand: true });
      const rich = edit(game, after, (es) => void (es.enc.player.energy = 99)), can = new Set(legalActions(game, rich).flatMap((a) => (a.action.t === "play" ? [a.action.card] : [])));
      expect([hand.filter((h) => !can.has(h.uid)), line.grabbedBy, line.roped, line.heckled], at).toEqual([[], null, false, false]);
      expect(standing(after).every((e) => read(game, after).enc.enemies.find((x) => (x.uid as number) === e.uid)!.block === 0), at).toBe(true);
      s = unhurt(after);
    }
  }
  expect(fights.map((k) => k.id as string).filter((id) => !cleared.has(id))).toEqual([]);
});

// Regression (2026-12-23, a fresh player): the spoken line said a Bailiff came with 20 health, and he had 160.
it("whoever stands in a room as its fight opens is told with the health he has", () => {
  for (const key of FIGHT_KEYS) {
    const state = structuredClone(fightOf(game, fight(key), STARTER, { difficulty: "hard", act: FIGHTS[key]!.act })), log = createLog(true);
    startEncounter({ game, state, log }, { caseId: fight(key) as never, soured: false, street: null });
    const told = flat(log.take() as unknown as LogEntry[]).flatMap((e) => (e.e === "arrived" ? [[e.enemy as number, e.hp]] : []));
    // Told as they come, which is not always how they stand: The Great No is there first, and his sign comes up in front of him.
    expect(told, key).toEqual(standing(state).map((e) => [e.uid, e.hp]).sort(([a], [b]) => a! - b!));
  }
});

// Regression (2026-12-23): the Bailiff who comes in after the three of Act 3 had the 20 health a Bailiff has in Act 1, and they had 160.
it("a Bailiff who steps in after others has the health they had", () => {
  const s = edit(game, tricksFor(unhurt(spotFight("a3-early")), [[600, "spin"], [600, "spin"], [600, "grind"]]), (es) => void es.enc.enemies.splice(1)), [last] = standing(s);
  const next = endTurn(game, s, `land:${last!.uid}`).state;
  expect(standing(next).map((e) => [e.uid !== last!.uid, e.hp])).toEqual([[true, last!.hp]]);
});

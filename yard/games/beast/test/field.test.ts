// The antimemetic field (A4 r3, the integrator, 2026-12-21; LN698, LN701, LN741; mechanics/cage/field.ts): one rule with
// two strengths, read off a thing's data. While its thing stands on the board, the k-th, 2k-th, ... card he plays in a
// turn discards a random card from his hand once it is done: the Grey Man at 2 (every second card), SCP-3125's part at
// 1 (every card; act3.test.ts plays it in the part's room). It ends when its thing is shut in. Each test below fails on
// the pack before the field (A4 r2), where no card took another from the hand.

import { describe, expect, it } from "vitest";
import type { EnemyId, Game, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { foeId } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/keys.ts";
import { THING_KEYS, thingId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { thingDataOf } from "../mechanics/cage/data.ts";
import { fieldNow } from "../mechanics/cage/field.ts";
import { FIELD_NAME, fieldSays } from "../mechanics/cage/field-words.ts";
import { FIELD_BLOCK } from "../mechanics/cage/room-words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const DECK = ["put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "surprise", "surprise", "surprise", "surprise", "hello"];

/** Act 1's boss room on Regular: the Grey Man, a deck of the starter's ten. */
function boss(seed = 1, g = game): GameState {
  return encounterState(g, { caseId: fightId("boss"), difficulty: "regular", soured: false, deck: DECK.map((k) => ({ card: kindId(k as "duck"), upgraded: false })), relics: [], flags: [], hp: 70 }, seed);
}

const sim = (s: GameState) => encSim({ game, state: s, log: createLog(false) });
const leaves = (xs: readonly unknown[]): GameEvent[] => xs.flatMap((x) => ("children" in (x as object) ? leaves((x as { children: unknown[] }).children) : [x as GameEvent]));

/** Plays the first card the pack offers that aims at nothing (bars, a Duck, Hello), with the cage's events it told. */
function playOne(s: GameState): { readonly state: GameState; readonly field: number } {
  const l = legalActions(game, s).find((x) => x.action.t === "play" && x.action.target === null) ?? legalActions(game, s).find((x) => x.action.t === "play");
  if (l === undefined) throw new Error("no play offered");
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error("refused");
  return { state: r.state, field: leaves(r.events).filter((e) => e.e === "mech" && e.by === CAGE && e.ev === "field").length };
}

const handSize = (s: GameState): number => sim(s).enc.piles.hand.length;

describe("the antimemetic field", () => {
  it("is the Grey Man's at 2 and SCP-3125's part's at 1, said on each as a trait of its own", () => {
    const grey = thingId("grey");
    expect(thingDataOf(game, grey as EnemyId)?.field).toBe(2);
    expect(game.content.enemies[grey]!.traits).toContainEqual(expect.objectContaining({ name: FIELD_NAME, says: fieldSays(2, "he") }));
    // No other thing of acts one and two has one.
    for (const k of THING_KEYS) if (k !== "grey") expect(thingDataOf(game, thingId(k) as EnemyId)?.field, k).toBeUndefined();
    expect(fieldNow(sim(boss()))).toBe(2);
    const part = foeId("scp_3125");
    expect(thingDataOf(game, part)?.field).toBe(1);
    expect(game.content.enemies[part]!.traits).toContainEqual(expect.objectContaining({ name: FIELD_NAME, says: fieldSays(1, "it", FIELD_BLOCK) }));
    expect([thingDataOf(game, grey as EnemyId)?.fieldBlock, thingDataOf(game, part)?.fieldBlock]).toEqual([undefined, FIELD_BLOCK]);
  });

  it("takes a card from the hand at the second and fourth card of a turn, and counts from one each turn", () => {
    for (const seed of [1, 2, 3]) {
      let s = boss(seed);
      const takes: number[] = [];
      for (let i = 0; i < 4 && handSize(s) > 0; i++) {
        const before = handSize(s);
        const r = playOne(s);
        s = r.state;
        takes.push(r.field);
        // A card played leaves the hand; the field takes one more where it fires and the hand still holds one.
        expect(before - handSize(s), `seed ${seed}, card ${i + 1}`).toBe(1 + r.field);
      }
      expect(takes.slice(0, 2), `seed ${seed}`).toEqual([0, 1]);
      // The next turn's first card takes nothing.
      const end = legalAction(game, s, "endTurn:press") ?? legalActions(game, s).find((x) => x.action.t === "endTurn")!;
      const r = step(game, s, end.action);
      if (!r.ok || r.state.screen.screen !== "encounter") continue;
      expect(playOne(r.state).field, `seed ${seed}, next turn`).toBe(0);
    }
  });

  // A hall moth beside him, which his room has not. The door shuts on him at the turn's end (he is in the cage at his nerve,
  // the bars past his push); the moth fights on, and his field is gone with him: the second card of the next turn takes nothing.
  it("ends when its thing is shut in", () => {
    const room = game.content.cases[fightId("boss")]!;
    const pair: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [room.id]: { ...room, enemies: [...room.enemies, { ...room.enemies[0]!, enemy: thingId("moth") }] } } } };
    const s = structuredClone(boss(1, pair));
    const es = sim(s);
    const cage = es.enc.mech![CAGE] as unknown as CageState;
    const him = es.enc.enemies.find((e) => e.enemy === thingId("grey"))!;
    him.hp = 0;
    cage.inCage.push(him.uid);
    cage.bars = 999;
    es.enc.player.block = 999;
    const r = step(game, s, legalAction(game, s, "endTurn:press")!.action);
    if (!r.ok) throw new Error("refused");
    let t = r.state;
    expect(sim(t).enc.enemies.map((e) => e.enemy)).not.toContain(thingId("grey"));
    expect(fieldNow(sim(t))).toBeNull();
    const first = playOne(t);
    const second = playOne(first.state);
    t = second.state;
    expect([first.field, second.field]).toEqual([0, 0]);
    expect(handSize(t)).toBe(3);
  });
});

// Whoever comes in, and what he does as he comes (mechanics/line/arrives.ts), is told before.

import { expect, it } from "vitest";
import type { LogEntry } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, startEncounter } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../content/keys.ts";
import { edit, endTurn, fightOf, flat, plantHand, read } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

// Regression (somebody's first won run, 2026-12-24): whoever stepped in roped spins off, and two of them came to her hand: "that came out of
// nowhere". Every card he will hit is told of before the landing, where it lies then, and no other.
it.each([["enough to draw", 0], ["none left to draw", 99]])("with %s, what the next one ropes off is marked where it lies, and that is what cannot be played then", (_, spent) => {
  const keys = ["three_sixty", "five_o"], dealt = plantHand(game, unhurt(spotFight("a3-ledges", {}, [...STARTER, ...keys])), keys);
  const s = edit(game, tricksFor(dealt, [[600, "spin"], [600, "spin"], [600, "grind"]]), ({ enc: { piles: p } }) => void p.discard.push(...p.unseen.splice(0, spent), ...(spent > 0 ? p.window.splice(0) : [])));
  const said = viewOf(s).nextShuts!, marked = new Set([...said.hand, ...said.draw, ...said.played]);
  expect(viewOf(s).lands.map((l) => l.arrives?.does)).toEqual(viewOf(s).lands.map(() => "rope"));
  // Her hand goes as she lands: what goes is his again only where the pile runs out.
  expect([said.hand, said.draw.length > 0, said.played.length > 0]).toEqual([[], spent === 0, spent > 0]);
  const next = endTurn(game, s, `land:${standing(s)[0]!.uid}`).state, hand = read(game, next).enc.piles.hand.map((h) => h.uid as number);
  const can = new Set(legalActions(game, next).flatMap((a) => (a.action.t === "play" ? [a.action.card as number] : [])));
  expect([hand.length > 3, hand.filter((u) => !can.has(u))]).toEqual([true, hand.filter((u) => marked.has(u))]);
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

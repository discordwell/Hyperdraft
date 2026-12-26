// Nobody of weight falls before it has shown what it does: until then no hit takes it below some part of its health, and the card, the
// floor of its bar and its sign say so with the number that holds (the owner, 2026-12-23, after "I never saw what it does").

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { encounterOf } from "../table.tsx";
import { ROOMS, encOf, fight } from "./page.tsx";

const does = (state: GameState, key: string): GameState => {
  const r = engine.step(state, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const page = (state: GameState) => { const o = engine.observe(state) as Tried; return { o, foes: encounterOf(o)?.enemies ?? [], legal: engine.legal(o).map((l) => l.key as string) }; };
const has = (foe: { readonly traits?: readonly { readonly id: string; readonly n?: number | null }[] }, id: string) => foe.traits?.find((t) => t.id === id);

it("whoever has the rule is held till it has acted, as the page says, and then falls", () => {
  const wrong: string[] = [];
  let rooms = 0;
  // The last fight has a rule of its own: whom he climbs out of (test/loy.test.ts).
  for (const room of ROOMS.filter((r) => !r.startsWith("a3_loy"))) {
    let state = fight(room, { cards: Array.from({ length: 10 }, () => "cut").join(" "), hp: 9000 }), held = 0;
    // Those of the room alone, without who comes in on Hard.
    Object.assign(encOf(state), { waves: [] });
    if (!page(state).foes.some((e) => has(e, "strikesFirst") !== undefined)) continue;
    rooms++;
    for (let turn = 1; turn <= 14 && state.screen.screen === "encounter"; turn++) {
      const cut = new Set<number>();
      for (;;) {
        if (state.screen.screen !== "encounter") break;
        // Each cut takes more than anything here has.
        Object.assign(encOf(state).player, { energy: 9 });
        encOf(state).player.statuses.grit = 9000;
        for (const e of encOf(state).enemies) e.block = 0;
        const { o, foes, legal } = page(state), foe = foes.find((e) => !cut.has(e.uid) && legal.some((k) => k.startsWith("play:") && k.endsWith(`:e${e.uid}`)));
        if (foe === undefined) break;
        const key = legal.find((k) => k.startsWith("play:") && k.endsWith(`:e${foe.uid}`))!, floor = beastsIn(encounterOf(o)!)!.floors[foe.uid], after = does(state, key), left = page(after).foes.find((e) => e.uid === foe.uid && e.enemy === foe.enemy)?.hp ?? 0;
        cut.add(foe.uid);
        state = after;
        if (o.tries![key]![foe.uid] !== left && left > 0) wrong.push(`${room} turn ${turn}, ${foe.name}: the card says ${o.tries![key]![foe.uid]}, and it has ${left}`);
        if (has(foe, "strikesFirst") === undefined) continue;
        if (left > 0) held++;
        // Behind a shut door it loses nothing at all.
        if (left === foe.hp && floor !== undefined) continue;
        if ((floor ?? 0) !== left || (has(foe, "keeps")?.n ?? 0) !== left) wrong.push(`${room} turn ${turn}, ${foe.name}: floor ${floor}, sign ${has(foe, "keeps")?.n}, and it has ${left}`);
      }
      if (state.screen.screen === "encounter") state = does(state, "endTurn:");
    }
    if (held === 0) wrong.push(`${room}: nobody was held`);
    if (state.screen.screen === "encounter") wrong.push(`${room}: ${page(state).foes.map((e) => e.name).join()} never falls`);
  }
  expect(wrong).toEqual([]);
  expect(rooms).toBeGreaterThan(3);
});

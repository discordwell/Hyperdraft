// The Shell that is left when she wakes stands beside what she has on, and is what she then has. A stranger had 27, thought to keep
// 20 and woke with 9: End turn warned of lost health alone (2026-12-23).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { viewOf } from "../../mechanics/moult.ts";
import type { Tried } from "../engine.tsx";
import client from "../index.tsx";
import { MOULT_KEY } from "../stage/keys.ts";
import { encounterOf } from "../table.tsx";

// Nothing is painted here: a beast without a picture is drawn as its outline, on a canvas.
vi.mock(import("../stage/outline.ts"), async (real) => ({ ...(await real()), standIn: () => ({ canvas: { toDataURL: () => "outline" }, w: 1, h: 1 }) as never }));

/** The Shell that stands on the page: what she has on, and what it says she wakes with. And so her limbs, the struck ones gone. */
function onPage(state: GameState): { readonly has: number; readonly wakes: number; readonly limbs: number } {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer }), at = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
  store.loadFixture(state as never);
  if (!at.ok) throw new Error("no box");
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: at.box })));
  const has = Number(/data-region="shell"[^>]*aria-label="Shell (\d+)/.exec(page)![1]), left = /data-wakes="(\d+)"/.exec(page), limbs = /data-limbs="(\d+)"(?: data-go="(\d+)")?/.exec(page)!;
  // Where nothing goes and nothing comes there is one number.
  return { has, wakes: left === null ? has : Number(left[1]), limbs: Number(limbs[1]) - Number(limbs[2] ?? 0) };
}

const press = (state: GameState, is: (key: string) => boolean): GameState => {
  const o = client.engine.observe(state), key = client.engine.legal(o).map((l) => l.key).find((k) => is(k as string));
  // A foe may keep her from it.
  if (key === undefined) return state;
  const went = client.engine.step(state, key);
  if (!went.ok) throw new Error(went.reason);
  return went.state;
};
const ends = (key: string): boolean => key.startsWith("end"), shellOf = (state: GameState): number => (state.screen.screen === "encounter" ? state.screen.enc.player.block : -1);

it.each(["a1_widow", "a1_hornet", "a1_wallfish", "a1_stag", "a2_men", "a2_queue", "a3_coursers"])("in %s, five turns on", (id) => {
  let state = newRun(game, { seed: seed(5), difficulty: "regular", relics: [], deck: Array.from({ length: 12 }, () => ({ card: "plate", upgraded: false })) } as never), less = 0;
  state.run.act = Number(id[1]) as typeof state.run.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
  for (let turn = 1; turn <= 5; turn++) {
    if (state.screen.screen !== "encounter") throw new Error("the fight is over");
    state.run.hp = state.run.maxHp = 300;
    // On one turn she puts a Plate on, on the next she climbs out first.
    if (turn === 3) state = press(state, (k) => k === MOULT_KEY);
    state = press(state, (k) => k.startsWith("play:"));
    const { has, wakes, limbs } = onPage(state), o = client.engine.observe(state) as Tried, woken = o.wakes!()!, next = press(state, ends);
    expect([has, wakes, limbs]).toEqual([shellOf(state), shellOf(next), viewOf(encounterOf(client.engine.observe(next))!)!.limbs]);
    // While End turn is pointed at she stands as she then does: all that is on her hard, and with that health and those limbs.
    const as = viewOf(woken.enc)!, is = viewOf(encounterOf(client.engine.observe(next))!)!;
    expect([as.shell, as.old, as.limbs, as.moult.might, woken.hp]).toEqual([is.shell, is.old, is.limbs, is.moult.might, next.run.hp]);
    if (wakes < has) less += 1;
    state = next;
  }
  expect(less).toBeGreaterThan(0);
});

it("with the moult pointed at, what is left after the foes' answer is what she then wakes with", () => {
  const start = newRun(game, { seed: seed(6), difficulty: "regular", relics: ["stone"] } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a1_widow" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  start.screen.enc.player.block = 27;
  Object.assign(start.screen.enc.mech!["moult"] as object, { eyes: 14 });
  const o = client.engine.observe(start) as Tried, said = o.ends!([MOULT_KEY as never])!.shell!, bare = press(start, (k) => k === MOULT_KEY), left = shellOf(press(bare, ends));
  expect([viewOf(o.climb!)!.shell, said]).toEqual([shellOf(bare), { least: left, most: left }]);
  expect(shellOf(bare)).toBeGreaterThan(left);
  expect(left).toBeGreaterThan(0);
});

// Every choice Beast's cards and trophies can make the engine wait on has a way to answer it on the page, in the text
// game and from the sim's players (packages/shell/node/choices.tsx). Regression (the owner, 2026-12-20, on the hosted
// build): Sneak Peek's look paused the fight, the fight page drew nothing to answer it, and the run waited for good.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/choices.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { answersOn, choiceScreens } from "../../../../packages/shell/node/choices.tsx";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import type { Kind, KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { foeFight, viewOf } from "../../test/helpers/foe-fight.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const out = choiceScreens(client, game);

/** The page of a state, a phone's where the window is as low as one. */
function pageOf(state: Shape["state"], w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

describe("every choice Beast can wait on has an answer", () => {
  it("raises each choice its cards and trophies hold: the look, the put-back, the give-away and the page to pick from", () => {
    expect(out.blind).toBeNull();
    expect(out.unreached).toEqual([]);
    expect(out.findings.map((f) => f.choice).sort()).toEqual(["exhaustFromHand", "fromList", "scryPlace", "topdeck"]);
  });

  for (const f of out.findings) {
    it(`${f.choice} (${f.from}): the page draws a control for every answer`, () => expect(f.page, f.page.why).toEqual({ ok: "answers", why: expect.any(String) }));
    it(`${f.choice} (${f.from}): the text game and the sim's players answer it`, () => {
      expect(f.text.ok, f.text.why).toBe("answers");
      expect(f.sim.ok, f.sim.why).toBe("answers");
    });
    // Regression (the check of the look, 2026-12-20): the draw pile's count left out the cards kept on top.
    if (f.choice === "scryPlace" || f.choice === "topdeck") it(`${f.choice} (${f.from}): once answered, the draw pile's count counts the cards left on top`, () => expect(f.pile?.ok, f.pile?.why).toBe("answers"));
  }
});

// The cage asks for cards of the hand by its own words (core `Mechanic.handChoice`; 2026-12-22): core's choice of a hand
// card, whose card goes where the cage says.
describe("the cage's own choices of a hand card", () => {
  for (const [k, says] of [["read_rules", "DISCARD"], ["give_away", "USE UP"]] as const satisfies readonly (readonly [KindKey, string])[])
    it(`${k}: the page, the text game and the sim's players answer it, and the page says ${says}, up to as many as it takes`, () => {
      const deck = Array.from({ length: 10 }, () => ({ card: kindId(k), upgraded: false }));
      const s = encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
      const r = step(game, s, legalActions(game, s).find((l) => l.action.t === "play")!.action);
      if (!r.ok) throw new Error(r.rejected.reason);
      const f = answersOn(client, game, r.state, "exhaustFromHand", k);
      for (const read of [f.page, f.text, f.sim]) expect(read.ok, read.why).toBe("answers");
      const markup = renderState(client, r.state as never, [1280, 800]);
      expect(markup).toContain(`>${says}<`);
      const left = Number(/data-value-of="choice-left">(\d+)</.exec(markup)![1]), words = markup.replace(/<!-- -->|<[^>]*>/g, "");
      expect(words).toContain(left === 1 ? `${says}1 OR NONE` : `${says}AT MOST ${left}`);
      expect(words).not.toContain("UP TO");
    });

  // The card's face says what it gives with none (2026-12-25), so the choice says it beside what it gives with one.
  it.each([["bargain_bin", "scare"]] as const satisfies readonly (readonly [KindKey, string])[])("%s: under OR NONE stands what the card gives with none, and with one", (k, glyph) => {
    const f = foeFight(["monitor", "monitor"], [k, "surprise", "duck"], { bars: 0 }), it0 = f.things[0]!;
    const play = legalActions(game, f.s).find((l) => l.action.t === "play" && Number(l.action.card) === Number(f.hand[0]) && (l.key.endsWith(`:e${it0}`) || !l.key.includes(":e")))!;
    const asked = step(game, f.s, play.action);
    if (!asked.ok) throw new Error(asked.rejected.reason);
    const none = step(game, asked.state, { t: "doneChoosing" });
    if (!none.ok) throw new Error(none.rejected.reason);
    const one = step(game, asked.state, { t: "chooseCard", card: f.hand[1]! });
    if (!one.ok) throw new Error(one.rejected.reason);
    const has = (s: typeof f.s): number => ((t) => t.fright + t.panic)(viewOf({ ...f, s }).things.find((t) => t.uid === Number(it0))!);
    for (const [w, h] of [[1728, 934], [750, 340]] as const) {
      const at = /data-with-none="(\w+)".*?<\/svg>(\d+)→(\d+)</.exec(pageOf(asked.state as Shape["state"], w, h).replace(/<!-- -->/g, ""));
      expect([k, w, at?.[1] ?? null, at === null ? null : [Number(at[2]), Number(at[3])]]).toEqual([k, w, glyph, [has(none.state) - has(f.s), has(one.state) - has(f.s)]]);
    }
  });

  // 2026-12-24: one card picked is all of its name, so no count of picks is asked, and each card says before the pick how
  // many go with it and the Block of them.
  it("Clear the Shelves: asks for a name, and each card of the hand says how many it uses up and the Block of them", () => {
    const f = foeFight(["monitor"], ["clear_shelves", "duck", "duck", "surprise"], { bars: 0 });
    const asked = step(game, f.s, legalActions(game, f.s).find((l) => l.action.t === "play" && Number(l.action.card) === Number(f.hand[0]))!.action);
    if (!asked.ok) throw new Error(asked.rejected.reason);
    const read = answersOn(client, game, asked.state, "exhaustFromHand", "clear_shelves");
    for (const r of [read.page, read.text, read.sim]) expect(r.ok, r.why).toBe("answers");
    const read0 = (s: typeof f.s) => { if (s.screen.screen !== "encounter") throw new Error("no fight"); return { cards: s.screen.enc.piles.exhausted.length, block: s.screen.enc.player.block }; };
    const was = read0(asked.state), says = (client.engine.observe(asked.state as never) as { readonly byName?: Readonly<Record<number, { readonly cards: number; readonly block: number }>> }).byName!;
    expect(Object.keys(says).map(Number).sort()).toEqual(f.hand.slice(1).map(Number).sort());
    for (const [uid, x] of Object.entries(says)) {
      const r = step(game, asked.state, { t: "chooseCard", card: Number(uid) } as never);
      if (!r.ok) throw new Error(r.rejected.reason);
      expect([uid, x]).toEqual([uid, { cards: read0(r.state).cards - was.cards, block: read0(r.state).block - was.block }]);
    }
    const desk = pageOf(asked.state as Shape["state"], 1728, 934);
    expect([...desk.matchAll(/data-all-gone="(\d+)"/g)].map((m) => Number(m[1])).sort()).toEqual(Object.values(says).map((x) => x.cards).sort());
    for (const markup of [desk, pageOf(asked.state as Shape["state"], 750, 340)]) {
      expect(markup).toContain("USE UP ALL");
      expect(markup).not.toContain('data-value-of="choice-left"');
    }
  });

  // Regression (2026-12-23): the page says USE UP, and a screen reader said "Exhaust no more" of its DONE.
  it("calls a card to use up, and the end of it, by the page's word", () => {
    const deck = Array.from({ length: 10 }, () => ({ card: kindId("give_away"), upgraded: false }));
    const s = encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
    const r = step(game, s, legalActions(game, s).find((l) => l.action.t === "play")!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    const obs = client.engine.observe(r.state as never);
    const names = client.engine.legal(obs).map((l) => client.engine.name(obs, l.key));
    expect(new Set(names)).toEqual(new Set([`Use up ${(KINDS.give_away as Kind).name}`, "Use up no more"]));
    const markup = renderState(client, r.state as never, [1280, 800]);
    expect(markup).toContain('aria-label="Use up no more"');
    expect(markup).not.toMatch(/(?:aria-label|data-action-name|data-tip)="exhaust/i);
  });
});

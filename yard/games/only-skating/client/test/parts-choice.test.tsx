// The pages a choice of a part or a Stash's thing is made on: each part offered with what it would do for the deck she
// holds, each thing a control of its own, and work on the deck drawn card by card whatever the work is. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/parts-choice.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { fixName } from "../views.tsx";

const box = (w: number, h: number, form?: "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`${w}x${h} draws no box`);
  return b.box;
};
const BOXES = { desk: box(1440, 900), phone: box(844, 390, "phone") };

const saved = (id: string): GameState => {
  const f = client.frames.scripted().find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no scripted frame ${id}`);
  return f.save as GameState;
};
const press = (s: GameState, key: string): GameState => {
  const l = legalActions(game, s).find((x) => x.key === key);
  if (l === undefined) throw new Error(`${key} is not taken here`);
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
};
function drawn(s: GameState, b: DesignBox): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b }, createElement(Page, { box: b }))));
}
const count = (html: string, of: RegExp): number => [...html.matchAll(of)].length;

/** A Stash with this thing among its three: the frame's own, its things laid out anew. */
function stashWith(does: "remove" | "copy" | "upgrade", n: number): GameState {
  const s = saved("stash-stop");
  if (s.screen.screen !== "reward" || s.screen.queue[0]?.choice !== "thing") throw new Error("the Stash's page is no choice of things");
  return { ...s, screen: { ...s.screen, queue: [{ choice: "thing", options: [{ gives: "deck", does, n }, { gives: "gold", n: 120 }] }, ...s.screen.queue.slice(1)] } };
}

describe("the Stash", () => {
  it.each(["desk", "phone"] as const)("draws its three things, each the control that takes it (%s)", (form) => {
    const html = drawn(saved("stash-stop"), BOXES[form]);
    for (const at of [0, 1, 2]) expect(html).toContain(`takeThing:${at}`);
    expect(html).not.toContain("takeThing:3");
  });

  // The study page drew cards for a fix alone, so cards to take out or double stood as bare buttons with no card on them
  // (Key to the Dump's, and a Stash's).
  it.each(["desk", "phone"] as const)("goes on to the deck, every card drawn, whichever the work is (%s)", (form) => {
    for (const [does, n, act] of [["remove", 2, "removeCard"], ["copy", 1, "copyCard"], ["upgrade", 2, "upgrade"]] as const) {
      const at = press(stashWith(does, n), "takeThing:0");
      const can = legalActions(game, at).flatMap((l) => (l.action.t === act ? [Number(l.action.card)] : [])).sort((a, b) => a - b);
      expect(can.length, does).toBeGreaterThan(3);
      const html = drawn(at, BOXES[form]);
      // Cards alike lie on one pile with their number since 2026-12-23, and each of a pile has a press of its own.
      const piles = [...html.matchAll(/data-pile="([\d ]+)"/g)].map((x) => x[1]!.split(" ").map(Number));
      expect(piles.flat().sort((a, b) => a - b), does).toEqual(can);
      for (const uid of can) expect(html, `${does} ${uid}`).toContain(`data-control="${CLOSER.at(fixName(uid, does))}"`);
      expect(count(html, /data-card="/g), does).toBeGreaterThanOrEqual(piles.length);
      expect([...html.matchAll(/data-copies="(\d+)"/g)].map((x) => Number(x[1])), does).toEqual(piles.map((p) => p.length).filter((n) => n > 1));
    }
  });
});

describe("a part offered", () => {
  it.each(["desk", "phone"] as const)("says what it would do for the deck she holds, and one of a hard fight's three suits it (%s)", (form) => {
    const html = drawn(saved("reward-part"), BOXES[form]);
    expect(count(html, /data-offer="/g)).toBe(3);
    const fits = [...html.matchAll(/data-fit="(\d+)\/(\d+)"/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
    expect(fits.length).toBeGreaterThan(0);
    expect(fits.some(([lit, of]) => lit >= 3 && lit * 4 >= of) || /data-now="/.test(html)).toBe(true);
  });
});

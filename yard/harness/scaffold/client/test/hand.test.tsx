// The hand as this client gives it to the shell's (packages/shell/src/ui/hand): which cards, where each can go, and room
// for the most the game holds. The rule for playing a card is the shell's and is tested there
// (packages/shell/test/hand-plays.test.ts). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layHand } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { art } from "../art.tsx";
import { DRESS } from "../dress.tsx";
import type { Shape } from "../engine.tsx";
import { withHand } from "../facts.tsx";
import { framedOf, waysOf } from "../fight.tsx";
import client from "../index.tsx";
import { HAND_LAY, enemyId, layoutOf } from "../table.tsx";

const saveOf = (id: string): Shape["state"] => {
  const f = client.frames.scripted().find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no scripted frame ${id}`);
  return f.save as Shape["state"];
};

/** The fight's page at 1440 by 900, with a card picked up or none. */
const pageOf = (s: Shape["state"], up: number | null = null): string => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  if (up !== null) store.send({ kind: "local", msg: { t: "aim", card: up } });
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
};

/** The keys the page's controls of one name carry. */
const keysOf = (markup: string, control: string): string[] => [...markup.matchAll(/<button[^>]*>/g)].map((x) => x[0]).filter((t) => t.includes(` data-control="${control}"`)).map((t) => t.match(/ data-action-key="([^"]*)"/)?.[1] ?? "");

describe("the hand", () => {
  it("holds the most cards the game can, each inside its row and in sight, at every size of the grid", () => {
    const o = client.engine.observe(saveOf("fight"));
    const most = game.content.economy.handCap;
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const row = layoutOf(b.box, [1], framedOf(DRESS, b.box, o as never)).hand;
      const spots = layHand(most, row.w, HAND_LAY);
      expect(spots).toHaveLength(most);
      for (const s of spots) {
        expect(s.x, `${w}x${h}`).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, `${w}x${h}`).toBeLessThanOrEqual(row.w + 0.5);
      }
    }
  });

  it("names every card of a hand too large for its rules", () => {
    const m = pageOf(withHand(saveOf("fight") as GameState, 10) as Shape["state"]);
    expect(m.match(/data-card-spine=""/g)).toHaveLength(10);
    expect(m.match(/data-card-name="true"[^>]*>[^<]+</g)).toHaveLength(10);
  });

  // Regression (2026-12-22, one person's play of a game made from this template): the page's own number keys picked a card
  // up without giving it the keys, and Enter then played the card pressed before it.
  it("leaves the number keys to the shell's hand", () => {
    const s = saveOf("fight");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(s);
    store.settleNow();
    for (const key of "1234567890") expect(client.views.keys({ key } as KeyboardEvent, store.getSnapshot().model, () => undefined), key).toBe(false);
  });

  // Regression (2026-12-19, an owner's play of a game copied from this template: "I can't seem to play" a card with a
  // target): against one foe the card had one play, so a press did nothing and nothing marked the foe.
  it("shows a card with a target every foe it can go to, however many stand, and one with none the open table", () => {
    for (const id of ["fight", "fight-2", "fight-3"]) {
      const s = saveOf(id);
      const o = client.engine.observe(s);
      const legal = client.engine.legal(o);
      const foes = (o.screen as { readonly enemies: readonly { readonly uid: number }[] }).enemies.map((e) => enemyId(e.uid));
      const uids = [...new Set(legal.flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : [])))];
      const aimed = uids.find((u) => waysOf(legal, u).every((w) => w.at !== TABLE))!;
      const free = uids.find((u) => waysOf(legal, u).some((w) => w.at === TABLE))!;
      expect(waysOf(legal, aimed).map((w) => w.at).sort(), id).toEqual(foes.sort());
      expect(keysOf(pageOf(s, aimed), "aim-at").sort(), id).toEqual(waysOf(legal, aimed).map((w) => w.key as string).sort());
      expect(keysOf(pageOf(s, free), "play-here"), id).toEqual([waysOf(legal, free)[0]!.key]);
      expect([...keysOf(pageOf(s), "aim-at"), ...keysOf(pageOf(s), "play-here")], id).toEqual([]);
    }
  });

  // Regression (2026-12-23): a new game's card whose picture stood in `FINALS` was still drawn with the sign for a hit.
  it("draws a card with its own picture once the art table has it, and with its sign until then", () => {
    const picture = vi.spyOn(art, "picture");
    const cardId = client.engine.observe(saveOf("fight")).run.deck[0]!.card;
    const drawn = () => pageOf(saveOf("fight")).includes('src="/its-own.png"');
    expect(drawn()).toBe(false);
    picture.mockImplementation((key) => (key === `card/${cardId}` ? "/its-own.png" : null));
    expect(drawn()).toBe(true);
    picture.mockRestore();
  });
});

// The Last Park's crowd on the page (crowd.tsx): what it asks as the fight opens, with a control for each of the four
// kinds and her hand still in sight, and the sign it holds up from then on, in step with the line.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { fight } from "../../content/keys.ts";
import { PARK } from "../../content/park.ts";
import { act, fightOf } from "../../test/helpers/fight.ts";
import { CROWD_ASKS } from "../crowd.tsx";
import type { Shape } from "../shape.tsx";
import client from "../index.tsx";
import { crowdSound } from "../sounds.ts";
import { lay } from "./pack.tsx";

const DECK: readonly CardKey[] = ["kickflip", "kickflip", "kickflip", "three_sixty", "three_sixty"];
const SIZES = [[1728, 934], [844, 390]] as const;

function page(state: GameState, [w, h]: readonly [number, number]): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

let asked: GameState;
beforeAll(() => {
  asked = fightOf(game, fight(PARK), DECK, { act: 4, asks: true });
});
const called = (kind: string): GameState => act(game, asked, `mech:line:call:${kind}`).state;
const sign = (markup: string): readonly [string, string] | null => {
  const m = /data-crowd="(\w+)" data-crowd-n="(\d+)"/.exec(markup);
  return m === null ? null : [m[1]!, m[2]!];
};

describe("the crowd on the page", () => {
  it("asks at a desk and on a phone: the four kinds, the deck's strongest first, over a hand still in sight", () => {
    for (const size of SIZES) {
      const m = page(asked, size);
      expect(m, `${size}`).toContain(CROWD_ASKS);
      expect([...m.matchAll(/data-action-key="mech:line:call:(\w+)"/g)].map((x) => x[1])).toEqual(["flip", "spin", "grind", "hands"]);
      // How many of her deck, under each; the words are under the pointer.
      expect(m).toMatch(/data-glyph="deck"[^>]*>.*?<\/svg>3</);
      expect(m).toContain("3 cards of your deck put");
      expect(m).toContain('data-card-zone="hand"');
      expect(sign(m)).toBeNull();
    }
  });

  // Regression (2026-12-23, a player's film): RIDE ON was there to press while they asked, and their turn played behind the question.
  it("keeps the turn from ending while they ask, and says so under the pointer", () => {
    for (const size of SIZES) {
      const button = (s: GameState): string => /<button[^>]*data-control="end-turn"[^>]*>/.exec(page(s, size))![0];
      expect(button(asked), `${size}`).toMatch(/disabled/);
      expect(button(asked)).not.toContain("data-action-key");
      // Their four answers are lit and it is not: nothing more is said of it on the page.
      expect(page(asked, size)).not.toContain("data-off-sign");
      expect(button(asked)).toMatch(/data-tip-line="[^"]+"/);
      expect(button(called("flip"))).toContain('data-action-key="endTurn:ride"');
    }
  });

  it("holds up the kind she called from then on, counting that kind and no other", () => {
    for (const size of SIZES) {
      expect(sign(page(called("flip"), size))).toEqual(["flip", "0"]);
      expect(page(called("flip"), size)).not.toContain(CROWD_ASKS);
      const line = lay(called("flip"), ["kickflip", "kickflip", "three_sixty"], ["kickflip", "kickflip", "three_sixty"]);
      expect(sign(page(line, size))).toEqual(["flip", "2"]);
    }
  });

  it("is heard louder with each trick it asked for", () => {
    const heard = (ev: string, n: number) => crowdSound({ e: "mech", by: "line", ev, n } as never);
    expect([1, 2, 3, 40].map((n) => heard("cheered", n))).toEqual(["crowd.cheer.1", "crowd.cheer.2", "crowd.cheer.3", "crowd.cheer.6"]);
    expect(heard("roared", 2)).toBe("crowd.roar.2");
    expect(heard("trick", 2)).toBeNull();
  });
});

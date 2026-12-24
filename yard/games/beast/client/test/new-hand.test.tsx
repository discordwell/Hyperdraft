// From the press of END TURN until his new hand lies there: nothing over END TURN counts free cards meanwhile, and on a phone
// each new card's tab stands from the first where it stays. Regressions (his run filmed to its end, 2026-12-24): over the one
// card he left it said "1 OF 5 FREE TO PLAY", of the hand still to come, while the things did theirs, and then counted that
// hand up card by card; and a phone's tabs shrank and slid with every card dealt.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/new-hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { encounterOf } from "../table.tsx";

/** The run's first fight, on its first turn, and the page over it. */
function firstFight(form: "desk" | "phone", w: number, h: number) {
  const { box } = boxFor({ w, h }, form, form === "phone") as { box: DesignBox };
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "normal" });
  store.loadFixture(newRun(game, { seed: seed(1), difficulty: "regular", profile: NEW_PROFILE }) as BeastState as Shape["state"]);
  store.settleNow();
  const fight = () => encounterOf(store.obs() as BeastObs | null);
  const act = (of: string): void => {
    const key = store.obs()!.legal.find((l) => l.key.startsWith(of))?.key;
    expect(key, of).toBeDefined();
    expect(store.send({ kind: "act", key: key as never })).toBeNull();
  };
  for (let i = 0; i < 6 && fight() === null; i++) {
    act(store.obs()!.legal.some((l) => l.key.startsWith("travel:")) ? "travel:" : "");
    store.settleNow();
  }
  const model = (): Model => store.getSnapshot().model as unknown as Model;
  const markup = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  return { store, clock, fight, act, model, markup };
}

const freeOn = (page: string): string | null => /data-free-cards="(\d+)"/.exec(page)?.[1] ?? null;

/** Each tab of a phone's hand by its card: where it stands and how wide it is. */
function tabsOn(page: string): ReadonlyMap<string, string> {
  return new Map([...page.matchAll(/<[a-z]+[^>]*data-tab=[^>]*>/g)].map(([tag]) => [/data-card-uid="(\d+)"/.exec(tag)![1]!, `${/[;"]left:([^;"]+)/.exec(tag)![1]!} ${/[;"]width:([^;"]+)/.exec(tag)![1]!}`]));
}

describe.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("a turn ended with cards left: %s", (form, w, h) => {
  it("counts the free cards of the hand that lies there, and none until the new one does, whose cards stand where they stay", () => {
    const { store, clock, fight, act, model, markup } = firstFight(form, w, h);
    const turn = fight()!.turn, left = fight()!.hand.filter((x) => x.playable).length;
    expect(left).toBeGreaterThan(0);
    expect(freeOn(markup())).toBe(String(left));

    act("endTurn:press");
    const dealt: ReadonlyMap<string, string>[] = [];
    let seen = 0;
    for (; seen < 900 && model().shell.replayKind !== null; seen++) {
      const page = markup();
      expect(freeOn(page), `${seen * 25} ms in`).toBeNull();
      if (form === "phone" && model().view?.encounter?.turn === turn + 1) dealt.push(tabsOn(page));
      clock.advance(25);
    }
    store.settleNow();
    expect(seen).toBeGreaterThan(10);
    expect(fight()!.turn).toBe(turn + 1);
    const rest = markup();
    expect(freeOn(rest)).toBe(String(fight()!.hand.filter((x) => x.playable).length));
    if (form !== "phone") return;
    const stays = tabsOn(rest);
    expect(stays.size).toBe(fight()!.hand.length);
    expect(dealt.some((x) => x.size > 0 && x.size < stays.size), "a hand half dealt was seen").toBe(true);
    for (const tabs of dealt) for (const [uid, at] of tabs) expect(at, `card ${uid} with ${tabs.size} there`).toBe(stays.get(uid));
  });
});

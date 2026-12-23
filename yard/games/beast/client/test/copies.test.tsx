// Two of Everything on the page (client/twice.tsx, client/one-hand.tsx; content/copy-room.ts, 2026-12-22): the card he
// would have two of stands whole beside the Wrong Copy, from the moment he plays it and while he holds the next one; and
// the page after it offers that card and nothing else.

import { createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { Mores } from "../one-hand.tsx";
import type { BeastObs, BeastState, PlayPreview } from "../shape.tsx";
import { Twice } from "../twice.tsx";

const room = (): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key: "a2_copies" }), difficulty: "regular", soured: false, deck: (["surprise", "put_up_bars", "duck", "hello", "surprise"] as const).map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 1);
const seen = (s: GameState): BeastObs => engine.observe(s as unknown as BeastState);
const act = (s: GameState, action: Parameters<typeof step>[2]): GameState => {
  const r = step(game, s, action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
const storeOf = (state: GameState | null): Store<GameShape> => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client as never, clock: new ManualClock(), storage: null, replayer: fakeReplayer }) as unknown as Store<GameShape>;
  if (state !== null) {
    store.setSettings({ speed: "instant" });
    store.loadFixture(JSON.parse(JSON.stringify(state)) as never);
  }
  return store;
};
const drawn = (node: ReactNode, state: GameState | null = null): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(state) }, node));
/** The uid of the card that stands beside the Copy, with these plays of a held card. */
const beside = (o: BeastObs, plays: readonly (PlayPreview | null)[] = []): number | null => {
  const html = drawn(createElement(Mores, { cage: o.turn!.cage, turn: o.turn, plays, feetOf: (uid: number) => ({ x: uid * 300, y: 500, beside: uid * 300 + 100 }), drawn: (uid: number) => createElement(Twice, { uid, o }) }));
  const uid = /data-twice="(\d+)"/.exec(html)?.[1];
  return uid === undefined ? null : Number(uid);
};
const playsOf = (o: BeastObs, uid: number) => o.legal.filter((l) => l.action.t === "play" && (l.action.card as number) === uid);

describe("Two of Everything", () => {
  it("shows no card before the first, then the last one played, and the one he holds before he lets it go", () => {
    let s = room();
    expect(beside(seen(s))).toBeNull();
    for (let i = 0; i < 3; i++) {
      const o = seen(s);
      const uid = (o.legal.find((l) => l.action.t === "play")!.action as { card: number }).card;
      const plays = playsOf(o, uid);
      expect(beside(o, plays.map((l) => o.turn!.previews[l.key as string] ?? null))).toBe(uid);
      s = act(s, plays[0]!.action);
      expect(beside(seen(s))).toBe(uid);
    }
  });

  it("then offers a second one of that card, or none", () => {
    const o = seen(room());
    const first = o.legal.find((l) => l.action.t === "play")!.action;
    const s = cloneState(act(room(), first));
    const es = encSim({ game, state: s, log: createLog(false) });
    const copy = es.enc.enemies.at(-1)!;
    copy.hp = 0;
    const cage = es.enc.mech![CAGE] as unknown as CageState;
    cage.inCage.push(copy.uid);
    cage.bars = 99;
    const paid = act(s, { t: "endTurn", payload: "press" });
    const at = boxFor({ w: 1440, h: 900 });
    if (!at.ok) throw new Error("no box");
    const html = drawn(createElement(Page, { box: at.box as DesignBox }), paid);
    expect(html).toContain(">Take a second one of this card<");
    expect(html).toContain(">ONE IS ENOUGH<");
    const copies = observe(game, paid).legal.filter((l) => l.action.t === "copyCard");
    expect(copies.map((l) => (l.action as { card: number }).card)).toEqual([(first as { card: number }).card]);
    expect(html).toContain(`data-action-key="${copies[0]!.key}"`);
    expect(html).not.toMatch(/better</);
  });
});

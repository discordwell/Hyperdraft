// What the cage pays, told before the choice (mechanics/cage/pays.ts, client/pay.tsx). Regression (the first player,
// 2026-12-22): a cell pays its heads squared, and the page said so only on the reward, after every door was shut.
// And the cards he will choose from, one more than the fullest cell held (`cageOffer`, client/offer.tsx), told the same way.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, LegalAction } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { numberWord } from "../../mechanics/cage/words.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { counted, engine } from "../engine.tsx";
import client from "../index.tsx";
import { Mores } from "../one-hand.tsx";
import type { BeastObs, BeastState, CageView, PlayPreview } from "../shape.tsx";

const DECK: readonly KindKey[] = [...Array.from({ length: 6 }, () => "surprise" as const), "put_up_bars", "put_up_bars", "put_up_bars", "hello"];

const start = (key: string, seed: number, trophies: readonly TrophyKey[] = [], deck: readonly KindKey[] = DECK): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: trophies.map(trophyId), flags: [], hp: game.content.economy.maxHp }, seed);

// Each state's page is made once, and what each play would do from it, the most of the work, only where a test reads that:
// `seen` has it, and `tally` the counts alone (2026-12-23).
const pages = new WeakMap<GameState, BeastObs>(), counts = new WeakMap<GameState, BeastObs>();
const kept = (of: WeakMap<GameState, BeastObs>, s: GameState, make: (s: BeastState) => BeastObs): BeastObs => {
  const o = of.get(s) ?? make(s as unknown as BeastState);
  of.set(s, o);
  return o;
};
const seen = (s: GameState): BeastObs => kept(pages, s, engine.observe);
const tally = (s: GameState): BeastObs => pages.get(s) ?? kept(counts, s, counted);
const pays = (o: BeastObs): CageView["pays"] => o.turn!.cage.pays;
const after = (s: GameState, l: LegalAction): GameState => {
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`refused: ${l.key}`);
  return r.state;
};

/** Plays every card at the first thing it can, then holds the door where he may; each state he chose at. */
function played(s0: GameState): readonly GameState[] {
  const out = [s0];
  let s = s0;
  for (let i = 0; i < 200 && s.screen.screen === "encounter"; i++) {
    const o = tally(s);
    s = after({ ...s, run: { ...s.run, hp: s.run.maxHp } }, o.legal.find((l) => l.action.t === "play") ?? o.legal.find((l) => l.key === "endTurn:hold") ?? o.legal.find((l) => l.action.t === "endTurn") ?? o.legal[0]!);
    out.push(s);
  }
  return out;
}

describe("what the cage pays", () => {
  it("is what the won fight then pays: the shut cells' tags, and the open cage's where it stands", () => {
    let won = 0;
    for (const trophies of [[], ["collector_shelf"]] as const)
      for (const room of ["moths", "chairs", "gym"])
        for (let seed = 1; seed <= 4; seed++) {
          const states = played(start(room, seed, trophies));
          const last = states.at(-1)!;
          const o = tally(last);
          if (o.paid === undefined) continue;
          const p = pays(tally(states.at(-2)!));
          const promised = p.shut.reduce((a, b) => a + b, 0) + (p.at === 0 ? 0 : p.rungs[p.at - 1]!.least);
          expect([room, seed, promised]).toEqual([room, seed, o.paid.pay]);
          won++;
        }
    expect(won).toBeGreaterThan(8);
  });
});

// Regression (the players' count, 2026-12-22): 7 of 19 ended Feeding Time at once and nobody got to three, for nothing on
// the page said what one more would pay or cost.
describe("a room one hand long, before he ends the turn", () => {
  const drawn = (node: ReactNode): string => {
    const store = new Store({ randomSeed: () => 1, strict: true, game: client as never, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, node));
  };

  // Regression (a player, 2026-12-22, in Lost Property): "Your bars would hold it", of rats that push 2 harder for each card
  // and take three to frighten, so by then the four bars never do.
  it("prices what pushes harder with each card at the fewest cards that can frighten it in, and with one held at the fewest after it", () => {
    let priced = 0;
    for (let seed = 1; seed <= 6; seed++) {
      let s = start("lost", seed);
      for (let played = 0; ; played++) {
        if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) break;
        const turn = seen(s).turn!;
        const more = turn.cage.oneHand!.more.find((x) => x.doors.length > 1);
        if (more === undefined) break;
        const signOf = (plays: readonly PlayPreview[]) => drawn(createElement(Mores, { cage: turn.cage, turn, plays, feetOf: () => ({ x: 0, y: 0, beside: 0 }) })).split(/(?=<div [^>]*data-sleeps-on=)/).find((d) => d.includes(`data-sleeps-on="${more.uid}"`))!;
        const [, cards, push] = /It takes at least (\w+) of your cards, and by then it pushes (\d+)\./.exec(signOf([])) ?? [];
        const costs = /data-one-more-costs="(\w+)"/.exec(signOf([]))?.[1] ?? "0";
        const best = Object.entries(turn.previews).filter(([k]) => k.endsWith(`:e${more.uid}`)).sort(([, a], [, b]) => b.things[String(more.uid)]!.fright - a.things[String(more.uid)]!.fright)[0];
        if (cards === undefined || best === undefined) break;
        const n = more.doors.findIndex((_, i) => numberWord(i) === cards);
        expect(more.doors[n]).toEqual({ push: Number(push), costs: costs === "burst" ? null : Number(costs) });
        // Held over it, his best card is one of those: the price stays, unless it runs the thing in.
        if (n > 1) expect(/data-one-more-costs="(\w+)"/.exec(signOf([best[1]]))?.[1] ?? "0").toBe(costs);
        if (played === 0 && more.doors[0]!.costs === 0 && costs !== "0") priced++;
        s = after(s, seen(s).legal.find((l) => (l.key as string) === best[0])!);
      }
    }
    expect(priced).toBeGreaterThan(0);
  });
});


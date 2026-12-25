// The owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not. Little + next to the card
// title!" So an upgraded card's name never stands anywhere without its +: not on a page, not under the pointer, not in a
// label, a rule's words or the log. Three ways of asking: no page reads a card's bare name in its source, every page is
// drawn with a deck of upgraded cards whose names are like nothing else on it, and every case is played with one.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardDef, CaseId, Game, GameState } from "@yard/core";
import { buildExampleState, createLog, encSim, legalActions, newRun, observe, runRunExample, seed, step, takeCard } from "@yard/core";
import { noir } from "@yard/content-noir";
import { narrate, renderObservation } from "@yard/protocol";
import { act } from "../../../wiki/src/examples/dsl.ts";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { assets, phoneFrame, render } from "../encounter/helpers.ts";
import { testStore } from "./store-runs.ts";

/** The cards that a case, a man or another card speaks of or gives by their kind, as they come: those are plain, and have no + to show. */
const ofAKind = ((): ReadonlySet<string> => {
  const { cards, cases, enemies, callers, relics } = noir.content;
  const out = new Set((Object.values(cards) as CardDef[]).filter((c) => c.type === "junk" || c.rarity === "special").map((c) => c.id as string));
  const seen = new Set<unknown>();
  const walk = (x: unknown): void => {
    if (typeof x === "string" && x in cards) out.add(x);
    if (typeof x !== "object" || x === null || seen.has(x)) return;
    seen.add(x);
    Object.values(x).forEach(walk);
  };
  walk([(Object.values(cards) as CardDef[]).map((c) => ({ ...c, id: null })), cases, enemies, callers, relics]);
  return out;
})();
/** The game with every other card called by a name that stands nowhere else, as long as a long one is. */
const marked: Game = {
  ...noir,
  content: { ...noir.content, cards: Object.fromEntries((Object.entries(noir.content.cards) as [string, CardDef][]).map(([id, c], i) => [id, ofAKind.has(id) ? c : { ...c, name: `Unmistakable Zq${i}` }])) as Game["content"]["cards"] },
};
/** Where one of them stands in a text or a label of a page with no + behind it. */
function bareOn(markup: string): string[] {
  const said = [markup.replace(/<(style|script)\b.*?<\/\1>/gs, "").replace(/<[^>]*>/g, ""), ...[...markup.matchAll(/ [a-z-]+="([^"]*)"/g)].map((m) => m[1]!)];
  return said.flatMap((x) => [...x.matchAll(/.{0,40}Zq\d+(?![\d+]).{0,30}/gis)].map((m) => m[0]));
}
const deckOf = (n: number, from: number): { readonly label: string; readonly card: never; readonly upgraded: true }[] => {
  const all = Object.values(marked.content.cards).filter((c) => (c as CardDef).name.startsWith("Unmistakable"));
  return Array.from({ length: n }, (_, i) => ({ label: `c${i}`, card: all[(from * 5 + i) % all.length]!.id as never, upgraded: true }));
};
const cases = Object.values(marked.content.cases) as { readonly id: CaseId; readonly act: 1 | 2 | 3 }[];
const fight = (n: number): GameState => buildExampleState(marked, { case: cases[n]!.id, difficulty: "hard", act: cases[n]!.act, hp: 900, gold: 50, deck: deckOf(14, n), relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
function shown(state: GameState): Store {
  const t = testStore(marked);
  t.store.load(new Session(marked, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  t.clock.advance(400);
  t.store.timeline.finish();
  t.clock.advance(400);
  return t.store;
}
const drawer = (store: Store, kind: Parameters<typeof Drawers>[0]["kind"]): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Drawers, { kind })));

describe("a page with a deck of upgraded cards", () => {

  it("shows the + in every case, at the desk and on a phone, with a card spent, one in play and one that somebody holds", async () => {
    await assets();
    const bare = cases.flatMap((c, n) => {
      const s = fight(n);
      const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
      const him = enc?.enemies[0];
      if (enc !== null && enc !== undefined && him !== undefined && enc.piles.hand.length > 3) takeCard(encSim({ game: marked, state: s, log: createLog(false) }), enc.piles.hand.at(-1)!.uid, him.uid);
      const store = shown(s);
      const first = [...store.spendable()][0];
      if (first !== undefined) store.stage(first as never);
      return [render(store), render(store, phoneFrame()), drawer(store, "draw"), drawer(store, "deck")].flatMap(bareOn).map((x) => `${c.id}: ${x}`);
    });
    expect([...new Set(bare)].slice(0, 40)).toEqual([]);
  }, 120_000);

  it("shows it between the cases: in the shop, picked up there, taken out, copied, and on the last page", async () => {
    await assets();
    const run = newRun(marked, { seed: seed(3), difficulty: "regular" });
    const with_ = (screen: (s: GameState) => void): GameState => {
      const s = structuredClone(run);
      for (const c of Object.values(s.run.deck)) (c as { tier: number }).tier = 1;
      s.run.gold = 900;
      screen(s);
      return s;
    };
    const shop = { state: runRunExample(marked, { kind: "run", id: "shop", title: "", teaches: [], setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 6 }, gold: 900, deck: deckOf(8, 0), board: [], offDutyLeft: 2 }, script: [act({ do: "fence" })] }).trace.at(-1)!.after };
    if (shop.state.screen.screen !== "fence") throw new Error("no shop");
    const { stock } = shop.state.screen;
    stock.cards = stock.cards.map((c, i) => ({ ...c, offer: { ...c.offer, tier: 1 }, sold: i === 1 }));
    const pages: [string, GameState, (s: Store) => void][] = [
      ["the shop", shop.state, () => undefined],
      ["a card picked up in the shop", shop.state, (s) => s.pickUp(legalActions(marked, shop.state).find((l) => l.action.t === "buyCard")!.key)],
      ["the shop's list of what to take out", shop.state, (s) => s.setRemoval({ pick: Object.values(shop.state.run.deck)[0]!.uid })],
      ...(["remove", "copy"] as const).map((does): [string, GameState, (s: Store) => void] => {
        const s = with_((x) => void (x.screen = { screen: "study", left: 1, does }));
        return [does, s, (store) => store.pickUp(legalActions(marked, s)[0]!.key)];
      }),
      ["the last page of a run won", with_((x) => void (x.screen = { screen: "over", result: "won" })), () => undefined],
      ["of a run lost", with_((x) => void (x.screen = { screen: "over", result: "lost" })), () => undefined],
    ];
    const bare = pages.flatMap(([name, state, then]) => {
      const store = shown(state);
      then(store);
      const drawn = [render(store), render(store, phoneFrame()), drawer(store, "deck")];
      return drawn.flatMap(bareOn).map((x) => `${name}: ${x}`);
    });
    expect([...new Set(bare)].slice(0, 40)).toEqual([]);
  });
});

describe("a card's name in the words of the game", () => {
  it("has its + in every line of the log, every rule's words and every move, whatever case is played", () => {
    const bare = cases.flatMap((c, n) => {
      let s = fight(n);
      let roll = n * 7919 + 1;
      const out: string[] = [];
      for (let i = 0; i < 18; i++) {
        const before = observe(marked, s);
        if (before.screen.view !== "encounter") break;
        out.push(renderObservation(before));
        const all = legalActions(marked, s);
        const plays = all.filter((l) => !l.key.startsWith("endTurn"));
        const from = plays.length > 0 && i % 4 !== 3 ? plays : all;
        roll = (roll * 48271) % 2147483647;
        const r = step(marked, s, from[roll % from.length]!.action);
        if (!r.ok) break;
        out.push(...narrate(r.events, before, observe(marked, r.state), { turns: "rule", content: marked.content }));
        s = r.state;
      }
      return out.flatMap(bareOn).map((x) => `${c.id}: ${x}`);
    });
    expect([...new Set(bare)].slice(0, 40)).toEqual([]);
  }, 120_000);
});

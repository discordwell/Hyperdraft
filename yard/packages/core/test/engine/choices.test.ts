// A choice in the middle of a play (KEPT.md, bugs 10 and 12).

import { describe, expect, it } from "vitest";
import type { CardDef, CardUid, Effect, Game, GameState, Mechanic } from "../../src/index.ts";
import { beginModuleChoice, beginPick, cardId, createLog, encSim, legalActions, observe, runEffect, step, takesBack } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";
import { game as onMap } from "../../../../games/stub-map/content/index.ts";
import { changed, first, keys, press, withModule } from "../play.ts";

const inFight = (s: GameState): boolean => s.screen.screen === "encounter";
const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return s.screen.enc;
};
const does = (g: Game, s: GameState, f: (es: ReturnType<typeof encSim>) => void): GameState => changed(s, (x) => f(encSim({ game: g, state: x, log: createLog(false) })));
const pending = (g: Game, s: GameState) => {
  const { screen } = observe(g, s);
  return screen.view === "encounter" ? screen.pending : null;
};

// 2026-12-22: "up to 1", said the page of a choice that had to be made, and three people looked for a way to take none.
it("that has to be made is asked as one, and lists no way out", () => {
  const taken: CardUid[] = [];
  const g = withModule(onMap, { handChoice: { take: (_es, _s, _ev, uid) => void taken.push(uid), words: () => ({ pick: "", done: "" }), pick: () => null } });
  const s = first(g, inFight), id = g.rules.mechanics.defining.id;
  const [must, may] = [true, false].map((m) => does(g, s, (es) => beginModuleChoice(es, { id, ev: "burn" }, 1, m)));
  expect([pending(g, must!), keys(g, must!)]).toEqual([expect.objectContaining({ must: true }), enc(s).piles.hand.map((h) => `chooseCard:${h.uid}`)]);
  expect(keys(g, may!)).toContain("doneChoosing");
  expect([enc(press(g, must!, "chooseCard").s).pending, taken.length > 0]).toEqual([null, true]);
});

// 2026-12-06: with cards kept in sight and none left to turn up, a scry did nothing at all.
it("a scry that finds no new card still lets one order what is seen, and throw it away", () => {
  const g = noir as unknown as Game;
  const s = changed(first(g, inFight), (x) => {
    const { piles } = enc(x);
    piles.window = piles.unseen.splice(0, 2);
    piles.unseen.splice(0);
    piles.discard.splice(0);
  });
  const [a, b] = enc(s).piles.window;
  const asks = does(g, s, (es) => runEffect(es, [{ op: "scry", n: 3 }], { source: { src: "case" }, target: null, subject: null, paired: false }, null));
  expect(enc(asks).pending).not.toBeNull();
  const left = (window: readonly CardUid[]) => {
    const r = step(g, asks, { t: "scryPlace", window });
    return r.ok && [enc(r.state).piles.window, enc(r.state).piles.discard];
  };
  expect([[b!, a!], [b!], []].map(left)).toEqual([[[b, a], []], [[b], [a]], [[], [a, b]]]);
});

describe("from a list that a card opens", () => {
  const card = (key: string, effect: Effect): CardDef => ({ ...Object.values(onMap.content.cards).find((c) => c.type !== "junk")!, id: cardId(key), name: key, type: "skill", base: { cost: 1, keywords: [], effect }, upgraded: { cost: 1, keywords: [], effect } }) as CardDef;
  const { id } = onMap.rules.mechanics.defining, sell = card("sell", [{ op: "mech", id, ev: "sell", n: 1 }]);
  const picks = {
    first: (es, _s, uid) => (es.run.deck[uid]!.card === sell.id ? { ev: "sell", n: 1 } : null),
    lays: () => [],
    list: (es) => [...es.enc.piles.unseen].toSorted((x, y) => x - y).map((uid) => ({ card: uid, why: es.enc.player.energy < 1 ? "too dear" : null })),
    take: (es, _s, _c, uid) => {
      es.enc.player.energy -= 1;
      es.enc.piles.unseen.splice(es.enc.piles.unseen.indexOf(uid), 1);
      es.enc.piles.hand.push({ uid, paired: false });
    },
    words: () => ({ title: "Pick", cost: "1 each", pick: "take", back: "go back", done: "done" }),
    pick: () => null,
  } satisfies Mechanic["picks"];
  const mod = withModule(onMap, { picks, ownOp: { text: () => "pick", apply: (es, _s, ev, n) => (beginPick(es, { id, ev }, n), true) } });
  const g: Game = { ...mod, content: { ...mod.content, cards: { ...mod.content.cards, [sell.id]: sell }, starterDeck: Array.from({ length: 9 }, () => sell.id) } };
  const s = first(g, inFight), open = press(g, s, "play").s;

  it("nothing is paid before the first is taken, and going back leaves the fight as it was", () => {
    expect([enc(open).player.energy, enc(open).piles.hand.length]).toEqual([enc(s).player.energy, enc(s).piles.hand.length]);
    expect(press(g, open, "doneChoosing").s.screen).toEqual(s.screen);
  });
  it("the first one taken plays the card, undo takes it back, and the list is closed once nothing more can be paid for", () => {
    const take = legalActions(g, open).find((l) => l.action.t === "chooseCard")!, r = step(g, open, take.action);
    if (!r.ok) throw new Error("refused");
    expect([enc(s).player.energy - enc(r.state).player.energy, takesBack(g, open, take.action, r.events)]).toEqual([2, true]);
    let now = r.state;
    while (enc(now).pending !== null) now = press(g, now, "chooseCard").s;
    expect([enc(now).player.energy, enc(now).piles.discard.length]).toEqual([0, 1]);
  });
});

// Lord Alabaster's collection on the page (hung.tsx), at the desk and on a phone: each piece says what it will add to his
// hit before anything is played, the cards that would bring one down say so, what a card picked up says of him is what he
// does once it is played, and a piece that is down says that its kind counts double. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/hung.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, fight } from "../../content/keys.ts";
import { COLLECTION, pieceHits } from "../../mechanics/line/spots-bosses.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { stampOf } from "../fight.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { encounterOf } from "../table.tsx";
import { ahead, playLooked } from "../would.ts";

/** A trick of each kind. */
const FOUR = ["kickflip", "five_o", "windmill", "nose_grab"] as const;
const HAND = ["kickflip", "smith", "five_o", "ollie", "brace"] as const;
const dealt = (difficulty: Difficulty): GameState => plantHand(game, fightOf(game, fight("a3-collection"), [...HAND, ...Array.from({ length: 10 }, () => "brace")], { hp: 200, difficulty }), [...HAND]);

/** The fight's page at rest; with a card of the hand picked up, once what it would do has been worked out. */
async function page(state: GameState, [w, h]: readonly [number, number], card: string | null = null): Promise<string> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  if (card !== null) {
    const uid = uidOf(state, card), o = store.getSnapshot().model.obs!;
    store.send({ kind: "local", msg: { t: "aim", card: uid } });
    const key = playLooked(o, uid, null)!;
    ahead.begin(o);
    ahead.first(key);
    while (ahead.read(o, key) === undefined) await new Promise((r) => setTimeout(r, 1));
  }
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}
const uidOf = (s: GameState, card: string): number => Object.values(s.run.deck as unknown as Record<string, { uid: number; card: string }>).find((c) => c.card === card)!.uid;
const does = (s: GameState, key: string): GameState => {
  const r = step(game, s, legalActions(game, s).find((l) => l.key === key)!.action);
  if (!r.ok) throw new Error(key);
  return r.state;
};
/** Each piece by its kind: where it is and the number on it. */
const pieces = (html: string): Readonly<Record<string, string>> => Object.fromEntries([...html.matchAll(/data-hung="(\w+)" data-hung-is="(\w+)".*?<\/svg>([^<]*)<\/span>/g)].map((m) => [m[1]!, `${m[2]} ${m[3]}`]));
/** What the cards in her hand are stamped with, left to right. */
const stamps = (html: string): readonly string[] => [...html.matchAll(/data-stale="".*?(?:<\/svg>|<\/i>|<\/span>)?(\+\d+)<\/span>/g)].map((m) => m[1]!);

describe.each([[[1728, 934]], [[844, 390]]] as const)("Lord Alabaster's collection at %s", (size) => {
  it.each(["hard", "regular"] as const)("says on every piece, and on every card that brings one down, what it adds (%s)", async (difficulty) => {
    const n = pieceHits(difficulty === "hard"), html = await page(dealt(difficulty), size);
    expect(pieces(html)).toEqual({ spin: `up ${n}`, grind: `up ${n}`, hands: `up ${n}`, flip: `up ${n}` });
    // The Kickflip and the 5-0 have one symbol each and the Smith two; the Ollie and the Brace none.
    expect([...stamps(html)].sort()).toEqual([`+${n}`, `+${n}`, `+${2 * n}`].sort());
  });
  it("says before a card is played what it makes of his hit, then has the piece over her, then in the pool with a ×2", async () => {
    const s = dealt("hard"), n = pieceHits(true), kick = uidOf(s, "kickflip");
    expect(await page(s, size)).not.toContain(`data-blow="${n}"`);
    expect(await page(s, size, "kickflip")).toContain(`data-blow="${n}"`);
    const played = does(s, `play:${kick}`), on = await page(played, size);
    expect(pieces(on)).toMatchObject({ flip: `loose ${n}`, spin: `up ${n}` });
    expect(pieces(await page(does(played, "endTurn:ride"), size))).toMatchObject({ flip: `down ×${COLLECTION.counts}`, spin: `up ${n}` });
  });
  // Regression (played by mouse, 2026-12-24): with the last piece off its chain, all those over her head said 0.
  it("says on a piece over her what it hits for once none hangs any more", async () => {
    const all = [...FOUR], s = plantHand(game, fightOf(game, fight("a3-collection"), [...all, ...Array.from({ length: 10 }, () => "brace")], { hp: 200, difficulty: "hard" }), all);
    const loose = all.reduce((at, card) => does(at, `play:${uidOf(at, card)}`), s), n = pieceHits(true);
    expect(pieces(await page(loose, size))).toEqual({ spin: `loose ${n}`, grind: `loose ${n}`, hands: `loose ${n}`, flip: `loose ${n}` });
  });
});

describe("the stamp on a card in hand", () => {
  /** What stands over his head. */
  const hits = (s: GameState): number => {
    const { screen } = client.engine.observe(s);
    return (screen.view === "encounter" ? screen.enemies[0]!.intent?.parts ?? [] : []).reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
  };
  it.each([[], ["locals_only"]])("is what playing it adds to his hit, for every card of the game (parts: %s)", (...parts) => {
    const wrong: string[] = [];
    for (const card of CARD_KEYS) for (const upgraded of [false, true]) {
      const s = plantHand(game, fightOf(game, fight("a3-collection"), [card, ...Array.from({ length: 12 }, () => "brace")], { hp: 200, difficulty: "hard", parts, fixed: upgraded ? [0] : [] }), [card]);
      const play = legalActions(game, s).find((l) => l.key.startsWith("play:"));
      if (play === undefined) continue;
      const o = client.engine.observe(s), inHand = encounterOf(o)!.hand.find((h) => h.card === card)!;
      const said = stampOf(inHand as never, mechOf(o), parts.length > 0), r = step(game, s, play.action);
      if (!r.ok || r.state.screen.screen !== "encounter" || r.state.screen.enc.pending !== null) continue;
      const adds = hits(r.state) - hits(s), says = said?.glyph === "hit" ? Number(said.says) : 0;
      if (adds !== says) wrong.push(`${card}${upgraded ? "+" : ""}: says ${says}, adds ${adds}`);
    }
    expect(wrong).toEqual([]);
  });
});

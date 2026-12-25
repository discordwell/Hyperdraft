// What kind of trick a card is, by its sign (signs.tsx): every card of the game wears on its picture the kinds the engine
// puts on the line for it, as many as it lays; a card drawn by its spine says them beside its number and not twice; and
// every word of a card's rule that names a kind is that kind's term, before which its sign is drawn. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/signs.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFaceView, GameState } from "../../../../packages/core/src/index.ts";
import { cardTextAt, gameForRun, legalActions, observe, tierMark } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { countSaidNow, glanceOf } from "../../mechanics/line/glance.ts";
import { act, edit, fightOf } from "../../test/helpers/fight.ts";
import { HandFace } from "../hand-face.tsx";
import { SlimFace } from "../hand-slim.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { cardMarks, encounterOf, faceOf } from "../table.tsx";
import { lay, plantHand } from "./pack.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const draw = (c: CardFaceView, spine: boolean): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(HandFace, { face: faceOf(c), w: 166, h: 190, zone: "hand", kindWord: false, ...(spine ? { spine: true, inSight: 60, marksIn: 60 } : {}) })));

/** Every card as it is first met, with what it lays on the line. */
const cards = Object.entries(game.content.cards).flatMap(([k, def]) =>
  def.type === "junk" ? [] : [{ k, symbols: glanceOf(game, def, 0).line?.symbols ?? [], view: { card: k, tier: 0, type: def.type, name: def.name, cost: 1, rarity: def.rarity, text: cardTextAt({ game, combat: null }, def, 0), upgraded: false, tierMark: tierMark(game, def, 0), upgrade: null } as unknown as CardFaceView }],
);
/** The same card where its words have no room: in a phone's hand, and on a page's smaller face. */
const small = (c: CardFaceView): readonly string[] => [
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(SlimFace, { face: faceOf(c), w: 90, h: 130, zone: "hand", inSight: 60 }))),
  draw(c, true),
];

describe("a card's own number", () => {
  // The owner, 2026-12-23, on "+4 is white, +2 yellow": they mean two things, so the pointer says which on both.
  it("says under the pointer whether the line multiplies it", () => {
    const said = new Set(cards.flatMap(({ k, view }) => {
      const html = draw(view, false), sort = /data-card-points="(\w+)"/.exec(html)?.[1];
      if (sort === undefined) return [];
      const tag = html.slice(html.lastIndexOf("<span", html.indexOf("data-card-points")), html.indexOf(">", html.indexOf("data-card-points")));
      expect(tag, k).toContain(sort === "plain" ? "The multiplier doesn" : "It is multiplied when you land.");
      return [sort];
    }));
    expect([...said].sort()).toEqual(["line", "plain"]);
  });
});

describe("a card where its words have no room", () => {
  // The lead, 2026-12-23: 47 cards did what no sign said, so their small face had an empty strip, five of them beside a price.
  it("says something of what it does, on every card there is, each by a picture the page has", () => {
    for (const [k, def] of Object.entries(game.content.cards))
      for (const tier of [0, 1]) {
        const marks = cardMarks({ card: k, tier, type: def.type, text: cardTextAt({ game, combat: null }, def, tier) } as unknown as Parameters<typeof cardMarks>[0]).flat();
        expect(marks.length, `${k} at ${tier}`).toBeGreaterThan(0);
        for (const m of marks) if (m.glyph !== undefined) expect(client.glyphs[m.glyph], `${k}: ${m.glyph}`).toBeDefined();
      }
  });
  // Regression (a cold reader, 2026-12-25): on a phone Duck! showed the card it draws and no Block, and it would have given 24.
  it("shows the Block and the points a card's words count to now: what playing it then brings, by the rules", () => {
    const seen = new Set<string>(), LINES: readonly (readonly CardKey[])[] = [[], ["ollie_180", "five_o", "kickflip", "nose_grab"], ["five_o", "handrail", "kickflip", "kickflip", "nose_grab"]];
    const has = (s: GameState) => { const o = observe(game, s), line = mechOf(o as never)!.line, enc = encounterOf(o as never)!; return { o, enc, block: enc.block, points: line.points.tricks }; };
    for (const plays of LINES) {
      const from = lay(edit(game, fightOf(game, fight("a1-first-boots"), STARTER), (es) => { es.enc.player.block = 7; }), plays, plays);
      for (const [k, def] of Object.entries(game.content.cards))
        for (const tier of [0, 1]) {
          if (def.type === "junk") continue;
          const s = edit(game, plantHand(from, [k, "ollie", "smith"]), (es) => { (es.run.deck[es.enc.piles.hand[0]!.uid] as { tier: number }).tier = tier; }), before = has(s), card = before.enc.hand[0]!;
          const { counts } = glanceOf(game, def, tier), now = countSaidNow(card.text);
          if (counts === null || now === null) continue;
          const key = legalActions(gameForRun(game, s.run), s).map((x) => x.key as string).find((x) => x === `play:${card.uid}` || x.startsWith(`play:${card.uid}:`));
          if (key === undefined) continue;
          const marks = cardMarks(card).flat(), after = has(act(game, s, key).state), name = `${k} at ${tier} after ${plays.length}: ${card.text}`;
          const shown = counts === "block" ? marks.find((m) => m.glyph === "guard")?.text : (marks.find((m) => m.glyph === "line") ?? marks.find((m) => m.glyph === undefined && m.text!.startsWith("+")))?.text;
          expect(shown, name).toBe(counts === "block" ? String(after.block - before.block) : `+${after.points - before.points}`);
          seen.add(k);
        }
    }
    expect([...seen]).toEqual(expect.arrayContaining(["duck", "come_at_me", "barricade", "bank_it", "let_go", "dig_in", "carve", "owe_it"]));
  });
});

describe("a card's price where its words have no room", () => {
  // Regression (a stranger, 2026-12-22): Overrotate's health and Energy Drink's coin were to be read only once the card was up.
  it("shows what it takes in health, coin or a debt, and what else it takes from her", () => {
    let marked = 0;
    for (const [k, def] of Object.entries(game.content.cards)) {
      if (def.type === "junk") continue;
      for (const tier of [0, 1]) {
        const view = { card: k, tier, type: def.type, name: def.name, cost: 0, rarity: def.rarity, text: cardTextAt({ game, combat: null }, def, tier), tierMark: tierMark(game, def, tier) } as unknown as CardFaceView;
        const { takes } = glanceOf(game, def, tier);
        for (const html of small(view)) {
          expect([...html.matchAll(/data-takes="([^"]*)"/g)].map((m) => m[1]), `${k} at ${tier}`).toEqual(takes.map((t) => `${t.of}:${t.n ?? "all"}`));
          for (const t of takes) if (t.n !== null && t.of !== "debt" && t.of !== "junk") expect(html.replace(/<svg[\s\S]*?<\/svg>/g, "#").replace(/<[^>]+>/g, ""), `${k} at ${tier}`).toContain(`\u2212${t.n}#`);
        }
        marked += takes.length;
      }
    }
    expect(marked).toBeGreaterThan(50);
  });
});

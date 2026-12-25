// What kind of trick a card is, by its sign (signs.tsx): every card of the game wears on its picture the kinds the engine
// puts on the line for it, as many as it lays; a card drawn by its spine says them beside its number and not twice; and
// every word of a card's rule that names a kind is that kind's term, before which its sign is drawn. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/signs.test.tsx

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFaceView, GameState } from "../../../../packages/core/src/index.ts";
import { cardTextAt, gameForRun, legalActions, observe, tierMark } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { wordsOf } from "../../../../packages/shell/src/ui/card/faces.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { PRINTED } from "../../mechanics/line/data.ts";
import { countSaidNow, glanceOf, pointsSaid } from "../../mechanics/line/glance.ts";
import { act, edit, fightOf } from "../../test/helpers/fight.ts";
import { EDGES, HandFace, cardTop, handLine, pictureOf, stampTop, wordsRoom } from "../hand-face.tsx";
import { SlimFace, middleIn } from "../hand-slim.tsx";
import client from "../index.tsx";
import { UNTIL_PAINTED } from "../middles.ts";
import type { Shape } from "../shape.tsx";
import { KINDS, TERM, mechOf } from "../shape.tsx";
import { STICKERS, cutName } from "../stickers.ts";
import { HAND_ROW, SLOT_MOST, cardMarks, encounterOf, faceOf } from "../table.tsx";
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
const pinned = (html: string): string | undefined => /data-card-signs="([^"]*)"/.exec(html)?.[1];
/** A card that says no kind at all pins nothing, and is cut plain by the sheet itself. */
const cut = (html: string): string => /data-cut="([^"]*)"/.exec(html)?.[1] ?? cutName([]);
const WORD = { spin: /\bspins?\b/gi, grind: /\bgrinds?\b/gi, hands: /\bhand tricks?\b/gi, flip: /\bflips?\b/gi } as const;

describe("a stamp on a card in hand", () => {
  // Regression (2026-12-23): the worm's sign lay on the wheel of four cards of five, and nobody could read what they cost.
  it("lies on the picture whatever the card costs and however many words it has, clear of the wheel under it", () => {
    const STAMP = 24, h = SLOT_MOST.h;
    for (const w of [HAND_ROW.whole, 136, SLOT_MOST.w])
      for (const cost of [0, 1, 2, 3, 4, null]) {
        expect(stampTop(h, cost) - cardTop(h, cost) + STAMP, `cost ${cost} at ${w}`).toBeLessThanOrEqual(pictureOf(w, h, cost));
      }
  });
});

describe("a card in its place in the hand", () => {
  // Regression (2026-12-23): its button lays its face out in a column no taller than the place, and squeezed each card of
  // cost 2 or more to that: drawn from its own top, it hung a finger's width over the others' foot.
  it("stands on the hand's foot whatever it costs, no taller than the others only while it is looked at", () => {
    const view = cards[0]!.view, h = 200;
    for (const cost of [0, 1, 2, 3])
      for (const up of [false, true]) {
        const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(HandFace, { face: faceOf({ ...view, cost } as CardFaceView), w: 166, h, zone: "hand", kindWord: false, upright: up })));
        const style = /class="card"[^>]*style="([^"]*)"/.exec(html)?.[1] ?? "", px = (name: string): number => Number(new RegExp(`(?:^|;)${name}:(-?[\\d.]+)`).exec(style)?.[1] ?? 0);
        expect(px("top") + px("height"), `cost ${cost}`).toBe(h);
        expect(style, `cost ${cost}`).toMatch(/(?:^|;)flex:none/);
        if (up) expect(px("height"), `cost ${cost}`).toBeLessThanOrEqual(h);
      }
  });
});

describe("the picture of a card in the hand", () => {
  // The owner, 2026-12-23: "Names jump in the hand", and on the sheet of 2026-12-24 those of one line of words and of two
  // stand level, over a picture 110 high, and one that says nothing is all picture. So the names stand at a few heights
  // and no more, whatever size the words came out at.
  it("has what the card's own words leave, by whole lines, and never less than the longest rule leaves it", () => {
    const { words } = handLine(SLOT_MOST.w), line = 24.4, rooms = [1, 2, 3, 4].map((n) => wordsRoom(n * line, words));
    expect(rooms[0]).toBe(rooms[1]);
    expect(rooms[2]).toBeGreaterThan(rooms[1]!);
    expect(rooms[3]).toBe(words);
    // Four lines at a smaller size have the room of four, and three of three.
    expect(wordsRoom(4 * line * 0.82, words)).toBe(rooms[3]);
    expect(wordsRoom(3 * line * 0.88, words)).toBe(rooms[2]);
    expect(SLOT_MOST.h - EDGES * SLOT_MOST.w - handLine(SLOT_MOST.w).strip - rooms[1]!).toBeGreaterThanOrEqual(104);
  });
  it("has the same most room for its words on every card, whatever it costs or says, whole or drawn small", () => {
    const line = (html: string): string => /data-one-line[^>]*style="([^"]*)"/.exec(html)?.[1]?.match(/--(words|strip):[\d.]+px/g)?.join(" ") ?? "none";
    const whole = new Set(cards.flatMap(({ view }) => [0, 3].map((cost) => line(draw({ ...view, cost } as CardFaceView, false))))), slim = new Set(cards.map(({ view }) => line(small(view)[0]!)));
    expect([...whole]).toHaveLength(1);
    expect([...slim]).toHaveLength(1);
    expect(`${[...whole]} ${[...slim]}`).not.toContain("none");
  });
  it("is that of its new painting where one has come: the old picture's middle has gone with it", () => {
    const arrived = Object.keys(JSON.parse(readFileSync(new URL("../../../../../art-runs/yard-only-skating/arrived.json", import.meta.url), "utf8")) as object);
    expect(arrived.map((k) => k.replace("card.", "")).filter((k) => k in UNTIL_PAINTED), "take these out of UNTIL_PAINTED (middles.ts), and give each a line of its own in MIDDLES").toEqual([]);
  });
  // Regression (2026-12-24, all cards side by side): over four lines of words a card shows 84 hundredths of its picture's height,
  // and Easy Come and Push lost the top of her head, which begins 4 hundredths down in both.
  it("cuts no head that is at the top of its picture, and none at the foot of one she is upside down in", () => {
    const top = (k: string): number => client.art.middle!(`card/${k}`)![1] * (1 - 0.84);
    for (const k of ["easy_come", "push", "nosebone", "blur"]) expect(top(k), k).toBeLessThan(0.04);
    for (const k of ["backspin", "where_am_i"]) expect(1 - 0.84 - top(k), k).toBeLessThan(0.04);
  });
  // The middle of a picture is said once (middles.ts), and every place that shows a card asks it there.
  it("lies by the card's own middle, and on one half under the next by the middle of what is in sight", () => {
    for (const { k, view } of cards) {
      const { art } = faceOf(view);
      if (art === null) continue;
      const [across, down] = client.art.middle!(art)!, at = (html: string): string => /data-art="card[^>]*object-position:([^;"]*)/.exec(html)?.[1] ?? "none";
      for (const share of [across, down]) expect(share, k).toBeGreaterThanOrEqual(0), expect(share, k).toBeLessThanOrEqual(1);
      expect(at(draw(view, false)), k).toBe(`${across * 100}% ${down * 100}%`);
      expect(at(small(view)[0]!), k).toBe(middleIn(art, 90, 60));
    }
  });
});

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

describe("what the pointer says of a card", () => {
  // Regression (2026-12-23): held, a card told all but its number, which stands on its name's strip and not in its words.
  it("is all of it, with the number that stands apart on its face", () => {
    const apart = cards.filter(({ view }) => {
      const face = faceOf(view), whole = wordsOf(face);
      expect(whole, view.name).toBe(view.text);
      if (face.text === whole) return false;
      expect(whole, view.name).toContain(`+${pointsSaid(view.text)!.n} `);
      return true;
    });
    expect(apart.length).toBeGreaterThan(cards.length / 3);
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
  it("says that nobody can know it where they hide what is coming", () => {
    const duck = { card: "duck", tier: 0, type: game.content.cards["duck" as keyof typeof game.content.cards]!.type } as unknown as Parameters<typeof cardMarks>[0], text = "Snap. Gain Block equal to what is coming at you this turn";
    expect(cardMarks({ ...duck, text: `${text} (? now). Draw 1 card.` })).toEqual([[{ glyph: "guard", text: "?" }, { glyph: "draw", text: "1" }]]);
    expect(cardMarks({ ...duck, text: `${text} (0 now). Draw 1 card.` })).toEqual([[{ glyph: "guard", text: "0" }, { glyph: "draw", text: "1" }]]);
    expect(cardMarks({ ...duck, text: `${text}. Draw 1 card.` }), "in no hand").toEqual([[{ glyph: "draw", text: "1" }]]);
  });
  it("asks nothing for each of something there is none of yet", () => {
    const def = game.content.cards["primo" as keyof typeof game.content.cards]!, health = (flips: number) => glanceOf(game, def, 0, { ...PRINTED, flipsThisTurn: flips }).takes.map((t) => t.n);
    expect([health(0), health(2)]).toEqual([[], [2]]);
  });
});

describe("a card's kinds by their signs", () => {
  it("cut every card out by what it lays on the line, and stand on its picture where that is more than one", () => {
    for (const { k, symbols, view } of cards) {
      const html = draw(view, false);
      expect(cut(html), k).toBe(cutName(symbols));
      expect(pinned(html), k).toBe(symbols.length < 2 ? undefined : symbols.join(" "));
      const plate = html.slice(html.indexOf("data-card-signs"));
      // Each drawn, or past three each kind once with how often; one of each kind is its signs alone, or the row is wider than the card.
      const each = new Set(symbols);
      if (symbols.length > 3 && symbols.length > each.size) for (const s of each) expect(plate, k).toContain(`×${symbols.filter((x) => x === s).length}`);
      else if (symbols.length > 1) {
        expect(plate.match(/<svg/g)?.length, k).toBe(symbols.length);
        expect(plate, k).not.toContain("×");
      }
    }
    expect(cards.filter((c) => c.symbols.length > 0).length).toBeGreaterThan(80);
  });

  it("cut a card drawn by its spine as they cut the whole one", () => {
    for (const { k, symbols, view } of cards) expect(cut(draw(view, true)), k).toBe(cutName(symbols));
  });

  it("stand before each word of a rule that names a kind", () => {
    let said = 0;
    for (const { k, view } of cards) {
      const html = draw(view, false);
      for (const kind of KINDS) {
        const words = view.text.match(WORD[kind])?.length ?? 0;
        if (words === 0) continue;
        said += words;
        expect(html.split(`data-term="${TERM.kind[kind]}"`).length - 1, `${k}: ${view.text}`).toBeGreaterThanOrEqual(words);
        expect(html, k).toContain(`.card-text [data-term="${TERM.kind[kind]}"]::before`);
      }
    }
    expect(said).toBeGreaterThan(100);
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

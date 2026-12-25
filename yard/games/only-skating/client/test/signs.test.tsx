// What a card says where its words have no room, in a phone's hand and on a page's smaller face (signs.tsx, hand-slim.tsx):
// what it does, what it brings now, and what it costs, for every card there is, fixed or not.

import { expect, it } from "vitest";
import type { CardFaceView, GameState } from "../../../../packages/core/src/index.ts";
import { cardTextAt, gameForRun, legalActions, observe, tierMark } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { countSaidNow, glanceOf } from "../../mechanics/line/glance.ts";
import { act, edit, fightOf } from "../../test/helpers/fight.ts";
import { HandFace } from "../hand-face.tsx";
import { SlimFace } from "../hand-slim.tsx";
import client from "../index.tsx";
import { mechOf } from "../shape.tsx";
import { cardMarks, encounterOf, faceOf } from "../table.tsx";
import { lay, plantHand } from "./pack.tsx";
import { boxAt, elements, markup, storeAt } from "./page.tsx";

const CARDS = Object.entries(game.content.cards).flatMap(([k, def]) => [0, 1].map((tier) => ({ k, def, tier, name: `${k} at ${tier}`, view: { card: k, tier, type: def.type, name: def.name, cost: 0, rarity: def.rarity, text: cardTextAt({ game, combat: null }, def, tier), upgraded: false, tierMark: tierMark(game, def, tier), upgrade: null } as unknown as CardFaceView }))), PLAYED = CARDS.filter(({ def }) => def.type !== "junk");
const store = storeAt(null), desk = boxAt("desk");
const face = (c: CardFaceView, spine: boolean) => markup(store, desk, <HandFace face={faceOf(c)} w={166} h={190} zone="hand" kindWord={false} {...(spine ? { spine: true, inSight: 60, marksIn: 60 } : {})} />), slim = (c: CardFaceView) => markup(store, desk, <SlimFace face={faceOf(c)} w={90} h={130} zone="hand" inSight={60} />);

// The owner, 2026-12-23, on "+4 is white, +2 yellow": they mean two things, so the pointer says which on both.
it("a card's own number says under the pointer whether the line multiplies it", () => {
  const says = PLAYED.flatMap(({ view }) => elements(face(view, false)).flatMap(({ attrs: a }) => (a["data-card-points"] === undefined ? [] : [`${a["data-card-points"]}: ${a["data-tip-line"]?.includes("The multiplier doesn't") ? "never" : a["data-tip-line"]?.includes("It is multiplied when you land.") ? "multiplied" : a["data-tip-line"]}`])));
  expect([...new Set(says)].toSorted()).toEqual(["line: multiplied", "plain: never"]);
});

// The lead, 2026-12-23: 47 cards did what no sign said, so their small face had an empty strip, five of them beside a price.
it("a card says something of what it does by its signs, each a picture the page has", () => {
  for (const { view, name } of CARDS) {
    const marks = cardMarks(view as never).flat();
    expect([marks.length > 0, marks.filter((m) => m.glyph !== undefined && client.glyphs[m.glyph] === undefined)], name).toEqual([true, []]);
  }
});

// Regression (a cold reader, 2026-12-25): on a phone Duck! showed the card it draws and no Block, and it would have given 24.
it("its signs have the Block and the points its words count to now: what playing it then brings, by the rules", () => {
  const seen = new Set<string>(), LINES: readonly (readonly CardKey[])[] = [[], ["ollie_180", "five_o", "kickflip", "nose_grab"], ["five_o", "handrail", "kickflip", "kickflip", "nose_grab"]];
  const has = (s: GameState) => { const o = observe(game, s), enc = encounterOf(o as never)!; return { enc, block: enc.block, points: mechOf(o as never)!.line.points.tricks }; };
  for (const plays of LINES) {
    const from = lay(edit(game, fightOf(game, fight("a1-first-boots"), STARTER), (es) => void (es.enc.player.block = 7)), plays, plays);
    for (const { k, def, tier, name } of PLAYED) {
      const s = edit(game, plantHand(from, [k, "ollie", "smith"]), (es) => void ((es.run.deck[es.enc.piles.hand[0]!.uid] as { tier: number }).tier = tier)), before = has(s), card = before.enc.hand[0]!, { counts } = glanceOf(game, def, tier);
      const key = legalActions(gameForRun(game, s.run), s).map((x) => x.key as string).find((x) => `${x}:`.startsWith(`play:${card.uid}:`));
      if (counts === null || countSaidNow(card.text) === null || key === undefined) continue;
      const marks = cardMarks(card).flat(), after = has(act(game, s, key).state);
      const shown = counts === "block" ? marks.find((m) => m.glyph === "guard")?.text : (marks.find((m) => m.glyph === "line") ?? marks.find((m) => m.glyph === undefined && m.text!.startsWith("+")))?.text;
      expect(shown, `${name} after ${plays.length}: ${card.text}`).toBe(counts === "block" ? String(after.block - before.block) : `+${after.points - before.points}`);
      seen.add(k);
    }
  }
  expect(seen.size).toBeGreaterThan(7);
});

// Regression (a stranger, 2026-12-22): Overrotate's health and Energy Drink's coin were to be read only once the card was up.
it("its face shows what it takes in health, coin or a debt, and what else it takes from her", () => {
  let marked = 0;
  for (const { def, tier, view, name } of PLAYED) {
    const { takes } = glanceOf(game, def, tier);
    for (const html of [slim(view), face(view, true)]) {
      expect(elements(html).flatMap((e) => e.attrs["data-takes"] ?? []), name).toEqual(takes.map((t) => `${t.of}:${t.n ?? "all"}`));
      for (const t of takes) if (t.n !== null && t.of !== "debt" && t.of !== "junk") expect(html.replace(/<svg[\s\S]*?<\/svg>/g, "#").replace(/<[^>]+>/g, ""), name).toContain(`\u2212${t.n}#`);
    }
    marked += takes.length;
  }
  expect(marked).toBeGreaterThan(50);
});

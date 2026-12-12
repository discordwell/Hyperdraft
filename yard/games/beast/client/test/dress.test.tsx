// The dress unit's tests (T7 r1, unit "dress"): beast's video dress (dress.tsx) is never a control nor drawn as one, its
// lines said over a fight stand in twelve words, the end-turn control keeps its plain words, and no ink of it is red or
// orange (LN24: nobody's site, no red; packet section 2).
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Observation, View } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { PIECES, SAID_BY_ROW, pieceCaseId, sceneOf } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { CHAPTER_NARROW, DRESS, DRESSED_BAR, FIGHT_CLOSES, FIGHT_LINES, CAPTION_LINES, IN_CELLS_FIELD, INKS, JOKE, LIKES, WATCHING, beatsOf, likes, watching, captions, captionsOf, route, speakerName } from "../dress.tsx";
import type { BeastObs } from "../shape.tsx";
import { GLYPHS } from "../shape.tsx";
import { sheetOf, sheetSvg } from "../grid.tsx";
import { PALETTE } from "../skin.tsx";

/** The words a player reads in a run of text, counted as the walker counts them (packages/shell/gfx/facts.ts). */
const tokens = (s: string): string[] => s.split(/\s+/).filter((w) => /\p{L}/u.test(w));

/** A new run's first page: the cold open's fight (two Night Guards on seed 7). */
function opening(): BeastObs {
  const s = newRun(game, { seed: seed(7), difficulty: "regular", profile: NEW_PROFILE });
  return { ...observe(game, s), door: "hold", turn: null, inCells: 0, wonLast: null, owed: [] };
}

/** The same page, standing in another room's fight. */
const inRoom = (o: BeastObs, key: string): BeastObs => {
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  return { ...o, screen: { ...o.screen, case: { id: pieceCaseId({ key }), name: key } } };
};

/** A model on that page with the presented view at a turn (0: the fight's start not folded in yet). */
const at = (o: BeastObs, turn: number) => ({ obs: o, shown: o, view: { encounter: { turn } } as unknown as View });

const markup = (n: ReactNode): string => renderToStaticMarkup(<>{n}</>);
const textOf = (html: string): string => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");

/** What would make a part pressable or pass for something to press (screen.dress's `pressable`). */
const PRESSABLE = [/<button\b/i, /<a\b/i, /<input\b/i, /<select\b/i, /role="button"/i, /tabindex=/i, /data-control=/i, /data-action-key=/i, /cursor:\s*pointer/i, /onclick/i];

/** Every colour written in a part: hex, short or long, and the rgb function's. */
function colours(s: string): string[] {
  return [...s.matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\([^)]*\)/gi)].map((m) => m[0]);
}

/** Hue in degrees and saturation 0 to 1 of a colour, as HSL reads it. */
function hslOf(c: string): { readonly h: number; readonly s: number; readonly l: number } {
  let rgb: number[];
  if (c.startsWith("#")) {
    const hex = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join("") : c.slice(1);
    rgb = [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  } else rgb = c.match(/[\d.]+/g)!.slice(0, 3).map(Number);
  const [r, g, b] = rgb.map((x) => x / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
}

/** A red or an orange: a saturated hue from crimson round to amber. His pink (318 degrees) is neither. */
const redOrOrange = (c: string): boolean => {
  const { h, s, l } = hslOf(c);
  return s >= 0.25 && l > 0.08 && l < 0.95 && (h >= 335 || h <= 45);
};

describe("beast's dress is never a control", () => {
  const o = opening();
  it("draws the bar's dress as items of a glyph, a number and at most one word, with no control among them", () => {
    const bar = DRESS.bar(o);
    expect(bar.items.length).toBeGreaterThan(0);
    for (const it of bar.items) {
      expect(GLYPHS).toContain(it.glyph);
      expect(Number.isFinite(it.n)).toBe(true);
      expect(tokens(it.word).length).toBeLessThanOrEqual(1);
    }
    expect(bar.items.map((it) => [it.glyph, it.n])).toEqual([
      ["watching", WATCHING],
      ["liked", LIKES],
      ["subscribed", 0],
    ]);
  });
  it("counts the subscribed only from the engine's count of what is in his cells", () => {
    const counted = { ...o, inCells: 3 } as Observation;
    expect(DRESS.bar(counted).items.at(-1)).toEqual({ glyph: "subscribed", n: 3, word: "subscribed", field: IN_CELLS_FIELD });
    // Regression (the looker-screen, T7 r5, 2026-12-12): the views stood at 214 the whole run; they climb as he cages.
    expect(DRESS.bar(counted).items[0]).toEqual({ glyph: "watching", n: watching(3), word: "" });
    expect(watching(3)).toBeGreaterThan(watching(0));
    // Regression (the looker-screen, T7 r6, 2026-12-12): the likes stood at 1 the whole run; they climb as he cages too.
    expect(DRESS.bar(counted).items[1]).toEqual({ glyph: "liked", n: likes(3), word: "" });
    expect(likes(3)).toBeGreaterThan(likes(0));
    expect(likes(0)).toBe(LIKES);
    // An observation that holds no count (not the engine's) draws no bell: a count the engine does not hold is never shown.
    const { inCells: _, ...bare } = o;
    expect(DRESS.bar(bare as Observation).items.some((it) => it.glyph === "subscribed")).toBe(false);
  });
  it("draws the chapter, the play disc and the joke with nothing to press, and marks the dress it draws outside the bar's items", () => {
    const parts = { chapter: markup(DRESS.middle!(o)), disc: markup(DRESS.endTurn), joke: markup(DRESS.byEndTurn) };
    for (const [name, html] of Object.entries(parts)) for (const p of PRESSABLE) expect(`${name}: ${p.test(html) ? html : ""}`).toBe(`${name}: `);
    expect(parts.chapter).toContain('data-dress="item"');
    expect(parts.joke).toContain('data-dress="item"');
    // Regression (the lookers, T7 r6, 2026-12-12; LN26): the fight read as a game with counters, "a thin bar and one
    // line". The timeline is a video's, in chapters, one for each thing in the room; his channel's mark stands in the
    // picture's corner. Both are pictures with nothing to press and no words.
    const extra = { timeline: markup(DRESS.timeline!(1 / 3, 600, 1 / 3, 3)) };
    for (const [name, html] of Object.entries(extra)) {
      for (const p of PRESSABLE) expect(`${name}: ${p.test(html) ? html : ""}`).toBe(`${name}: `);
      expect(html, name).toContain('data-dress="item"');
      expect(tokens(html.replace(/<[^>]+>/g, " ")), name).toEqual([]);
    }
    expect([...extra.timeline.matchAll(/data-chapter-gap/g)].length).toBe(2);
    expect(markup(DRESS.timeline!(0, 600, 0, 1))).not.toContain("data-chapter-gap");
  });
});

describe("the chapter", () => {
  it("is the act and its place, the place alone on a narrow screen", () => {
    // Each saying whole in one run: "Act 1 ·" drawn apart read cold as nobody's words (the fixer, 2026-12-11).
    const html = markup(DRESS.middle!(opening()));
    expect(html).toContain(`<span data-chapter-wide="">Act 1: ${game.content.acts[0]!.name}</span>`);
    expect(html).toContain(`<span data-chapter-narrow="">${game.content.acts[0]!.name}</span>`);
    expect(html).toContain(`@media (max-width: ${CHAPTER_NARROW}px) { [data-chapter-wide] { display: none; } [data-chapter-narrow] { display: inline; } }`);
  });
});

describe("the lines said over a fight", () => {
  it("are each twelve words or fewer, who says it included", () => {
    expect(FIGHT_LINES.size).toBeGreaterThan(0);
    for (const [room, beats] of FIGHT_LINES)
      for (const beat of beats)
        for (const l of beat) expect(`${room}: ${tokens(`${l.by ?? ""} ${l.text}`).length > CAPTION_WORDS ? `${l.by} ${l.text}` : "ok"}`).toBe(`${room}: ok`);
  });
  it("say a line too long for one caption in captions stacked at once, its speaker named on the first", () => {
    const room = FIGHT_LINES.get(pieceCaseId({ key: "fire_door" }))!;
    expect(room.at(-1)!.map((l) => l.text)).toEqual(["We kept the Porter in a room with no door.", "Last month somebody put in a fire door.", "Every room has to have one."]);
    expect(room.at(-1)!.map((l) => l.by)).toEqual(["Ruth", null, null]);
    // A line of more captions than stand at once is said a sentence a turn.
    const long = "Something's tapping inside the wall of this empty cell, very softly. It wants to know if it can have the one with the felt on the walls.";
    expect(beatsOf("The Beast", long).map((b) => b.map((l) => l.text).join(" "))).toEqual(["Something's tapping inside the wall of this empty cell, very softly.", "It wants to know if it can have the one with the felt on the walls."]);
    for (const b of FIGHT_LINES.values()) for (const beat of b) expect(beat.length).toBeLessThanOrEqual(CAPTION_LINES);
  });
  // Regression (the looker-rules, T7 r1 p1, 2026-12-11): a room's way in and way out reached only the hidden log, so the
  // moths' "There are moths as big as dogs on my block" was never on the screen.
  it("open each room with its way in, said whole in its clauses, and keep its way out for the reward page", () => {
    let rooms = 0;
    for (const p of PIECES.filter((x) => !SAID_BY_ROW.includes(x.kind))) {
      const scene = sceneOf(p.scene);
      const beats = FIGHT_LINES.get(pieceCaseId(p))!;
      if (scene.opening !== undefined) {
        rooms++;
        const way = beatsOf(speakerName(scene.opening.by), scene.opening.text);
        expect(beats.slice(0, way.length), p.key).toEqual(way);
        expect(way.flat().map((l) => l.text).join(" "), p.key).toBe(scene.opening.text);
      }
      // Regression (the looker-rules and the first-timer, T7 r2, 2026-12-11): the way in was said a clause a turn, so a
      // caption began in lower case and ended on a comma. Every turn's captions say whole sentences.
      for (const beat of beats) {
        const said = beat.map((l) => l.text).join(" ");
        expect(said, p.key).toMatch(/^["'\p{Lu}\d]/u);
        expect(said, p.key).toMatch(/[.!?]["']?$/);
      }
      if (scene.close !== undefined) expect(FIGHT_CLOSES.get(pieceCaseId(p))!.map((l) => l.text).join(" "), p.key).toBe(scene.close.text);
    }
    expect(rooms).toBeGreaterThan(10);
    // The moths' way in, as the captions say it over the first two turns.
    expect(captionsOf("The Beast", "There are moths as big as dogs on my block, and they're going for every light.").map((l) => l.text)).toEqual(["There are moths as big as dogs on my block,", "and they're going for every light."]);
    for (const lines of FIGHT_CLOSES.values()) for (const l of lines) expect(tokens(`${l.by} ${l.text}`).length, l.text).toBeLessThanOrEqual(CAPTION_WORDS);
    // A clause too long alone is cut before a small word near its middle, never in even halves (the cold read: "There
    // are grey hands coming up out" read as nobody's words).
    expect(captionsOf("The Beast", "There are grey hands coming up out of the drain in my floor, and they're feeling for ankles.").map((l) => l.text)).toEqual(["There are grey hands coming up", "out of the drain in my floor,", "and they're feeling for ankles."]);
  });
  it("name each speaker as a person would, never by the bible's key", () => {
    for (const beats of FIGHT_LINES.values()) for (const beat of beats) expect(beat[0]!.by).not.toMatch(/^[a-z]+(-\d+)?$|^player$/);
  });
  it("play the room's way in, then its exchange, one line a turn, and hold the last (LN19)", () => {
    const boss = inRoom(opening(), "boss");
    const way = FIGHT_LINES.get(boss.screen.view === "encounter" ? (boss.screen.case.id as string) : "")!.length - 3;
    expect(way).toBeGreaterThan(0);
    expect([1, 2, 3].map((t) => captions(at(boss, way + t)))).toEqual([
      [{ by: "The Counting Man", text: "Ninety-nine." }],
      [{ by: "The Beast", text: "One hundred! Found you!" }],
      [{ by: "The Counting Man", text: "No. You're meant to hide." }],
    ]);
    expect(captions(at(boss, way + 9))).toEqual([{ by: "The Counting Man", text: "No. You're meant to hide." }]);
    // The way in is said whole on the first turn.
    expect(captions(at(boss, 1)).map((l) => l.text).join(" ")).toBe("It's at the end of the block with its face to the wall, and it's nearly done.");
    expect(captions(at(boss, 1))[0]!.by).toBe("The Beast");
    // By the guards' own room: which first fight a seed deals is the core's draw (the trunk's merge, T7 r5, dealt seed 7 the moths).
    const first = inRoom(opening(), "guards");
    const guards = FIGHT_LINES.get(first.screen.view === "encounter" ? (first.screen.case.id as string) : "")!;
    expect(guards.at(-1)).toEqual([{ by: "The Beast", text: "You first." }]);
  });
  it("say nothing before the fight's first turn folds in, off a fight, or in a room whose lines its row's scene says", () => {
    const o = opening();
    expect(captions(at(o, 0))).toEqual([]);
    expect(captions({ obs: o, shown: o, view: null })).toEqual([]);
    expect(captions(at({ ...o, screen: { view: "over", result: "won", ending: [] } }, 1))).toEqual([]);
    const byRow = PIECES.filter((p) => SAID_BY_ROW.includes(p.kind));
    expect(byRow.length).toBeGreaterThan(0);
    for (const p of byRow) expect(captions(at(inRoom(o, p.key), 1))).toEqual([]);
  });
});

describe("the end-turn control keeps its words", () => {
  it("draws the play disc with no words, so the control still says End turn", () => {
    const control = markup(
      <button type="button" data-control="end-turn">
        {DRESS.endTurn}
        <span>END TURN</span>
      </button>,
    );
    expect(textOf(control)).toBe("END TURN");
    expect(tokens(textOf(markup(DRESS.endTurn)))).toEqual([]);
  });
  it("hides nothing: neither the disc nor the joke carries a style sheet", () => {
    expect(markup(DRESS.endTurn)).not.toMatch(/<style/i);
    expect(markup(DRESS.byEndTurn)).not.toMatch(/<style/i);
  });
  it("stands the like-and-subscribe joke by the control in his chalk, in two words (LN27)", () => {
    const joke = markup(DRESS.byEndTurn);
    expect(textOf(joke)).toBe(JOKE);
    expect(tokens(JOKE)).toEqual(["Like", "subscribe"]);
    expect(joke).toContain(`color:${INKS.chalk}`);
  });
});

describe("no dress ink is red or orange", () => {
  it("reads the guards' red as red, and his pink as not", () => {
    // The guards' red pencil (the skin's one red, kept to the Hard room's mark) is read as red; a colour lives in a skin file.
    expect(redOrOrange(PALETTE.greaseRed)).toBe(true);
    expect(redOrOrange(PALETTE.greaseRed.toLowerCase())).toBe(true);
    expect(redOrOrange(INKS.chalk)).toBe(false);
  });
  it("holds every ink of the dress and every colour its parts draw", () => {
    const o = opening();
    const drawn = [markup(DRESS.endTurn), markup(DRESS.byEndTurn), markup(DRESS.middle!(o))].join("");
    const all = [...Object.values(INKS), ...colours(drawn)];
    expect(all.length).toBeGreaterThan(Object.keys(INKS).length);
    expect(all.filter(redOrOrange)).toEqual([]);
  });
});

describe("the window and the Route", () => {
  it("stands the window under the dressed bar and inside the box at every size of the grid", () => {
    for (const [w, h] of SIZE_GRID) {
      const r = boxFor({ w, h });
      if (!r.ok) throw new Error(`no box at ${w}x${h}`);
      const win = DRESS.frame.window(r.box);
      expect(win.y).toBeGreaterThan(DRESSED_BAR);
      expect(win.x).toBeGreaterThan(0);
      expect(win.x + win.w).toBeLessThan(r.box.size.w);
      expect(win.y + win.h).toBeLessThan(r.box.size.h);
    }
  });
  // Regression (the looker-rules, T7 r3, 2026-12-12): the Route had three parts on a run of one act, and the won ending
  // stood with it a third full.
  it("draws the Route a part an act, empty at the first fight, his room's share once behind him, and whole on the won ending", () => {
    const o = opening();
    expect(route(o)).toEqual({ word: "Route", parts: game.content.acts.map(() => 0) });
    const map = o.run.map!;
    const after = route({ ...o, screen: { view: "over", result: "lost", ending: [] } }).parts;
    expect(after[0]).toBeCloseTo(1 / (map.rows + 1));
    expect(after.slice(1)).toEqual(game.content.acts.slice(1).map(() => 0));
    expect(route({ ...o, screen: { view: "over", result: "won", ending: [] } }).parts).toEqual(game.content.acts.map(() => 1));
    expect(sheetSvg(sheetOf(map, 600, 700), 1)).toContain(`SHEET 1 OF ${game.content.acts.length}<`);
    expect(sheetSvg(sheetOf(map, 600, 700), 1)).not.toContain("GUARD POST");
  });
});

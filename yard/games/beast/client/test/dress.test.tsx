// The dress unit's tests (T7 r10, unit "dress"; round 1's, kept on the cage): beast's video dress (dress.tsx) is never a
// control nor drawn as one, each count on its bar anchors a tooltip (LN230), its lines said over a fight stand in twelve
// words, the end-turn control keeps its plain words, no ink of it is red or orange (LN24: nobody's site, no red; packet
// section 2), the Route has a part for each act of the run and the chapter names its place, on each of the three acts
// (the unit run, G2, 2026-12-17), and the cover (cover.tsx) keeps the shell's title controls, each with
// its tooltip. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/dress.test.tsx
import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Observation, View } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { PIECES, SAID_BY_ROW, pieceCaseId, sceneOf } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { COVER_DISC, COVER_LINE, COVER_TIPS, Cover } from "../cover.tsx";
import { BOSSES_LATER, atAct, gameAt, gameOf, packRun } from "../acts.ts";
import { story } from "../../bible/story.ts";
import { CARRIED, CHAPTER_NARROW, ChannelMark, DRESS, DRESS_TIPS, DRESSED_BAR, DiscFace, FIGHT_CLOSES, FIGHT_LINES, CAPTION_LINES, IN_CELLS_FIELD, INKS, JOKE, LIKES, SubscribeJoke, WATCHING, beatsOf, likes, watching, captions, captionsOf, route, speakerName } from "../dress.tsx";
import type { BeastObs, Shape } from "../shape.tsx";
import { GLYPHS } from "../shape.tsx";
import { CHALK, PALETTE } from "../skin.tsx";

/** The words a player reads in a run of text, counted as the walker counts them (packages/shell/gfx/facts.ts). */
const tokens = (s: string): string[] => s.split(/\s+/).filter((w) => /\p{L}/u.test(w));

/** A new run's first page: the cold open's fight, with the client's reads beside the observation (shape.tsx `BeastObs`). */
function opening(): BeastObs {
  const s = newRun(game, { seed: seed(7), difficulty: "regular", profile: NEW_PROFILE });
  return { ...observe(game, s), turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] };
}

/** The same page, standing in another room's fight. */
const inRoom = (o: BeastObs, key: string): BeastObs => {
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  return { ...o, screen: { ...o.screen, case: { id: pieceCaseId({ key }), name: key } } };
};

/** A model on that page with the presented view at a turn (0: the fight's start not folded in yet). */
const at = (o: BeastObs, turn: number) => ({ obs: o, shown: o, view: { encounter: { turn } } as unknown as View });

const play = <DiscFace size={COVER_DISC} mark="play" />;
const next = <DiscFace size={88} mark="next" />;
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
    const hex = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join("") : c.slice(1, 7);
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
  // LN230 (the maintainer, 2026-12-13): the bar's counts each carry `DressItem.tip`. Round 1's carried none, so pointing
  // at "214" or the bell said nothing of what it counts.
  it("gives each count on the bar a tooltip that says what it counts and what raises it, in whole sentences", () => {
    const bar = DRESS.bar({ ...o, inCells: 2 } as Observation);
    expect(bar.items.map((it) => it.tip)).toEqual([DRESS_TIPS.watching, DRESS_TIPS.liked, DRESS_TIPS.subscribed]);
    for (const it of bar.items) {
      expect(it.tip!.title.length, it.glyph).toBeGreaterThan(0);
      expect(it.tip!.line, it.glyph).toMatch(/^\p{Lu}[^]*[.!?]$/u);
      // The game's own words to the player stay plain: no workshop word, no id (WORDS.md 7).
      expect(it.tip!.line, it.glyph).not.toMatch(/\b(?:LN\d+|count|field|dress|inCells)\b/);
    }
  });
  it("counts the subscribed only from the engine's count of what is in his cells", () => {
    const counted = { ...o, inCells: 3 } as Observation;
    expect(DRESS.bar(counted).items.at(-1)).toEqual({ glyph: "subscribed", n: 3, word: "subscribed", tip: DRESS_TIPS.subscribed, field: IN_CELLS_FIELD });
    // Regression (the looker-screen, T7 r5, 2026-12-12): the views stood at 214 the whole run; they climb as he cages.
    expect(DRESS.bar(counted).items[0]).toEqual({ glyph: "watching", n: watching(3), word: "", tip: DRESS_TIPS.watching });
    expect(watching(3)).toBeGreaterThan(watching(0));
    // Regression (the looker-screen, T7 r6, 2026-12-12): the likes stood at 1 the whole run; they climb as he cages too.
    expect(DRESS.bar(counted).items[1]).toEqual({ glyph: "liked", n: likes(3), word: "", tip: DRESS_TIPS.liked });
    expect(likes(3)).toBeGreaterThan(likes(0));
    expect(likes(0)).toBe(LIKES);
    // An observation that holds no count (not the engine's) draws no bell: a count the engine does not hold is never shown.
    const { inCells: _, ...bare } = o;
    expect(DRESS.bar(bare as Observation).items.some((it) => it.glyph === "subscribed")).toBe(false);
  });
  it("draws the chapter and both discs with nothing to press, and marks the dress it draws outside the bar's items", () => {
    const parts = { chapter: markup(DRESS.middle!(o)), play: markup(play), next: markup(next) };
    for (const [name, html] of Object.entries(parts)) for (const p of PRESSABLE) expect(`${name}: ${p.test(html) ? html : ""}`).toBe(`${name}: `);
    expect(parts.chapter).toContain('data-dress="item"');
    // Regression (the lookers, T7 r6, 2026-12-12; LN26): the fight read as a game with counters, "a thin bar and one
    // line". The timeline is a video's, in chapters, one for each thing in the room, and the picture darkens toward its
    // foot. Both are pictures with nothing to press and no words.
    const extra = { timeline: markup(DRESS.timeline!(1 / 3, 600, 1 / 3, 3)), foot: markup(DRESS.foot!(600)) };
    for (const [name, html] of Object.entries(extra)) {
      for (const p of PRESSABLE) expect(`${name}: ${p.test(html) ? html : ""}`).toBe(`${name}: `);
      expect(html, name).toContain('data-dress="item"');
      expect(tokens(html.replace(/<[^>]+>/g, " ")), name).toEqual([]);
    }
    expect([...extra.timeline.matchAll(/data-chapter-gap/g)].length).toBe(2);
    expect(markup(DRESS.timeline!(0, 600, 0, 1))).not.toContain("data-chapter-gap");
  });
  it("loads the timeline ahead only as far as the open cage holds, never past the whole", () => {
    expect(markup(DRESS.timeline!(0.5, 600, 0.25, 4))).toContain('data-timeline-held="0.25"');
    expect(markup(DRESS.timeline!(0.75, 600, 0.5, 4))).toContain('data-timeline-held="0.25"');
    expect(markup(DRESS.timeline!(1.4, 600, 0.5, 4))).toContain('data-timeline="1.00"');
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
    expect(room.at(-1)!.map((l) => l.text)).toEqual(["We kept the Doorman in a room with no door.", "Last month somebody put in a fire door.", "Every room has to have one."]);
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
        // A sentence said over more than one beat carries on from one to the next on a subtitle's "…" (dress.tsx
        // `CARRIED`), where the line has a comma.
        expect(way.flat().map((l) => l.text).join(" ").replaceAll(`${CARRIED} ${CARRIED}`, ", "), p.key).toBe(scene.opening.text);
      }
      // Regression (the looker-rules and the first-timer, T7 r2, 2026-12-11): the way in was said a clause a turn, so a
      // caption began in lower case and ended on a comma. Every turn's captions say whole sentences.
      for (const beat of beats) {
        const said = beat.map((l) => l.text).join(" ");
        expect(said, p.key).toMatch(/^["'\p{Lu}\d…]/u);
        expect(said, p.key).toMatch(/[.!?…]["']?$/);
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
    // A4 r3: the Grey Man's exchange (LN701), four lines.
    const way = FIGHT_LINES.get(boss.screen.view === "encounter" ? (boss.screen.case.id as string) : "")!.length - 4;
    expect(way).toBeGreaterThan(0);
    expect([1, 2, 3, 4].map((t) => captions(at(boss, way + t)))).toEqual([
      [{ by: "The Grey Man", text: "Don't mind me." }],
      [{ by: "The Beast", text: "I do mind! You're out of your cell!" }],
      [{ by: "The Grey Man", text: "You won't remember I was here." }],
      [{ by: "The Beast", text: "I won't have to. It's all on camera." }],
    ]);
    expect(captions(at(boss, way + 9))).toEqual([{ by: "The Beast", text: "I won't have to. It's all on camera." }]);
    // The way in is said whole on the first turn.
    expect(captions(at(boss, 1)).map((l) => l.text).join(" ")).toBe("The Grey Man is at the end of the block, and I keep forgetting he's there.");
    expect(captions(at(boss, 1))[0]!.by).toBe("The Beast");
    // By the guards' own room: which first fight a seed deals is the core's draw (the trunk's merge, T7 r5, dealt seed 7 the moths).
    const first = inRoom(opening(), "guards");
    const guards = FIGHT_LINES.get(first.screen.view === "encounter" ? (first.screen.case.id as string) : "")!;
    expect(guards.at(-1)).toEqual([{ by: "The Beast", text: "You first." }]);
  });
  // Regression (the G2 integrator and verifier, 2026-12-17): the lines were read off Act 1's pieces alone, so no caption
  // stood over a fight of Acts 2 and 3, the Director's and the gate's among them.
  it("say each room's way in over the later acts' fights, the Director's and the gate's among them", () => {
    const start = packRun({ seed: 7, difficulty: "regular", variant: null });
    const fights = PIECES.filter((p) => p.act > 1 && !SAID_BY_ROW.includes(p.kind) && story.scenes.find((x) => x.key === p.scene)?.opening !== undefined).map((p) => ({ case: pieceCaseId(p), scene: p.scene }));
    expect(fights.map((r) => r.case)).toEqual(expect.arrayContaining([BOSSES_LATER.cases.director, BOSSES_LATER.cases.gate]));
    for (const act of [2, 3] as const) {
      const s = atAct(start, act);
      const o: BeastObs = { ...observe(gameOf(s), s), turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] };
      if (o.screen.view !== "encounter") throw new Error(`act ${act} opens on no fight`);
      for (const r of fights.filter((x) => gameOf(s).content.cases[x.case]?.act === act)) {
        const there: BeastObs = { ...o, screen: { ...o.screen, case: { id: r.case, name: r.scene } } };
        const opening = story.scenes.find((x) => x.key === r.scene)!.opening!;
        expect(captions(at(there, 1)).map((l) => l.text).join(" "), r.scene).toBe(beatsOf(speakerName(opening.by), opening.text)[0]!.map((l) => l.text).join(" "));
      }
    }
  });
  // Regression (the G2 fixer, 2026-12-17): the meeting room's way in and the gate's are one sentence of four captions,
  // which stood four at once over the stage.
  it("say a sentence too long for the captions that stand at once in runs of its whole clauses, a run a turn", () => {
    const gate = "The Doorman's standing in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard.";
    const beats = beatsOf("The Beast", gate);
    expect(beats.length).toBe(2);
    for (const b of beats) expect(b.length).toBeLessThanOrEqual(CAPTION_LINES);
    expect(beats.flat().map((l) => l.text).join(" ").replaceAll(`${CARRIED} ${CARRIED}`, ", ")).toBe(gate);
    expect(beats.map((b) => b[0]!.by)).toEqual(["The Beast", "The Beast"]);
    // Regression (G2 r1 p1, the looker-screen, 2026-12-17): the first run stood at rest ending on a bare comma ("with the
    // town's lights behind him,"), which read as cut text. It ends on a subtitle's "…", and the next begins on one.
    expect(beats[0]!.at(-1)!.text).not.toMatch(/,$/);
    expect(beats[0]!.at(-1)!.text).toMatch(new RegExp(`${CARRIED}$`));
    expect(beats[1]![0]!.text.startsWith(CARRIED)).toBe(true);
  });
  // A4 r3 (the act-three author, 2026-12-21): the front gate's lines follow its chain (mechanics/cage/gate.ts), not the
  // fight's turn: the Doorman's line as he lets himself out (LN696), Ruth's at the room's open door, and the script's
  // lines by its own turn (LN699), the terminal's spinner verb among them.
  it("say the front gate's lines by its chain's stage and the script's turn", () => {
    const o = opening();
    if (o.screen.view !== "encounter") throw new Error("not a fight");
    const gate = (stage: string, turn: number): BeastObs => {
      if (o.screen.view !== "encounter") throw new Error("not a fight");
      const mech = { ...(o.screen.mech ?? {}), cage: { ...((o.screen.mech?.["cage"] as object | undefined) ?? {}), gate: { stage, turn } } };
      return { ...o, screen: { ...o.screen, case: { id: BOSSES_LATER.cases.gate, name: "The Front Gate" }, mech } } as BeastObs;
    };
    const text = (b: BeastObs, turn = 9) => captions(at(b, turn)).map((l) => l.text).join(" ");
    const boss = sceneOf("a3-boss");
    expect(text(gate("one", 1))).toBe(beatsOf("The Beast", boss.opening!.text)[0]!.map((l) => l.text).join(" "));
    expect(text(gate("two", 1))).toContain("I am the key and guardian of the gate.");
    expect(text(gate("door", 1))).toBe(boss.lines![5]!.text);
    expect(text(gate("script", 1))).toBe(["claude --dangerously-skip-permissions", "/fast", "/ultracode"].join(" "));
    expect(text(gate("script", 3))).toContain("Cogitating…");
    expect(captions(at(gate("script", 3), 1)).length).toBeLessThanOrEqual(CAPTION_LINES);
    expect(captions(at(gate("one", 0), 1))).toEqual([]);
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

describe("the discs", () => {
  it("draws both marks on riveted steel in grainy chalk, with no words or style sheet", () => {
    for (const face of [play, next]) {
      const html = markup(face);
      expect(textOf(html)).toBe("");
      expect(html).not.toMatch(/<style/i);
      expect(html).toContain('aria-hidden="true"');
      expect(html).toContain(`fill="${INKS.steel}"`);
      expect(html.split(`fill="${INKS.rivet}"`).length - 1).toBe(8);
      expect(html).toContain(`fill="${INKS.chalk}"`);
      expect(html).toContain(`stroke="${INKS.chalkLight}"`);
    }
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
    const drawn = [markup(play), markup(next), markup(<SubscribeJoke beside />), markup(<SubscribeJoke beside={false} />), markup(DRESS.middle!(o)), markup(DRESS.timeline!(0.5, 600, 0.25, 3)), markup(DRESS.foot!(600))].join("");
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
  });

  // Regression (the unit run, G2, 2026-12-17): the Route and the chapter read the pack's one act, so in Act 2 the Route
  // was one part, whole, and the chapter said "Act 2" with no place.
  it("draws the Route a part for each of the three acts, the acts behind him whole, and names each act's place", () => {
    const start = packRun({ seed: 7, difficulty: "regular", variant: null });
    const at = (s: ReturnType<typeof packRun>): BeastObs => ({ ...observe(gameOf(s), s), turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] });
    const [one, two, three] = [at(start), at(atAct(start, 2)), at(atAct(start, 3))];
    expect(gameAt(one).content.acts.map((a) => a.act)).toEqual([1, 2, 3]);
    // Each act's first fight, the room he stands in not behind him yet.
    expect(route(one).parts).toEqual([0, 0, 0]);
    expect(route(two).parts).toEqual([1, 0, 0]);
    expect(route(three).parts).toEqual([1, 1, 0]);
    expect(route({ ...three, screen: { view: "over", result: "won", ending: [] } }).parts).toEqual([1, 1, 1]);
    for (const o of [one, two, three]) {
      const place = gameAt(o).content.acts.find((a) => a.act === o.run.act)!.name;
      expect(place, `act ${o.run.act}`).not.toBe("");
      expect(markup(DRESS.middle!(o)), `act ${o.run.act}`).toContain(`<span data-chapter-wide="">Act ${o.run.act}: ${place}</span>`);
    }
  });
});

// ---- the cover ------------------------------------------------------------------------------------------------------------

/** A key-value store in memory, as a browser's storage holds a saved run. */
function memory(): KeyValueStore {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}

/**
 * The client, with its words' credits as given (the words unit wires the game's own; the cover reads whatever the client
 * holds). Loaded when a test of the cover runs, so the dress's tests above never wait on the whole client.
 */
async function clientWith(credits: NonNullable<GameClient<Shape>["words"]["credits"]>): Promise<GameClient<Shape>> {
  const client = (await import("../index.tsx")).default;
  return { ...client, words: { ...client.words, credits } };
}

/** A store on the title page; with `saved`, one whose slot holds a run this build loads. */
function titleStore(client: GameClient<Shape>, saved: boolean | "won" = false): Store<Shape> {
  const storage = saved ? memory() : null;
  const deps = { randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), replayer: fakeReplayer } as const;
  if (saved) {
    const first = new Store<Shape>({ ...deps, storage });
    first.setSettings({ speed: "instant" });
    first.newRun("regular", { seed: 7 });
    first.settleNow();
    const slot = storageKey(client.ns, KEY.save);
    if (saved === "won") storage!.setItem(slot, JSON.stringify({ ...JSON.parse(storage!.getItem(slot)!), won: true }));
  }
  const store = new Store<Shape>({ ...deps, storage });
  store.toTitle();
  store.settleNow();
  return store;
}

/** The cover, drawn on a store at a size of the grid. */
function cover(store: Store<Shape>, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const send = sendOf(store as unknown as Store<GameShape>);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cover, { box: b.box, model: store.getSnapshot().model, send })));
}

/** Each control the cover draws (as the tips test reads one): its name and whether it anchors a tooltip with words. */
function controls(html: string): { readonly name: string; readonly tip: string }[] {
  return [...html.matchAll(/<button\b([^>]*)>/g)].map((m) => ({ name: /data-control="([^"]*)"/.exec(m[1]!)?.[1] ?? "", tip: /data-tip="([^"]*)"/.exec(m[1]!)?.[1] ?? "" }));
}

const CREDITS = [{ title: "Story", lines: [{ line: "A line of credit.", page: null }] }] as const;

/** The control that starts the video has the play triangle alone on its disc. */
function expectPlay(html: string, control: "new-run" | "continue") {
  const button = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g)?.find((b) => b.includes(`data-control="${control}"`));
  expect(button).toContain(markup(play));
  expect(button).toContain("<polygon");
  expect(button).not.toContain("<rect");
  expect(textOf(button!)).toBe(control === "new-run" ? "NEW RUN" : "CONTINUE");
}

describe("the cover", () => {
  it.each([false, true])("anchors one chalk arrow outside NEW RUN with a saved run = %s", async (saved) => {
    const store = titleStore(await clientWith(CREDITS), saved);
    const joke = markup(<SubscribeJoke beside={saved} />);
    expect(textOf(joke)).toBe("Like & subscribe");
    expect(tokens(JOKE)).toEqual(["Like", "subscribe"]);
    for (const p of PRESSABLE) expect(joke).not.toMatch(p);
    expect(joke).not.toMatch(/<style/i);
    expect(joke).toContain('data-dress="item"');
    expect(joke).toContain('aria-hidden="true"');
    expect(joke).toContain("position:absolute");
    expect(joke).toContain("pointer-events:none");
    expect(joke).toContain(`color:${INKS.chalk}`);
    // At the button's right edge the arrow points left. Below the disc it points up at the label.
    expect(joke).toContain(saved ? "left:calc(100% + 6px);top:50%" : "left:10%;top:calc(100% + 6px)");
    expect(joke).toContain(saved ? "M9 10L2 15L6 23" : "M5 6L15 2L18 12");
    for (const [w, h] of SIZE_GRID) {
      const html = cover(store, w, h);
      expect(textOf(html).split(JOKE)).toHaveLength(2);
      const button = html.match(/<button\b[^>]*data-control="new-run"[^>]*>[\s\S]*?<\/button>/)![0];
      expect(textOf(button)).toBe("NEW RUN");
      if (saved) expect(button).not.toContain("data-disc-face");
      expect(html).toContain(`<div style="position:relative;display:grid">${button}${joke}</div>`);
    }
  });
  it("starts a run from the play disc, keeps SETTINGS, and anchors a tooltip on every control at every size of the grid", async () => {
    const store = titleStore(await clientWith(CREDITS));
    for (const [w, h] of SIZE_GRID) {
      const html = cover(store, w, h);
      expect(controls(html).map((c) => c.name)).toEqual(["new-run", "settings", "credits"]);
      for (const c of controls(html)) expect(`${c.name}: ${c.tip}`).not.toBe(`${c.name}: `);
      // The disc's face is the play control's own drawing, inside it, with NEW RUN in words beside it.
      expectPlay(html, "new-run");
    }
  });
  // Regression (Chromium, 2026-12-21): at 50 px the title in the Arial fallback measured 546 px with tracking.
  // The last N ran off the paper. Keep the whole line between the cover's two insets.
  it("fits the title on its paper even in the wider fallback face", async () => {
    const client = await clientWith(CREDITS);
    const store = titleStore({ ...client, words: { ...client.words, title: "Everybody Back In" } });
    for (const [w, h] of SIZE_GRID) {
      const html = cover(store, w, h);
      const paper = Number(/data-region="cover"[^>]*width:(\d+)px/.exec(html)![1]);
      const cap = Number(/<h1[^>]*font-size:min\(var\(--fs-title\), (\d+)px\)/.exec(html)![1]);
      expect(cap * (546 / 50)).toBeLessThanOrEqual(paper - 48);
    }
  });
  it("says its tagline in his chalk, and the game's title and hook", async () => {
    const client = await clientWith(CREDITS);
    const html = cover(titleStore(client));
    expect(html).toContain(`color:${CHALK}`);
    expect(textOf(html)).toContain(COVER_LINE);
    // 2026-12-10, beast LN17 (the owner's example, built as given): the cover's line word for word. Regression (the
    // verifier, T7 r10, 2026-12-15): emptied, it passed every test, which read it through its own constant.
    expect(textOf(html)).toContain("Like & shut the door");
    expect(textOf(html)).toContain(client.words.title);
  });
  // Regression (the looker-screen, T7 r1 p1, 2026-12-11): with a run saved, the big disc said NEW RUN and CONTINUE was
  // the small button, so the plain press threw the run away for a new-run page.
  it("takes up a saved run from the play disc, and keeps NEW RUN a plain button", async () => {
    const store = titleStore(await clientWith(CREDITS), true);
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
    const html = cover(store);
    expect(controls(html)).toEqual([
      { name: "continue", tip: "Continue" },
      { name: "new-run", tip: COVER_TIPS.newRun.title },
      { name: "settings", tip: COVER_TIPS.settings.title },
      { name: "credits", tip: COVER_TIPS.credits.title },
    ]);
    expectPlay(html, "continue");
  });
  // Regression (2026-12-22): over a run that was won the big disc said CONTINUE, and all it did was play the ending again.
  it("starts the next run from the play disc over one that is won, and opens its ending from a plain button", async () => {
    const html = cover(titleStore(await clientWith(CREDITS), "won"));
    expect(controls(html).map((c) => c.name)).toEqual(["new-run", "continue", "settings", "credits"]);
    expectPlay(html, "new-run");
    const ending = html.match(/<button\b[^>]*data-control="continue"[^>]*>[\s\S]*?<\/button>/)![0];
    expect(textOf(ending)).toBe("SEE THE ENDING");
    expect(ending).not.toContain("data-disc-face");
  });
  // Regression (T7 r10, dress): the shell's title reaches the credits (B5.26-licence), and round 1's cover, drawn in its
  // place, did not, so a player on the cover reached them only through the settings.
  it("reaches the credits for a game with credits, and draws no CREDITS control for a game with none", async () => {
    expect(controls(cover(titleStore(await clientWith(CREDITS)))).map((c) => c.name)).toContain("credits");
    expect(controls(cover(titleStore(await clientWith([])))).map((c) => c.name)).not.toContain("credits");
  });
  it("draws his channel's mark as a picture with no words, nothing to press", async () => {
    const store = titleStore(await clientWith(CREDITS));
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(ChannelMark, { size: 44 })));
    for (const p of PRESSABLE) expect(`mark: ${p.test(html) ? html : ""}`).toBe("mark: ");
    expect(html).toContain('data-dress="item"');
    expect(tokens(textOf(html))).toEqual([]);
  });
});

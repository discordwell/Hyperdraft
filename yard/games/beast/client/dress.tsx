// How beast dresses its pages (packages/shell/src/game.ts `Frame`, `BarDress`, `Caption`; ask T6-video-bar): every
// page is his video as it is watched, on a made-up video site that has no name (the packet, section 2). The window the
// pages stand in, the run bar's dress (the host's face, an eye and a count, his thumbs-up, a bell and the subscribed,
// the act as the video's chapter, the Route line), the lines said over a fight as the video's captions, the video's own
// marks on the picture (its timeline in chapters, his channel's mark, its darkened foot), the play disc drawn in the
// end-turn control, and a like-and-subscribe joke by it in his chalk. What the screen checks read is the shell's
// (`screen.dress` holds it); how it looks is the skin's and this file's.
//
// Round 1's dress (the tag beast-v0.5, d6710594b), kept on the cage (T7 r10): nothing here read the pen. The disc's face
// is drawn here once (`DiscFace`), for the fight's ends and the cover alike; the bar's counts each anchor a tooltip
// (LN230).
//
// 2026-12-10, beast LN18, the owner's example, loose, built first as given: "You could make it look like a video and
// your protagonist is the beast of [the video site]." Every page stands in the player window, under the video's own
// bar, and the Beast's face is the host's.
//
// 2026-12-10, beast LN17, the owner's example, loose, built first as given: "You could make the next turn button look
// like a [video site's] play, with references to like and subscribe." The end-turn control carries the play disc and
// keeps its words (LN24); the joke stands beside it, outside it (LN27); the bar's dress makes the rest of the jokes.
//
// Nobody's site (LN24, B5.26): no name, no red, no rounded box with a white triangle (the disc is round steel and the
// triangle is chalk), no row of views and likes under the picture, nothing in the dress that looks pressable or fires.
//
// On the three acts (the unit run, G2, 2026-12-17; L75, screens.json "Top bar"): the Route has a part for each act of the
// game the run is on, and the chapter names the act's place, both read through acts.ts `gameAt`.

import type { ReactNode } from "react";
import type { Game, Observation } from "../../../packages/core/src/index.ts";
import type { Speaker } from "../../../packages/lint/src/story/types.ts";
import type { BarDress, DesignBox, DressItem, Frame, ProgressLine } from "../../../packages/shell/src/game.ts";
import { ATTR, CAPTION_WORDS } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { PROGRESS_H } from "../../../packages/shell/src/ui/RunBar.tsx";
import { story } from "../bible/story.ts";
import { PIECES, SAID_BY_ROW, pieceCaseId, sceneOf } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { LAST_TURN, SCRIPT } from "../content/act3/script.ts";
import type { ScriptLine } from "../content/act3/script.ts";
import { CAGE } from "../mechanics/types.ts";
import type { GateStage } from "../mechanics/types.ts";
import { gameAt } from "./acts.ts";
import type { BeastObs, GlyphName, Model } from "./shape.tsx";
import { ART, VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import { BAR_H } from "./table.tsx";

/** A line as a caption draws it (the shell's `Captions`): who says it (null: the line above's), and the line. */
export type { Said };

export type Dress = {
  /** The window the pages stand in: the stage in a fight, every other page's body, the run's introduction. */
  readonly frame: Frame;
  /** The run bar's dress on a page of the run. */
  bar(o: Observation): BarDress;
  /** What stands in the bar's middle (the act as a chapter: `act`, else the observation's), or none. */
  middle?(o: Observation, act?: number): ReactNode;
  /** The lines said over the stage now, one sentence or one short line whole, top to bottom; none, empty. */
  captions?(m: Model): readonly Said[];
  /**
   * The video's timeline along the top of the hand's band, the part played in his pink as far as the room is caged
   * (`share`, 0 to 1), the part loaded ahead of it as far as the open cage holds (`held`: the things run into it whose
   * door is not shut yet), in `parts` chapters. A picture with no words that takes no pointer.
   */
  timeline?(share: number, width: number, held?: number, parts?: number): ReactNode;
  /** His channel's mark in the picture's corner, as a video wears its maker's: a picture `size` wide, no pointer. */
  mark?(size: number): ReactNode;
  /** The picture darkened toward its foot, as a player's is, drawn over the stage's foot `width` wide: dress, no pointer. */
  foot?(width: number): ReactNode;
  /** The end-turn control's own drawing, drawn inside the control beside its plain words. It has no words of its own. */
  readonly endTurn?: ReactNode;
  /**
   * Dress that stands by the end-turn control, outside it: drawn by the fight beside the control while it ends the turn
   * (not by a pending choice's DONE), never inside it (the control's words are its own, LN24). It carries `data-dress`,
   * so `screen.dress` fails it if it is put in a control, and it takes no pointer, so it never covers the control's.
   */
  readonly byEndTurn?: ReactNode;
};

// ---- the inks the dress draws in (the packet's, art-runs/yard-beast/style/gloss/compose/kit.py and frame.py) ---------

/**
 * The packet's inks for the parts drawn here, from the skin's palette (a colour lives in a skin file: the shell's colour
 * lint). His pink is his alone: his chalk, the play triangle, the joke.
 */
export const INKS = {
  /** The one ink line: deep bottle green. */
  line: PALETTE.ink,
  /** His chalk: hot magenta pink, and the light inside a stroke of it. */
  chalk: PALETTE.chalk,
  chalkLight: PALETTE.chalkLight,
  /** The Site's slate-blue steel, the disc's rim and the rivets. */
  steel: PALETTE.door,
  steelRing: PALETTE.doorLight,
  rivet: PALETTE.steel,
  /**
   * The picture darkened toward its foot, under its progress bar: the ink line's green, see-through, under a third at
   * the foot. The figures' feet stand in it, so at half (as built at T7) the ink line of every foot met a dark ground
   * (G1 r2, 2026-12-17; art.outline).
   */
  shade: `${PALETTE.ink}4D`,
} as const;

// ---- the window -------------------------------------------------------------------------------------------------------

/** The player window's margin on the site's page, and its corners, in design px (frame.py `INSET`, `RADIUS`). */
const INSET = 10;
const RADIUS = 22;

/** The dressed bar's height: the run bar's, and the Route line under it (the views lay the bar out to this height). */
export const DRESSED_BAR = BAR_H + PROGRESS_H;

/**
 * The picture's window on the site's paper page: under the dressed bar, with a strip of the page between, and a margin
 * of the page round its other three sides. A window round the picture, never a viewfinder over it (packet, section 2).
 */
const frame: Frame = {
  window: (box: DesignBox) => {
    const y = DRESSED_BAR + Math.round(INSET * 0.6);
    return { x: INSET, y, w: box.size.w - 2 * INSET, h: box.size.h - y - INSET };
  },
  radius: RADIUS,
};

// ---- the bar's dress ----------------------------------------------------------------------------------------------------

/** Who is watching: the staff in the shelters. A joke's own number; it never moves with danger (packet, section 2). */
export const WATCHING = 214;
/**
 * More of the staff tune in for each thing he has caged: the count climbs with the run, so the video reads as one being
 * watched (LN26). Regression (the looker-screen, T7 r5, 2026-12-12): the views stood at 214 the whole run.
 */
export const WATCHING_PER_CAGED = 37;
/** Who is watching, by what he has caged this run (null: the engine gives no count, so the first number). */
export const watching = (caged: number | null): number => WATCHING + WATCHING_PER_CAGED * (caged ?? 0);
/** The likes: Ruth, his one viewer, at first. */
export const LIKES = 1;
/**
 * More likes for each thing he has caged, a few for each staff member who tunes in. Regression (the looker-screen, T7 r6,
 * 2026-12-12): the views and the subscribed climbed, and the likes stood at 1 the whole run (LN26).
 */
export const LIKES_PER_CAGED = 3;
/** The likes, by what he has caged this run (null: the engine gives no count, so the first number). */
export const likes = (caged: number | null): number => LIKES + LIKES_PER_CAGED * (caged ?? 0);

/**
 * The field of the engine's count of what is in his cells this run (the subscribed), as the bar's `data-value-of`
 * names it: every head of the cells shut in the fights he has won, and this fight's caught.
 */
export const IN_CELLS_FIELD = VALUE.inCells;

/**
 * What each count on the bar says when pointed at (LN230; game.ts `DressItem.tip`): what it counts and what raises it, in
 * the game's own plain words to the player. Each is still dress, never a control.
 */
export const DRESS_TIPS = {
  watching: { title: "Watching", line: "People watching your video. More tune in for each thing you shut in a cell." },
  liked: { title: "Likes", line: "Likes on your video. More come in for each thing you shut in a cell." },
  subscribed: { title: "Subscribed", line: "Everything you've shut in a cell this run. They're all subscribed now." },
} as const;

/**
 * What is in his cells this run, when the observation gives it (`BeastObs.inCells`, engine.tsx). A bare `Observation`
 * (one that is not the client's) holds no such count, so without it the bell is not drawn: a count the engine does not
 * hold is never shown.
 */
const inCellsOf = (o: Observation): number | null => {
  const n = (o as Observation & { readonly inCells?: number }).inCells;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

/**
 * The dress items, each a glyph, a number, at most one word and its tooltip: an eye and who is watching; his thumbs-up
 * and the likes; a bell and what he has caged, which is subscribed. The eye's and the thumb's numbers read without a
 * word (a view count and a like on any video), so the fight carries only the joke's one word
 * (screen.words-at-rest-fight).
 */
function items(o: Observation): readonly DressItem[] {
  const caged = inCellsOf(o);
  const item = (glyph: keyof typeof DRESS_TIPS & GlyphName, n: number, word: string): DressItem => ({ glyph, n, word, tip: DRESS_TIPS[glyph] });
  return [item("watching", watching(caged), ""), item("liked", likes(caged), ""), ...(caged === null ? [] : [{ ...item("subscribed", caged, "subscribed"), field: IN_CELLS_FIELD }])];
}

/**
 * His share of this act done: the plan's rows he has left behind, out of all of them with the last fight's. The room he
 * stands in counts once its fight is over, so the act's first fight shows an empty Route (packet: his colour grows).
 */
function actShare(o: Observation): number {
  const map = o.run.map;
  if (map === undefined || map.at === null) return 0;
  const at = map.stops.find((s) => s.id === map.at);
  if (at === undefined) return 0;
  const done = at.row + (o.screen.view === "encounter" ? 0 : 1);
  return Math.min(1, Math.max(0, done / (map.rows + 1)));
}

/**
 * The Route line: a part for each act of the run (the game it is on, fixtures.ts `gameAt`), the acts before this one
 * whole, this one as far as he has got. A run of one act is one part. Regression (the looker-rules, T7 r3, 2026-12-12):
 * the line had three parts on a run of one act, and the won ending stood with the Route a third full.
 */
export function route(o: Observation, g: Game = gameAt(o)): ProgressLine {
  const won = o.screen.view === "over" && o.screen.result === "won";
  return { word: "Route", parts: g.content.acts.map((a) => (won || a.act < o.run.act ? 1 : a.act > o.run.act ? 0 : actShare(o))) };
}

/** The act's place, as the game the run is on names it ("The Deep Cells"). */
export function placeOf(act: number, g: Game = game): string {
  return g.content.acts.find((a) => a.act === act)?.name ?? "";
}

/** The bar's width, in design px, under which the chapter drops its act and keeps the place (packet, section 2). */
export const CHAPTER_NARROW = 1200;
/** The attributes on the chapter's two sayings, wide and narrow, which the narrow rule swaps. */
const WIDE = "data-chapter-wide";
const NARROW = "data-chapter-narrow";

/**
 * The act and its place as the video's chapter: "Act 1: The Deep Cells", the place alone on a narrow screen. Each is
 * said whole in one run: the act drawn apart as "Act 1 ·" read cold as nobody's words (the fixer, 2026-12-11). Between
 * 1024 and 1440 wide the design box is the window's width (layout/screens.ts `boxFor`), so a width query reads it.
 */
function Chapter(props: { readonly act: number; readonly place: string }) {
  const place = props.place;
  const wide = place === "" ? `Act ${props.act}` : `Act ${props.act}: ${place}`;
  return (
    <span {...{ [ATTR.dress]: "item" }} style={{ display: "flex", whiteSpace: "nowrap" }}>
      <style>{`[${NARROW}] { display: none; } @media (max-width: ${CHAPTER_NARROW}px) { [${WIDE}] { display: none; } [${NARROW}] { display: inline; } }`}</style>
      <span {...{ [WIDE]: "" }}>{wide}</span>
      {place !== "" && <span {...{ [NARROW]: "" }}>{place}</span>}
    </span>
  );
}

// ---- the captions ---------------------------------------------------------------------------------------------------------

/** A line as one caption says it, its speaker named. */
type Named = { readonly by: string; readonly text: string };

/**
 * The names a caption gives the people who speak in a fight, where the bible's name is too long to stand before its
 * line in twelve words. Everyone else is called what the bible calls them, with a capital.
 */
const CAPTION_NAME: Partial<Record<Speaker, string>> = {
  "dread-2": "A thousand eyes",
  "dread-3": "Something",
};

const capital = (s: string): string => (s === "" ? s : s[0]!.toUpperCase() + s.slice(1));

/** Who says a line, by the name its caption shows. */
export function speakerName(by: Speaker): string {
  if (by === "player") return capital(game.words?.hero ?? "the Beast");
  const named = CAPTION_NAME[by];
  if (named !== undefined) return named;
  const cast = story.cast.find((c) => c.id === by);
  return capital(cast !== undefined && "name" in cast && typeof cast.name === "string" ? cast.name : by);
}

/** The words a player reads in a run of text, as the walker counts them (packages/shell/gfx/facts.ts). */
const wordsIn = (s: string): number => s.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;

/**
 * A line as captions say it: whole when it stands in CAPTION_WORDS with its speaker's name, else in its sentences, one
 * caption each (Ruth's 25 words in the Room With No Door are three sentences), and a sentence still too long in its
 * clauses, as many to a caption as stand in CAPTION_WORDS ("There are moths as big as dogs on my block," then "and
 * they're going for every light."). A clause too long alone is said in as few even pieces as stand in it.
 */
export function captionsOf(by: string, text: string): readonly Named[] {
  const room = CAPTION_WORDS - wordsIn(by);
  if (wordsIn(text) <= room) return [{ by, text }];
  return sentencesOf(text).flatMap((sentence) => piecesOf(sentence, room).map((piece) => ({ by, text: piece })));
}

const sentencesOf = (text: string): readonly string[] => text.split(/(?<=[.!?])\s+(?=["'\p{Lu}])/u);

/** How many captions stand stacked over the stage at once: a video's subtitles, two or three lines. */
export const CAPTION_LINES = 3;

/**
 * A line as the fight says it, a turn a beat: the whole line in its captions stacked at once where they stand in
 * CAPTION_LINES, else a sentence a beat; its speaker named on a beat's first caption. Regression (the looker-rules and
 * the first-timer, T7 r2, 2026-12-11): a way in was said a clause a turn ("There are grey hands coming up", then "out of
 * the drain in my floor,"), so a fight won in two turns never finished its first sentence, and a caption began in lower
 * case and ended on a comma.
 */
export function beatsOf(by: string, text: string): readonly (readonly Said[])[] {
  const named = (pieces: readonly Named[]): readonly Said[] => pieces.map((p, i) => ({ by: i === 0 ? p.by : null, text: p.text }));
  const whole = captionsOf(by, text);
  if (whole.length <= CAPTION_LINES) return [named(whole)];
  return sentencesOf(text).flatMap((sentence) => clauseBeats(by, sentence).map(named));
}

/**
 * A sentence's captions a beat, where they stand in CAPTION_LINES at once; a sentence of more is said in runs of whole
 * clauses, as many to a beat as stand in it, as a video's subtitles go on over the next frame. Regression (the G2 fixer,
 * 2026-12-17): the meeting room's way in and the gate's ("The Doorman's standing in the open gate with the town's lights
 * behind him, and everything still loose in the Site is coming across the yard.") are one sentence of four captions
 * each, and stood four at once over the stage.
 */
function clauseBeats(by: string, sentence: string): readonly (readonly Named[])[] {
  const whole = captionsOf(by, sentence);
  if (whole.length <= CAPTION_LINES) return [whole];
  const runs: string[] = [];
  let run = "";
  for (const clause of sentence.split(/(?<=,)\s+/)) {
    const more = run === "" ? clause : `${run} ${clause}`;
    if (run !== "" && captionsOf(by, more).length > CAPTION_LINES) {
      runs.push(run);
      run = clause;
    } else run = more;
  }
  if (run !== "") runs.push(run);
  // A run that goes on in the next ends on a subtitle's "…" and the next begins on one, never on a bare comma.
  // Regression (G2 r1 p1, the looker-screen, 2026-12-17): the gate's way in stood at rest as "with the town's lights
  // behind him,", which read as cut text.
  return runs.map((r, i) => [...captionsOf(by, `${i > 0 ? CARRIED : ""}${i < runs.length - 1 ? r.replace(/,$/, "") + CARRIED : r}`)]);
}

/** What a caption run that goes on in the next ends with, and the next begins with: a subtitle's ellipsis. */
export const CARRIED = "…";

/** The small words a long clause is cut before, where a reader takes a breath: "coming up / out of the drain". */
const LINKS = new Set(["and", "but", "or", "of", "in", "on", "to", "with", "from", "for", "at", "into", "out", "up", "by", "like", "where", "while"]);

/**
 * A clause too long for one caption, cut before a small word nearest its middle where both halves stand in `room`, and
 * the halves again if need be; at its middle word where no such word is. Regression (the cold read, T7 r1 p1,
 * 2026-12-11): cut in even halves, "There are grey hands coming up out" read as nobody's words.
 */
function cutAtLink(clause: string, room: number): readonly string[] {
  const words = clause.split(/\s+/);
  if (words.length <= room) return [clause];
  const fits = (i: number) => i > 0 && i < words.length && i <= room && words.length - i <= room;
  const mid = words.length / 2;
  const at = words.map((w, i) => i).filter((i) => fits(i) && LINKS.has(words[i]!.toLowerCase())).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] ?? Math.round(mid);
  return [...cutAtLink(words.slice(0, at).join(" "), room), ...cutAtLink(words.slice(at).join(" "), room)];
}

/** A sentence in pieces of at most `room` words: its clauses (cut after a comma), as many to a piece as stand in it. */
function piecesOf(sentence: string, room: number): readonly string[] {
  if (wordsIn(sentence) <= room) return [sentence];
  const out: string[] = [];
  for (const clause of sentence.split(/(?<=,)\s+/)) {
    const last = out.at(-1);
    if (last !== undefined && wordsIn(`${last} ${clause}`) <= room) out[out.length - 1] = `${last} ${clause}`;
    else if (wordsIn(clause) <= room) out.push(clause);
    else out.push(...cutAtLink(clause, room));
  }
  return out;
}

type StoryScene = (typeof story.scenes)[number];

/**
 * Every room a fight stands in, by its case id, with the bible's scene it plays and its kind: the pieces of the three acts
 * (content/fights.ts). Regression (the G2 integrator and verifier, 2026-12-17): the captions read Act 1's pieces alone,
 * so no line stood over a fight of Acts 2 and 3, the Director's and the gate's among them.
 */
const ROOMS: readonly { readonly case: string; readonly scene: StoryScene; readonly kind: (typeof PIECES)[number]["kind"] }[] = PIECES.map((p) => ({ case: pieceCaseId(p) as string, scene: sceneOf(p.scene), kind: p.kind }));

/**
 * The lines said in each room's fight, by its case id: the room's way in (its scene's `opening`), then the bible's lines
 * of the room's scene up to the first said after the fight (as content/map.ts reads them), the exchange between the
 * Beast and what is in the room (LN19). A room whose scene plays as he comes to its row says its lines there, not over
 * its fight. Regression (the looker-rules, T7 r1 p1, 2026-12-11): the way in reached only the hidden log, so the moths'
 * "There are moths as big as dogs on my block" was never on the screen.
 */
export const FIGHT_LINES: ReadonlyMap<string, readonly (readonly Said[])[]> = new Map(
  ROOMS.filter((r) => !SAID_BY_ROW.includes(r.kind)).map((r) => {
    const lines = r.scene.lines ?? [];
    const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
    const said = [...(r.scene.opening === undefined ? [] : [r.scene.opening]), ...(after < 0 ? lines : lines.slice(0, after))];
    return [r.case, said.flatMap((l) => beatsOf(speakerName(l.by), l.text))] as const;
  }),
);

/**
 * Each room's way out, by its case id: its scene's `close` ("Every moth's in a cage, and they're all still looking at the
 * light."), said over the reward page after the fight is won. The same looker found no close drawn anywhere.
 */
export const FIGHT_CLOSES: ReadonlyMap<string, readonly Named[]> = new Map(
  ROOMS.flatMap((r) => {
    const close = r.scene.close;
    return close === undefined ? [] : [[r.case, captionsOf(speakerName(close.by), close.text)] as const];
  }),
);

/** The line said over the reward page: the way out of the fight just won, whole, by its speaker; null on any other page. */
export function closing(o: BeastObs | null): Named | null {
  // The Stores' trophy is no fight's reward: the way out of the fight before it is not said over it. Regression (the
  // first-timer, T7 r2, 2026-12-11): the Stores stood under "I've shut the fire door..." and read as that fight's bonus.
  if (o === null || o.screen.view !== "reward" || o.wonLast === null || o.screen.choice.choice === "prizeRelic") return null;
  const pieces = FIGHT_CLOSES.get(o.wonLast) ?? [];
  if (pieces.length === 0) return null;
  return { by: pieces[0]!.by, text: pieces.map((p) => p.text).join(" ") };
}

/**
 * The lines said over the fight now: the room's beats one a turn, from its first turn, the way in whole, the last beat
 * held to the fight's end (the Counting Man's "Ninety-nine.", his "One hundred! Found you!", then "No. You're meant to
 * hide."). None before the fight's first turn has folded in, and none off a fight.
 */
export function captions(m: Pick<Model, "obs" | "shown" | "view">): readonly Said[] {
  const o: BeastObs | null = m.shown ?? m.obs;
  if (o === null || o.screen.view !== "encounter") return [];
  const gate = gateCaptions(o);
  if (gate !== null) return gate;
  const turn = m.view?.encounter?.turn ?? 0;
  const beats = FIGHT_LINES.get(o.screen.case.id) ?? [];
  if (turn < 1 || beats.length === 0) return [];
  return beats[Math.min(turn, beats.length) - 1]!;
}

// ---- the front gate's lines (A4 r3, the act-three author; mechanics/cage/gate.ts) ------------------------------------------

/**
 * The gate's scene's lines by its chain's stage (bible a3-boss): under the Doorman's first form, the way in and lines 0
 * to 2; as he lets himself out, his line (LN696) and the Beast's; at the open door of SCP-3125's room, Ruth's; once in,
 * the rest. A beat a turn of the stage, the last held.
 */
const GATE_BEATS: Readonly<Partial<Record<GateStage, readonly (readonly Said[])[]>>> = (() => {
  const scene = sceneOf("a3-boss");
  const l = scene.lines ?? [];
  const beats = (lines: readonly (StoryScene["opening"] | undefined)[]) => lines.flatMap((x) => (x === undefined ? [] : beatsOf(speakerName(x.by), x.text)));
  return { one: beats([scene.opening, l[0], l[1], l[2]]), two: beats([l[3], l[4]]), door: beats([l[5]]), part: beats([l[6], l[7], l[8]]) };
})();

/** Who says a script line, by its caption's name: Claude in the terminal, the screen, or the cast. */
const scriptBy = (l: ScriptLine): string => (l.by === "terminal" ? "Claude" : l.by === "screen" ? "On the screen" : speakerName(l.by));

/**
 * A script turn's captions (content/act3/script.ts `SCRIPT`): the turn's lines whole where they stand in CAPTION_LINES at
 * once, else the first line's first beat (every line is said whole in the log: words.ts `scriptSaid`).
 */
function scriptCaptions(turn: number): readonly Said[] {
  const lines = SCRIPT[Math.min(turn, LAST_TURN)] ?? [];
  const whole = lines.flatMap((l) => captionsOf(scriptBy(l), l.text).map((p, i) => ({ by: i === 0 ? p.by : null, text: p.text })));
  if (whole.length <= CAPTION_LINES) return whole;
  const first = lines[0];
  return first === undefined ? [] : (beatsOf(scriptBy(first), first.text)[0] ?? []);
}

/** The front gate's captions by its chain (the cage's `gate` view), or null in any other fight. */
function gateCaptions(o: BeastObs): readonly Said[] | null {
  const cage = o.screen.view === "encounter" ? (o.screen.mech?.[CAGE] as { readonly gate?: { readonly stage: GateStage; readonly turn: number } } | undefined) : undefined;
  const g = cage?.gate;
  if (g === undefined || g.turn < 1) return g === undefined ? null : [];
  if (g.stage === "script") return scriptCaptions(g.turn);
  const beats = GATE_BEATS[g.stage] ?? [];
  return beats.length === 0 ? [] : beats[Math.min(g.turn, beats.length) - 1]!;
}

// ---- the end-turn control's drawing, and the joke by it -----------------------------------------------------------------

/**
 * The play disc's face (frame.py `play_disc`; packet section 3): a play triangle in his pink chalk, with the chalk's
 * grain, on a disc of the Site's slate-blue steel riveted round its rim. A picture with no words: the control it is
 * drawn in says what it does (End turn on the fight, New run or Continue on the cover). One drawing for both: round 1
 * drew the cover's disc a second time, in the buttons' teal, so the cover's play control and the fight's differed.
 */
export function DiscFace(props: { readonly size: number }) {
  const rivets = Array.from({ length: 8 }, (_, k) => {
    const a = (Math.PI * 2 * k) / 8 + Math.PI / 8;
    return { x: (50 + 42.8 * Math.cos(a)).toFixed(2), y: (50 + 42.8 * Math.sin(a)).toFixed(2) };
  });
  // The chalk's grain across the triangle: short light strokes, a little uneven, as frame.py lays them, each ending
  // inside the triangle's slanted edge (its tip at 74.8, its corners 20.1 above and below the middle, 37.1 back).
  const grain = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const y = 37 + i * 4.33;
    const edge = 74.8 - (37.1 / 20.1) * Math.abs(y - 50);
    return { x0: (40 + [1.2, 0.4, 2.1, 0.8, 1.6, 0.2, 1.9][i]!).toFixed(1), x1: (edge - 3).toFixed(1), y: y.toFixed(1) };
  });
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 100 100" aria-hidden="true" data-disc-face="" style={{ display: "block", flex: "none" }}>
      <circle cx="50" cy="50" r="46" fill={INKS.steel} stroke={INKS.line} strokeWidth="5" />
      <circle cx="50" cy="50" r="39.6" fill="none" stroke={INKS.steelRing} strokeWidth="2" />
      {rivets.map((r, i) => (
        <circle key={i} cx={r.x} cy={r.y} r="2.6" fill={INKS.rivet} />
      ))}
      <path d="M37.7 29.9L74.8 50L37.7 70.1Z" fill={INKS.chalk} />
      {grain.map((g, i) => (
        <path key={i} d={`M${g.x0} ${g.y}H${g.x1}`} stroke={INKS.chalkLight} strokeWidth="1.2" strokeLinecap="round" />
      ))}
    </svg>
  );
}

/**
 * The video's progress bar (LN26: the fight reads at a glance as a video being watched, louder than a thin line and one
 * bar): a player's foot, as any video's is (LN24: anyone's), the picture darkened toward it, and on it a bar as thick as
 * a video's, played in his chalk as far as the room is caged and loaded ahead, a paler chalk, as far as the open cage
 * holds. A video's chapters along it, one for each thing in the room (`parts`), split by a gap in the bar, so each thing
 * caged plays one chapter. No knob and no scrubber (packet section 2, "Nobody's site": the real site's player is a bar
 * with a scrubber), no time and no number on it (the owner: no timer), no word, no pointer: it is dress, never a control.
 * Regressions (the lookers, T7 r2, r3 and r6, 2026-12-11 and 12): "I read 'a game with a site's counters', not 'a
 * video'"; round 2's 5 px line read as one more counter; the fight still read as "a thin bar and one line".
 */
export function Timeline(props: { readonly share: number; readonly width: number; readonly held?: number; readonly parts?: number }) {
  const share = Math.min(1, Math.max(0, props.share));
  const ahead = Math.min(1 - share, Math.max(0, props.held ?? 0));
  const played = Math.round(props.width * share);
  const loaded = Math.round(props.width * ahead);
  const parts = Math.max(1, Math.min(CHAPTERS_MOST, Math.round(props.parts ?? 1)));
  return (
    <span {...{ [ATTR.dress]: "item" }} data-timeline={share.toFixed(2)} data-timeline-held={ahead.toFixed(2)} data-chapters={parts} aria-hidden="true" style={{ position: "absolute", left: 0, top: -TIMELINE_H / 2, width: props.width, height: TIMELINE_H, pointerEvents: "none", display: "block", background: INKS.steelRing, borderTop: `1px solid ${INKS.line}`, borderBottom: `1px solid ${INKS.line}`, boxSizing: "border-box" }}>
      <span style={{ position: "absolute", left: played, top: 0, bottom: 0, width: loaded, background: INKS.chalkLight }} />
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: played, background: INKS.chalk }} />
      {Array.from({ length: parts - 1 }, (_, i) => (
        <span key={i} data-chapter-gap="" style={{ position: "absolute", left: Math.round((props.width * (i + 1)) / parts) - CHAPTER_GAP / 2, top: -1, bottom: -1, width: CHAPTER_GAP, background: INKS.line }} />
      ))}
    </span>
  );
}

/** The gap between two chapters of the timeline, in design px, and the most chapters it is split in. */
const CHAPTER_GAP = 4;
const CHAPTERS_MOST = 12;

/**
 * His channel's mark in the picture's top corner, as a video wears its maker's (LN18, LN26): his face on a disc, faint,
 * a picture that takes no pointer and says nothing. Anyone's (LN24): no real site's or person's mark.
 */
export function ChannelMark(props: { readonly size: number }) {
  return (
    <span {...{ [ATTR.dress]: "item" }} data-channel-mark="" aria-hidden="true" style={{ display: "block", width: props.size, height: props.size, borderRadius: "50%", overflow: "hidden", opacity: 0.55, border: `2px solid ${INKS.steelRing}`, boxSizing: "border-box", pointerEvents: "none" }}>
      <Art artKey={ART.face} w={props.size - 4} h={props.size - 4} fit="cover" />
    </span>
  );
}

/** The channel mark's size and its inset from the picture's corner, in design px. */
export const MARK = { size: 44, inset: 14 } as const;

/** The picture darkened toward its foot (`Dress.foot`), standing on the stage's foot: under its figures' plates. */
export function PlayerFoot(props: { readonly width: number }) {
  return <span {...{ [ATTR.dress]: "item" }} data-player-foot="" aria-hidden="true" style={{ position: "absolute", left: 0, top: -FOOT_H, width: props.width, height: FOOT_H, pointerEvents: "none", display: "block", background: `linear-gradient(to bottom, transparent, ${INKS.shade})` }} />;
}

/** The progress bar's height, and the darkened foot of the picture over it, in design px. */
export const TIMELINE_H = 10;
const FOOT_H = 40;

/** The play disc's size in the end-turn control, in design px. */
export const DISC = 44;

/** The joke's words: anyone's (LN24), and the button's own reference (LN17). */
export const JOKE = "Like & subscribe";

/**
 * LN27: a like-and-subscribe joke stands by the end-turn play control, in his chalk, with a chalk arrow down at it. Dress
 * that is never a control: no fill, no frame, no pointer, nothing to press or focus. The fight stands it over the
 * control, outside it.
 */
export function SubscribeJoke() {
  return (
    <span {...{ [ATTR.dress]: "item" }} style={{ display: "inline-flex", alignItems: "flex-end", gap: 4, color: INKS.chalk, whiteSpace: "nowrap", pointerEvents: "none", transform: "rotate(-4deg)" }}>
      <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1 }}>
        {JOKE}
      </span>
      <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true" style={{ flex: "none" }}>
        <path d="M3 2C10 4 13 9 13 18M8.5 14.5L13 19.5L16.5 13.5" fill="none" stroke={INKS.chalk} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

// ---- the dress ------------------------------------------------------------------------------------------------------------

/** Beast's dress: his video, watched. */
export const DRESS: Dress = {
  frame,
  bar: (o) => ({ face: ART.face, items: items(o), progress: route(o) }),
  // While an act's closing plays over the next act's first page, its chapter is still the act that ended (seam.ts
  // `chapterAct`). Regression (the G2 integrator and verifier, 2026-12-17): seam-1-2 read "ACT 2: THE OFFICES" over
  // Act 1's closing.
  middle: (o, act = o.run.act) => <Chapter act={act} place={placeOf(act, gameAt(o))} />,
  captions,
  timeline: (share, width, held, parts) => <Timeline share={share} width={width} {...(held === undefined ? {} : { held })} {...(parts === undefined ? {} : { parts })} />,
  mark: (size) => <ChannelMark size={size} />,
  foot: (width) => <PlayerFoot width={width} />,
  endTurn: <DiscFace size={DISC} />,
  byEndTurn: <SubscribeJoke />,
};

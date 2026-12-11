// How beast dresses its pages (packages/shell/src/game.ts `Frame`, `BarDress`, `Caption`; ask T6-video-bar): every
// page is his video as it is watched, on a made-up video site that has no name (the packet, section 2). The window the
// pages stand in, the run bar's dress (the host's face, an eye and a count, his thumbs-up, a bell and the subscribed,
// the act as the video's chapter, the Route line), the lines said over a fight as the video's captions, the play disc
// drawn in the end-turn control, and a like-and-subscribe joke by it in his chalk. What the screen checks read is the
// shell's (`screen.dress` holds it); how it looks is the skin's and this file's.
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

import type { ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { Speaker } from "../../../packages/lint/src/story/types.ts";
import type { BarDress, Caption, DesignBox, DressItem, Frame, ProgressLine } from "../../../packages/shell/src/game.ts";
import { ATTR, CAPTION_WORDS } from "../../../packages/shell/src/page.ts";
import { PROGRESS_H } from "../../../packages/shell/src/ui/RunBar.tsx";
import { story } from "../bible/story.ts";
import { PIECES, SAID_BY_ROW, pieceCaseId, sceneOf } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import type { BeastObs, GlyphName, Model } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { BAR_H } from "./table.tsx";

export type Dress = {
  /** The window the pages stand in: the stage in a fight, every other page's body, the run's introduction. */
  readonly frame: Frame;
  /** The run bar's dress on a page of the run. */
  bar(o: Observation): BarDress;
  /** What stands in the bar's middle (the act as a chapter), or none. */
  middle?(o: Observation): ReactNode;
  /** The line said over the stage now, or null. */
  caption?(m: Model): Caption | null;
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
/** The likes: Ruth, his one viewer. */
export const LIKES = 1;

/**
 * The field of the engine's count of what is in his cells this run (the subscribed), as the bar's `data-value-of`
 * names it: every head of the cells shut in the fights he has won, and this fight's caught.
 */
export const IN_CELLS_FIELD = VALUE.inCells;

/**
 * What is in his cells this run, when the observation gives it (`inCells`, beside the door and the turn). The core's
 * observation carries the pen's cells only as words (`run.carried`), so without it the bell is not drawn: a count the
 * engine does not hold is never shown.
 */
const inCellsOf = (o: Observation): number | null => {
  const n = (o as Observation & { readonly inCells?: number }).inCells;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

/**
 * The dress items, each a glyph, a number and at most one word: an eye and who is watching; his thumbs-up and the one
 * like; a bell and what he has caged, which is subscribed. The eye's and the thumb's numbers read without a word (a
 * view count and a like on any video), so the fight carries only the joke's one word (screen.words-at-rest-fight).
 */
function items(o: Observation): readonly DressItem[] {
  const caged = inCellsOf(o);
  const item = (glyph: GlyphName, n: number, word: string): DressItem => ({ glyph, n, word });
  return [
    item("watching", WATCHING, ""),
    item("liked", LIKES, ""),
    ...(caged === null ? [] : [{ ...item("subscribed", caged, "subscribed"), field: IN_CELLS_FIELD }]),
  ];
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

/** The Route line: three parts, one an act, the acts before this one whole, this one as far as he has got. */
export function route(o: Observation): ProgressLine {
  return { word: "Route", parts: [1, 2, 3].map((act) => (act < o.run.act ? 1 : act > o.run.act ? 0 : actShare(o))) };
}

/** The act's place, as the pack names it ("The Deep Cells"). */
export function placeOf(act: number): string {
  return game.content.acts.find((a) => a.act === act)?.name ?? "";
}

/** The bar's width, in design px, under which the chapter drops its act and keeps the place (packet, section 2). */
export const CHAPTER_NARROW = 1200;
/** The attribute on the chapter's act, which the narrow rule hides. */
const ACT_PART = "data-chapter-act";

/**
 * The act and its place as the video's chapter: "Act 1 · The Deep Cells", the place alone on a narrow screen. Between
 * 1024 and 1440 wide the design box is the window's width (layout/screens.ts `boxFor`), so a width query reads it.
 */
function Chapter(props: { readonly act: number }) {
  const place = placeOf(props.act);
  return (
    <span {...{ [ATTR.dress]: "item" }} style={{ display: "flex", whiteSpace: "nowrap" }}>
      <style>{`@media (max-width: ${CHAPTER_NARROW}px) { [${ACT_PART}] { display: none; } }`}</style>
      <span {...{ [ACT_PART]: "" }} style={{ whiteSpace: "pre" }}>{place === "" ? `Act ${props.act}` : `Act ${props.act} · `}</span>
      {place !== "" && <span>{place}</span>}
    </span>
  );
}

// ---- the captions ---------------------------------------------------------------------------------------------------------

/** A line as the caption draws it: who says it, by the name a caption gives them, and the line. */
type Said = Caption;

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
 * caption each (Ruth's 25 words in the Room With No Door are three sentences). No sentence is cut.
 */
function captionsOf(by: string, text: string): readonly Said[] {
  if (wordsIn(`${by} ${text}`) <= CAPTION_WORDS) return [{ by, text }];
  return text.split(/(?<=[.!?])\s+(?=["'\p{Lu}])/u).map((sentence) => ({ by, text: sentence }));
}

/**
 * The lines said in each room's fight, by its case id: the bible's lines of the room's scene up to the first said after
 * the fight (as content/map.ts reads them), the exchange between the Beast and what is in the room (LN19). A room whose
 * scene plays as he comes to its row says its lines there, not over its fight.
 */
export const FIGHT_LINES: ReadonlyMap<string, readonly Said[]> = new Map(
  PIECES.filter((p) => !SAID_BY_ROW.includes(p.kind)).map((p) => {
    const lines = sceneOf(p.scene).lines ?? [];
    const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
    const said = after < 0 ? lines : lines.slice(0, after);
    return [pieceCaseId(p) as string, said.flatMap((l) => captionsOf(speakerName(l.by), l.text))] as const;
  }),
);

/**
 * The line said over the fight now: the room's lines one a turn, from its first turn, the last held to the fight's end
 * (the Counting Man's "Ninety-nine.", his "One hundred! Found you!", then "No. You're meant to hide."). None before the
 * fight's first turn has folded in, and none off a fight.
 */
export function caption(m: Pick<Model, "obs" | "shown" | "view">): Caption | null {
  const o: BeastObs | null = m.shown ?? m.obs;
  if (o === null || o.screen.view !== "encounter") return null;
  const turn = m.view?.encounter?.turn ?? 0;
  const lines = FIGHT_LINES.get(o.screen.case.id) ?? [];
  if (turn < 1 || lines.length === 0) return null;
  return lines[Math.min(turn, lines.length) - 1]!;
}

// ---- the end-turn control's drawing, and the joke by it -----------------------------------------------------------------

/**
 * The play disc (frame.py `play_disc`): a play triangle in his pink chalk, with the chalk's grain, on a disc of the
 * Site's slate-blue steel riveted round its rim. A picture with no words: the control it is drawn in says End turn.
 */
export function PlayDisc(props: { readonly size: number }) {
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
    <svg width={props.size} height={props.size} viewBox="0 0 100 100" aria-hidden="true" style={{ display: "block", flex: "none" }}>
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
  middle: (o) => <Chapter act={o.run.act} />,
  caption,
  endTurn: <PlayDisc size={DISC} />,
  byEndTurn: <SubscribeJoke />,
};

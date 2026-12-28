// The run's opening (intro.ts), drawn over the whole page: seven pictures, edge to edge, that go by as from a train's
// window. Each brings its own words with it: the telling's in the logo's letters where the picture is empty, and then what is
// said, one after another, in a plate at the mouth that says it, so no name is written beside it. Who says more than one
// thing has a plate for each, one under the other, a breath apart. The shell tells which comes, goes on at a press anywhere
// and by the keys, and draws SKIP, RULES and CONTINUE (its app/Intro.tsx).

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { IntroDrawn, IntroScreen, Rect, Size } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Form } from "../../../packages/shell/src/layout/screens.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { Alive } from "./alive.tsx";
import { art } from "./art.tsx";
import { drawnAt } from "./front.ts";
import { CutTitle, Say } from "./kit.tsx";
import type { Past } from "./covers.ts";
import { covers, pastOf } from "./covers.ts";
import { LEAF_CSS } from "./leaf.ts";
import { AFTER, STILLS, fetchNow, openingLeft } from "./telling.ts";
import type { TextPx } from "./text.ts";
import { DRAWN_PX } from "./text.ts";
import { TURNS } from "./turn.tsx";

/** What one says on a picture: where the mouth is in the painting, as shares of it, and on which side of the plate; how far along that side of the first plate its corner stands, from the left or the top, and which way that leans; how wide each plate is and where its lines end, one after another. Px of the page as it was drawn. */
type Said = { readonly mouth: readonly [x: number, y: number]; readonly side: "above" | "below" | "left" | "right"; readonly toward: "left" | "right"; readonly along: number; readonly says: readonly { readonly w: number; readonly lines: readonly string[] }[]; readonly larger?: number; /** The corner is the last plate's, `along` up from its foot, and what is said first stands over it: where the room is over the mouth. */ readonly foot?: true };
/** The least a painting has stood on the glass when a press goes on from it, ms. */
const STOOD = 400;
/**
 * Whether a press goes on from the painting in sight. One that comes while it is still coming ends its coming and turns nothing.
 * Regression (played by mouse on a slow machine, 2026-12-23): a double click on CONTINUE went past a painting nobody had seen.
 */
export class Standing {
  private from = Infinity;
  private cut = false;
  /** Another painting is asked for; it is on the glass from `drawn`, and takes `ms` to come. `stood`: he has it before him already (the shell's `IntroDrawn.stood`). */
  comes(stood: boolean): void {
    [this.from, this.cut] = [stood ? -Infinity : Infinity, false];
  }
  drawn(at: number, ms: number): void {
    if (this.from === Infinity) this.from = at + (this.cut ? STOOD : Math.max(ms, STOOD));
  }
  /** Something more is said on it at `at`: that is to be seen too. */
  said(at: number): void {
    this.from = Math.max(this.from, at + STOOD);
  }
  /** Whether a press at `at` goes on; the first that does not cuts the coming short. */
  goesOn(at: number): boolean {
    if (at >= this.from) return true;
    this.cut = true;
    if (this.from !== Infinity) this.from = Math.min(this.from, at + STOOD);
    return false;
  }
}

/** What stands on a painting on one form: which part of it a page of another shape keeps, the telling's lines (their left as a share of the width, their top, the size of the type), and what is said. */
type Placed = { readonly keeps: readonly [x: number, y: number]; readonly told?: { readonly x: number; readonly y: number; readonly px: number }; readonly said: readonly Said[] };
type Page = { readonly shows: string; readonly breaks: readonly string[]; readonly whole?: true } & Readonly<Record<Form, Placed>>;

/** The pictures in the order of `INTRO.screens`. `shows`: what a picture says in itself, for who hears the page; `breaks`: where the telling's lines end; `whole`: what it tells stands at both its sides (`lies`). */
const PAGES: readonly Page[] = [
  {
    // 2026-12-23, the owner's wording on the banner: keep it. 2026-12-27, he: "Your character would be a ghost, at best, in
    // the beginning. You're not alive, you're hamburger!"
    shows: "A company's barbecue under a banner: UnitedHealth Company BBQ. Out of a bitten hamburger with ear tag 904 stuck in it comes the ghost of a cow, and chews.",
    breaks: ["You are a cow and you were eaten", "by the worst fucking people"],
    whole: true,
    // A page less wide than the painting loses its left: the banner is read to its end.
    desk: { keeps: [0.9, 0.5], told: { x: 48 / 1728, y: 36, px: 54 }, said: [] },
    phone: { keeps: [0.9, 0.35], told: { x: 18 / 844, y: 12, px: 26 }, said: [] },
  },
  {
    // 2026-12-23, the owner's wording on the sign and the upper doors, and 2026-12-27 on the last: keep it.
    shows: "The Devil's desk before a motel with a big sign: LOSERTOWN. Over the doors: return to middle school, fired on the first day, 40 and single, called the teacher mom, reply all, bullied for enjoying trains. Daisy stands at his desk, and he holds out a room key with the number 6 to her, that of the last door, the only one that is shut.",
    breaks: [],
    whole: true,
    desk: { keeps: [0.4, 0.5], said: [{ mouth: [0.256, 0.556], side: "below", toward: "left", along: 10, larger: 1.08, says: [{ w: 330, lines: ["You're in hell. Human Hell,", "to be precise. Cow Heaven", "was too crowded and, well,"] }, { w: 320, lines: ["Though in your case it's"] }, { w: 270, lines: ["Now, what am I going"] }] }] },
    phone: { keeps: [0.4, 0.22], said: [{ mouth: [0.256, 0.556], side: "below", toward: "left", along: 6, says: [{ w: 180, lines: ["You're in hell. Human Hell,", "to be precise. Cow Heaven", "was too crowded and, well,"] }, { w: 160, lines: ["Though in your case it's"] }, { w: 140, lines: ["Now, what am I going"] }] }] },
  },
  {
    shows: "A room with a model railway under the sign BULLIED FOR ENJOYING TRAINS. Six men tell a big red bull demon in studded leather everything about trains, all at once; on his badge stands: Staff, Clinker. He looks at Daisy in the door, and his eyes are two hearts.",
    breaks: [],
    whole: true,
    desk: { keeps: [0.9, 0.5], said: [{ mouth: [0.7955, 0.49], side: "above", toward: "right", along: 108, larger: 1.2, says: [{ w: 222, lines: ["Hey big guy.", "Wanna blow this"] }] }] },
    phone: { keeps: [0.9, 0.2], said: [{ mouth: [0.7955, 0.49], side: "above", toward: "right", along: 58, larger: 1.15, says: [{ w: 116, lines: ["Hey big guy.", "Wanna blow this"] }] }] },
  },
  {
    shows: "The bull demon pours his heart out to Daisy. Behind him two of the men go on: one holds up a map with tin soldiers on it, one a model engine.",
    breaks: [],
    whole: true,
    desk: { keeps: [0.4, 0.5], said: [{ mouth: [0.545, 0.43], side: "right", toward: "right", along: 40, foot: true, larger: 1.3, says: [{ w: 330, lines: ["Do you have any idea how"] }, { w: 160, lines: [] }, { w: 402, lines: ["I wanna eat grass and smoke weed,", "not be forced to learn about the", "politics of Napoleonic-era Sweden"] }] }] },
    phone: { keeps: [0.4, 0.5], said: [{ mouth: [0.545, 0.44], side: "right", toward: "right", along: 26, foot: true, larger: 1.2, says: [{ w: 180, lines: ["Do you have any idea how"] }, { w: 90, lines: [] }, { w: 210, lines: ["I wanna eat grass and smoke weed,", "not be forced to learn about the", "politics of Napoleonic-era Sweden"] }] }] },
  },
  {
    shows: "The harness and the collar lie on the floor with his badge. The bull demon ties a green neckerchief round his neck, beaming, and all six men have an arm up: a watch, a ring of keys, a timetable, a lantern, a shovel, a flag. Daisy is half out of the door and waits.",
    breaks: [],
    whole: true,
    desk: { keeps: [0.7, 0.5], said: [] },
    phone: { keeps: [0.7, 0.3], said: [] },
  },
  {
    shows: "The Devil's black engine rolls out of its shed at night. Daisy is in the cab, the bull demon shovels coal, and the six men open the gates, throw the switch, oil a wheel and look at a watch.",
    breaks: [],
    whole: true,
    desk: { keeps: [0.1, 0.5], told: { x: 48 / 1728, y: 36, px: 60 }, said: [{ mouth: [0.14, 0.425], side: "below", toward: "left", along: 150, larger: 1.25, says: [{ w: 312, lines: ["Nobody's in the shed from"] }] }] },
    phone: { keeps: [0.1, 0.8], told: { x: 18 / 844, y: 14, px: 28 }, said: [{ mouth: [0.14, 0.425], side: "below", toward: "left", along: 80, larger: 1.2, says: [{ w: 160, lines: ["Nobody's in the shed from"] }] }] },
  },
  {
    shows: "Daisy in the cab of the engine under way, the bull demon at the coal behind her, caught, and the Devil riding beside it with a hand to his hat. Behind his back two of the six men look out of the coal in the tender.",
    breaks: [],
    desk: { keeps: [0.85, 0.3], said: [{ mouth: [0.757, 0.185], side: "below", toward: "right", along: 400, says: [{ w: 432, lines: ["That's my engine, ma'am. Step down,"] }] }] },
    phone: { keeps: [0.85, 0.05], said: [{ mouth: [0.757, 0.185], side: "below", toward: "right", along: 208, says: [{ w: 226, lines: ["That's my engine, ma'am. Step down,"] }] }] },
  },
];
/** The type's size in a plate as the pages were drawn, and the least it is on the desk; and the corner drawn out to the mouth, longer than elsewhere (`CSS`): there are up to eight in a picture, and one of them speaks. Regression (a stranger's look, 2026-12-27): he gave the bull's lines to the man beside him, and hers to the bull. */
const SAID = { desk: { px: 26, least: 16, tail: { w: 30, h: 42 } }, phone: { px: 13.5, least: 13.5, tail: { w: 16, h: 24 } } } as const;
/** The least a plate stands off the page's edge. */
const EDGE = 12;
/** A plate's own room over and under its words (kit.tsx `data-say`). */
const PAD = { desk: 26, phone: 13 } as const;
/** Between two plates of one speaker, px as drawn. */
const BREATH = { desk: 12, phone: 6 } as const;
/** The least of its width a painting that is told at both its sides may show. */
const LEAST_SEEN = 0.86;
/**
 * Where a page's painting lies: over all of it, and on one much less wide than the painting whole, with a dark band over it
 * and under it. Regression (seen at 1024 by 768, 2026-12-25): of Daisy, who is to look unimpressed at the Devil, there was an ear.
 */
function lies(page: Page, form: Form, size: Size, past: Past): Rect {
  const on = covers(size, page[form].keeps, past);
  const w = past.left + size.w + past.right;
  if (page.whole !== true || w >= on.w * LEAST_SEEN) return on;
  const h = (on.h * w) / on.w;
  return { x: -past.left, y: (size.h - h) / 2, w, h };
}
/** Where a plate of `s` stands on the page, held to it, and where along it its corner then is. Its foot stands over a mouth that is below it, its head under one that is above; one at its left has it to its right, and one at its right to its left. */
function plateAt(on: Rect, size: Size, form: Form, s: Said, tx: TextPx = DRAWN_PX): { readonly x: number; readonly edge: number; readonly mouth: number; readonly px: number; readonly w: number } {
  const t = SAID[form];
  const px = tx(Math.max(t.least, t.px * drawnAt(form, size)) * (s.larger ?? 1));
  const k = px / t.px;
  const [mx, my] = [on.x + s.mouth[0] * on.w, on.y + s.mouth[1] * on.h];
  const w = s.says[0]!.w * k;
  const edge = s.foot === true ? my + s.along * k : my - s.along * k;
  if (s.side === "right") return { x: Math.max(EDGE, mx - t.tail.h - w), edge, mouth: s.along * k, px, w };
  if (s.side === "left") return { x: Math.min(size.w - EDGE - w, mx + t.tail.h), edge, mouth: s.along * k, px, w };
  const from = s.toward === "right" ? t.tail.w : 0;
  const x = Math.max(EDGE, Math.min(size.w - EDGE - w, mx - from - s.along * k));
  return { x, edge: s.side === "below" ? my - t.tail.h : my + t.tail.h, mouth: Math.max(6, Math.min(w - t.tail.w - 6, mx - from - x)), px, w };
}

/** Words with a line ended after each of `breaks` that stands in them; the words are the same. */
function broken(text: string, breaks: readonly string[]): ReactNode {
  const parts: string[] = [];
  let rest = text;
  for (const b of breaks) {
    if (!rest.startsWith(`${b} `)) break;
    parts.push(b);
    rest = rest.slice(b.length + 1);
  }
  return [...parts, rest].map((line, i) => (
    <span key={i} style={{ display: "block" }}>
      {line}
      {i < parts.length ? " " : ""}
    </span>
  ));
}

/** When each part of a page comes, ms at Normal: the telling as its painting comes to a stand, then the first that is said; and how long that stands alone before the next is said, by its words, `beat` at the least. */
const COMES = { told: 220, said: 460, word: 110, beat: 1300, most: 3200, takes: 180 } as const;
/** How long `text` stands before the same one goes on. 2026-12-27: "As a dom?" is to stand alone for a moment. */
const standsFor = (text: string): number => Math.max(COMES.beat, Math.min(COMES.most, text.split(" ").length * COMES.word));
/**
 * Whether this is drawn for the page that stands before the script (packages/shell/node/early-story.ts): nothing counts there, so
 * each plate comes by its own delay. Asked as it is drawn, for there is a document while the module is read. Regression (found
 * at a build, 2026-12-27): on a slow line the Devil stood at his desk and said nothing.
 */
const early = (): boolean => typeof document === "undefined";
/** How long after the painting the page's plate `n` comes, ms at Normal, where nobody presses. */
const comesAfter = (said: readonly { readonly text: string }[], n: number): number => said.slice(0, n).reduce<number>((ms, l) => ms + standsFor(l.text), COMES.said);
/** What one speaker says without another between, in the order it is said; `first`: how many plates of the page came before. */
type Turn = { readonly by: string; readonly first: number; readonly says: readonly string[] };
const saidOn = (screen: IntroScreen): readonly { readonly by: string; readonly text: string }[] => screen.lines.map(introLine).flatMap((l) => (l.by === null ? [] : [{ by: l.by, text: l.text }]));
function turnsOf(screen: IntroScreen): readonly Turn[] {
  const out: { readonly by: string; readonly first: number; readonly says: string[] }[] = [];
  saidOn(screen).forEach((l, i) => {
    const last = out.at(-1);
    if (last?.by === l.by) last.says.push(l.text);
    else out.push({ by: l.by, first: i, says: [l.text] });
  });
  return out;
}

const CSS = `
/* The run's bar comes with its first page. */
body:has([data-region="intro"]) [data-region="run-bar"] { visibility: hidden }
${LEAF_CSS}
/* Their corners reach to the mouth, and a pale edge goes round plate and corner, so both are seen on a dark shelf too. */
[data-opening-said] [data-say] { filter: drop-shadow(1.5px 0 0 var(--game-ink-bone)) drop-shadow(-1.5px 0 0 var(--game-ink-bone)) drop-shadow(0 1.5px 0 var(--game-ink-bone)) drop-shadow(0 -1.5px 0 var(--game-ink-bone)) }
[data-opening-said] :is([data-say="below"], [data-say="above"])::after { width: ${SAID.desk.tail.w}px; height: ${SAID.desk.tail.h}px }
[data-opening-said] :is([data-say="left"], [data-say="right"])::after { width: ${SAID.desk.tail.h}px }
[data-form="phone"] [data-opening-said] :is([data-say="below"], [data-say="above"])::after { width: ${SAID.phone.tail.w}px; height: ${SAID.phone.tail.h}px }
[data-form="phone"] [data-opening-said] :is([data-say="left"], [data-say="right"])::after { width: ${SAID.phone.tail.h}px }
@keyframes lt-told { from { translate: 0 .35em; opacity: 0 } }
@keyframes lt-said { from { scale: .7; opacity: 0 } }
[data-opening] img { transition: opacity 160ms ease-out }
[data-opening] img[data-art-coming] { opacity: 0; transition: none }
[data-opening-press] button { height: 100%; min-width: 0; min-height: 0; font-size: inherit; padding: 0 1em }
[data-opening-press="skip"] [data-control="rules"] { min-width: 44px }
[data-opening-press="go"] button { width: 100%; padding: 0 }
[data-opening-press="skip"] > * { height: 100%; gap: .7em !important }
[data-opening-press="skip"] [data-control="intro-skip"] { --ground: var(--game-ink-plum-deep); color: var(--paper) }
`;

/** One page of it: its painting and its words, on their way in, standing, or on their way out. */
function Leaf(props: { readonly screen: IntroScreen; readonly n: number; readonly size: Size; readonly past: Past; readonly form: Form; readonly goes: boolean; readonly k: number; readonly still: boolean; /** How many plates are on it. */ readonly shown: number }) {
  const { screen, size, past, form, k } = props;
  const tx = useTextPx();
  const page = PAGES[props.n] ?? PAGES[0]!;
  const placed = page[form];
  const on = lies(page, form, size, past);
  const d = drawnAt(form, size);
  const told = screen.lines.map(introLine).find((l) => l.by === null)?.text;
  const after = (ms: number, name: string): CSSProperties => (k === 0 ? {} : { animation: `${name} ${COMES.takes * k}ms cubic-bezier(.2, .8, .3, 1) ${ms * k}ms both` });
  const url = art.picture(screen.picture);
  return (
    <div {...(props.goes ? { "aria-hidden": true } : { "data-region": "intro-picture" })} style={{ position: "absolute", top: 0, bottom: 0, left: -past.left, right: -past.right, overflow: "hidden", background: "var(--game-ink-plum)", ...(k === 0 ? {} : { animation: `${props.goes ? "lt-pan-out" : "lt-pan-in"} ${TURNS.leaves * k}ms linear both` }) }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: past.left, width: size.w }}>
        <div data-opening="" role="img" aria-label={page.shows} style={at(on, { background: `center / 100% 100% url("${STILLS[screen.picture] ?? ""}")` })}>
          {url !== null && <Picture url={url} artKey={screen.picture} style={{ display: "block", width: "100%", height: "100%" }} />}
          {!props.still && <Alive picture={screen.picture} />}
        </div>
        {told !== undefined && placed.told !== undefined && (
          <div data-words="story" style={{ position: "absolute", left: placed.told.x * size.w, top: placed.told.y * d, whiteSpace: "nowrap", ...after(COMES.told, "lt-told") }}>
            <CutTitle own as="p" px={placed.told.px * d}>
              {broken(told, page.breaks)}
            </CutTitle>
          </div>
        )}
        {turnsOf(screen).map((turn, i) => {
          const s = placed.said[i];
          if (s === undefined) return null;
          const p = plateAt(on, size, form, s, tx);
          const k1 = p.px / SAID[form].px;
          // The corner is that of the plate said last; one that does not stand at the mouth has it halfway down.
          const corner = props.shown - 1 - turn.first, at = s.foot === true ? turn.says.length - 1 : 0, beside = s.side === "left" || s.side === "right";
          const tall = (n: number): number => p.px * 1.2 * ((s.says[n]?.lines.length ?? 0) + 1) + PAD[form];
          const mouth = (n: number): number => (!beside || (n === at && s.foot !== true) ? p.mouth : n !== at ? tall(n) / 2 : tall(n) - p.mouth);
          return (
            <div key={i} data-opening-said="" style={{ position: "absolute", display: "flex", flexDirection: "column", gap: BREATH[form] * k1, alignItems: "flex-start", ...(s.side === "right" ? { right: size.w - p.x - p.w } : { left: p.x }), ...(s.side === "below" || s.foot === true ? { bottom: size.h - p.edge } : { top: p.edge }) }}>
              {turn.says.map((text, n) => {
                const here = n <= corner;
                // Each has its room from the first, so none is moved by the next.
                return (
                  <div key={`${n}${here}`} style={{ transformOrigin: beside ? `${s.side === "left" ? "0" : "100%"} ${mouth(n)}px` : `${p.mouth}px ${s.side === "below" ? "100%" : "0"}`, ...(!here ? { visibility: "hidden" } : k === 0 ? {} : { animation: `lt-said ${COMES.takes * k}ms cubic-bezier(.2, .8, .3, 1) ${early() ? comesAfter(saidOn(screen), turn.first + n) * k : 0}ms both` }) }}>
                    <Say {...(n === corner ? { mouth: { side: s.side, at: mouth(n), toward: s.toward } } : {})} style={{ fontSize: p.px, whiteSpace: "nowrap" }}>
                      {n === 0 && <span className="sr-only" data-intro-by="">{`${turn.by}: `}</span>}
                      <span data-words="story">{broken(text, s.says[n]?.lines ?? [])}</span>
                    </Say>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Opening(props: IntroDrawn & { readonly screens: readonly IntroScreen[] }) {
  const { screens, box } = props;
  const form = box.form ?? "desk";
  const past = pastOf(box);
  const { w: W, h: H } = box.size;
  const d = drawnAt(form, box.size);
  const n = Math.max(0, screens.indexOf(props.screen));
  const { speed } = useSnap().shell.settings;
  const k = props.level === "off" ? 0 : speedFactor[speed];
  const [standing] = useState(() => new Standing());
  /** The page whose coming a press has ended. */
  const [ended, setEnded] = useState(-1);
  /** How many of the page's plates are on it. They come one after another, each when the one before it can have been read, or at a press. */
  const said = saidOn(props.screen);
  const [told, setTold] = useState({ n: -1, plates: 0 });
  const shown = k === 0 || props.stood === true || early() ? said.length : told.n === n ? told.plates : 0;
  useEffect(() => {
    if (shown > 0 && !(k === 0 || props.stood === true)) standing.said(performance.now());
    if (shown >= said.length) return;
    const next = setTimeout(() => setTold({ n, plates: shown + 1 }), (shown === 0 ? COMES.said : standsFor(said[shown - 1]!.text)) * k);
    return () => clearTimeout(next);
  }, [n, shown, k]);
  useLayoutEffect(() => {
    standing.comes(props.stood === true);
    let frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => standing.drawn(performance.now(), TURNS.leaves * k))));
    return () => cancelAnimationFrame(frame);
  }, [n]);
  /** Stops the fetching of the paintings. */
  const stops = useRef(() => {});
  const pressed = (e: MouseEvent): void => {
    // One who skips it is not shown them: the cab has the line. Its page stays till that is here (next.ts `needs`).
    const skips = (e.target as Element).closest('[data-opening-press="skip"]') !== null;
    if (skips) stops.current();
    if (skips || (standing.goesOn(performance.now()) && shown >= said.length)) return;
    e.stopPropagation();
    setEnded(n);
    // What he has not been told yet comes first: a press goes on from nothing unread.
    if (shown < said.length) setTold({ n, plates: shown + 1 });
  };
  useEffect(() => {
    const [first, ...others] = [...screens.map((s) => s.picture), AFTER].flatMap((picture) => art.picture(picture) ?? []);
    if (first !== undefined) stops.current = fetchNow([first], others);
    return () => {
      stops.current();
      openingLeft();
    };
  }, []);
  const [go, skip]: [Rect, Rect] =
    form === "desk" ? [{ x: W - 360 * d, y: H - 128 * d, w: 320 * d, h: 92 * d }, { x: 40 * d, y: H - 84 * d, w: 400 * d, h: Math.max(44, 50 * d) }] : [{ x: W - 186, y: H - 64, w: 170, h: 52 }, { x: 14, y: H - 56, w: 260, h: 44 }];
  return (
    <div onClickCapture={pressed} style={{ position: "absolute", top: 0, bottom: 0, left: -past.left, right: -past.right, overflow: "hidden", background: "var(--ground)" }}>
      <style>{CSS}</style>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: past.left, width: W }}>
        {/* The one before goes as this one comes: the window's next view. */}
        {screens.map((screen, i) => (i === n || (i === n - 1 && k > 0 && ended !== n) ? <Leaf key={i} screen={screen} n={i} size={box.size} past={past} form={form} goes={i !== n} k={ended === n ? 0 : k} still={props.level === "off"} shown={i === n ? shown : saidOn(screen).length} /> : null))}
        <div data-opening-press="skip" style={at(skip, { fontSize: asText(form === "desk" ? 25 * d : 17) })}>
          {props.skip}
        </div>
        <div data-opening-press="go" style={at(go, { fontSize: form === "desk" ? 58 * d : 29 })}>
          {props.go}
        </div>
      </div>
    </div>
  );
}

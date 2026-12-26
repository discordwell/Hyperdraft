// The run's opening (intro.ts), drawn over the whole page: three pictures, edge to edge, that go by as from a train's
// window. Each brings its own words with it: the telling's in the logo's letters where the picture is empty, and then what is
// said, one after another, in a plate at the mouth that says it, so no name is written beside it. The shell tells which
// comes, goes on at a press anywhere and by the keys, and draws SKIP, RULES and CONTINUE (its app/Intro.tsx).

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
import { AFTER, JAW, STILLS, fetchNow, openingLeft } from "./telling.ts";
import type { TextPx } from "./text.ts";
import { DRAWN_PX } from "./text.ts";
import { TURNS } from "./turn.tsx";

/** A plate of speech: where the mouth is in the painting, as shares of it, and on which side of the plate; how far along that side of the plate its corner stands, from the left or the top, and which way that leans; how wide the plate is; where its lines end. Px of the page as it was drawn. */
type Said = { readonly mouth: readonly [x: number, y: number]; readonly side: "above" | "below" | "left" | "right"; readonly toward: "left" | "right"; readonly along: number; readonly w: number; readonly lines?: readonly string[]; readonly larger?: number };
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
type Page = { readonly shows: string; readonly breaks: readonly string[]; readonly chews?: true; readonly whole?: true } & Readonly<Record<Form, Placed>>;

/** The pictures in the order of `INTRO.screens`. `shows`: what a picture says in itself, for who hears the page; `breaks`: where the telling's lines end; `chews`: Daisy does; `whole`: what it tells stands at both its sides (`lies`). */
const PAGES: readonly Page[] = [
  {
    // 2026-12-23, the owner's wording on the banner: keep it.
    shows: "A company's barbecue under a banner: UnitedHealth Company BBQ. Daisy stands in front of it and chews.",
    breaks: ["You are a cow and you were eaten", "by the worst fucking people"],
    chews: true,
    whole: true,
    // A page less wide than the painting loses its left: the banner is read to its end.
    desk: { keeps: [0.9, 0.5], told: { x: 48 / 1728, y: 40, px: 54 }, said: [] },
    phone: { keeps: [0.9, 0.4], told: { x: 18 / 844, y: 14, px: 26 }, said: [] },
  },
  {
    // 2026-12-23, the owner's wording on the sign and the doors: keep it.
    shows: "The Devil's desk under a big sign: LOSERTOWN. On the doors: return to middle school, fired on the first day, 40 and single. Daisy stands before him, 904 on her ear tag.",
    breaks: ["And so you were sent"],
    whole: true,
    // Under the walk before the upper doors, by his chin: clear of every sign, of the two who watch the parking and of who
    // waits. 2026-12-23, the owner: "a shot of the Devil asking what he's going to do with you": the question is as large
    // as the names on the doors, for it was the smallest thing to read here.
    desk: { keeps: [0.9, 0.5], told: { x: 48 / 1728, y: 40, px: 60 }, said: [{ mouth: [0.803, 0.538], side: "right", toward: "right", along: 18, w: 206, larger: 1.36, lines: ["Now, what am I", "going to do"] }] },
    phone: { keeps: [0.9, 0.45], told: { x: 18 / 844, y: 14, px: 28 }, said: [{ mouth: [0.803, 0.538], side: "right", toward: "right", along: 9, w: 110, larger: 1.22, lines: ["Now, what am I", "going to do"] }] },
  },
  {
    shows: "Daisy in the cab of a steam engine under way, and the Devil riding beside it with a hand to his hat.",
    breaks: [],
    // Clear of his hat's brim and his shoulder, between the moon and the coal: a page less wide than the painting keeps the
    // room for it at his right, and on a phone, whose type does not shrink with the page, its lines are short.
    desk: { keeps: [0.85, 0.5], told: { x: 470 / 1728, y: 36, px: 60 }, said: [{ mouth: [0.821, 0.258], side: "left", toward: "left", along: 84, w: 243, lines: ["That's my engine,", "ma'am. Step down,", "and we'll say no"] }] },
    phone: { keeps: [0.85, 0.22], told: { x: 262 / 844, y: 14, px: 28 }, said: [{ mouth: [0.821, 0.258], side: "left", toward: "left", along: 49, w: 108, lines: ["That's my", "engine, ma'am.", "Step down, and", "we'll say no"] }] },
  },
];
/** The type's size in a plate as the pages were drawn, and the least it is on the desk; and the corner drawn out to the mouth (kit.tsx `data-say`). */
const SAID = { desk: { px: 26, least: 16, tail: { w: 26, h: 24 } }, phone: { px: 13.5, least: 13.5, tail: { w: 14, h: 13 } } } as const;
/** The least a plate stands off the page's edge. */
const EDGE = 12;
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
  const w = s.w * k;
  if (s.side === "right") return { x: Math.max(EDGE, mx - t.tail.h - w), edge: my - s.along * k, mouth: s.along * k, px, w };
  if (s.side === "left") return { x: Math.min(size.w - EDGE - w, mx + t.tail.h), edge: my - s.along * k, mouth: s.along * k, px, w };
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

/**
 * She chews, and nothing else in the picture moves. The painting has her jaw to one side; two small stills of her muzzle and the stalk
 * lie over it in turn, at rest and to the other side. A bite takes 1.1 s, and after five or six of them she stops a while.
 */
const BITE = [["rest", 250], ["other", 300], ["rest", 250], ["side", 300]] as const;
const STOPS = [["rest", 1500]] as const;
const CHEWS = [5, 6].flatMap((bites) => [...Array.from({ length: bites }, () => BITE).flat(), ...STOPS]);
const CHEWS_MS = CHEWS.reduce((ms, [, takes]) => ms + takes, 0);
/** Where the two lie on the painting, in its own px (art/scenes/bbq.ts `MOVES`). */
const MUZZLE = { left: `${(334 / 1672) * 100}%`, top: `${(649 / 941) * 100}%`, width: `${(284 / 1672) * 100}%`, height: `${(160 / 941) * 100}%` } as const;
/** When one of the two is seen, over all of it. */
function seen(jaw: keyof typeof JAW): string {
  let ms = 0;
  return CHEWS.map(([at, takes]) => {
    const from = `${((ms / CHEWS_MS) * 100).toFixed(3)}% { opacity: ${at === jaw ? 1 : 0} }`;
    ms += takes;
    return from;
  }).join(" ");
}

/** Her jaw over the painting: once both stills are here, or she stands as painted. They are asked for after the painting. */
function Jaw() {
  const [here, setHere] = useState(0);
  const stills = (Object.keys(JAW) as (keyof typeof JAW)[]).flatMap((jaw) => {
    const url = art.picture(JAW[jaw]);
    return url === null ? [] : [{ jaw, url }];
  });
  return stills.map(({ jaw, url }) => <img key={jaw} data-jaw={jaw} src={url} alt="" draggable={false} fetchPriority="low" onLoad={() => setHere((n) => n + 1)} style={{ position: "absolute", ...MUZZLE, opacity: 0, ...(here < stills.length ? {} : { animation: `lt-jaw-${jaw} ${CHEWS_MS}ms step-end infinite` }) }} />);
}

/** When each part of a page comes, ms at Normal: the telling as its painting comes to a stand, what is said after it. */
const COMES = { told: 220, said: 460, each: 420, takes: 180 } as const;

const CSS = `
/* The run's bar comes with its first page. */
body:has([data-region="intro"]) [data-region="run-bar"] { visibility: hidden }
${LEAF_CSS}
@keyframes lt-told { from { translate: 0 .35em; opacity: 0 } }
@keyframes lt-said { from { scale: .7; opacity: 0 } }
[data-opening] img { transition: opacity 160ms ease-out }
[data-opening] img[data-art-coming] { opacity: 0; transition: none }
@keyframes lt-jaw-rest { ${seen("rest")} }
@keyframes lt-jaw-other { ${seen("other")} }
/* Over the painting alone, never over its small copy; their edges run into it. */
[data-jaw] { transition: none !important; mask: linear-gradient(90deg, transparent, var(--game-ink-plum-deep) 4% 96%, transparent) intersect, linear-gradient(transparent, var(--game-ink-plum-deep) 6% 94%, transparent) }
[data-art-coming] ~ [data-jaw] { visibility: hidden }
[data-opening-press] button { height: 100%; min-width: 0; min-height: 0; font-size: inherit; padding: 0 1em }
[data-opening-press="skip"] [data-control="rules"] { min-width: 44px }
[data-opening-press="go"] button { width: 100%; padding: 0 }
[data-opening-press="skip"] > * { height: 100%; gap: .7em !important }
[data-opening-press="skip"] [data-control="intro-skip"] { --ground: var(--game-ink-plum-deep); color: var(--paper) }
`;

/** One page of it: its painting and its words, on their way in, standing, or on their way out. */
function Leaf(props: { readonly screen: IntroScreen; readonly n: number; readonly size: Size; readonly past: Past; readonly form: Form; readonly goes: boolean; readonly k: number; readonly still: boolean }) {
  const { screen, size, past, form, k } = props;
  const tx = useTextPx();
  const page = PAGES[props.n] ?? PAGES[0]!;
  const placed = page[form];
  const on = lies(page, form, size, past);
  const d = drawnAt(form, size);
  const lines = screen.lines.map(introLine);
  const after = (ms: number, name: string): CSSProperties => (k === 0 ? {} : { animation: `${name} ${COMES.takes * k}ms cubic-bezier(.2, .8, .3, 1) ${ms * k}ms both` });
  const url = art.picture(screen.picture);
  let said = 0;
  return (
    <div {...(props.goes ? { "aria-hidden": true } : { "data-region": "intro-picture" })} style={{ position: "absolute", top: 0, bottom: 0, left: -past.left, right: -past.right, overflow: "hidden", background: "var(--game-ink-plum)", ...(k === 0 ? {} : { animation: `${props.goes ? "lt-pan-out" : "lt-pan-in"} ${TURNS.leaves * k}ms linear both` }) }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: past.left, width: size.w }}>
        <div data-opening="" role="img" aria-label={page.shows} style={at(on, { background: `center / 100% 100% url("${STILLS[screen.picture] ?? ""}")` })}>
          {url !== null && <Picture url={url} artKey={screen.picture} style={{ display: "block", width: "100%", height: "100%" }} />}
          {!props.still && <Alive picture={screen.picture} />}
          {page.chews === true && !props.still && <Jaw />}
        </div>
        {lines.map((l, i) => {
          if (l.by === null) {
            const t = placed.told;
            return t === undefined ? null : (
              <div key={i} data-words="story" style={{ position: "absolute", left: t.x * size.w, top: t.y * d, whiteSpace: "nowrap", ...after(COMES.told, "lt-told") }}>
                <CutTitle own as="p" px={t.px * d}>
                  {broken(l.text, page.breaks)}
                </CutTitle>
              </div>
            );
          }
          const s = placed.said[said++];
          if (s === undefined) return null;
          const p = plateAt(on, size, form, s, tx);
          return (
            <div key={i} style={{ position: "absolute", ...(s.side === "right" ? { right: size.w - p.x - p.w } : { left: p.x }), ...(s.side === "below" ? { bottom: size.h - p.edge } : { top: p.edge }), transformOrigin: s.side === "left" || s.side === "right" ? `${s.side === "left" ? "0" : "100%"} ${p.mouth}px` : `${p.mouth}px ${s.side === "below" ? "100%" : "0"}`, ...after(COMES.said + (said - 1) * COMES.each, "lt-said") }}>
              <Say mouth={{ side: s.side, at: p.mouth, toward: s.toward }} style={{ fontSize: p.px, whiteSpace: "nowrap" }}>
                <span className="sr-only" data-intro-by="">{`${l.by}: `}</span>
                <span data-words="story">{broken(l.text, s.lines ?? [])}</span>
              </Say>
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
    if (skips || standing.goesOn(performance.now())) return;
    e.stopPropagation();
    setEnded(n);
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
        {screens.map((screen, i) => (i === n || (i === n - 1 && k > 0 && ended !== n) ? <Leaf key={i} screen={screen} n={i} size={box.size} past={past} form={form} goes={i !== n} k={ended === n ? 0 : k} still={props.level === "off"} /> : null))}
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

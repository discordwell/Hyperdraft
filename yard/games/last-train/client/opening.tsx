// The run's opening (intro.ts), drawn over the whole page: four paintings, edge to edge, that go by as from a train's
// window. Each brings its own words with it: the telling's in the logo's letters where the painting is empty, and then what is
// said, one after another, in a plate at the mouth that says it, so no name is written beside it. The shell tells which
// comes, goes on at a press anywhere and by the keys, and draws SKIP, RULES and CONTINUE (its app/Intro.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useEffect } from "react";
import type { IntroDrawn, IntroScreen, Rect, Size } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Form } from "../../../packages/shell/src/layout/screens.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { art } from "./art.tsx";
import { drawnAt } from "./front.ts";
import { CutTitle, Say } from "./kit.tsx";
import type { Past } from "./covers.ts";
import { covers, pastOf } from "./covers.ts";
import { AFTER, STILLS, fetchNow } from "./telling.ts";
import { TURNS } from "./turn.tsx";

/** A plate of speech: where the mouth is in the painting, as shares of it, and on which side of the plate; how far along that side of the plate its corner stands, from the left or the top, and which way that leans; how wide the plate is; where its lines end. Px of the page as it was drawn. */
type Said = { readonly mouth: readonly [x: number, y: number]; readonly side: "above" | "below" | "left"; readonly toward: "left" | "right"; readonly along: number; readonly w: number; readonly lines?: readonly string[] };
/** What stands on a painting on one form: which part of it a page of another shape keeps, the telling's lines (their left as a share of the width, their top, the size of the type), and what is said. */
type Placed = { readonly keeps: readonly [x: number, y: number]; readonly told?: { readonly x: number; readonly y: number; readonly px: number }; readonly said: readonly Said[] };
type Page = { readonly breaks: readonly string[] } & Readonly<Record<Form, Placed>>;

const [ANSWERS, HIS]: [readonly string[], readonly string[]] = [["Not down here. Down here you're"], ["Keep the boiler hot, pick up damned souls,"]];
/** The paintings in the order of `INTRO.screens`. `breaks`: where the telling's lines end. */
export const PAGES: readonly Page[] = [
  { breaks: ["You are a cow and you died"], desk: { keeps: [0.5, 0.5], told: { x: 880 / 1728, y: 62, px: 66 }, said: [] }, phone: { keeps: [0.5, 0.5], told: { x: 424 / 844, y: 22, px: 32 }, said: [] } },
  {
    breaks: ["and then, to add insult to injury,"],
    desk: {
      keeps: [0.5, 0.3],
      told: { x: 48 / 1728, y: 40, px: 60 },
      said: [
        { mouth: [0.683, 0.365], side: "below", toward: "right", along: 74, w: 114 },
        { mouth: [0.462, 0.317], side: "below", toward: "right", along: 56, w: 100 },
        { mouth: [0.767, 0.555], side: "above", toward: "right", along: 330, w: 388, lines: ANSWERS },
      ],
    },
    phone: {
      keeps: [0.5, 0.45],
      told: { x: 18 / 844, y: 14, px: 28 },
      said: [
        { mouth: [0.683, 0.369], side: "below", toward: "right", along: 42, w: 60 },
        { mouth: [0.455, 0.314], side: "below", toward: "right", along: 30, w: 53 },
        { mouth: [0.784, 0.519], side: "above", toward: "right", along: 164, w: 202, lines: ANSWERS },
      ],
    },
  },
  {
    breaks: ["And then you stole a train"],
    desk: { keeps: [0.5, 0.5], told: { x: 470 / 1728, y: 36, px: 60 }, said: [{ mouth: [0.795, 0.266], side: "left", toward: "left", along: 62, w: 306, lines: ["That's my engine, ma'am.", "Step down, and we'll say"] }] },
    phone: { keeps: [0.5, 0.22], told: { x: 262 / 844, y: 14, px: 28 }, said: [{ mouth: [0.821, 0.258], side: "left", toward: "left", along: 42, w: 126, lines: ["That's my engine,", "ma'am. Step down,", "and we'll say no"] }] },
  },
  {
    breaks: [],
    desk: { keeps: [0.5, 0.15], said: [{ mouth: [0.707, 0.162], side: "below", toward: "left", along: 26, w: 520, lines: HIS }] },
    phone: { keeps: [0.5, 0.15], said: [{ mouth: [0.706, 0.195], side: "below", toward: "left", along: 40, w: 268, lines: HIS }] },
  },
];
/** The type's size in a plate as the pages were drawn, and the least it is on the desk; and the corner drawn out to the mouth (kit.tsx `data-say`). */
const SAID = { desk: { px: 26, least: 16, tail: { w: 26, h: 24 } }, phone: { px: 13.5, least: 13.5, tail: { w: 14, h: 13 } } } as const;
/** The least a plate stands off the page's edge. */
const EDGE = 12;
/** Where a plate of `s` stands on the page, held to it, and where along it its corner then is. Its foot stands over a mouth that is below it, its head under one that is above; one at its left has it to its right. */
export function plateAt(size: Size, form: Form, p: Placed, s: Said, past: Past): { readonly x: number; readonly edge: number; readonly mouth: number; readonly px: number; readonly w: number } {
  const t = SAID[form];
  const px = Math.max(t.least, t.px * drawnAt(form, size));
  const k = px / t.px;
  const on = covers(size, p.keeps, past);
  const [mx, my] = [on.x + s.mouth[0] * on.w, on.y + s.mouth[1] * on.h];
  const w = s.w * k;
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

/** When each part of a page comes, ms at Normal: the telling as its painting comes to a stand, what is said after it. */
const COMES = { told: 220, said: 460, each: 420, takes: 180 } as const;
const PAN = "cubic-bezier(.45, .05, .35, 1)";

const CSS = `
/* The run's bar comes with its first page. */
body:has([data-region="intro"]) [data-region="run-bar"] { visibility: hidden }
@keyframes lt-pan-in { from { translate: 100% 0 } }
@keyframes lt-pan-out { to { translate: -100% 0 } }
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
function Leaf(props: { readonly screen: IntroScreen; readonly n: number; readonly size: Size; readonly past: Past; readonly form: Form; readonly goes: boolean; readonly k: number }) {
  const { screen, size, past, form, k } = props;
  const page = PAGES[props.n] ?? PAGES[0]!;
  const placed = page[form];
  const on = covers(size, placed.keeps, past);
  const d = drawnAt(form, size);
  const lines = screen.lines.map(introLine);
  const after = (ms: number, name: string): CSSProperties => (k === 0 ? {} : { animation: `${name} ${COMES.takes * k}ms cubic-bezier(.2, .8, .3, 1) ${ms * k}ms both` });
  const url = art.picture(screen.picture);
  let said = 0;
  return (
    <div {...(props.goes ? { "aria-hidden": true } : { "data-region": "intro-picture" })} style={{ position: "absolute", top: 0, bottom: 0, left: -past.left, right: -past.right, overflow: "hidden", ...(k === 0 ? {} : { animation: `${props.goes ? "lt-pan-out" : "lt-pan-in"} ${TURNS.leaves * k}ms ${PAN} both` }) }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: past.left, width: size.w }}>
        <div data-opening="" style={at(on, { background: `center / 100% 100% url("${STILLS[screen.picture] ?? ""}")` })}>
          {url !== null && <Picture url={url} artKey={screen.picture} style={{ display: "block", width: "100%", height: "100%" }} />}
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
          const p = plateAt(size, form, placed, s, past);
          return (
            <div key={i} style={{ position: "absolute", left: p.x, ...(s.side === "below" ? { bottom: size.h - p.edge } : { top: p.edge }), transformOrigin: s.side === "left" ? `0 ${p.mouth}px` : `${p.mouth}px ${s.side === "below" ? "100%" : "0"}`, ...after(COMES.said + (said - 1) * COMES.each, "lt-said") }}>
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
  useEffect(() => fetchNow([...screens.map((s) => s.picture), AFTER].flatMap((picture) => art.picture(picture) ?? [])), []);
  const [go, skip]: [Rect, Rect] =
    form === "desk" ? [{ x: W - 360 * d, y: H - 128 * d, w: 320 * d, h: 92 * d }, { x: 40 * d, y: H - 84 * d, w: 400 * d, h: Math.max(44, 50 * d) }] : [{ x: W - 186, y: H - 64, w: 170, h: 52 }, { x: 14, y: H - 56, w: 260, h: 44 }];
  return (
    <div style={{ position: "absolute", top: 0, bottom: 0, left: -past.left, right: -past.right, overflow: "hidden", background: "var(--ground)" }}>
      <style>{CSS}</style>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: past.left, width: W }}>
        {/* The one before goes as this one comes: the window's next view. */}
        {screens.map((screen, i) => (i === n || (i === n - 1 && k > 0) ? <Leaf key={i} screen={screen} n={i} size={box.size} past={past} form={form} goes={i !== n} k={k} /> : null))}
        <div data-opening-press="skip" style={at(skip, { fontSize: form === "desk" ? 25 * d : 17 })}>
          {props.skip}
        </div>
        <div data-opening-press="go" style={at(go, { fontSize: form === "desk" ? 58 * d : 29 })}>
          {props.go}
        </div>
      </div>
    </div>
  );
}

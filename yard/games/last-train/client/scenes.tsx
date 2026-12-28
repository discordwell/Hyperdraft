// A scene of the story over the whole page under the run's bar: its painting edge to edge, and what is said in it in a
// plate at the mouth that says it, so no name is written beside it. One who is heard and not seen has his name in his plate.
// A press anywhere goes on, as CONTINUE at the lower right does, and the next painting comes as from the train's window.
// One page for a desk and a phone. The page's contract is the shell's `ScenePanel` (ui/Frame.tsx): `scene-over`, `scene`,
// `scene-picture`, the lines as story words, CONTINUE's `scene-continue`, which has the focus.

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import type { DesignBox, Size } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { inWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { GOES, paceOf, useGoesBy } from "./going.ts";
import { Say } from "./kit.tsx";
import { LEAF_CSS } from "./leaf.ts";
import { nearOf } from "./near.ts";
import { textW } from "./phone/rect.tsx";
import { castName } from "./said.ts";
import type { Model } from "./shape.tsx";
import { Front, Moving, OnPhone, PAINTED_LOW, PHONE_LOW, moves, painted, shownOf } from "./staged.tsx";
import type { TextPx } from "./text.ts";
import { DRAWN_PX } from "./text.ts";

/**
 * Where a plate points in a painting, as shares of it: the mouth, or the head just over it, or who speaks where the mouth is
 * turned away. `side`: where the mouth is beside the plate. `grows`: which way the plate goes from a mouth over or under it,
 * clear of whoever else is seen. `most`: the most of the painting's width the plate takes, where it stands between two who
 * are seen. `unseen`: the speaker is not in the painting, and the plate points at what he is in. `named`: he is, and his name
 * stands on the plate as well.
 */
type Mouth = { readonly at: readonly [x: number, y: number]; readonly side: "above" | "below" | "left" | "right"; readonly grows?: "left" | "right"; readonly most?: number; readonly unseen?: true; readonly named?: true };
/** Who speaks in each painting, by the bible's cast; for one who speaks again after an answer, each of his plates in turn. */
const MOUTHS: Readonly<Record<string, Readonly<Record<string, Mouth | readonly Mouth[]>>>> = {
  // The cab with nobody in it: whoever speaks there stands where Buck's cards are held out (gift.tsx).
  "panel/home_cab": { stoker: { at: [0.18, 0.55], side: "below", grows: "right", unseen: true }, ox: { at: [0.82, 0.55], side: "below", grows: "left", unseen: true } },
  // Between his face and her ear; her answer over her muzzle; then lower down by his saddle, so they are read in turn.
  "panel/a1_mid": { villain: [{ at: [0.385, 0.2], side: "left", most: 0.2 }, { at: [0.48, 0.56], side: "above", grows: "right", most: 0.22 }], player: { at: [0.708, 0.525], side: "below", grows: "left" } },
  "panel/a1_late": { stoker: { at: [0.875, 0.49], side: "below", grows: "left" }, ox: { at: [0.33, 0.3], side: "below", grows: "right" }, player: { at: [0.79, 0.59], side: "below", grows: "left" } },
  // On the coal, before the engines nobody drives any more.
  "panel/a1_yard": { stoker: { at: [0.752, 0.268], side: "right", most: 0.28 } },
  // He asks past her, from beside his hat; and whoever hides behind her answers from behind his shovel, so that the question
  // is over the answer (two who played it by hand, 2026-12-27: the answer stood left of the question, which lay on his hat).
  "panel/a1_close": { villain: { at: [0.718, 0.13], side: "right", most: 0.5 }, stoker: { at: [0.432, 0.46], side: "left", most: 0.2 } },
  "panel/a2_open": { ox: { at: [0.445, 0.515], side: "below", grows: "right", named: true }, stoker: { at: [0.275, 0.57], side: "below", grows: "left" } },
  // The same two without the Town, for a run with another boss at the act's end.
  "panel/a2_open_land": { ox: { at: [0.445, 0.515], side: "below", grows: "right", named: true }, stoker: { at: [0.275, 0.57], side: "below", grows: "left" } },
  // Seen from straight above: his plates at his hat's edge, over it and then beside it; hers under her head in the cab's
  // door, and so low that she is read after him, though she is to his left.
  "panel/a2_mid": { villain: [{ at: [0.63, 0.508], side: "below", grows: "right" }, { at: [0.722, 0.6], side: "left", most: 0.2 }], player: { at: [0.367, 0.47], side: "above", grows: "left" } },
  "panel/a2_late": { yokemate: { at: [0.73, 0.45], side: "below", grows: "right" }, ox: { at: [0.59, 0.42], side: "below", grows: "left" }, stoker: { at: [0.205, 0.37], side: "below", grows: "right" }, player: { at: [0.1, 0.47], side: "below", grows: "right" } },
  "panel/a2_late_land": { yokemate: { at: [0.73, 0.45], side: "below", grows: "right" }, ox: { at: [0.59, 0.42], side: "below", grows: "left" }, stoker: { at: [0.205, 0.37], side: "below", grows: "right" }, player: { at: [0.1, 0.47], side: "below", grows: "right" } },
  "panel/a2_close": { "boss-2": { at: [0.507, 0.685], side: "below", grows: "right", most: 0.2 } },
  "panel/act3_open": { villain: { at: [0.735, 0.165], side: "left", most: 0.245 }, player: { at: [0.42, 0.26], side: "below", grows: "left" }, stoker: { at: [0.42, 0.26], side: "below", grows: "left", unseen: true } },
  "panel/a3_mid": { ox: { at: [0.08, 0.69], side: "below", grows: "right" }, stoker: { at: [0.188, 0.735], side: "below", grows: "left" } },
  "panel/a3_late": { stoker: { at: [0.665, 0.365], side: "below", grows: "right" }, player: { at: [0.505, 0.41], side: "below", grows: "left" } },
  "panel/a1_desk": { filer: { at: [0.27, 0.76], side: "above", grows: "right" } },
  "panel/a3_end_2": { retired: { at: [0.505, 0.7], side: "right", most: 0.3 }, stoker: { at: [0.71, 0.365], side: "below", grows: "left" } },
  "panel/a3_end_3": { ox: { at: [0.468, 0.54], side: "above", grows: "left" } },
  "panel/a3_end_4": { villain: { at: [0.797, 0.245], side: "right", most: 0.3 } },
  "panel/a3_end_5": { stoker: { at: [0.487, 0.735], side: "left", most: 0.3 } },
};
/** Where the plate of `by` points, `n` of his plates in the painting before it. */
function mouthOf(picture: string | null, by: string | null, n: number): Mouth | null {
  const own = Object.entries(MOUTHS[picture ?? ""] ?? {}).find(([id]) => castName(id) === by)?.[1];
  return own === undefined ? null : [own].flat()[n] ?? [own].flat().at(-1)!;
}

/** A scene's picture, and where a window wider than it cuts it (staged.tsx `Staging.low`). */
export type StoryPicture = ScenePicture & { readonly low?: number; /** The files of whoever stands in front of it. */ readonly files?: readonly string[]; /** One of the run's closing pictures: on a phone it has the whole page, the bar's room as well. */ readonly alone?: true };

/** The type's size in a plate as the page was drawn and the least it is, how wide a plate is at most, and its own edges: the room round its words and the corner drawn out to the mouth (kit.tsx `data-say`). */
const PLATE = { desk: { px: 26, least: 16, w: 560, pad: { x: 36, y: 26 }, tail: { w: 26, h: 24 } }, phone: { px: 14, least: 14, w: 300, pad: { x: 20, y: 13 }, tail: { w: 14, h: 13 } } } as const;
/** The least a plate stands off the page's edges, how far along itself its corner is from its near end, and how far down its side where the mouth is beside it. */
const EDGE = 10, ALONG = 44, LEVEL = 0.6;
/** CONTINUE's corner of the page, its own edges in it: no plate stands there. */
const GOES_ON = { desk: { w: 320, h: 100 }, phone: { w: 176, h: 58 } } as const;
/** How wide words are in a plate's letters: measured where there is a page to measure on, else by their count. */
let pen: CanvasRenderingContext2D | null | undefined;
function wide(words: string, px: number): number {
  if (pen === undefined) pen = typeof document === "undefined" ? null : (document.createElement("canvas").getContext("2d") ?? null);
  if (pen === null) return textW(words.length, px);
  pen.font = `${px}px ${getComputedStyle(document.documentElement).getPropertyValue("--font-body")}`;
  return pen.measureText(words).width;
}

/** Lines said one after another by one speaker stand in one plate. */
function plates(lines: readonly Said[]): readonly { readonly by: string | null; readonly says: readonly string[] }[] {
  const out: { readonly by: string | null; readonly says: string[] }[] = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (last !== undefined && last.by === l.by) last.says.push(l.text);
    else out.push({ by: l.by, says: [l.text] });
  }
  return out;
}

/** How many lines `words` break into in a room `w` wide, each word where the one before it leaves it room. */
function linesIn(words: string, px: number, w: number): number {
  const space = wide("a a", px) - 2 * wide("a", px);
  let [n, x] = [1, 0];
  for (const word of words.split(" ")) {
    const of = wide(word, px);
    if (x > 0 && x + space + of > w) [n, x] = [n + 1, of];
    else x += (x > 0 ? space : 0) + of;
  }
  return n;
}

/**
 * How wide and how tall a plate's words make it: as narrow as leaves them the lines they have in the most room it may take, so
 * that its lines are of one length and no word stands alone under them.
 */
export function plateSize(says: readonly string[], px: number, most: number, pad: { readonly x: number; readonly y: number }): Size {
  const room = most - pad.x;
  const count = (w: number): number => says.reduce((n, t) => n + linesIn(t, px, w), 0);
  const lines = count(room);
  let w = Math.min(room, Math.max(...says.map((t) => wide(t, px))));
  while (w > px * 2 && count(w - px / 4) === lines) w -= px / 4;
  return { w: Math.ceil(w + pad.x) + 2, h: Math.ceil(lines * px * 1.2 + (says.length - 1) * px * 0.35 + pad.y) };
}

/** Where a plate stands over `area` if nothing stands there yet, how large its type is and where its corner is drawn out; `i`: how many plates came before it, `n` of them its speaker's. */
function plateAt(p: StoryPicture, said: { readonly by: string | null; readonly says: readonly string[] }, i: number, n: number, area: Size, phone: boolean, s: number, tx: TextPx) {
  const { by, says } = said;
  const t = PLATE[phone ? "phone" : "desk"];
  const k = phone ? Math.max(1, s) : s;
  const drawn = Math.max(t.least, t.px * k), px = tx(drawn);
  // Larger words have a wider plate, so that they break where they did.
  const most = t.w * k * (px / drawn);
  const mouth = mouthOf(p.picture, by, n);
  const named = by !== null && (mouth === null || mouth.unseen === true || mouth.named === true);
  const on = shownOf(area, (phone ? PHONE_LOW[p.picture ?? ""] : undefined) ?? p.low ?? PAINTED_LOW[p.picture ?? ""] ?? 0.5);
  const { w, h } = plateSize(named ? [`${by}  ${says[0]}`, ...says.slice(1)] : says, px, Math.min(most, area.w - 2 * EDGE, ((mouth?.most ?? 1) * area.w) / on.w), t.pad);
  if (mouth === null) return { px, named, w, h, left: (area.w - w) / 2, top: area.h - (phone ? 64 : 120 * s) - (i + 1) * (h + 8), mouth: undefined };
  const [x, y] = [((mouth.at[0] - on.from) / on.w) * area.w, ((mouth.at[1] - on.top) / on.h) * area.h];
  const c = GOES_ON[phone ? "phone" : "desk"];
  const foot = (left: number): number => area.h - h - (left + w > area.w - c.w * k ? c.h * k : 6);
  if (mouth.side === "left" || mouth.side === "right") {
    const left = Math.max(EDGE, Math.min(area.w - EDGE - w, mouth.side === "left" ? x + t.tail.h : x - t.tail.h - w));
    const top = Math.max(6, Math.min(foot(left), y - h * LEVEL));
    return { px, named, w, h, left, top, mouth: { side: mouth.side, at: Math.max(t.tail.h, Math.min(h - t.tail.h, y - top)) } as const };
  }
  const right = mouth.grows === "right";
  const along = Math.min(ALONG * k, w / 2);
  const left = Math.max(EDGE, Math.min(area.w - EDGE - w, right ? x - along : x + along - w));
  const at = Math.max(6, Math.min(w - t.tail.w - 6, right ? x - left : x - left - t.tail.w));
  const top = Math.max(6, Math.min(foot(left), mouth.side === "below" ? y - t.tail.h - h : y + t.tail.h));
  return { px, named, w, h, left, top, mouth: { side: mouth.side, at, toward: right ? "left" : "right" } as const };
}

/**
 * The plates of a painting over `area`, in the order they are said, none on another. Where one speaks again after an answer,
 * or two speak from one place, the later plate stands at the mouth and the earlier goes to the nearest place free that is
 * read before it: over it, or to its left. Moved off its mouth, a plate is drawn out to none. Regression (a look at the
 * pages, 2026-12-23): the Devil's second line stood over his first, and half of what he offers could not be read.
 */
export function platesOver(p: StoryPicture, area: Size, phone: boolean, s: number, tx: TextPx = DRAWN_PX) {
  const said = plates(p.lines);
  const out = said.map((x, i) => ({ ...x, ...plateAt(p, x, i, said.slice(0, i).filter((y) => y.by === x.by).length, area, phone, s, tx) }));
  const gap = phone ? 2 : 6 * s;
  const foot = phone ? GOES_ON.phone.h : GOES_ON.desk.h * s;
  for (let i = out.length - 2; i >= 0; i--) {
    const [own, later] = [out[i]!, out.slice(i + 1)];
    const free = (x: number, y: number): boolean => later.every((b) => x >= b.left + b.w || b.left >= x + own.w || y >= b.top + b.h || b.top >= y + own.h);
    if (free(own.left, own.top)) continue;
    const xs = [own.left, ...later.flatMap((b) => [b.left - gap - own.w, b.left, b.left + b.w + gap])].filter((x) => x >= EDGE && x + own.w <= area.w - EDGE);
    const ys = [own.top, ...later.flatMap((b) => [b.top - gap - own.h, b.top + b.h - own.h, b.top + b.h + gap])].filter((y) => y >= 0 && y + own.h <= area.h - foot);
    const readLate = (x: number, y: number): number => later.filter((b) => y + own.h > b.top && !(x + own.w <= b.left && y < b.top + b.h)).length;
    const far = ([x, y]: readonly [number, number]): number => Math.abs(x - own.left) + 2 * Math.abs(y - own.top) + 1000 * readLate(x, y);
    const at = xs.flatMap((x) => ys.map((y) => [x, y] as const)).filter(([x, y]) => free(x, y)).sort((a, b) => far(a) - far(b))[0];
    if (at !== undefined) out[i] = { ...own, left: at[0], top: at[1], ...(at[0] === own.left && Math.abs(at[1] - own.top) < 14 ? {} : { mouth: undefined }) };
  }
  return out;
}

/** A plate comes out of the corner that is drawn out to the mouth, `at` px along its side. */
const ORIGIN = { below: (at: number) => `${at}px 100%`, above: (at: number) => `${at}px 0`, left: (at: number) => `0 ${at}px`, right: (at: number) => `100% ${at}px` } as const;

/** What is said, `i` plates in, `ms` after the painting began to come. */
const SAID = { first: 0.55, each: 160 } as const;

/** What is said in the painting over `area`, each speaker's words in one plate. `ms`: how long the painting takes to come, 0 for no movement. */
function Spoken(props: { readonly picture: StoryPicture; readonly area: Size; readonly phone: boolean; readonly s: number; readonly ms: number }) {
  const { area, ms } = props;
  const tx = useTextPx();
  return (
    <>
      {platesOver(props.picture, area, props.phone, props.s, tx).map(({ by, says, px, named, w, h, left, top, mouth }, i) => {
        const comes: CSSProperties = ms === 0 ? {} : { animation: `lt-said ${Math.round(ms * 0.45)}ms cubic-bezier(.2, .8, .3, 1) ${Math.round(ms * SAID.first + i * SAID.each * (ms / GOES.closes))}ms both` };
        return (
          <div key={i} {...{ [ATTR.caption]: "" }} style={{ position: "absolute", left, ...(mouth?.side === "above" ? { top } : { bottom: area.h - top - h }), transformOrigin: mouth === undefined ? undefined : ORIGIN[mouth.side](mouth.at), ...comes }}>
            <Say {...(mouth === undefined ? {} : { mouth })} style={{ fontSize: px, width: w, maxWidth: "none" }}>
              {named ? (
                <span className="display" data-words="screen" style={{ fontSize: "0.8em", marginRight: ".5em", opacity: 0.8 }}>{by}</span>
              ) : (
                by !== null && <span className="sr-only" data-words="screen">{`${by}: `}</span>
              )}
              {says.map((line, j) => (
                <span key={j} data-words="story" style={{ display: j === 0 && named ? "inline" : "block", ...(j > 0 ? { marginTop: ".35em" } : {}) }}>
                  {line}
                </span>
              ))}
            </Say>
          </div>
        );
      })}
    </>
  );
}

const KEYFRAMES = `${LEAF_CSS} @keyframes lt-said { from { scale: .7; opacity: 0 } }`;

/** Picture `n` of `pictures` over the page, and CONTINUE (`onGo`). */
export function WholeScene(props: { readonly model: Model; readonly box: DesignBox; readonly pictures: readonly StoryPicture[]; readonly n: number; readonly onGo: () => void }) {
  const { box, pictures, n } = props;
  const page = useRef<HTMLDivElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [n]);
  useOpenedByPress();
  useGoesBy(page);
  const { phone, s, u, top: under } = nearOf(box);
  // A closing picture on a phone has the page to itself, and the bar stands under it (chart.tsx `TrainBar`; a player on one,
  // 2026-12-28: the bar cut horns, a head and the funnel).
  const alone = phone && pictures[n]!.alone === true;
  const top = alone ? 0 : under;
  const { left, right } = box.bleed ?? { left: 0, right: 0 };
  const area: Size = { w: box.size.w + left + right, h: box.size.h - top };
  const ms = moves(props.model) ? GOES.closes * paceOf(props.model.shell) : 0;
  const leaf = (i: number) => {
    const p = pictures[i]!;
    const goes = i !== n;
    return (
      <div key={i} {...(goes ? { "aria-hidden": true } : { "data-region": "scene-picture" })} style={{ position: "absolute", inset: 0, overflow: "hidden", ...(ms === 0 ? {} : { animation: `${goes ? "lt-pan-out" : "lt-pan-in"} ${ms}ms linear both` }) }}>
        {p.front ?? (p.picture === null ? null : <Front s={{ ...painted(p.picture), ...(p.low === undefined ? {} : { low: p.low }) }} />)}
        {!goes && <Spoken picture={p} area={area} phone={phone} s={s} ms={ms} />}
      </div>
    );
  };
  return (
    <OnPhone.Provider value={phone}>
      <Moving.Provider value={moves(props.model)}>
        <style>{KEYFRAMES}</style>
        <div ref={page} data-region="scene-over" onClick={(e) => inWindow(e.target) && props.onGo()} style={{ position: "absolute", left: -left, right: -right, top, bottom: 0, overflow: "hidden", cursor: "pointer" }}>
          <div data-region="scene" style={{ position: "absolute", inset: 0 }}>
            {n > 0 && ms > 0 && leaf(n - 1)}
            {leaf(n)}
            <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: n < pictures.length - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), props.onGo())} style={{ position: "absolute", right: right + (phone ? 14 : 36 * u), bottom: phone ? 10 : 24 * s, height: phone ? 48 : Math.max(44, 70 * s), padding: "0 .7em", minWidth: 0, fontSize: phone ? 24 : Math.max(22, 42 * s) }}>
              CONTINUE
            </TipButton>
            {alone && (
              <span onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: 4, right: right + 4 }}>
                <SoundButton />
              </span>
            )}
          </div>
        </div>
      </Moving.Provider>
    </OnPhone.Provider>
  );
}

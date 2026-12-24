// The frame (game.ts `Frame`; ask T6-video-bar, the third game's player window): the page round the window, under
// everything a game's page draws; the window's line over the stage; and a scene drawn in the window, its picture over
// its lines, which the run's introduction uses and a game's own panel (an act's close) may. The inks are the skin's
// (`ShellTokens.frame`); where and how round the window is, the game's. A game with no frame draws none of these.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MotionLevel, Size } from "../game.ts";
import type { Rect } from "../page.ts";
import { ATTR } from "../page.ts";
import { useForm } from "../app/box.ts";
import { PHONE } from "../theme/css.ts";
import { Art } from "./Art.tsx";
import { TipButton } from "./Button.tsx";
import type { Said } from "./Caption.tsx";
import { Captions } from "./Caption.tsx";

/** The window as the shell draws it: its rect in the design box and its corners' radius. */
export type WindowAt = { readonly rect: Rect; readonly radius: number };

const place = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

/** The page round the window, and the window's own ground, under the stage and the page. */
export function FramePage(props: { readonly at: WindowAt }) {
  return (
    <div aria-hidden="true" data-region="frame" style={{ position: "absolute", inset: 0, background: "var(--frame-page, var(--ground))" }}>
      <div style={{ ...place(props.at.rect), borderRadius: props.at.radius, background: "var(--ground)" }} />
    </div>
  );
}

/** The window's line, over the stage and under the page's own parts. */
export function FrameLine(props: { readonly at: WindowAt }) {
  return <div aria-hidden="true" {...{ [ATTR.frameWindow]: "" }} style={{ ...place(props.at.rect), borderRadius: props.at.radius, border: "var(--stroke-hair) solid var(--frame-line, var(--line))", pointerEvents: "none" }} />;
}

/** The CSS that clips what stands in the design box (the stage) to the window, its corners rounded. */
export function windowClip(at: WindowAt, box: { readonly w: number; readonly h: number }): string {
  const r = at.rect;
  return `inset(${r.y}px ${box.w - r.x - r.w}px ${box.h - r.y - r.h}px ${r.x}px round ${at.radius}px)`;
}

/**
 * Whether a press landed in the scene's window: only there does a press go on. Outside it the page's bar stands drawn as
 * not live (theme/css.ts: the page under a scene is inert, its controls faded), and a press there turns no page unseen.
 * Regression (ask T7-scene-click, the third game's slice, 2026-12-11): Settings pressed on the intro's first screen went
 * to its second, and the deck pressed on a row's scene went to its next page.
 */
export const inWindow = (target: EventTarget | null): boolean => target instanceof Element && target.closest('[data-region="scene"]') !== null;

/**
 * One picture of a scene the run plays (page.ts `SCENE_OVER`): its art key (null: none) and the lines said over it.
 * `front`: what the game stands in front of the picture (the figures who speak, where the picture is a place alone), in
 * a layer the size of the picture's own box. Absent: the picture as it is.
 */
export type ScenePicture = { readonly picture: string | null; readonly lines: readonly Said[]; readonly front?: ReactNode };

/** How long a picture of a scene takes to come in, by motion level; none at off (the intro's). */
export const SCENE_IN_MS: Readonly<Record<MotionLevel, number>> = { off: 0, light: 220, lively: 380 };

/**
 * A scene the run plays as it comes to a row of its map (core content `MapRules.scenes`), drawn over the page in the
 * window one picture at a time (page.ts `SCENE_OVER`), as the run's introduction is: the picture over its lines, then
 * CONTINUE. A press anywhere goes on, and CONTINUE takes the focus as each picture is drawn, so Enter and Space go on
 * too. A game draws it from `Views.over` while the observation holds a scene, and goes on to the page under it after the
 * last picture; `screen.scene-shown` holds that a scene the state plays is drawn. `onSkip`: a scene of more than one
 * picture has the introduction's SKIP at its left, which leaves the rest of it (a first-time player of the Beast,
 * 2026-12-22: the opening had one and the scenes after it did not).
 */
export function ScenePanel(props: { readonly at: WindowAt; readonly picture: ScenePicture; readonly n: number; readonly of: number; readonly level: MotionLevel; readonly onGo: () => void; readonly onSkip?: () => void; /** The lines and CONTINUE share one row in a window wide enough for both, and the picture takes the height they leave. */ readonly oneRow?: true }) {
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [props.n]);
  const ms = SCENE_IN_MS[props.level];
  return (
    <div data-region="scene-over" onClick={(e) => inWindow(e.target) && props.onGo()} style={{ position: "absolute", inset: 0 }}>
      <SceneWindow turn={{ n: props.n, ms }} at={props.at} picture={props.picture.picture} over={props.picture.front} lines={props.picture.lines} words="story" by={{ words: "screen" }} {...(props.oneRow === true && props.at.rect.w >= ONE_ROW ? { oneRow: true as const } : {})}>
        <SceneFoot n={props.n} of={props.of} {...(props.onSkip === undefined ? {} : { onSkip: props.onSkip })}>
          <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: props.n < props.of - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" style={{ flex: "none" }} onClick={(e) => (e.stopPropagation(), props.onGo())}>
            CONTINUE
          </TipButton>
        </SceneFoot>
      </SceneWindow>
    </div>
  );
}

/**
 * What stands under a scene's picture: SKIP at the left (`onSkip`, in a scene of more than one), a dot for each of its
 * pictures in the middle, and what goes on from it (`children`) at the right. A game whose last pages play as a scene does
 * stands it under them too.
 */
export function SceneFoot(props: { readonly n: number; readonly of: number; readonly onSkip?: () => void; readonly children: ReactNode }) {
  const { n, of, onSkip } = props;
  const phone = useForm() === "phone", dot = phone && of > MANY_PICTURES ? { px: 8, gap: 5 } : { px: 10, gap: 8 };
  return (
    <div className="row" style={{ alignSelf: "stretch", justifyContent: of > 1 ? "space-between" : "flex-end", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
      {/* On the last picture CONTINUE leaves the scene, and SKIP keeps its place, unseen, so the dots stand still. */}
      {onSkip !== undefined && of > 1 && (
        <span style={n < of - 1 ? undefined : { visibility: "hidden" }}>
          <TipButton words={{ title: "Skip", line: "Leave the rest of the scene." }} data-control="scene-skip" data-move-on="scene-skip" onClick={(e) => (e.stopPropagation(), onSkip())}>
            SKIP
          </TipButton>
        </span>
      )}
      {of > 1 && (
        <div aria-hidden="true" className="row" style={{ gap: dot.gap, flexWrap: "nowrap" }}>
          {Array.from({ length: of }, (_, i) => (
            <span key={i} style={{ width: dot.px, height: dot.px, borderRadius: 5, background: i === n ? "var(--paper)" : "transparent", border: "var(--stroke-hair) solid var(--paper)" }} />
          ))}
        </div>
      )}
      {props.children}
    </div>
  );
}

/** Of more pictures than these the dots are smaller on a phone, whose row they share with SKIP and CONTINUE. */
const MANY_PICTURES = 6;

/** The share of a scene's window its picture takes on a phone, at the window's left: the widest (`PHONE_SCENE_SHARES`). */
export const PHONE_PICTURE = 0.58;
/** The shares a scene's picture steps down through on a phone, the first that leaves its words whole beside it. */
export const PHONE_SCENE_SHARES = [PHONE_PICTURE, 0.5, 0.42, 0.34] as const;

/** The least a scene's window is wide for its lines and what goes on from them to share a row, and the room each side of the lines keeps for the latter. */
export const ONE_ROW = 1300;
const ROW_SIDE = 150;

/** The lines' room a scene keeps on every page, in caption rows, so its picture stands still from page to page. */
export const SCENE_ROWS = 2;

/** The height of `rows` caption rows (Caption.tsx: a row at --fs-lg and 1.3, its padding, the gap between rows). */
const rowsRoom = (rows: number): string => `calc(${rows} * (var(--fs-lg) * 1.3 + 6px) + ${Math.max(0, rows - 1) * 6}px)`;

/**
 * How large a scene's picture's own place came out, and the ref that reads it: `told` until the page is laid out, and
 * where it never is (a page made as text). A game that draws its picture at a size draws it at the size shown.
 * Regression (a player's page, 2026-12-23): a picture was drawn for three quarters of the window's height, its place
 * was wider than that, and what stood at the picture's head or its side was cut off.
 */
function usePlace(told: Size): readonly [RefObject<HTMLDivElement | null>, Size] {
  const box = useRef<HTMLDivElement>(null);
  const [laid, setLaid] = useState<Size | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (el === null || el.clientWidth === 0 || el.clientHeight === 0) return;
    if (laid?.w !== el.clientWidth || laid.h !== el.clientHeight) setLaid({ w: el.clientWidth, h: el.clientHeight });
  });
  return [box, laid ?? { w: Math.round(told.w), h: Math.round(told.h) }];
}

/** Which picture of a scene the window shows, from 0, and how long it takes to come in, in ms (0: at once). */
export type SceneTurn = { readonly n: number; readonly ms: number };

/** The style of what comes in with a picture (theme/css.ts `yard-comes`). */
const comes = (turn: SceneTurn | undefined): CSSProperties => (turn === undefined || turn.ms <= 0 ? {} : { animation: `yard-comes ${turn.ms}ms ease-out both` });

/** One picture of a scene in its place, and what is pinned on it. */
type Stood = { readonly n: number; readonly picture: string | null; readonly over?: ReactNode };
/** The picture a scene shows, and the one before it while that still stands under it. */
export type Pictured = { readonly now: Stood; readonly under: Stood | null };
/** The scene goes on to `next`: the picture that stood stays under it while it comes in; with no time to come in, none does. */
export const pictured = (was: Pictured, next: Stood, ms: number): Pictured => (was.now.n === next.n ? { ...was, now: next } : { now: next, under: ms > 0 ? was.now : null });

/**
 * The pictures of a scene in their place: the one it shows now comes in over the one before it, which stands whole under it
 * until it is there, and the first over the window's own ground.
 * Regression (2026-12-23, an introduction filmed): the window came in anew with every picture, so the page under the scene,
 * the first fight, shone through between each two of them.
 * A game that draws a scene as a page of its own stands them in that page.
 */
export function ScenePictures(props: { readonly picture: string | null; readonly over: ReactNode; readonly size: Size; readonly turn: SceneTurn | undefined }) {
  const next: Stood = { n: props.turn?.n ?? 0, picture: props.picture, over: props.over };
  const [was, setWas] = useState<Pictured>({ now: next, under: null });
  const shown = pictured(was, next, props.turn?.ms ?? 0);
  if (was.now.n !== next.n) setWas(shown);
  return [shown.under, shown.now].map(
    (p) =>
      p !== null && (
        <div
          key={p.n}
          {...(p === next ? { onAnimationEnd: (e) => e.target === e.currentTarget && setWas((s) => ({ ...s, under: null })) } : { "aria-hidden": true, "data-scene-under": "" })}
          style={{ position: "absolute", inset: 0, ...(p === next ? comes(props.turn) : {}) }}
        >
          {p.picture !== null && <Art artKey={p.picture} {...props.size} fit="cover" />}
          {p.over}
        </div>
      ),
  );
}

/**
 * A scene in the window: its picture filling the window above its lines, drawn as captions, and what goes on from it
 * (`children`) under them. `words`: a fight's lines are `line`, a scene's story words `story` (the intro's, which the
 * intro checks read). The picture's region is named for the checks that read it (`intro-picture` for the intro). The
 * lines keep the room of `rows` caption rows (at least SCENE_ROWS) on every page, so the picture's box is the same on a
 * page of one line as on a page of two. `over`: what is pinned on the picture, placed from the picture's own corners.
 * `said`: what a game draws in the lines' room itself; absent, `lines` as captions.
 * Regression (ask T7-scene-steady, the third game's slice, 2026-12-11): the
 * picture took what the lines left, and jumped as the player went on through a scene.
 */
export function SceneWindow(props: { readonly at: WindowAt; readonly picture: string | null; readonly lines: readonly Said[]; readonly words: "line" | "story"; readonly by?: Parameters<typeof Captions>[0]["by"]; readonly pictureRegion?: string; readonly oneRow?: true; readonly rows?: number; readonly children?: ReactNode; readonly over?: ReactNode; readonly said?: ReactNode; readonly style?: CSSProperties | undefined; /** Which picture of its scene this is, and how long it takes to come over the last one, in ms. Absent: a scene of one picture. */ readonly turn?: SceneTurn }) {
  const r = props.at.rect;
  const phone = useForm() === "phone";
  const [box, size] = usePlace({ w: r.w, h: r.h * 0.75 });
  const lines = (
    // The lines alone come in with their picture. What goes on from them (`children`) is the same from one to the next.
    // Regression (the Beast's ending, 2026-12-23): it was made anew with every picture, so CONTINUE went out and came back
    // each time, a press on it was lost while it had only just come (ui/settle.ts), and the keys had to find it again.
    <div key={props.turn?.n} data-scene-lines="" className="col" style={{ alignItems: "center", justifyContent: "center", alignSelf: "stretch", minHeight: rowsRoom(Math.max(SCENE_ROWS, props.rows ?? 0)), ...comes(props.turn) }}>
      {props.said ?? <Captions lines={props.lines} words={props.words} {...(props.by === undefined ? {} : { by: props.by })} />}
    </div>
  );
  // On a phone the window is wide and short: the picture at its left, its full height, and the lines and what goes on
  // from them in a column at its right (the intro's phone screen, app/Intro.tsx, stands the same way).
  if (phone) return <PhoneScene {...props} />;
  return (
    <div
      data-region="scene"
      style={{ ...place(r), borderRadius: props.at.radius, overflow: "hidden", display: "flex", flexDirection: "column", background: "var(--ground)", border: "var(--stroke-hair) solid var(--frame-line, var(--line))", ...props.style }}
    >
      <div ref={box} data-region={props.pictureRegion ?? "scene-picture"} style={{ flex: 1, minHeight: 0, position: "relative" }}>
        <ScenePictures picture={props.picture} over={props.over} size={size} turn={props.turn} />
      </div>
      {props.oneRow === true ? (
        <div style={{ flex: "none", position: "relative", padding: `12px ${ROW_SIDE}px` }}>
          {lines}
          <div style={{ position: "absolute", left: 16, right: 16, top: 0, bottom: 0, display: "flex", alignItems: "center", pointerEvents: "none" }}>
            <div style={{ flex: 1, pointerEvents: "auto" }}>{props.children}</div>
          </div>
        </div>
      ) : (
        <div className="col" style={{ flex: "none", alignItems: "center", gap: 10, padding: "12px 16px 14px" }}>
          {lines}
          {props.children}
        </div>
      )}
    </div>
  );
}

/**
 * A scene in the window on a phone: the picture at its left, its full height, at the first share of the window's width
 * that leaves the words and the row under them whole beside it (`PHONE_SCENE_SHARES`), and at its right the lines, in a column that scrolls,
 * centred by auto margins so a finger scrolls to the first of lines too long for it, and what goes on from them
 * (`children`) under that column, never over a line.
 * Regression (shell-mend, 2026-12-20; a game's phone unit): the lines stood centred in a window that hides what
 * spills, so long lines ran off its top and bottom out of reach, and CONTINUE stood over the last line.
 * Regression (2026-12-22, an introduction at 750 and 712 px wide): beside two short lines the picture kept its widest
 * share, and SKIP, Rules, the dots and CONTINUE had no room in a row: CONTINUE ran out over its own button's side.
 */
function PhoneScene(props: Parameters<typeof SceneWindow>[0]) {
  const r = props.at.rect;
  // Each picture of a scene starts from the widest share, for its own words.
  const at = props.turn?.n ?? 0;
  const [step, setStep] = useState({ at, n: 0 });
  const n = step.at === at ? step.n : 0;
  const share = PHONE_SCENE_SHARES[n]!;
  const column = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const [box, size] = usePlace({ w: r.w * share, h: r.h });
  useLayoutEffect(() => {
    const el = column.current;
    if (el === null || el.clientHeight === 0) return;
    const wide = foot.current !== null && foot.current.scrollWidth > foot.current.clientWidth + 1;
    if ((wide || el.scrollHeight > el.clientHeight + 1) && n < PHONE_SCENE_SHARES.length - 1) setStep({ at, n: n + 1 });
  });
  return (
    <div data-region="scene" style={{ ...place(r), borderRadius: props.at.radius, overflow: "hidden", display: "flex", flexDirection: "row", background: "var(--ground)", border: "var(--stroke-hair) solid var(--frame-line, var(--line))", ...props.style }}>
      <div ref={box} data-region={props.pictureRegion ?? "scene-picture"} data-scene-share={share} style={{ flex: `0 0 ${share * 100}%`, minWidth: 0, position: "relative" }}>
        <ScenePictures picture={props.picture} over={props.over} size={size} turn={props.turn} />
      </div>
      <div className="col" style={{ flex: 1, minWidth: 0, alignItems: "stretch", gap: PHONE.gap, padding: PHONE.edge }}>
        <div key={props.turn?.n} ref={column} data-scene-scroll="" className="col" style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y", ...comes(props.turn) }}>
          <div data-scene-lines="" className="col" style={{ alignItems: "center", margin: "auto 0" }}>
            {props.said ?? <Captions lines={props.lines} words={props.words} {...(props.by === undefined ? {} : { by: props.by })} />}
          </div>
        </div>
        {props.children !== undefined && (
          <div ref={foot} className="col" style={{ flex: "none", alignItems: "center" }}>
            {props.children}
          </div>
        )}
      </div>
    </div>
  );
}

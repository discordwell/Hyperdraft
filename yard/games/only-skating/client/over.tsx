// What stands over a page of the run: the story's pictures, a seam between two acts, a scene of the map or a won run's
// ending, and a rest the run went straight on from. They may stand over the first fight, so the page has them from its
// start (laid.tsx), and a page behind them asks whether they still play (`overPictures`).
//
// Which endings he has seen over his runs is kept by this browser under the game's own key, as the shell keeps his last runs
// (session/past.ts); it is never sent.

import { useEffect, useRef, useState } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { inWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { art, SCENE_MIDDLE } from "./art.tsx";
import { EndingMoves, isStrip, isWhole, movesOver } from "./ending-pages.tsx";
import { drawnAs, fallPicture, whoFell } from "./fall.tsx";
import { Given, givenOver } from "./given.tsx";
import { KerbStone, kerbH, kerbOf } from "./kerb.tsx";
import { marginOf, underCorner } from "./margins.ts";
import type { EndingKey, Model, Shape } from "./shape.tsx";
import { pageObs, plateNow } from "./shape.tsx";
import { usePageCame } from "./pointed.ts";
import { endingScenes, pictureOf, scenePictureKey } from "./slice.tsx";
import { COSTS } from "./skin/palette.ts";
import { StoryDots, StoryPage } from "./story-page.tsx";
import { godsHeld } from "./table.tsx";
import { TakeBack } from "./take-back.tsx";
import { u, unit, unitOf } from "./unit.ts";
import { OnTail, Tail } from "./way-on.tsx";

type Props = ViewProps<Shape>;

/** What a page keeps under what stands on it, and between two of them; its sides are the margin's (margins.ts). */
export const PAD = 16;

/** The region between the signs at the page's top and the kerb, less a band of `bottom` px at its foot. */
export const under = (props: Props, opts: { readonly bottom?: number } = {}): Rect => {
  const { w, h } = props.box.size, phone = props.box.form === "phone", x = marginOf(w, phone), y = underCorner(w, phone), pad = phone ? PHONE.edge : PAD;
  return { x, y, w: w - 2 * x, h: h - kerbH(props.box) - y - pad - (opts.bottom === undefined ? 0 : opts.bottom + pad) };
};

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map(pictureOf));
}

/** The pictures of a run's ending (core's over view's `ending`: the last act's, on a run won), or none. */
export function endingPictures(o: Observation | null): readonly ScenePicture[] {
  const s = o?.screen;
  return s?.view === "over" ? (s.ending ?? []).map(pictureOf) : [];
}

/**
 * Every picture played over the page now, in order: a seam between acts the step just played (slice.tsx `seamOf`), the
 * scenes the map plays, and a won run's ending (T7 r2, looker-rules 1 and 12: the seams and the ending were placed or
 * placeable and none was drawn).
 */
export function overPictures(m: Told & Pick<Model, "ending">): readonly ScenePicture[] {
  const o = pageObs(m);
  // A Last Park win plays its own ending (slice.tsx `endingOf`); Act 4 names none in core.
  const ends = storyEnding(o, m.ending ?? null);
  const { seam, scenes } = roadPictures(m);
  return [...seam, ...scenes, ...(ends.length > 0 ? ends : endingPictures(o))];
}

/**
 * The files of the painting on the panel that comes, by its name (laid.tsx `over`, "over:scene:2"), for the shell's
 * `GameClient.needs`, with what her gods have made of her in it (given.tsx): it is on the page before its words. It is the only picture there: who speaks is a name on a slip.
 */
export function overNeeds(page: string, m: Parameters<typeof overPictures>[0]): readonly string[] {
  const key = storyOn(m, page.slice(page.indexOf(":") + 1));
  return key === null ? [] : filesUnder(key, m);
}

/** The files of one picture of the story and of what lies over it. */
function filesUnder(key: string, m: Told): readonly string[] {
  const who = whoFell({ picture: key }), fell = who === null ? null : fallPicture(art, who);
  // One cut out lies on the ground of his place.
  return [...(fell?.as === "cut" ? filesOf(art, plateNow(pageObs(m))) : []), ...[fell?.key ?? key, ...givenOver(fell?.key ?? key, godsOf(m)), ...movesOver(key)].flatMap((k) => filesOf(art, k))];
}

/** Which picture of the story lies over the page under this name ("scene:2"), by its art key; null where none does. */
export function storyOn(m: Parameters<typeof overPictures>[0], over: string): string | null {
  const [kind, n] = over.split(":");
  return kind === SCENE_OVER ? (overPictures(m)[Number(n) - 1]?.picture ?? null) : null;
}

/** The gods whose blessings she holds as the page stands. */
const godsOf = (m: Told): ReturnType<typeof godsHeld> => { const o = pageObs(m); return o === null ? [] : godsHeld(o.gods); };

/**
 * Whether one of them lies over the page now: the page under it is out of reach. The step that wins a fight brings its
 * picture with it, and that waits as long as the fight is still seen to end. Regression (a film, 2026-12-31): the picture of Lord
 * Alabaster's end came down over him as she pressed, and he fell for good behind it.
 */
export const pictureStands = (m: Parameters<typeof overPictures>[0] & Pick<Model, "scene">): boolean => !(m.shown?.screen.view === "encounter" && m.obs?.screen.view !== "encounter") && m.scene < overPictures(m).length;

type Told = Pick<Model, "obs" | "shown" | "seam"> & { readonly shell?: Pick<Model["shell"], "told"> };

/** What a picture of the story goes by where this browser remembers it was told (the shell's `ShellState.told`): new words are told again. */
export const toldAs = (p: ScenePicture): string => [p.picture ?? "", ...p.lines.map((l) => l.text)].join("|");

/**
 * The pictures of the road that stand over the page now, those this browser has not been told: the seam's between two
 * acts, and the map's. A boss's fall and a won run's ending are what the run was for, and play every time.
 */
function roadPictures(m: Told): { readonly seam: readonly ScenePicture[]; readonly scenes: readonly ScenePicture[] } {
  const news = (all: readonly ScenePicture[]) => all.filter((p) => whoFell(p) !== null || m.shell?.told?.has(toldAs(p)) !== true);
  return { seam: news(m.seam ?? []), scenes: news(scenePictures(pageObs(m))) };
}

/**
 * A run won in the Last Park: the story's ending its last step chose (slice.tsx `endingOf`: the secret one for Skate with
 * her, LN622; else Down at Last and the zine's last page), over the ending page: core's over
 * view carries neither (T7 r5 p1, looker-rules 4, looker-screen 2: "YOU WON" alone).
 */
function storyEnding(o: Observation | null, ending: EndingKey | null): readonly ScenePicture[] {
  if (ending === null || o?.screen.view !== "over" || o.screen.result !== "won") return [];
  return endingScenes(ending);
}

/** What this browser has seen him win, by id; it held more once, and those stay in it unread. */
const DONE_KEY = "yard.only-skating.done";
const ENDING_ID: Readonly<Record<EndingKey, string>> = { "a4-free": "free", "a4-down": "down" };
function readDone(): readonly string[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(DONE_KEY) ?? "[]");
    return Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : [];
  } catch {
    return [];
  }
}
function writeDone(ids: readonly string[]): void {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(ids));
  } catch {
    // No storage: the pictures say it from this run alone.
  }
}

/** Those he has seen as its pictures came up; this one is put among them. */
function useSeenEndings(ending: EndingKey | null): readonly string[] {
  const [seen] = useState(readDone);
  const id = ending === null ? null : ENDING_ID[ending];
  useEffect(() => {
    if (id !== null && !seen.includes(id)) writeDone([...seen, id]);
  }, [seen, id]);
  return seen;
}

/** Whether the gods' mark is still at work in the last picture of this ending, until he has seen the run where the signs go out: the black round it swells and shrinks. It is all that says there is another. */
export const markBurns = (ending: EndingKey | null, seen: readonly string[]): boolean => ending === "a4-down" && !seen.includes(ENDING_ID["a4-free"]);

/** The mark's middle and its width, in shares of that picture's width and height: the Hands on the concrete. */
const BURNS = { x: 0.905, y: 0.498, wide: 0.24 } as const;
/** How wide the whole picture is in a window that cuts it (Art.tsx `cover`), and where its left and its top edge lie: the mark stays on its sign however much is cut. */
const WHOLE = "max(100cqw, 100cqh * 16 / 9)", [ACROSS, DOWN] = SCENE_MIDDLE, LEFT = `(100cqw - ${WHOLE}) * ${ACROSS}`, TOP = `(100cqh - ${WHOLE} * 9 / 16) * ${DOWN}`;
function Mark(props: { readonly moves: boolean }) {
  const { x, y, wide } = BURNS;
  return (
    <span aria-hidden="true" style={{ position: "absolute", inset: 0, containerType: "size", overflow: "hidden", pointerEvents: "none" }}>
      <span data-mark-burns="" style={{ position: "absolute", left: `calc(${LEFT} + ${WHOLE} * ${x - wide / 2})`, top: `calc(${TOP} + ${WHOLE} * ${((y * 9) / 16 - wide / 2).toFixed(4)})`, width: `calc(${WHOLE} * ${wide})`, aspectRatio: "1", background: `radial-gradient(closest-side, ${COSTS.ink}, transparent)`, opacity: 0.6, ...(props.moves ? { animation: "end-mark 1.9s ease-in-out infinite alternate" } : {}) }} />
      {props.moves && <style>{"@keyframes end-mark { from { opacity: .05; transform: scale(.8); } to { opacity: .9; transform: scale(1.08); } }"}</style>}
    </span>
  );
}

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, one picture at a time (story-page.tsx);
 * CONTINUE goes on, a press on the picture too, and after the last the page is the player's. The core keeps the scene until
 * the player's next action, so a save taken on it opens on it again. CONTINUE takes the focus as each picture is drawn, so
 * Enter and Space go on as well. The page behind it shows nothing of its own ways on (the owner's look, 2026-12-24: under
 * CONTINUE the page behind it showed a second way on, faded).
 */
export function SceneOver(props: Props) {
  const m = props.model;
  const pictures = overPictures(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n], ending = m.ending ?? null, burns = markBurns(ending, useSeenEndings(ending)), store = useStore();
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [n]);
  usePageCame(n);
  // An ending is gone through page by page: what its later pages show is fetched while the first are read.
  useEffect(() => {
    if (ending !== null) for (const p of pictures) if (p.picture !== null) for (const url of filesUnder(p.picture, m)) new Image().src = url;
  }, [ending]);
  if (picture === undefined) return null;
  const { seam, scenes } = roadPictures(m), level = levelOf(m.shell.settings.motion);
  const drawn = drawnAs(picture, plateNow(pageObs(m)), art), size = props.box.size;
  const front = <><Given picture={drawn.picture} gods={godsOf(m)} w={size.w} h={size.h} />{burns && picture.picture === scenePictureKey("a4-down", 2) && <Mark moves={level !== "off" && !store.clock.frozen()} />}{ending === "a4-free" && <EndingMoves picture={picture.picture} said={picture.lines.map((l) => l.text)} size={size} level={level} still={store.clock.frozen()} />}{drawn.front}</>;
  const onGo = (): void => {
    props.send({ kind: "local", msg: { t: "scene", seam: seam.length } });
    // A seam or a scene gone through to its end is told: while it plays its pictures stand as they are counted.
    const told = n + 1 === seam.length ? seam : n + 1 === seam.length + scenes.length ? scenes : [];
    if (told.length > 0 && whoFell(picture) === null) props.send({ kind: "told", what: told.map(toldAs) });
  };
  return (
    <div data-region="scene-over" onClick={(e) => inWindow(e.target) && onGo()} style={{ position: "absolute", inset: 0 }}>
      <StoryPage box={props.box} picture={{ ...drawn, front, ...(isStrip(picture.picture) ? { lines: [] } : {}), ...(isWhole(picture.picture) ? { whole: true as const } : {}) }} n={n} level={level} region="scene-picture" kerb={pageObs(m)?.screen.view === "encounter"}>
        <Tail over={<StoryDots n={n} of={pictures.length} />}>
          <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: n < pictures.length - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), onGo())}>
            <OnTail word="Continue" />
          </TipButton>
        </Tail>
        <TakeBack />
      </StoryPage>
    </div>
  );
}

/**
 * A rest the run went straight on from into a fight (slice.tsx `healedBefore`): over the fight it came to, what the rest
 * healed, until it is pressed, so the stop she chose is seen to happen before the fight (ask beast T7-rest-seen). A rest
 * taken on the map is seen in the run bar instead, and the map stays the page.
 */
export function RestedOver(props: Props) {
  const heal = props.model.rest?.heal ?? 0, { box } = props, { iron, stone } = kerbOf(box), k = unitOf(box), phone = box.form === "phone";
  const tip = useTip({ title: "Go on", line: `You rested and healed ${heal}. Go on to what comes next.` });
  const go = (): void => props.send({ kind: "local", msg: { t: "restSeen" } });
  usePageCame();
  return (
    <div onClick={go} style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)", background: "var(--back)", color: "var(--on-back)", ...unit(k) }}>
      <div data-region="rested" className="display" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: iron + stone, display: "flex", alignItems: "center", justifyContent: "center", gap: u(phone ? 10 : 20), fontSize: u(phone ? 80 : 170), lineHeight: 1 }}>
        <Glyph name="rest" style={{ width: "0.9em", height: "0.9em" }} />
        <span>+{heal}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: iron + stone }}><KerbStone iron={iron} stone={stone} /></div>
      <Tail>
        <UiButton control="go-on" attrs={{ "data-move-on": "rested" }} tip={tip} label={`You rest and heal ${heal}. Go on`} onClick={go}>
          <OnTail word="Go on" />
        </UiButton>
      </Tail>
      <TakeBack />
    </div>
  );
}

// What stands over a page of the run: the story's pictures, a seam between two acts, a scene of the map or a won run's
// ending, and a rest the run went straight on from. They may stand over the first fight, so the page has them from its
// start (laid.tsx), and a page behind them asks whether they still play (`overPictures`).

import { useEffect, useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { inWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { KerbStone, kerbH, kerbOf } from "./kerb.tsx";
import { marginOf, underCorner } from "./margins.ts";
import type { EndingKey, Model, Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { bibleScene, pictureOf } from "./slice.tsx";
import { StoryDots, StoryPage } from "./story-page.tsx";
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

type Told = Pick<Model, "obs" | "shown" | "seam"> & { readonly shell?: Pick<Model["shell"], "told"> };

/** What a picture of the story goes by where this browser remembers it was told (the shell's `ShellState.told`): new words are told again. */
export const toldAs = (p: ScenePicture): string => [p.picture ?? "", ...p.lines.map((l) => l.text)].join("|");

/**
 * The pictures of the road that stand over the page now, those this browser has not been told: the seam's between two
 * acts, and the map's. A won run's ending is what the run was for, and plays every time.
 */
function roadPictures(m: Told): { readonly seam: readonly ScenePicture[]; readonly scenes: readonly ScenePicture[] } {
  const news = (all: readonly ScenePicture[]) => all.filter((p) => m.shell?.told?.has(toldAs(p)) !== true);
  return { seam: news(m.seam ?? []), scenes: news(scenePictures(pageObs(m))) };
}

/**
 * A run won in the Last Park: the story's ending its last step chose (slice.tsx `endingOf`: the secret one for Skate with
 * her, LN622; else Down at Last), then the zine's last page, over the ending page: core's over
 * view carries neither (T7 r5 p1, looker-rules 4, looker-screen 2: "YOU WON" alone).
 */
export function storyEnding(o: Observation | null, ending: EndingKey | null): readonly ScenePicture[] {
  if (ending === null || o?.screen.view !== "over" || o.screen.result !== "won") return [];
  return [...bibleScene(ending), ...bibleScene("a4-page")];
}

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, one picture at a time (story-page.tsx);
 * CONTINUE goes on, a press on the picture too, and after the last the page is the player's. The core keeps the scene until
 * the player's next action, so a save taken on it opens on it again. CONTINUE takes the focus as each picture is drawn, so
 * Enter and Space go on as well.
 */
export function SceneOver(props: Props) {
  const m = props.model;
  const pictures = overPictures(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [n]);
  if (picture === undefined) return null;
  const { seam, scenes } = roadPictures(m);
  const onGo = (): void => {
    props.send({ kind: "local", msg: { t: "scene", seam: seam.length } });
    // A seam or a scene gone through to its end is told: while it plays its pictures stand as they are counted.
    const told = n + 1 === seam.length ? seam : n + 1 === seam.length + scenes.length ? scenes : [];
    if (told.length > 0) props.send({ kind: "told", what: told.map(toldAs) });
  };
  return (
    <div data-region="scene-over" onClick={(e) => inWindow(e.target) && onGo()} style={{ position: "absolute", inset: 0 }}>
      <StoryPage box={props.box} picture={picture} n={n} level={levelOf(m.shell.settings.motion)} region="scene-picture" kerb={pageObs(m)?.screen.view === "encounter"}>
        <Tail over={<StoryDots n={n} of={pictures.length} />}>
          <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: n < pictures.length - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), onGo())}>
            <OnTail word="Continue" />
          </TipButton>
        </Tail>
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
    </div>
  );
}

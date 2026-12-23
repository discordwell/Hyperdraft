// Buck's three cards (mechanics/train/runstate.ts `BUCKS_CARDS`), held out in the scene where he climbs aboard: its last
// picture, with the cards in it to read and take where CONTINUE stood. They are drawn wherever the board holds them out,
// by the acts it offers and never by the scene's name, so the rules may move the choice: over the last picture the step
// played, or with none playing (a run come back to) over the cab he climbs into, his line under it.

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { ActionKey, DesignBox, MotionLevel, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ONE_ROW, SceneWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { story } from "../bible/story.ts";
import { BAR_H } from "./chart.tsx";
import { FACE_LEAST, FACE_RATIO } from "./faces.ts";
import { useTakenOver } from "./going.ts";
import { OfferedCard, Plain, UnderStrip, picturedOf, picturesOver } from "./pages.tsx";
import { GAP } from "./phone/rect.tsx";
import { phoneGiftLayout, phoneSeamPanel } from "./phone/pages.tsx";
import { PhoneScenePanel } from "./phone/scene.tsx";
import { castName } from "./said.ts";
import type { Model, Shape } from "./shape.tsx";
import { ZONE, pageObs } from "./shape.tsx";
import { offeredFace } from "./wiki.tsx";

/** What is held out: each card's kind with the act that takes it, and the act that leaves them. */
export type Gift = { readonly cards: readonly { readonly key: ActionKey; readonly kind: string }[]; readonly leave: ActionKey | null };

/** What Buck holds out now, from the legal actions (the train's `buck:<kind>` and `buck:pass`), or null. */
export function giftOf(m: Pick<Model, "legal">): Gift | null {
  const held = m.legal.flatMap((l) => {
    const kind = l.action.t === "inner" && l.action.action.t === "mech" ? /^buck:([a-z_]+)$/.exec(l.action.action.payload)?.[1] : undefined;
    return kind === undefined ? [] : [{ key: l.key, kind }];
  });
  return held.length === 0 ? null : { cards: held.filter((h) => h.kind !== "pass"), leave: held.find((h) => h.kind === "pass")?.key ?? null };
}

/** The scene he climbs aboard in, for a page that holds his cards out with no picture playing: its last line. */
const ABOARD = "a1-switch";
function aboard(): ScenePicture {
  const line = story.scenes.find((s) => s.key === ABOARD)?.lines?.at(-1);
  return picturedOf(`scene/${ABOARD}`, line === undefined ? [] : [{ by: castName(line.by), text: line.text }]);
}

/** A held-out card on the desk: at most a little over a reward's, for a scene is wider than its page. */
const FACE_MOST = 224;
/** Where the row of cards begins under the picture's top; the share of the picture it ends at, over the crew's heads. */
const TOP = 20;
const ENDS = 0.41;
/** About what the scene's lines take under its picture. */
const LINES = 92;

/**
 * The cards come in one after another, and take no press until they have: the last CONTINUE is pressed at the same place
 * as one of them on a phone, and a second press of it would take a card unread.
 */
const COME_MS = 260;
const STEP_MS = 90;
const HELD_MS = 600;
const KEYFRAMES = "@keyframes lt-gift-in { from { opacity: 0; transform: translateY(-18px); } to { opacity: 1; transform: none; } } @keyframes lt-gift-held { from, to { pointer-events: none; } }";

/** The held-out cards' face on the desk. */
export function giftFace(box: DesignBox): { readonly w: number; readonly h: number } {
  const picture = box.size.h - BAR_H - 32 - LINES;
  const w = Math.round(Math.max(FACE_LEAST.w, Math.min(FACE_MOST, (picture * ENDS - TOP) / FACE_RATIO)));
  return { w, h: Math.round(w * FACE_RATIO) };
}

type Props = ViewProps<Shape>;

function Cards(props: { readonly gift: Gift; readonly face: { readonly w: number; readonly h: number }; readonly level: MotionLevel; readonly style: CSSProperties }) {
  const cards = useRef<HTMLDivElement>(null);
  useTakenOver(cards, props.gift.cards);
  return (
    <div ref={cards} data-zone={ZONE.reward} style={{ display: "flex", justifyContent: "center", animation: `lt-gift-held ${HELD_MS}ms`, ...props.style }}>
      <style>{KEYFRAMES}</style>
      {props.gift.cards.map(({ key, kind }, i) => {
        const face = offeredFace(kind);
        if (face === null) return null;
        return (
          <div key={key} data-tip-clear="" style={{ flex: "none", ...(props.level === "off" ? {} : { animation: `lt-gift-in ${COME_MS}ms ease-out ${i * STEP_MS}ms backwards` }) }}>
            <OfferedCard face={face} uid={-1 - i} actionKey={key} zone={ZONE.reward} w={props.face.w} h={props.face.h} tip={{ title: `Take ${face.name}`, line: "It joins your deck." }} />
          </div>
        );
      })}
    </div>
  );
}

/**
 * What there is to do with the three. Regression (a player's run on a phone, 2026-12-23): a tap on a word of the first card,
 * to have it explained, took that card for good, and nothing said that a hold explains.
 */
const HOW = { mouse: "Take one of these cards.", keys: "Take one of these cards.", touch: "Tap to take, hold to read." } as const;

/** The way past the cards, at the left: CONTINUE stood at the right, where a press more would have left them unread. */
function Ways(props: { readonly gift: Gift; readonly px?: number }) {
  return (
    <div className="row" style={{ alignSelf: "stretch", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12, whiteSpace: "nowrap" }}>
      {props.gift.leave !== null && (
        <Plain actionKey={props.gift.leave} tip={{ title: "Leave them", line: "Take none of the three." }} moveOn="leave" style={{ ...QUIET, minHeight: 44, ...(props.px === undefined ? {} : { fontSize: props.px }) }}>
          LEAVE THEM
        </Plain>
      )}
      {/* Words, not a control: it stands where CONTINUE stood. */}
      <span style={{ marginLeft: "auto", fontSize: props.px ?? "var(--fs-md)", opacity: 0.85, ...(props.px === undefined ? {} : { minWidth: 0, whiteSpace: "normal", lineHeight: 1.2, textAlign: "right" }) }}>{HOW[useInputKind()]}</span>
    </div>
  );
}

function GiftScene(props: Props & { readonly gift: Gift; readonly picture: ScenePicture }) {
  const { gift, picture, box } = props;
  const level = levelOf(props.model.shell.settings.motion);
  // On a phone the cards leave his picture the size of a stamp, so he comes aboard first, in a picture as large as every other
  // scene's, and holds them out on the next page with his last line. Regression (a player's look, 2026-12-23): the ox who
  // rides with her all run was met in a thumbnail.
  if (box.form === "phone") {
    const last = { ...picture, lines: picture.lines.slice(-1) };
    const met = picture.lines.length < 2 || props.model.seamAt >= picturesOf(props.model).length;
    if (!met) return <PhoneScenePanel rect={phoneSeamPanel(box.size)} pictures={[{ ...picture, lines: picture.lines.slice(0, -1) }, last]} n={0} level={level} onGo={() => props.send({ kind: "local", msg: { t: "seam" } })} />;
    const L = phoneGiftLayout(box.size, last.lines, gift.cards.length);
    return (
      <div data-region="scene-over" style={{ position: "absolute", inset: 0 }}>
        <div data-region="scene" style={{ ...at(L.panel), borderRadius: 12, overflow: "hidden", background: "var(--ground)", border: "var(--stroke-hair) solid var(--frame-line, var(--line))" }}>
          <div data-region="scene-picture" style={{ ...at(L.picture), overflow: "hidden" }}>
            {picture.picture !== null && <Art artKey={picture.picture} w={L.picture.w} h={L.picture.h} fit="cover" />}
            {picture.front}
          </div>
          <div data-scene-lines="" style={{ ...at(L.words), overflowY: "auto", ["--fs-lg" as string]: `${L.px}px`, ["--fs-sm" as string]: `${L.namePx}px` }}>
            <Captions lines={last.lines} words="story" by={{ words: "screen" }} />
          </div>
          <div style={{ ...at(L.go), display: "flex", alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <Ways gift={gift} px={14} />
            </div>
          </div>
          <Cards gift={gift} face={L.face} level={level} style={{ ...at(L.cards), gap: GAP, alignItems: "center" }} />
        </div>
      </div>
    );
  }
  const { w, h } = box.size;
  const rect = { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 };
  return (
    <>
      <UnderStrip box={box} top={BAR_H} ends />
      <div data-region="scene-over" style={{ position: "absolute", inset: 0 }}>
        <SceneWindow
          at={{ rect, radius: 12 }}
          picture={picture.picture}
          lines={picture.lines}
          words="story"
          by={{ words: "screen" }}
          {...(rect.w >= ONE_ROW ? { oneRow: true as const } : {})}
          over={
            <>
              {picture.front}
              <Cards gift={gift} face={giftFace(box)} level={level} style={{ position: "absolute", left: 0, right: 0, top: TOP, gap: 20 }} />
            </>
          }
        >
          <Ways gift={gift} />
        </SceneWindow>
      </div>
    </>
  );
}

const picturesOf = (m: Model): readonly ScenePicture[] => {
  const played = picturesOver(m);
  return played.length > 0 ? played : [aboard()];
};

function GiftOver(props: Props) {
  const gift = giftOf(props.model);
  return gift === null ? null : <GiftScene {...props} gift={gift} picture={picturesOf(props.model).at(-1)!} />;
}

/** Over the page: what Buck holds out, once the pictures before it have been gone on from; null with nothing held out. */
export const giftOver: Views<Shape>["over"] = (m) => {
  if (giftOf(m) === null || (m.before !== undefined && pageObs(m) === m.before)) return null;
  const pictures = picturesOf(m);
  if (m.seamAt < pictures.length - 1) return null;
  return { name: `${SCENE_OVER}:${pictures.length}`, view: GiftOver, holds: true, says: pictures.at(-1)!.lines.map((l) => (l.by === null ? l.text : `${l.by}: ${l.text}`)) };
};

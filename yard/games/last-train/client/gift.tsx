// Buck's three cards (mechanics/train/runstate.ts `BUCKS_CARDS`), held out where he climbs aboard: the cab over the whole
// page, Clinker's word to a new driver at Clinker's mouth, the three on its floor to read and take, what Buck says of
// himself and of them at his own, and the way past them at the left. They are drawn wherever the board holds them out, by the acts it offers and never by the scene's name, so
// the rules may move the choice: over the last picture the step played, or with none playing (a run come back to) over the
// scene he climbs aboard in.

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { ActionKey, DesignBox, Rect, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { ATTR, SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { paceOf, useTakenOver } from "./going.ts";
import { BarOver } from "./chart.tsx";
import { useKeysGoOn } from "./keys.ts";
import { Say, press } from "./kit.tsx";
import type { Near } from "./near.ts";
import { nearOf } from "./near.ts";
import { breathes, placed } from "./near.tsx";
import { OfferedCard, picturedOf, picturesOver } from "./pages.tsx";
import { clamp01 } from "./phone/rect.tsx";
import { castName } from "./said.ts";
import type { StoryPicture } from "./scenes.tsx";
import { plateSize } from "./scenes.tsx";
import type { Model, Shape } from "./shape.tsx";
import { ZONE, pageObs } from "./shape.tsx";
import { Front, painted } from "./staged.tsx";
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

/** The scene he climbs aboard in, for a page that holds his cards out with no picture playing. */
const ABOARD = "a1-switch";
function aboard(): StoryPicture {
  return picturedOf(`scene/${ABOARD}`, (story.scenes.find((s) => s.key === ABOARD)?.lines ?? []).map((l) => ({ by: castName(l.by), text: l.text })));
}

export const CAB = "panel/home_cab";
/** Where the chart hangs in the cab, in shares of its painting. */
const WALL = { x: 0.655, y: 0.26, w: 0.205, h: 0.33 } as const;
/** Everyone in it: the file of each, its size there, and where the mouth is in Buck's and in Clinker's. */
const FOLK = { stoker: { w: 207, h: 279 }, player: { w: 958, h: 485 }, ox: { w: 1180, h: 873 } } as const;
export const IN_CAB = Object.keys(FOLK);
const MOUTH = { ox: { x: 0.13, y: 0.32 }, stoker: { x: 0.58, y: 0.25 } } as const;
/** Who speaks before Buck, as the scene names him. */
const CLINKER = castName("stoker");

/** What a finger is told, about as wide as it stands on a phone. */
export const HOW_W = 142;

export type GiftLay = Near & {
  readonly cards: readonly Rect[];
  readonly folk: { readonly stoker: Rect | null; readonly player: Rect; readonly ox: Rect };
  /** His words: how large, and the corner of their plate, px from its left. */
  readonly says: Rect & { readonly px: number; readonly mouth: number };
  /** Clinker's words before them, or null: over his head on a desk; on a phone at his right, he behind the first card. */
  readonly first: (Rect & { readonly px: number; readonly side: "below" | "left"; readonly mouth: number }) | null;
  readonly leave: Rect & { readonly px: number };
  /** What a finger is told (`HOW`). */
  readonly how: { readonly x: number; readonly y: number; readonly px: number };
};

/** The cab with `n` cards on its floor, `says` said by Buck and `first` by Clinker before him, as drawn (1728 by 934; a phone 844 by 390) and for any other window. */
export function giftLay(box: DesignBox, n: number, says: readonly string[], first: readonly string[] = []): GiftLay {
  const near = nearOf(box);
  const { phone, s, u, top } = near;
  const { w, h } = box.size;
  // A figure `wide` as drawn, its feet `foot` over the page's: narrow windows draw all of them smaller, or he would stand on her.
  const k = Math.min(s, 1.15 * u);
  const stands = (of: { readonly w: number; readonly h: number }, x: number, wide: number, foot: number): Rect => ({ x, y: h - foot * s - (wide * k * of.h) / of.w, w: wide * k, h: (wide * k * of.h) / of.w });
  if (phone) {
    const [side, gap, column] = [12, 7, Math.max(186, 238 * u)];
    // Over the cards: Clinker's head, his line at its right, and then what a finger is told.
    const cw = Math.min((w - side - column - n * gap) / n, (h - top - (first.length > 0 ? 50 : 20) - side) / 1.4);
    const [ch, y] = [cw * 1.4, h - side - cw * 1.4];
    const cards = Array.from({ length: n }, (_, i): Rect => ({ x: side + i * (cw + gap), y, w: cw, h: ch }));
    const x = side + n * (cw + gap) + 4;
    const px = Math.max(12, 12.5 * s);
    const clinker = first.length === 0 ? null : { x: side, y: y - 48, w: 60, h: (60 * FOLK.stoker.h) / FOLK.stoker.w };
    const beside = side + 60 + 14;
    const line = plateSize(first, 12, 290, { x: 20, y: 13 });
    const over = { x: beside, y: y - 2 - line.h, ...line };
    const how = { x: clinker === null ? side : over.x + over.w + 6, y: y - 18, px: 13 };
    // Buck's words keep clear of both: on a phone lower than most the cards leave them more room than that.
    const size = plateSize(says, px, w - 8 - Math.max(x, clinker === null ? 0 : how.x + HOW_W + 6), { x: 20, y: 13 });
    const ox = stands(FOLK.ox, x + 4 * u, 330, -22);
    const plate = { x: w - 8 - size.w, y: top + 6, ...size };
    return {
      ...near,
      cards,
      folk: { stoker: clinker, player: stands(FOLK.player, 190 * u, 440, 51), ox },
      says: { ...plate, px, mouth: Math.max(8, ox.x + ox.w * MOUTH.ox.x - plate.x) },
      first: clinker === null ? null : { ...over, px: 12, side: "left", mouth: Math.max(8, Math.min(over.h - 8, clinker.y + clinker.h * MOUTH.stoker.y - over.y)) },
      leave: { x: w - 8 - 108, y: plate.y + plate.h + 6, w: 108, h: near.tap, px: 16 },
      how,
    };
  }
  const gap = 14 * u;
  const leave = { x: 44 * u, y: h - 24 * s - Math.max(44, 52 * s), w: Math.max(150, 208 * s), h: Math.max(44, 52 * s), px: Math.max(18, 26 * s) };
  // A window as narrow as it is tall has more of him past its edge. She stands up to his face, and the cards lie between
  // LEAVE THEM and it: whoever speaks is never behind them.
  const ox = stands(FOLK.ox, w - (478 - 80 * clamp01((s - u) / 0.2)) * k, 742, 33);
  const player = stands(FOLK.player, Math.min(330 * u, ox.x + 38 * k - 958 * k), 958, 93);
  const [from, to] = [leave.x + leave.w + 14, ox.x + 28 * k];
  const cw = Math.min(276 * s, (to - from - (n - 1) * gap) / n);
  const ch = (cw * 378) / 276;
  const wide = n * cw + (n - 1) * gap;
  const x0 = Math.max(from, Math.min(to - wide, 0.49 * w - wide / 2));
  const foot = 50 * s;
  const cards = Array.from({ length: n }, (_, i): Rect => ({ x: x0 + i * (cw + gap), y: h - foot - ch, w: cw, h: ch }));
  const px = Math.max(16, 26 * s);
  const size = plateSize(says, px, 460 * s, { x: 36, y: 26 });
  const plate = { x: Math.min(w - 12 - size.w, 1290 * u), y: Math.max(top + 10 * s, ox.y - 60 * s - size.h), ...size };
  const stoker = stands(FOLK.stoker, Math.max(0, Math.min(196 * u, x0 - 0.86 * 256 * k)), 256, 69);
  const line = plateSize(first, px, 560 * s, { x: 36, y: 26 });
  const from0 = stoker.x + stoker.w * MOUTH.stoker.x;
  // Over his horns, and never over a card.
  const over = { x: Math.max(12, from0 - 0.5 * line.w), y: Math.min(stoker.y - 20 * s, h - foot - ch - 8) - line.h, ...line };
  return {
    ...near,
    cards,
    folk: { stoker, player, ox },
    says: { ...plate, px, mouth: Math.max(10, ox.x + ox.w * MOUTH.ox.x - plate.x) },
    first: first.length === 0 ? null : { ...over, px, side: "below", mouth: from0 - over.x },
    leave,
    how: { x: cards[0]?.x ?? 0, y: h - foot + 8, px: 18 },
  };
}

type Props = ViewProps<Shape>;

/** How long the cab takes to be as it stays, in ms at Normal: longer than the opening's painting is on its way off it (turn.tsx `TURNS.cab`). */
const COMES_MS = 400;
/**
 * He climbs in, sets them down one after another and says it, from when the opening is left: this page stands under the
 * opening's paintings all along. The cab is empty of him first, until the last of them has opened as far as the door he
 * comes in by.
 * Regression (the look at the stops, 2026-12-23): he climbed in as the run began, under the first painting, and what was
 * seen when the last one went was one picture fading into the next.
 */
const COMES = { climbs: { from: 0.3, takes: 0.7 }, sets: { from: 0.45, next: 0.14, takes: 0.27 }, first: { from: 0.3, takes: 0.3 }, says: { from: 0.7, takes: 0.3 } } as const;
const KEYFRAMES = "@keyframes lt-climbs-in { from { translate: 60% 6% } } @keyframes lt-set-down { from { translate: 0 -34px; rotate: -5deg; opacity: 0 } } @keyframes lt-speaks { from { scale: .7; opacity: 0 } }";
const EASE = "cubic-bezier(.12, .8, .3, 1)";
const CLIMBS = "cubic-bezier(.3, .5, .3, 1)";

/** What a finger is told. Regression (a player's run on a phone, 2026-12-23): a tap on a word of the first card, to have it explained, took that card for good, and nothing said that a hold explains. */
const HOW = "Tap to take, hold to read.";

const Person = (props: { readonly id: "stoker" | "player" | "ox"; readonly r: Rect; readonly model: Model; readonly after?: number; readonly turned?: true }) => (
  <span aria-hidden="true" data-stood={props.id} style={{ ...placed(props.r), pointerEvents: "none", ...(props.turned === true ? { transform: "scaleX(-1)" } : {}) }}>
    <span {...breathes(props.model, props.after)} style={{ position: "absolute", inset: 0 }}>
      <Art artKey={`char/${props.id}/idle`} w={props.r.w} h={props.r.h} fit="fill" alt="" />
    </span>
  </span>
);

function GiftScene(props: Props & { readonly gift: Gift; readonly picture: StoryPicture }) {
  const { gift, picture, box, model } = props;
  const page = useRef<HTMLDivElement>(null);
  useOpenedByPress();
  useTakenOver(page, gift.cards, WALL);
  useKeysGoOn(page);
  const touch = useInputKind() === "touch";
  const leave = useTip({ title: "Leave them", line: "Take none of the three." });
  const [first, says] = [picture.lines.filter((l) => l.by === CLINKER), picture.lines.filter((l) => l.by !== CLINKER)].map((of) => of!.map((l) => l.text)) as [string[], string[]];
  const l = giftLay(box, gift.cards.length, says, first);
  const { left, right } = box.bleed ?? { left: 0, right: 0 };
  const ms = model.shell.intro ? 0 : COMES_MS * paceOf(model.shell);
  const comes = (name: string, from: number, takes: number, ease = EASE): CSSProperties => (ms === 0 ? {} : { animation: `${name} ${Math.round(ms * takes)}ms ${ease} ${Math.round(ms * from)}ms backwards` });
  return (
    <div ref={page} data-region="scene-over" style={{ position: "absolute", left: -left, right: -right, top: l.top, bottom: 0, overflow: "hidden" }}>
      <style>{KEYFRAMES}</style>
      <span data-region="scene-picture" style={{ position: "absolute", inset: 0 }}>
        <Front s={painted(picture.picture ?? CAB)} />
      </span>
      <div data-region="scene" style={{ position: "absolute", left, top: -l.top, width: box.size.w, height: box.size.h }}>
        <Person id="player" r={l.folk.player} model={model} turned />
        {l.folk.stoker !== null && <Person id="stoker" r={l.folk.stoker} model={model} after={0.6} />}
        <div style={comes("lt-climbs-in", COMES.climbs.from, COMES.climbs.takes, CLIMBS)}>
          <Person id="ox" r={l.folk.ox} model={model} after={1.3} />
        </div>
        {l.first !== null && (
          <div {...{ [ATTR.caption]: "" }} style={{ position: "absolute", left: l.first.x, top: l.first.y, transformOrigin: l.first.side === "below" ? `${l.first.mouth}px 100%` : `0 ${l.first.mouth}px`, ...comes("lt-speaks", COMES.first.from, COMES.first.takes) }}>
            <Say mouth={{ side: l.first.side, at: l.first.mouth }} style={{ fontSize: l.first.px, width: l.first.w, maxWidth: "none" }}>
              <span className="sr-only" data-words="screen">{`${CLINKER}: `}</span>
              {first.map((line, i) => (
                <span key={i} data-words="story" style={{ display: "block" }}>
                  {line}
                </span>
              ))}
            </Say>
          </div>
        )}
        <div {...{ [ATTR.caption]: "" }} style={{ position: "absolute", left: l.says.x, top: l.says.y, transformOrigin: `${l.says.mouth}px 100%`, ...comes("lt-speaks", COMES.says.from, COMES.says.takes) }}>
          <Say mouth={{ side: "below", at: Math.min(l.says.mouth, l.says.w - 40), toward: "right" }} style={{ fontSize: l.says.px, width: l.says.w, maxWidth: "none" }}>
            <span className="sr-only" data-words="screen">{`${picture.lines.at(-1)?.by ?? ""}: `}</span>
            {says.map((line, i) => (
              <span key={i} data-words="story" style={{ display: "block", ...(i > 0 ? { marginTop: ".35em" } : {}) }}>
                {line}
              </span>
            ))}
          </Say>
        </div>
        <div data-zone={ZONE.reward}>
          {gift.cards.map(({ key, kind }, i) => {
            const face = offeredFace(kind);
            const r = l.cards[i]!;
            if (face === null) return null;
            return (
              <div key={key} data-lies-on-floor="" style={placed(r)}>
                <span aria-hidden="true" style={{ position: "absolute", left: "-4%", right: "-4%", bottom: -r.h * 0.035, height: r.h * 0.07, borderRadius: "50%", background: "radial-gradient(closest-side, var(--game-ink-plum-deep), transparent)", opacity: 0.75 }} />
                <div data-tip-clear="" data-forward="" style={{ position: "relative", width: r.w, height: r.h, ...comes("lt-set-down", COMES.sets.from + i * COMES.sets.next, COMES.sets.takes) }}>
                  <OfferedCard face={face} uid={-1 - i} actionKey={key} zone={ZONE.reward} w={r.w} h={r.h} tip={{ title: `Take ${face.name}`, line: "It joins your deck." }} />
                </div>
              </div>
            );
          })}
        </div>
        {touch && (
          <span data-words="screen" style={{ position: "absolute", left: l.how.x, top: l.how.y, fontSize: l.how.px, lineHeight: 1.1, padding: "0 .4em", borderRadius: 3, background: "var(--game-ink-plum)", color: "var(--game-ink-bone)", whiteSpace: "nowrap" }}>
            {HOW}
          </span>
        )}
        {gift.leave !== null && (
          <ActionButton actionKey={gift.leave} tip={leave} moveOn="leave" attrs={press("back")} style={{ ...placed(l.leave), minHeight: 0, minWidth: 0, fontSize: l.leave.px, padding: 0, whiteSpace: "nowrap" }}>
            LEAVE THEM
          </ActionButton>
        )}
      </div>
    </div>
  );
}

const picturesOf = (m: Model): readonly StoryPicture[] => {
  const played = picturesOver(m);
  return played.length > 0 ? played : [aboard()];
};

function GiftOver(props: Props) {
  const gift = giftOf(props.model);
  if (gift === null) return null;
  return (
    <>
      <GiftScene {...props} gift={gift} picture={picturesOf(props.model).at(-1)!} />
      <BarOver model={props.model} send={props.send} train />
    </>
  );
}

/** Over the page: what Buck holds out, once the pictures before it have been gone on from; null with nothing held out. */
export const giftOver: Views<Shape>["over"] = (m) => {
  if (giftOf(m) === null || (m.before !== undefined && pageObs(m) === m.before)) return null;
  const pictures = picturesOf(m);
  if (m.seamAt < pictures.length - 1) return null;
  return { name: `${SCENE_OVER}:${pictures.length}`, view: GiftOver, holds: true, says: pictures.at(-1)!.lines.map((l) => (l.by === null ? l.text : `${l.by}: ${l.text}`)) };
};

// Whose carriage a place is, as every page signs it: a rider's own carriage has a rule of its own (mechanics/train/whose.ts),
// and so has Buck's from the second run on. The sign is the face of the one whose it is and, at its foot, what the rule is
// about. What it says is the fight's view (mechanics/train/view.ts `whose`) or the riders' own words (mechanics/road/terms.ts),
// and never this file's.

import type { CSSProperties } from "react";
import { createContext, useContext } from "react";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { RiderKey } from "../content/riders.ts";
import { RIDERS, helpOf } from "../content/riders.ts";
import { carriageWords, carriedWords, ownersName, whoseSaid } from "../mechanics/road/terms.ts";
import type { FlatcarView } from "../mechanics/train/view.ts";
import { figureSheet, figureUrl } from "./art.tsx";
import { SignLights } from "./chart.tsx";
import { EDGE, clearPlace, groundTaken } from "./layout.tsx";
import { freeFlatcarLine } from "./phone/words.tsx";
import { plateSize } from "./scenes.tsx";
import type { GlyphName, TrainLayout } from "./shape.tsx";
import type { TextPx } from "./text.ts";

/** Whose a place is, as the fight says it. */
export type Whose = NonNullable<FlatcarView["whose"]>;

/** What each one's rule is about. */
const ABOUT: Readonly<Record<RiderKey, GlyphName>> = {
  mabel: "move",
  old_milkers: "health",
  cow_on_the_line: "guard",
  night_shift: "energy",
  ezra: "play-line",
  nell: "couple",
  lookout: "highball",
  lamplighter: "light",
  top_pen: "cows",
};

/** Buck's figure (gift.tsx). */
const BUCK = "ox";
/** Where the face is in each figure's picture at rest: its middle, in shares of the picture's width and height, and how far it reaches, in shares of the height. */
const FACE: Readonly<Record<RiderKey | typeof BUCK, readonly [x: number, y: number, reach: number]>> = {
  mabel: [0.26, 0.2, 0.2],
  old_milkers: [0.15, 0.27, 0.21],
  cow_on_the_line: [0.36, 0.19, 0.19],
  night_shift: [0.2, 0.2, 0.2],
  ezra: [0.26, 0.18, 0.185],
  nell: [0.28, 0.2, 0.2],
  lookout: [0.2, 0.115, 0.115],
  lamplighter: [0.28, 0.28, 0.155],
  top_pen: [0.14, 0.19, 0.185],
  ox: [0.16, 0.27, 0.23],
};

/** The face of whoever a carriage belongs to, in a round frame. */
function OwnerFace(props: { readonly of: RiderKey | typeof BUCK; readonly size: number }) {
  const { of, size } = props;
  const [url, sheet] = [figureUrl(of, "idle"), figureSheet(of, "idle")];
  const [x, y, reach] = FACE[of];
  const r = reach * (sheet?.h ?? 1);
  return (
    <span style={{ display: "block", width: size, height: size, boxSizing: "border-box", borderRadius: "50%", overflow: "hidden", background: "var(--game-ink-steel)", border: `${Math.max(1.5, size * 0.055)}px solid var(--game-ink-bone)`, outline: "1.5px solid var(--game-ink-plum)" }}>
      {url !== null && sheet !== null && (
        <svg aria-hidden="true" width="100%" height="100%" viewBox={`${x * sheet.w - r} ${y * sheet.h - r} ${2 * r} ${2 * r}`} style={{ display: "block" }}>
          <image href={url} width={sheet.w} height={sheet.h} />
        </svg>
      )}
    </span>
  );
}

/** The width of a sign this tall: the face, and what the rule is about beside its foot. */
export const signWide = (h: number): number => h * 1.42;

/** The sign of whose carriage it is, `h` tall. `small`: the face and what the rule is about lie one over the other, for the edge of a small card. */
export function OwnSign(props: { readonly whose: Pick<Whose, "rider" | "bucks">; readonly h: number; readonly small?: boolean }) {
  const { whose, h } = props;
  const plate = Math.round(h * (props.small === true ? 0.62 : 0.54));
  return (
    <span aria-hidden="true" style={{ position: "relative", display: "block", width: props.small === true ? h : signWide(h), height: h }}>
      <OwnerFace of={whose.bucks === true ? BUCK : whose.rider} size={h} />
      <span data-whose-about={whose.rider} style={{ position: "absolute", right: props.small === true ? -plate * 0.42 : 0, bottom: props.small === true ? -plate * 0.3 : 0, width: plate, height: plate, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: plate * 0.2, background: "var(--plate)", color: "var(--game-ink-lemon)", border: "1px solid var(--game-ink-bone)" }}>
        <Glyph name={ABOUT[whose.rider]} size={Math.round(plate * 0.8)} />
      </span>
    </span>
  );
}

/** A carriage's name: "Nell's carriage". */
const named = (whose: Whose): string => `${whose.name} carriage`;
/** Its sentence with whose it is before it, in one line: "Nell's carriage: whenever you couple another card, ...". */
export const ownSaid = (whose: Whose): string => whoseSaid(named(whose), whose.says);
/** What a rider brings where the riders have carriages of their own: whose it is and what it does, and what she does besides, or "". */
export const brings = (rider: RiderKey): { readonly whose: Whose; readonly keeps: string } => ({ whose: { rider, name: ownersName(RIDERS[rider].name), says: carriageWords(game, rider) ?? "" }, keeps: carriedWords(game, helpOf(rider, true)) });
/** What an empty one says: its sentence, and how a card is put on it. */
export const emptyOwn = (whose: Whose, flatcar: number, kind: InputKind): TipWords => ({ title: `${named(whose)}: empty`, line: `${whose.says}\nCarriage ${flatcar}. ${freeFlatcarLine(kind)}` });
/** The words of what stands or lies on it, and its sentence on a line of its own after them; the same words for a plain one. */
export const withOwn = (words: TipWords, whose: Whose | null): TipWords => (whose === null ? words : { ...words, line: `${words.line === "" ? "" : `${words.line}\n`}${ownSaid(whose)}` });

/** A plate of a carriage's sign and its sentence: how large its words are, how tall the sign, and the room round both. */
export type Plated = { readonly px: number; readonly sign: number; readonly pad: number };
/** How large such a plate is, no wider than `most`. */
export function platedSize(says: string, most: number, p: Plated): Size {
  const { w, h } = plateSize([says], p.px, most, { x: signWide(p.sign) + 3 * p.pad, y: 2 * p.pad });
  return { w: Math.min(most, w + 6), h: Math.max(h, p.sign + 2 * p.pad) };
}
const PLATE: CSSProperties = { boxSizing: "border-box", background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: "2px solid var(--game-ink-plum)", borderRadius: 8, lineHeight: 1.2 };
/** The sign of a carriage and its sentence at its right. */
export function OwnPlate(props: { readonly whose: Pick<Whose, "rider" | "bucks">; readonly says: string; readonly rect: Rect; readonly plated: Plated }) {
  const { px, sign, pad } = props.plated;
  return (
    <div data-own-plate={props.whose.rider} data-tip-clear="" style={{ ...PLATE, ...at(props.rect), display: "flex", alignItems: "center", justifyContent: "center", gap: pad, padding: `0 ${pad}px`, fontSize: px }}>
      <span style={{ flex: "none" }}><OwnSign whose={props.whose} h={sign} /></span>
      <span data-words="screen" style={{ minWidth: 0, textWrap: "balance" }}>{props.says}</span>
    </div>
  );
}

/** The sign on an empty carriage, on a short post from its deck (`deck`: how high that is), as tall as its place lets it be. What the carriage says is its whole place's to say (fight.tsx `FreeFlatcar`). */
export function EmptySign(props: { readonly flatcar: number; readonly whose: Whose; readonly rect: Rect; readonly deck: number; readonly rung: string | undefined; readonly still: boolean }) {
  const { rect } = props;
  const h = Math.min(rect.h, rect.w / signWide(1));
  // None where the sign stands under the rail, beside a foe's plate.
  const post = Math.max(0, props.deck - rect.y - rect.h);
  return (
    <span data-whose-sign={props.flatcar} role="img" aria-label={named(props.whose)} style={{ ...at({ x: rect.x + (rect.w - signWide(h)) / 2, y: rect.y + rect.h - h, w: signWide(h), h }), pointerEvents: "none" }}>
      {post > 0 && <span aria-hidden="true" style={{ position: "absolute", left: h / 2 - 3, top: h - 2, width: 6, height: post + 3, boxSizing: "border-box", background: "var(--game-ink-bone)", border: "1.5px solid var(--game-ink-plum)", borderBottom: "none" }} />}
      <OwnSign whose={props.whose} h={h} />
      <Rung told={props.rung} size={h} at={h / 2} still={props.still} />
    </span>
  );
}

/**
 * What a carriage knows of its sign's light, whichever card comes or goes on it: whether what stands there is seen now, and
 * what told the last light it has shown. A rule that does something as a card couples is told while the train closes up, with
 * all that stands on it hidden: the light waits for that.
 */
export type SignsLight = { readonly seen: boolean; readonly shown: string | undefined; readonly show: (told: string) => void };
export const LightOf = createContext<SignsLight>({ seen: true, shown: undefined, show: () => {} });

/** The light of a rule that does something: each time it is told, once in full. */
function Rung(props: { readonly told: string | undefined; readonly size: number; readonly at: number; readonly still: boolean }) {
  const { told } = props;
  const light = useContext(LightOf);
  return told === undefined || told === light.shown || !light.seen ? null : (
    <span aria-hidden="true" onAnimationEnd={() => light.show(told)} style={{ position: "absolute", left: props.at - props.size / 2, top: 0, width: props.size, height: props.size, pointerEvents: "none" }}>
      <SignLights key={told} of="whose" still={props.still} size={props.size} />
    </span>
  );
}

/** How tall the sign is on the edge of a small card this tall, how far over that edge it stands, and how far down its small plate reaches, in its height. */
const EDGE_SIGN = { share: 0.5, least: 16, most: 26, over: 0.62, foot: 1.2 } as const;
const edgeSign = (chip: Rect): number => Math.max(EDGE_SIGN.least, Math.min(EDGE_SIGN.most, Math.round(chip.h * EDGE_SIGN.share)));
/** How much of the card's right edge it lies on, px. */
export const signCovers = (chip: Rect, inside: boolean): number => edgeSign(chip) * (inside ? 1.3 : 1 - EDGE_SIGN.over);

/**
 * The sign on the right edge of the small card that stands on the carriage, half way up: over it is what holds the card back
 * or lets it be moved, and at the card's foot what it does. `inside`: in a row with a foe's plate it stays on the card.
 * `acts`: a tap on it does what one on the card does. `foot`: how far down the card it has room, px, where something stands at its foot.
 */
export function CardSign(props: { readonly flatcar: number; readonly whose: Whose; readonly chip: Rect; readonly inside: boolean; readonly acts: boolean; readonly foot: number | null; readonly rung: string | undefined; readonly still: boolean; readonly words?: TipWords }) {
  const { chip, whose } = props;
  const h = edgeSign(chip);
  const own = { title: named(whose), line: whose.says };
  const tip = useTip(props.words === undefined ? own : { title: own.title, line: `${own.line}\n${props.words.title}: ${props.words.line}` }, { focusable: false, acts: props.acts });
  const style: CSSProperties = { position: "absolute", left: chip.w - signCovers(chip, props.inside), top: Math.min((chip.h - h) / 2, props.foot === null ? Infinity : props.foot - h * EDGE_SIGN.foot), width: h, height: h, zIndex: 1 };
  return (
    <span {...tip} data-whose-sign={props.flatcar} role="img" aria-label={`${own.title}. ${own.line}`} style={style}>
      <OwnSign whose={whose} h={h} small />
      <Rung told={props.rung} size={h} at={h / 2} still={props.still} />
    </span>
  );
}

/** The words over a carriage a card is held over: how large, how wide at most, and how far from all that stands near. */
const HELD_SAYS = { px: 18, wide: [400, 320, 250], pad: { x: 26, y: 14 }, gap: 8 } as const;

/** What a carriage's rule is, in the open sky by the card held over it and clear of everything that stands there (`taken`); none where it has no room. */
export function HeldSays(props: { readonly whose: Whose; readonly over: Rect; readonly l: TrainLayout; readonly taken: readonly Rect[]; readonly tx: TextPx }) {
  const { over, l } = props;
  const says = ownSaid(props.whose), px = props.tx(HELD_SAYS.px);
  const taken = [...groundTaken(l), ...props.taken];
  const rect = HELD_SAYS.wide.reduce<Rect | null>((found, wide) => {
    if (found !== null) return found;
    const size = plateSize([says], px, (wide * px) / HELD_SAYS.px, HELD_SAYS.pad);
    const x = Math.max(EDGE, Math.min(l.stage.w - EDGE - size.w, over.x + over.w / 2 - size.w / 2));
    const place = clearPlace(l, taken, size, { x, y: over.y - HELD_SAYS.gap - size.h }, HELD_SAYS.gap);
    return place === null || place.y + place.h > over.y ? null : place;
  }, null);
  if (rect === null) return null;
  return (
    <div role="status" data-whose-says="" data-tip-clear="" style={{ ...PLATE, ...at(rect), padding: `${HELD_SAYS.pad.y / 2 - 2}px ${HELD_SAYS.pad.x / 2 - 2}px`, fontSize: px, pointerEvents: "none", zIndex: "calc(var(--z-flight) + 1)" }}>
      {says}
    </div>
  );
}

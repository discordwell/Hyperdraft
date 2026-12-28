// A card of the hand of which the next one covers a part: its cost, its picture and its name, whole on a line of its own,
// inside the part that is left in sight. Its rules are read on the raised card, and nothing of them stands here: asked for
// so by the owner, 2026-12-23, of every game (a row of "+1 ..." and "2 ..." could be neither read nor compared).

import type { CSSProperties, PointerEvent, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFace, Rect, SlotAt } from "../../game.ts";
import type { Says } from "../../page.ts";
import { saysAttrs } from "../../page.ts";
import { useForm } from "../../app/box.ts";
import { useStore } from "../../app/context.tsx";
import { Art } from "../Art.tsx";
import { useFontsIn } from "../fonts.ts";
import { Glyph } from "../Glyph.tsx";
import { CardAlso, framePath, useFlying } from "../card/Card.tsx";
import type { Whole } from "../card/faces.ts";
import { setCardFace, setWhole } from "../card/faces.ts";
import { plusesOf } from "../card/name.ts";
import { RarityCorner, rarityFrame } from "../card/rarity.tsx";

/** The name's sizes, the largest that stands whole first; the last is the smallest word a hand shows, unless a game's hand shows smaller ones (`least`). */
const NAME_PX = [18, 17, 16, 15, 14] as const;
const NAME_LINE = 1.12;
const NAME_LINES = 3;
/** How narrow the letters of a word are drawn that is too long for its line, of their own width, before it goes on in the next. */
const SQUEEZED = 0.55;
/** A name whose long words may go on in the next line: after a hyphen, before a consonant with a vowel behind it, as near to the word's middle as one is. */
export const mayBreak = (title: string): string =>
  title.replace(/[a-z]{7,}/gi, (word) => {
    const from = (at: number): number => Math.abs(at - word.length / 2), ends = [...word.matchAll(/(?:[cpst]h|[^aeiouy])(?=[aeiouy])/gi)].map((m) => m.index).filter((at) => at >= 2 && at <= word.length - 3);
    const at = ends.length === 0 ? word.length >> 1 : ends.reduce((a, b) => (from(b) < from(a) ? b : a));
    return `${word.slice(0, at)}\u00ad${word.slice(at)}`;
  });
/** With less than this in sight a name has one line more. */
const NAME_ROOM = 56;
const PAD = 5;
const DISC = 26;

/**
 * The name at the largest size at which its words stand whole on so many `lines`; a longer word is drawn condensed, and one that would
 * be condensed past reading goes on in the next line. `plus`: an upgraded card's, in the ink it has on a whole face. Regression (a new
 * player's hand of thirteen on a phone, 2026-12-28): with 43 px of each in sight none had a name, and no two could be told apart.
 */
function Name(props: { readonly title: string; readonly plus: string; readonly room: number; readonly lines: number; readonly least: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  const how = `${props.title} ${props.plus} ${props.room} ${fonts}`, [long, setLong] = useState<string | null>(null), breaks = long === how;
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    Object.assign(el.style, { transform: "", width: `${props.room}px` });
    const stands = (px: number): boolean => {
      el.style.fontSize = `${px}px`;
      return el.scrollWidth <= props.room + 0.5 && el.scrollHeight <= Math.ceil(px * NAME_LINE * props.lines) + 1;
    };
    const smaller = [14, 13, 12, 11, 10].filter((px) => px < 14 && px >= props.least);
    if ([...NAME_PX, ...smaller].some(stands)) return;
    const by = Math.min(1, props.room / el.scrollWidth);
    if (by < SQUEEZED && !breaks) return setLong(how);
    Object.assign(el.style, { width: `${props.room / by}px`, transform: `scaleX(${by})` });
  }, [how, breaks, props.room, props.lines, props.least]);
  return (
    <span ref={ref} data-card-name="true" className="display" style={{ alignSelf: "flex-start", marginLeft: 2, width: props.room, fontSize: 14, lineHeight: NAME_LINE, letterSpacing: 0, textAlign: "center", textWrap: "balance", transformOrigin: "left center" }}>
      {breaks ? mayBreak(props.title) : props.title}
      {props.plus !== "" && <span data-plus="true">{`\u2060${props.plus}`}</span>}
    </span>
  );
}

const boxOf = (el: HTMLElement): Rect => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
/** How far a mark of a card's top corner goes from its place, in px: under the cost where it would lie on it, and then in from the card's left edge. */
export function offCost(mark: Rect, cost: Rect): { readonly x: number; readonly y: number } {
  if (mark.w === 0 || cost.w === 0 || mark.x > cost.x + cost.w || mark.y >= cost.y + cost.h) return { x: 0, y: 0 };
  return { x: Math.max(0, 2 - mark.x), y: cost.y + cost.h + 2 - mark.y };
}

/**
 * Has the marks a game puts in a card's top right corner (`marks`; `CardSlots.rarity`: a creature's numbers) stand clear of
 * its cost, each that has no room beside it under it. Read after every drawing: a game's cost may say more of itself on a
 * face that is the same.
 */
function useOffCost(marks: RefObject<HTMLElement | null>, cost: RefObject<HTMLElement | null>): void {
  useFontsIn();
  useLayoutEffect(() => {
    if (marks.current === null || cost.current === null) return;
    for (const mark of marks.current.children) {
      if (!(mark instanceof HTMLElement)) continue;
      const { x, y } = offCost(boxOf(mark), boxOf(cost.current));
      const to = x === 0 && y === 0 ? "" : `${x}px ${y}px`;
      if (mark.style.translate !== to) mark.style.translate = to;
    }
  });
}

export function NarrowFace(props: {
  readonly face: CardFace;
  readonly w: number;
  readonly h: number;
  readonly inSight: number;
  readonly playable: boolean;
  readonly selected?: boolean;
  readonly zone?: string;
  /** The smallest its hand's words are drawn, in px. */
  readonly least?: number;
  /** The same card drawn whole: what is seen of it once it leaves the row, where nothing covers it. Absent: it flies as it stands here. */
  readonly whole?: Whole;
  readonly says?: Says | null | undefined;
  readonly onPointerDown?: ((e: PointerEvent<HTMLDivElement>) => void) | undefined;
  readonly style?: CSSProperties;
}) {
  const f = props.face;
  const { w, h } = props;
  const slots = useStore().skin.card;
  const at: SlotAt = { form: useForm(), w };
  const flying = useFlying(f.uid);
  const el = useRef<HTMLDivElement>(null);
  // Its whole words and its page, for the explanation of the control round it (card/faces.ts).
  useLayoutEffect(() => {
    if (el.current === null) return;
    setCardFace(el.current, f);
    if (props.whole !== undefined) setWhole(el.current, props.whole);
  });
  const own = slots?.whole?.({ face: f, w, h, zone: props.zone ?? null, narrow: true, inSight: props.inSight, playable: props.playable, selected: props.selected === true, tips: false, says: props.says ?? null, readAt: 0, onCut: undefined });
  const radius = Math.min(10, w / 12);
  const inSight = Math.min(w, props.inSight);
  const room = Math.max(DISC, inSight - 2 * PAD);
  const marksAt = useRef<HTMLDivElement>(null), costAt = useRef<HTMLSpanElement>(null);
  useOffCost(marksAt, costAt);
  const says = props.says === null || props.says === undefined ? {} : saysAttrs(props.says);
  const cost = slots?.cost !== undefined ? slots.cost(f, at) : f.cost === null ? null : (
    <span className="card-cost display" data-playable={props.playable ? "true" : "false"} aria-label={`costs ${f.cost}${props.playable ? "" : ", cannot be played now"}`} style={{ width: DISC, height: DISC, fontSize: 20 }}>
      {f.cost}
    </span>
  );
  return (
    <div
      ref={el}
      className="card"
      data-card={f.title}
      data-card-uid={f.uid}
      data-card-zone={props.zone}
      data-card-kind={f.kind}
      data-card-spine=""
      data-rarity={f.rarity}
      data-upgraded={f.upgraded ? "true" : undefined}
      data-tier={f.tier}
      data-thing={f.id === undefined ? undefined : `c:${f.id}`}
      data-selected={props.selected === true ? "true" : undefined}
      data-flying={flying ? "" : undefined}
      onPointerDown={props.onPointerDown}
      style={{ position: "relative", width: w, height: h, color: "var(--on-card)", ...props.style, ...(flying ? { visibility: "hidden" } : {}) }}
    >
      {own ?? (
        <>
          <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden="true">
            <path d={framePath(w, h, 3, radius)} style={{ fill: "var(--card)", stroke: (slots?.frame === "game" ? null : rarityFrame(f.rarity)) ?? "var(--card-frame)", strokeWidth: 3 }} />
            {f.upgraded && <path d={framePath(w - 10, h - 10, 1.5, Math.max(1, radius - 4))} transform="translate(5 5)" style={{ fill: "none", stroke: "var(--card-better, var(--card-frame))", strokeWidth: 1.5 }} />}
          </svg>
          {slots?.rarity === undefined && <RarityCorner rarity={f.rarity} w={w} radius={radius + 1.5} words={false} />}
          <div style={{ position: "absolute", left: PAD, width: room, top: PAD, bottom: PAD + 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            {/* Asked for in a card picture's own shape, twice as wide as high: a game that draws to the size asked for squeezed it into the window. */}
            <div className="card-window" style={{ position: "relative", width: room, flex: 1, minHeight: DISC, overflow: "hidden", borderRadius: 2 }}>
              {f.art !== null ? <Art artKey={f.art} w={2 * h} h={h} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : f.glyph !== null && <Glyph name={f.glyph} size={Math.min(40, room - 6)} />}
            </div>
            <Name title={f.title} plus={plusesOf(f)} room={room - 4} lines={inSight < NAME_ROOM ? NAME_LINES + 1 : NAME_LINES} least={props.least ?? 14} />
          </div>
          {/* Over the picture, and in what is in sight. Regression (a lead's film, 2026-12-23): the picture lay over a creature's numbers, and in a hand of twelve they lay on its cost. */}
          {slots?.rarity !== undefined && <div ref={marksAt} data-corner-marks="" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: inSight }}>{slots.rarity(f, at)}</div>}
          <span ref={costAt} {...says} style={{ position: "absolute", left: PAD, top: PAD }}>{cost}</span>
          {f.also !== undefined && <CardAlso mark={f.also} left={PAD} top={PAD + DISC + 4} />}
          {f.pinned !== undefined && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: room + 2 * PAD, pointerEvents: "none" }}>{slots?.pinned?.(f.pinned, h, at)}</div>}
        </>
      )}
    </div>
  );
}

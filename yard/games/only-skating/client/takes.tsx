// Where what is picked up can go. The owner, 2026-12-24, of every game in which something is carried: "The moment it is
// picked up, every place that takes it is marked. A place that would refuse it is not. Where a place matters more than
// another just now (a shot comes down there, a foe stands behind it, something would be doubled), its mark looks different."
//
// One mark for every place: a plain line of bone round where it can go, a thicker one where it goes if it is let go now, in
// the multiplier's gold where that place matters more. Nothing of it shines, and it has no colour for being a place alone
// (the owner's sheet, 2026-12-24, has no glow on it). It is there in the first frame after the lift, by a drag, a click, a
// tap or a key alike, and gone in the first after it is let go; nothing of it blinks.
//
// Which places take a thing is the drag's own question (fight.tsx `playAt`, line.tsx `landingAt`), so a place marked is a
// place that takes it, and the thicker one is the one the drag is over (packages/shell/src/ui/drag.ts).

import type { CSSProperties, ReactNode } from "react";
import type { CardFace, Point, Rect } from "../../../packages/shell/src/game.ts";
import type { DragState, HeldSize } from "../../../packages/shell/src/ui/drag.ts";
import { designPoint } from "../../../packages/shell/src/ui/drag.ts";
import type { InPlay } from "../../../packages/shell/src/ui/InPlay.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Lifts } from "./hand-on.ts";
import { outOf } from "./line.tsx";
import { UNSURE } from "./num.tsx";
import type { End } from "./shape.tsx";
import { DROP, ZONE } from "./shape.tsx";
import { Shield } from "./cost.tsx";
import { figure } from "./sum.tsx";
import type { Numbers, Would } from "./would.ts";

type InPlayProps = Parameters<typeof InPlay>[0];

/** A place that takes what is held. `over`: let go now, it goes there; `strong`: that place matters more than another just now. */
export type Takes = { readonly over: boolean; readonly strong: boolean };

/** Where what is held goes, let go on this place: that place or, for a card that is for one foe, him; null where it is not taken, and goes home. */
export type HeldTo = (target: string | null) => string | null;
/** How each place is marked, by its name (a `data-drop`): null for one that does not take what is held. `over`: the place it is over now; `matters`: whether a place that takes it matters more than another. */
export const marksOf = (held: HeldTo, over: string | null, matters: (place: string) => boolean) => (place: string): Takes | null => (held(place) === place ? { over: held(over) === place, strong: matters(place) } : null);

/** What a mark is told by: the place's name, and whether it is the one, and one that matters more. */
export const takesAttrs = (place: string, t: Takes) => ({ "data-takes": place, ...(t.over ? { "data-takes-over": "" } : {}), ...(t.strong ? { "data-takes-strong": "" } : {}) });

/** The line, and how thick it is, in px: round a place that takes it, and round the one it goes to. */
const LINE = { desk: { can: 2, goes: 5 }, phone: { can: 1.5, goes: 3.5 } } as const;
const lineOf = (t: Takes, phone: boolean): { readonly ink: string; readonly px: number } => ({ ink: t.strong ? "var(--game-spin)" : "var(--game-bone)", px: LINE[phone ? "phone" : "desk"][t.over ? "goes" : "can"] });
/** A hair of ink at both its sides: bone is not seen on a pale place without. */
const HAIR = "0 0 0 1px var(--game-ink), inset 0 0 0 1px var(--game-ink)";

/** The edge of the mark. */
export function takesEdge(t: Takes, phone = false): CSSProperties {
  const { ink, px } = lineOf(t, phone);
  return { border: `${px}px solid ${ink}`, boxShadow: HAIR };
}

/** The same round the plate of one it can go on, whose ring at his feet may lie under what is held. */
export function takesPlate(t: Takes): CSSProperties {
  const { ink, px } = lineOf(t, false);
  return { outline: `${px}px solid ${ink}`, outlineOffset: 2 };
}

/** A foe's or a thing's: a ring on the ground at its feet, `wide` px. */
export function TakesRing(props: { readonly place: string; readonly at: Point; readonly wide: number; readonly takes: Takes; readonly phone?: boolean }) {
  const { at, wide } = props;
  return <span aria-hidden="true" {...takesAttrs(props.place, props.takes)} style={{ position: "absolute", left: at.x - wide / 2, top: at.y - wide / 4, width: wide, height: wide / 2, borderRadius: "50%", boxSizing: "border-box", pointerEvents: "none", zIndex: "var(--z-live)", ...takesEdge(props.takes, props.phone) }} />;
}

/** A place a card is to lie in: an edge round it. `style`: where it is. */
export function TakesSlot(props: { readonly place: string; readonly takes: Takes; readonly style: CSSProperties; readonly phone?: boolean }) {
  return <span aria-hidden="true" {...takesAttrs(props.place, props.takes)} style={{ boxSizing: "border-box", borderRadius: 5, pointerEvents: "none", ...takesEdge(props.takes, props.phone), ...props.style }} />;
}

/**
 * Whether a card matters more than another where it goes: it takes the last of her energy, the multiplier goes up by it, or
 * with it a landing does the place's trick, or puts somebody down, that did not before; or it puts one down itself. Read off the engine's own numbers.
 */
export function cardMatters(would: Would | null): boolean {
  if (would === null) return false;
  const { now, then } = would;
  if (then.energy === 0 && now.energy !== 0) return true;
  if (Object.keys(now.foes).some((uid) => then.foes[uid] === undefined)) return true;
  if (typeof then.line.times === "number" && typeof now.line.times === "number" && then.line.times > now.line.times) return true;
  if (then.spot?.does === true && now.spot?.does !== true) return true;
  return Object.entries(then.ends).some(([key, end]) => {
    const was = now.ends[key];
    return end !== UNSURE && end.down === true && (was === undefined || (was !== UNSURE && was.down !== true));
  });
}

/** Whether a place matters more for the card held: by what the card does there. The Wood Chipper does nothing of it, and gives the same for any card. */
export const placeMatters = (place: string, onEach: ReadonlyMap<string, Would>, onHer: Would | null): boolean => place !== DROP.chipper && cardMatters(onEach.get(place) ?? onHer);

/** Whether a landing matters more than another: it puts somebody down, or does the place's trick. */
export const landingMatters = (end: End): boolean => end.wins || end.trick !== undefined || end.took.some(outOf);

/** How large a card for one of them is over him, of its own size, and one for the Wood Chipper over that: whole, it lay over all of him, or of the machine, and over the mark at the feet. */
const OVER_HIM = 0.56;
export const sizeOver = (onEach: ReadonlyMap<string, Would>, feeds: boolean) => (held: DragState): HeldSize | null => (held.over !== null && held.from === ZONE.hand && (onEach.has(held.over) || (feeds && held.over === DROP.chipper)) ? { w: held.w * OVER_HIM, h: held.h * OVER_HIM } : null);

/** What a card carried comes to where it is let go, on the card itself: a sign and its number for each that changes; of one that lands her line itself, what that takes of them. `large`: how much larger to write it, on a card drawn small. */
export function CarriedSays(props: { readonly now: Numbers; readonly then: Numbers; readonly strong: boolean; readonly phone: boolean; readonly large?: number }): ReactNode {
  const { now, then, phone, large = 1 } = props;
  const takes = Object.entries(now.foes).reduce((sum, [uid, was]) => {
    const is = then.foes[uid];
    return sum + (was === UNSURE || was.hp === UNSURE || is === UNSURE || is?.hp === UNSURE ? 0 : Math.max(0, was.hp - (is?.hp ?? 0)));
  }, 0);
  const says = [
    ...(takes > 0 ? [{ sign: "line", n: takes }] as const : then.line.total === now.line.total ? [] : [{ sign: "line", n: then.line.total }] as const),
    ...(then.block === now.block ? [] : [{ sign: "block", n: then.block }] as const),
  ];
  if (says.length === 0) return null;
  return (
    <span className="display" data-carried-says="" style={{ position: "absolute", right: phone ? -4 : -10, top: phone ? -8 : -14, display: "flex", alignItems: "center", gap: phone ? 5 : 10, padding: phone ? "1px 5px" : "3px 10px", background: "var(--ink)", color: "var(--paper)", border: `2px solid ${props.strong ? "var(--game-spin)" : "var(--game-bone)"}`, fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", lineHeight: 1, whiteSpace: "nowrap", zIndex: 3, ...(large === 1 ? {} : { transform: `scale(${large})`, transformOrigin: "100% 0" }) }}>
      {says.map(({ sign, n }) => {
        const text = n === UNSURE ? "?" : figure(n);
        return (
          <span key={sign} data-comes-to={`${sign}:${text}`} style={{ display: "inline-flex", alignItems: "center", gap: phone ? 2 : 4 }}>
            {sign === "block" ? <Shield h={phone ? 20 : 32} says={text} /> : <><Glyph name={sign} size={phone ? 14 : 24} />{text}</>}
          </span>
        );
      })}
    </span>
  );
}

/** How far over a finger what it carries hangs, so that it is seen. */
const OVER_FINGER = 16;
/** Something large taken up as something small (her line, whose strips lie together as they are carried): its middle at the mouse, or over the finger. */
export function takenAs(by: Lifts, { w, h }: { readonly w: number; readonly h: number }): Rect {
  const p = designPoint(by.clientX, by.clientY);
  return { x: p.x - w / 2, y: p.y - (by.pointerType === "mouse" ? h / 2 : h + OVER_FINGER), w, h };
}

/** Lies in its place already, and is not there yet. */
export const NOT_YET: CSSProperties = { opacity: 0.62, filter: "saturate(0.6)" };
/** The Styles in play with the one held among them already, pale until it is over what takes it (ui/InPlay.tsx `laid`). */
export const styleLies = (style: CardFace | null, onHer: Takes | null, phone = false): Pick<InPlayProps, "laid"> =>
  style === null || onHer === null ? {} : { laid: { face: style, look: onHer.over ? {} : NOT_YET, mark: <TakesSlot place={ZONE.inPlay} takes={onHer} phone={phone} style={{ position: "absolute", inset: phone ? -3 : -5 }} /> } };

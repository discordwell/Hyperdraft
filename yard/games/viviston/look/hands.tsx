// Her hands, up behind her back in a row, and what is in each of them: any page on which she holds something out has them from here (asked for so, 2026-12-23).
// The page says what she holds and where (`row.ts`); the words over it are its own.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Cuff, Reach, Spot } from "../client/fight/arms-types.ts";
import { bear, calm, her, under } from "../client/her-layer.tsx";
import type { Painted, Pose } from "../client/hold-hand.ts";
import { highOf, laidOn, onPage, otherHand, takenBy, turned } from "../client/hold-hand.ts";
import { ease, mixed } from "../client/move/flights.ts";
import { pace } from "../client/move/pace.ts";
import { body } from "../client/ship.ts";
import { between, elbowOf, feetOf, hangs, pointsTo, postBy, reachesFrom, sideOf } from "./crane.ts";
import { STRIP, wristIn } from "./cuff.ts";
import { FLANK } from "./flank.ts";
import { PLAIN, holds as handPicture } from "./holds.ts";
import type { Sized } from "./row.ts";
import { NEAR } from "./row.ts";
import type { InPicture } from "./slim.ts";
import { slimOf } from "./slim.ts";
import { FEET } from "./stand.ts";
import { useThere } from "./there.ts";

/** One thing that she holds. */
export type InHand = {
  readonly id: string;
  /** Its middle and its size, in the page's own pixels. */
  readonly thing: Sized;
  /** The arm that has it, counted from her stern; null: she has not that many. */
  readonly arm: number | null;
  /** The picture of her hand with this very thing in it (`parts.ts`). Null: `looks` lies between the thumb and the fingers of a hand. */
  readonly whole: { readonly hand: Painted; readonly src: string } | null;
  readonly looks: ReactNode;
  /** The find it is, if it is one: some have a place where a hand takes them. */
  readonly find: string | null;
  /** So much larger than its place it is drawn. */
  readonly more?: number;
  /** How large it is and the hand that has it, 1 as the others: it grows and shrinks from its wrist up. `breathes`: a little more and a little less, slowly. */
  readonly grows?: number;
  readonly breathes?: boolean;
  /** So much larger it can become: that stands behind it, faintly. Only for a picture of its own (`whole`). */
  readonly becomes?: number;
  /** Where it is as it comes, on the screen, and how large beside its size on the page; without it, down behind her. */
  readonly from?: () => (Spot & { readonly s: number }) | null;
  /** Nothing stands beyond it towards her bow: her hand comes to it from there. */
  readonly outer?: true;
  /** It lies in a hand along her back. */
  readonly waits?: boolean;
  /** How large a dot of the picture of its hand is, in the page's own pixels: whoever gives it says where everything of it is, and `thing` is where the middle of the thing is. Without it, as `thing` is high. */
  readonly dot?: number;
  /** How far it leans, 0 upright, as a clock goes; without it, a little to where its arm comes from. */
  readonly leans?: number;
  /** It is only there to be looked at beside the others: always quieter than they. */
  readonly quiet?: true;
};
/** How much quieter than the one that is pointed at (`NEAR`) the others are: 1 is as quiet as while one is pulled. */
const QUIET = 0.83, STILL = 0.95;

/** Where what leaves her hands goes: null: away over her back. `s`: it is put down there, and is so large then. */
type Off = { readonly to: (Spot & { readonly s?: number }) | null };
/** What leaves her hands goes on by itself: to her mouth, back into its cubicle, or away over her back. */
function goesOff(el: HTMLElement, at: Seat, to: Off["to"], w: number, h: number, nth: number): void {
  const k = pace();
  if (k === 0 || document.hidden) return;
  const { front } = under(), by = (p: Spot, s: number, turn: number): string => `translate(${p.x - w / 2}px, ${p.y - h / 2}px) scale(${s}) rotate(${turn}deg)`, away = nth % 2 === 0 ? 1 : -1;
  front.append(el);
  const end = to ?? { x: at.x + away * innerWidth * 0.05, y: at.y - innerHeight * 0.2 };
  el.animate([{ transform: by(at, at.s, 0), opacity: 1 }, { opacity: to === null ? 0.7 : 1, offset: to?.s === undefined ? 0.55 : 0.8 }, { transform: by(end, to === null ? 0.72 * at.s : (to.s ?? 0.16), away * (to === null ? 26 : to.s === undefined ? 12 : 0)), opacity: 0 }], { duration: (to === null ? 900 : 480) * k, easing: to === null ? "cubic-bezier(.3,.1,.6,1)" : "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** Where a thing is, and how large beside its size on the page. */
type Seat = Spot & { readonly s: number };
/** So long a hand takes to bring something out of her, ms as drawn; and where it is after so much of that, 0 to 1: first straight up, for there her bays are open, and then over to its place (asked for so, 2026-12-23). */
const LIFTS = 700;
const rises = (from: Seat, to: Seat, u: number): Seat => ({ x: mixed(from.x, to.x, ease(Math.max(0, (u - 0.3) / 0.7))), y: mixed(from.y, to.y, ease(Math.min(1, u / 0.85))), s: mixed(from.s, to.s, ease(u)) });
/** A hand that keeps what it has goes down behind her with it. */
function sinks(el: HTMLElement, by: number): void {
  const k = pace(), at = el.style.transform || "translate(0, 0)";
  if (k === 0 || document.hidden) return;
  under().hold.append(el);
  el.style.cssText += ";position:absolute;left:0;top:0;transform-origin:0 0;max-width:none";
  el.animate([{ transform: at, opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: `translate(0, ${by}px) ${at}`, opacity: 0 }], { duration: 520 * k, easing: "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** What one of her arms has; an arm of -1 is one she has not. */
type Hold = { readonly arm: number; readonly has: readonly [InHand, ...InHand[]] };
function holdsOf(things: readonly InHand[], arms: number): readonly Hold[] {
  // A hand with nothing in it stays out of sight here (asked for so, 2026-12-23).
  const all = Array.from({ length: arms }, (_, arm) => arm).flatMap((arm): Hold[] => { const [first, ...more] = things.filter((t) => t.arm === arm); return first === undefined ? [] : [{ arm, has: [first, ...more] }]; }), waits = ({ has: [t] }: Hold): boolean => t.waits === true;
  // The arm of what waits lies behind the arms that hold something up.
  return [...all.filter(waits), ...all.filter((x) => !waits(x)), ...things.filter((t) => t.arm === null).map((t): Hold => ({ arm: -1, has: [t] }))];
}
/** How large the picture of a hand is; one that is very long is smaller, or its wrist would hang down into her. */
const sizeOf = (t: InHand, hand: Painted): number => t.dot ?? (t.thing.h * 1.5) / Math.max(highOf(hand), hand.wrist.y);
/** How far beneath its place its thing is then: what is long in its picture stands lower, clear of the words over it. */
const downOf = (t: InHand, hand: Painted, size: number): number => (t.whole === null || t.dot !== undefined ? 0 : Math.max(0, hand.pinch.y * size - 0.57 * t.thing.h));
/** So far beyond the end of the picture the arm turns into it, in halves of the wrist. */
const ROUND = 1.8;
/** The hands with a forearm as slender as her arms; what has none yet is not there yet (asked for so, 2026-12-23). */
function useSlim(things: readonly InHand[]): { readonly things: readonly InHand[]; readonly plain: InPicture } {
  useThere([PLAIN, ...things.flatMap((t) => (t.whole === null ? [] : [t.whole]))]);
  const plain = slimOf(PLAIN); return { plain: plain ?? PLAIN, things: things.flatMap((t) => { const whole = t.whole === null ? null : slimOf(t.whole); return t.whole === null ? (plain === null ? [] : [t]) : whole === null ? [] : [{ ...t, whole }]; }) };
}
/** How far a hand lies over that has something waiting; and so far, in the page's pixels, two arms leave her apart from one another at least. */
const LIES = 1.36, APART = 62;
/** Whether its picture is seen from its other side: the hand that has a thing by its far end, or by the one that is over the hinder half of her. */
const isOther = (t: InHand, box: Pick<DesignBox, "size">): boolean => t.whole === null && (t.outer === true || otherHand(t.find, t.thing.x < box.size.w * 0.545));
/** So many posts stand between her open bays; an arm stands on one of them, on her tail or on her brow, and nowhere else is there anything of her that hides its foot (asked for so, 2026-12-23). */
const POSTS = FLANK.bays?.roots.above.length ?? 0;
/** So many arms of hers can hold something up at most. */
export const STANDS = POSTS === 0 ? Infinity : POSTS + 2;
/** How an arm stood in the last picture. */
type Stood = { /** What it held, and whether that was seen from its other side: it stays so. */ readonly of: string; readonly other: boolean; readonly turn: number; readonly grows: number; /** Where it is to leave her. */ readonly stands: number; readonly side: 1 | -1; readonly dim: number };

/**
 * Her hands and what is in them: sixty times a second, and none of it through the page. The hands are painted ones, laid behind and before the thing, and the arms go over into them (`cuff.ts`).
 * They come up behind her, so that her ribs, her racks and her mouth stay free; of the one that is pulled the forearm, the hand and the thing are before her (asked for so, 2026-12-23).
 */
export function Hands({ things, arms, box, root, near = null, lifted = null, before: goes = true, at, leaves, also, dims = 1 }: {
  readonly things: readonly InHand[];
  /** How many arms of hers there are for them, along her back. */
  readonly arms: number;
  readonly box: Pick<DesignBox, "size" | "scale" | "offset">;
  /** The page's own element, in which `data-find` with its id is what is pressed for a thing: it goes with the thing. */
  readonly root: { readonly current: HTMLElement | null };
  /** The one that is pointed at: it stands a little larger, and the others are quieter. */
  readonly near?: string | null;
  /** How much of that quiet there is, 0 to 1: where many stand together it is one picture still. */
  readonly dims?: number;
  /** The one that is pulled, and where it is then, on the screen. */
  readonly lifted?: string | null;
  readonly at?: { readonly current: Spot };
  /** It is on its way over her, and so before her. One that was only pressed is still held up behind her: before her the end of its forearm would be seen (asked for so, 2026-12-23). */
  readonly before?: boolean;
  /** What becomes of one that is not there any more, asked as it goes: null: nothing here; `to`: it flies there, and is put down there if that says how large it is then; or, with null, away over her back. A hand that is one picture with it goes down behind her. */
  readonly leaves?: (id: string) => Off | null;
  /** Other arms of hers beside these, `t` in seconds. One whose hand lies on her (`on.is` "wound") is before her, the others behind her. */
  readonly also?: (t: number) => readonly Reach[];
}): ReactNode {
  const [hosts, put] = useState<readonly [HTMLElement, HTMLElement] | null>(null);
  // What was let go stays before her until it is back.
  const [out, bring] = useState<string | null>(null);
  if (lifted !== null && goes && out !== lifted) bring(lifted);
  const slim = useSlim(things), holds = holdsOf(slim.things, arms), told = useRef({ holds, plain: slim.plain, box, lifted, near, out, leaves, also, quiets: dims });
  told.current = { holds, plain: slim.plain, box, lifted, near, out, leaves, also, quiets: dims };
  useEffect(() => {
    const layer = (): HTMLDivElement => Object.assign(document.createElement("div"), { className: "hf-hold-layer" }), [back, behindHer, lone, fore, beforeHer] = [layer(), layer(), layer(), layer(), layer()];
    // The arm of what is pulled comes up behind her, but before the other hands.
    under().hold.append(back, behindHer, lone);
    under().front.append(fore, beforeHer);
    // No hand is seen without its arm: until both can be drawn there is none (2026-12-23).
    for (const x of [behindHer, beforeHer]) x.style.visibility = "hidden";
    put([behindHer, beforeHer]);
    const behind = body.arms(back), alone = body.arms(lone), before = body.arms(fore), still = calm(), seats = new Map<string, Seat>(), brought = new Map<string, { readonly from: Seat; readonly t: number }>(), stood = new Map<number, Stood>(), pictures = new Map<string, HTMLElement>(), sizes = new Map<string, InHand>();
    let size = "", frame = 0, last = 0, folded = false, empty = true, bent: Spot | null = null;
    /** On which side of the arm that carries each of the others stands clear of it. */
    const clears = new Map<number, 1 | -1>();
    /** So far another hand leans away from where that arm bends (asked for so, 2026-12-23). */
    const clear = (arm: number, x: number, k: number): number => { if (bent === null) return 0; const off = x - bent.x, was = clears.get(arm), way = was !== undefined && Math.abs(off) < 60 * k ? was : off < 0 ? -1 : 1; clears.set(arm, way); return way * 105 * k * Math.exp(-((off / (210 * k)) ** 2)); };
    /** What is not in her hands any more goes its way: a part that she builds in has one of its own (`move/arrive.tsx`). */
    const lets = (now: ReadonlySet<string>): void => {
      let nth = 0;
      for (const [id, img] of pictures) {
        if (now.has(id)) continue;
        const spot = sizes.get(id), seat = seats.get(id), goes = told.current.leaves?.(id) ?? null, k = told.current.box.scale;
        pictures.delete(id); seats.delete(id); sizes.delete(id);
        if (spot === undefined || seat === undefined || goes === null) continue;
        if (spot.whole !== null) sinks(img, spot.thing.h * 1.6 * k);
        else goesOff(img, seat, goes.to, spot.thing.w * k, spot.thing.h * k, nth++);
      }
    };
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
      if (ship == null || bow == null || stern == null) return;
      if (behind.there?.() === false || alone.there?.() === false || before.there?.() === false) return;
      if (!folded) { bear({ hang: false }); folded = true; for (const x of [behindHer, beforeHer]) x.style.visibility = ""; }
      const [w, h] = [innerWidth, innerHeight], { holds, plain, box, lifted, near, out, also, quiets } = told.current, k = box.scale, dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (size !== `${w}x${h}`) { size = `${w}x${h}`; for (const a of [behind, alone, before]) a.size(w, h, Math.min(2, devicePixelRatio)); }
      const share = (quick: number): number => (still ? 1 : 1 - Math.exp(-dt * quick)), backAt = (x: number): Spot => ship.under(x) ?? stern;
      lets(new Set(holds.flatMap((x) => x.has.map((q) => q.id))));
      for (const arm of stood.keys()) if (!holds.some((x) => x.arm === arm)) stood.delete(arm);
      // From the stem of her tail to her brow, nearer to that than in a fight, for no other arm needs to go there. By the table of her body, for between the two a place of an arm is a post.
      const { wounds, bays, w: wide } = FLANK, dot = (bow.x - stern.x) / (wounds[0]!.x - wounds[4]!.x), astern = bays === undefined ? (ship.place("arm:0/1000")?.x ?? stern.x) : stern.x + (FEET.back.from * wide - wounds[4]!.x) * dot, brow = bays === undefined ? (ship.place("arm:999/1000")?.x ?? bow.x) : stern.x + (FEET.back.to * wide - wounds[4]!.x) * dot, along = { from: astern, to: brow + 0.11 * (brow - astern) }, posts = POSTS === 0 ? [] : [along.from, ...Array.from({ length: POSTS }, (_, i) => ship.place(`arm:${i}/${POSTS}`)?.x ?? stern.x), along.to], feet = feetOf(holds.map(({ has: [t] }) => { const { hand } = t.whole ?? plain, other = isOther(t, box), size = sizeOf(t, hand) * k, at = { x: t.thing.x * k + box.offset.x + (t.whole === null ? (other ? 0.3 : -0.3) * t.thing.w * k : 0), y: t.thing.y * k + box.offset.y + downOf(t, hand, size / k) * k }, turn = t.waits === true ? (other ? -LIES : LIES) : (t.leans ?? 0), wrist = onPage({ hand, at, turn, size, other }, hand.wrist); return { wrist, turn, back: backAt(wrist.x).y }; }), { ...along, apart: APART * k, posts });
      const drawn = holds.flatMap(({ arm, has }, i): (Reach & { readonly cuff: Cuff; readonly before: boolean })[] => {
        const [mine] = has, { whole } = mine, { hand } = whole ?? plain, up = mine.id === lifted, fronted = mine.id === out, host = fronted ? beforeHer : behindHer;
        const was = stood.get(arm), other = was?.of === mine.id ? was.other : isOther(mine, box), dot = sizeOf(mine, hand), size = dot * k, down = downOf(mine, hand, dot), long = Math.hypot(hand.wrist.x - hand.pinch.x, hand.wrist.y - hand.pinch.y) * size, own = feet[i]!, /* none comes up before the doors beside it stand */ waits = !still && was === undefined && ship.grown?.(own) === 0, all = [...host.querySelectorAll<HTMLImageElement>(`[data-hand="${arm}"] > img`)], imgs = all.filter((el) => el.dataset["ghost"] === undefined);
        const seen = host.querySelector<HTMLElement>(`[data-hand="${arm}"]`); if (seen !== null) seen.style.visibility = waits ? "hidden" : ""; if (waits) return [];
        let g: Spot = { x: 0, y: 0 }, over = 0;
        has.forEach((q, j) => {
          const wants = (q.grows ?? 1) * (q.id === near && lifted === null ? NEAR : 1) * (q.breathes === true && !still ? 1 + 0.05 * Math.sin(t / 900 + i) : 1), home = { x: q.thing.x * k + box.offset.x + (lifted === null || fronted || q.waits === true ? 0 : clear(arm, q.thing.x * k + box.offset.x, k)), y: q.thing.y * k + box.offset.y - (wants - 1) * long + (j === 0 ? down : 0) * k + (still ? 0 : Math.sin(t / 1150 + i * 1.7) * 3.2 * k) }, had = seats.get(q.id);
          // It comes up from behind her in the hand that has it.
          const comes = had === undefined && !still && pace() > 0 ? (q.from?.() ?? null) : null; if (comes !== null) brought.set(q.id, { from: comes, t }); if (up) brought.delete(q.id);
          const lift = brought.get(q.id), u = lift === undefined ? 1 : (t - lift.t) / (LIFTS * pace()); if (!(u < 1)) brought.delete(q.id);
          const from: Seat = still ? { ...home, s: wants } : had ?? { x: home.x, y: home.y + 190 * k, s: 0.8 }, to = up && at !== undefined ? at.current : home, a = share(up ? 26 : 9);
          const p: Seat = lift !== undefined && u < 1 ? rises(lift.from, { ...home, s: wants }, u) : { x: from.x + (to.x - from.x) * a, y: from.y + (to.y - from.y) * a, s: from.s + (wants - from.s) * share(9) };
          seats.set(q.id, p); sizes.set(q.id, q);
          if (fronted && !up && Math.hypot(p.x - home.x, p.y - home.y) < 24 * k) bring(null);
          if (j === 0 && fronted) over = hangs(p, { back: backAt(p.x).y, long, home: home.y, k });
          const img = host.querySelector<HTMLElement>(`[data-find="${q.id}"]`), page = root.current?.querySelector<HTMLElement>(`[data-find="${q.id}"]`), pic = img?.querySelector("img") ?? null;
          if (page != null) page.style.transform = `translate(${((p.x - q.thing.x * k - box.offset.x) / k).toFixed(1)}px, ${((p.y - q.thing.y * k - box.offset.y) / k).toFixed(1)}px)`;
          if (whole !== null) { if (imgs[0] !== undefined) pictures.set(q.id, imgs[0]); g = p; return; }
          // Where it is taken: at its side by a hand that stands up, at its upper edge by one that hangs, and what lies along her back at its end.
          const stands = q.waits === true ? [other ? 0.84 : 0.16, 0.56] as const : takenBy(q.find, pic, other), taken = between({ x: stands[0], y: stands[1] }, { x: 0.5 + (0.5 - stands[0]) * 0.4, y: 0.45 }, over), [bw, bh] = [q.thing.w * k, q.thing.h * k], fits = pic === null || pic.naturalWidth === 0 ? 0 : Math.min(bw / pic.naturalWidth, bh / pic.naturalHeight), fit = fits === 0 || pic === null ? { w: bw, h: bh } : { w: pic.naturalWidth * fits, h: pic.naturalHeight * fits }, more = q.more ?? 1;
          const lean = (still ? 0 : Math.sin(t / 1700 + i * 2.3) * 0.028) + (was === undefined || !fronted ? 0 : 0.2 * Math.sin(was.turn)), [c, s] = [Math.cos(lean), Math.sin(lean)], [ox, oy] = [(taken.x - 0.5) * fit.w * more * p.s, (taken.y - 0.5) * fit.h * more * p.s];
          if (img != null) { pictures.set(q.id, img); img.style.transform = `translate(${(p.x - bw / 2).toFixed(1)}px, ${(p.y - bh / 2).toFixed(1)}px) scale(${p.s.toFixed(3)}) rotate(${lean.toFixed(4)}rad)`; }
          if (j === 0) g = { x: p.x + ox * c - oy * s, y: p.y + ox * s + oy * c };
        });
        if (arm < 0) return [];
        const large = size * (seats.get(mine.id)?.s ?? 1);
        const pulled = reachesFrom({ own, at: g.x, was: was?.side, over, k, ...along }), side = fronted ? pulled.side : sideOf(g.x, own, was?.side, k), wants = !fronted ? own : posts.length > 0 ? postBy(pulled.grows, posts.filter((x) => !feet.some((q, j) => j !== i && q === x)), was?.stands) : pulled.grows, grows = was === undefined || still ? wants : was.grows + (wants - was.grows) * share(9), spot = { x: grows, y: backAt(grows).y }, sway = still ? 0 : 0.045 * Math.sin(t / 1900 + i * 2.1);
        // It leans the way its arm comes; one that waits lies along her back.
        const stands = sway + (mine.waits === true ? (other ? -LIES : LIES) : mine.leans !== undefined && over === 0 ? mine.leans : 0.6 * Math.max(-0.9, Math.min(0.9, Math.atan2(g.x - spot.x, 1.5 * Math.max(1, spot.y + 130 * k - g.y))))), to = pointsTo(stands, g.x, spot.x, side, over, k), turn = was === undefined || still ? to : turned(was.turn, to, share(fronted ? 13 : 7)), dims = quiets * (lifted !== null ? (up ? 0 : 1) : mine.quiet === true ? STILL : near !== null && !has.some((q) => q.id === near) ? QUIET : 0), dim = was === undefined || still ? dims : was.dim + (dims - was.dim) * share(14);
        stood.set(arm, { of: mine.id, other, turn, grows, stands: wants, side, dim });
        const pose: Pose = { hand, at: g, turn, size: large, other };
        for (const el of imgs) el.style.transform = laidOn(pose);
        const wristAt = onPage(pose, hand.wrist), much = mine.becomes ?? 1;
        for (const el of all) if (el.dataset["ghost"] !== undefined) el.style.transform = laidOn({ ...pose, size: large * much, at: between(wristAt, g, much) });
        const cuff = imgs[0] === undefined ? null : wristIn(imgs[0], hand);
        if (cuff === null) return [];
        const begins = onPage(pose, cuff.begins), ends = onPage(pose, cuff.whole), half = [cuff.begins.half * large, cuff.whole.half * large] as const, far = Math.max(1, Math.hypot(ends.x - begins.x, ends.y - begins.y)), [x, y] = [(ends.x - begins.x) / far, (ends.y - begins.y) / far];
        // Deep behind her back, where it is not seen how it begins.
        const base = { x: spot.x, y: spot.y + (mine.waits === true ? 24 : 60) * k }, wrist = { x: begins.x - x * ROUND * half[0], y: begins.y - y * ROUND * half[0] };
        const bends = elbowOf({ root: base, wrist, x, y, back: backAt(wrist.x).y, over, rise: /* on a phone it stays under the words */ Math.min(125, 0.19 * box.size.h) * k }), /* behind her it never comes out under her */ elbow = over > 0 ? bends : { x: bends.x, y: Math.min(bends.y, backAt(bends.x).y + 2.5 * half[0]) };
        if (fronted) bent = over > 0.3 ? elbow : null;
        return [{ id: `h${arm}`, looks: "plain", metal: false, root: base, palm: begins, on: null, size: half[0] * 1.7, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, before: fronted, cuff: { begins, whole: ends, half, elbow, shade: { of: cuff.strip, x: STRIP / 2, mid: cuff.whole.x, half: cuff.whole.half * (other ? -1 : 1) }, past: false, dim } }];
      });
      const more = also?.(t / 1000) ?? [], onHer = more.filter((a) => a.on?.is === "wound"), over = drawn.filter((a) => a.before);
      behind.draw([...more.filter((a) => !onHer.includes(a)), ...drawn.filter((a) => !a.before)], t / 1000, still);
      if (over.length + onHer.length > 0 || !empty) { alone.draw(over, t / 1000, still); before.draw([...onHer, ...over.map((a) => ({ ...a, cuff: { ...a.cuff, past: true } }))], t / 1000, still); }
      empty = over.length + onHer.length === 0;
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); lets(new Set()); for (const a of [behind, alone, before]) a.dispose(); for (const x of [back, behindHer, lone, fore, beforeHer]) x.remove(); bear({ hang: true }); };
  }, [arms]);
  if (hosts === null) return null;
  const isNear = ({ has }: Hold): boolean => has.some((t) => t.id === out);
  return hosts.map((host, i) => createPortal(holds.filter((x) => isNear(x) === (i === 1)).map(({ arm, has }) => {
    const { whole } = has[0], lit = has.some((t) => t.id === lifted), quiet = lifted === null && (has[0].quiet === true || (near !== null && !has.some((t) => t.id === near)));
    return (
      <span key={has[0].id} data-hand={arm} className="hf-hold-hand" {...(whole === null ? {} : { "data-whole": "" })} {...(lit ? { "data-lit": "" } : lifted !== null ? { "data-off": "" } : quiet ? { "data-quiet": "" } : {})} style={{ "--dims": has[0].quiet === true ? STILL / QUIET : dims } as CSSProperties}>
        {arm >= 0 && whole !== null && has[0].becomes !== undefined && <img data-ghost="" src={whole.src} alt="" decoding="sync" />}
        {arm >= 0 && <img src={(whole ?? slim.plain).src} alt="" decoding="sync" />}
        {has.map((t) => <span key={t.id} data-find={t.id} className="hf-hold-seen" {...(lifted === t.id ? { "data-lit": "" } : {})} style={{ width: t.thing.w * box.scale, height: t.thing.h * box.scale, "--more": t.more ?? 1, /* until it has its place */ transform: "translate(-999px, -999px)" } as CSSProperties}>{whole === null && t.looks}</span>)}
        {arm >= 0 && whole === null && <img src={handPicture(true)} alt="" decoding="sync" />}
      </span>
    );
  }), host, String(i)));
}

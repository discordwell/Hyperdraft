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
import { pace } from "../client/move/pace.ts";
import { body } from "../client/ship.ts";
import { between, elbowOf, growsAt, hangs, pointsTo, sideOf } from "./crane.ts";
import { STRIP, wristIn } from "./cuff.ts";
import { HOLD, PALM, SHUT, holds as handPicture } from "./holds.ts";
import type { Sized } from "./row.ts";
import { NEAR, rootAt } from "./row.ts";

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
  /** It is somebody, and stands in her open palm; `looks` is as large as `thing` then. */
  readonly palm?: true;
  /** How large that palm is, and whether they lie before it: they hold on to it and do not stand in it. */
  readonly size?: number;
  readonly before?: boolean;
  /** Its fingertips lie on the lower edge of a painting that ends in the dark, and the painting gets smaller than the hand (asked for so, 2026-12-23). */
  readonly grasps?: true;
  /** It has the page to itself: it is there at once and lies still. Her hand comes out to it when it is brought to her (asked for so, 2026-12-23). */
  readonly scene?: true;
  /** Taken: the palm closes on them, and they go to this spot on the screen and into it. */
  readonly shuts?: Spot;
  /** So much larger than its place it is drawn. */
  readonly more?: number;
  /** How large it is and the hand that has it, 1 as the others: it grows and shrinks from its wrist up. `breathes`: a little more and a little less, slowly. */
  readonly grows?: number;
  readonly breathes?: boolean;
  /** So much larger it can become: that stands behind it, faintly. Only for a picture of its own (`whole`). */
  readonly becomes?: number;
  /** It lies in a hand along her back. */
  readonly waits?: boolean;
  /** It stands in a row behind the others. */
  readonly far?: boolean;
  /** It is what all of this is about: it is never quieter than it is. */
  readonly bright?: boolean;
};
/** How much quieter than the one that is pointed at (`NEAR`) the others are: 1 is as quiet as while one is pulled. */
const QUIET = 0.5;

/** What leaves her hands goes on by itself: to her mouth, or away over her back. */
function goesOff(el: HTMLElement, at: Seat, to: Spot | null, w: number, h: number, nth: number): void {
  const k = pace();
  if (k === 0 || document.hidden) return;
  const { front } = under(), by = (p: Spot, s: number, turn: number): string => `translate(${p.x - w / 2}px, ${p.y - h / 2}px) scale(${s}) rotate(${turn}deg)`, away = nth % 2 === 0 ? 1 : -1;
  front.append(el);
  const end = to ?? { x: at.x + away * innerWidth * 0.05, y: at.y - innerHeight * 0.2 };
  el.animate([{ transform: by(at, at.s, 0), opacity: 1 }, { opacity: to === null ? 0.7 : 1, offset: 0.55 }, { transform: by(end, to === null ? 0.72 * at.s : 0.16, away * (to === null ? 26 : 12)), opacity: 0 }], { duration: (to === null ? 900 : 480) * k, easing: to === null ? "cubic-bezier(.3,.1,.6,1)" : "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** Where a thing is, and how large beside its size on the page. */
type Seat = Spot & { readonly s: number };
/** A hand that keeps what it has goes down behind her with it. */
function sinks(el: HTMLElement, by: number): void {
  const k = pace(), at = el.style.transform || "translate(0, 0)";
  if (k === 0 || document.hidden) return;
  under().hold.append(el);
  el.style.cssText += ";position:absolute;left:0;top:0;transform-origin:0 0;max-width:none";
  el.animate([{ transform: at, opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: `translate(0, ${by}px) ${at}`, opacity: 0 }], { duration: 520 * k, easing: "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** What had the page to itself goes out where it is. */
function fades(el: HTMLElement): void {
  const k = pace(); if (k === 0 || document.hidden) return;
  under().hold.append(el); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320 * k, fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** The open hand closed: a fist on the same wrist. */
const closed = (open: Pose): Pose => ({ ...open, hand: SHUT.hand, at: onPage(open, open.hand.wrist), turn: open.turn + ((open.other ? 1 : -1) * Math.PI) / 2, size: (open.size * open.hand.half) / SHUT.hand.half });
/** What one of her arms has; an arm of -1 is one she has not. */
type Hold = { readonly arm: number; readonly has: readonly [InHand, ...InHand[]] };
const holdsOf = (things: readonly InHand[], arms: number): readonly Hold[] => [
  // A hand with nothing in it stays out of sight here (asked for so, 2026-12-23).
  ...Array.from({ length: arms }, (_, arm) => arm).flatMap((arm): Hold[] => { const [first, ...more] = things.filter((t) => t.arm === arm); return first === undefined ? [] : [{ arm, has: [first, ...more] }]; }),
  ...things.filter((t) => t.arm === null).map((t): Hold => ({ arm: -1, has: [t] })),
];
/** How large the picture of a hand is for how high the thing in it is. */
const sizeOf = (t: InHand, hand: Painted): number => (t.palm === true ? (t.size ?? 1) : t.whole !== null ? (t.thing.h * 1.5) / highOf(hand) : t.thing.h * (t.waits === true ? 0.0025 : 0.0019));
/** What is long in its picture stands lower, clear of the words over it. */
const sinksBy = (t: InHand): number => (t.whole === null ? 0 : Math.max(0, t.whole.hand.pinch.y * sizeOf(t, t.whole.hand) - 0.57 * t.thing.h));
/** How an arm stood in the last picture. */
type Stood = { readonly turn: number; readonly grows: number; readonly side: 1 | -1; readonly dim: number; /** So much of the way from her back to what it takes the hand is out. */ readonly comes: number };

/**
 * Her hands and what is in them: sixty times a second, and none of it through the page. The hands are painted ones, laid behind and before the thing, and the arms go over into them (`cuff.ts`).
 * They come up behind her, so that her ribs, her racks and her mouth stay free; of the one that is pulled the forearm, the hand and the thing are before her (asked for so, 2026-12-23).
 */
export function Hands({ things, arms, box, root, near = null, lifted = null, at, leaves, also, dims = 1 }: {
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
  /** What becomes of one that is not there any more, asked as it goes: null: nothing here; `to`: it flies there, or, with null, away over her back. A hand that is one picture with it goes down behind her. */
  readonly leaves?: (id: string) => { readonly to: Spot | null } | null;
  /** Other arms of hers beside these, `t` in seconds. One whose hand lies on her (`on.is` "wound") is before her, the others behind her. */
  readonly also?: (t: number) => readonly Reach[];
}): ReactNode {
  const [hosts, put] = useState<readonly [HTMLElement, HTMLElement] | null>(null);
  // What was let go stays before her until it is back.
  const [out, bring] = useState<string | null>(null);
  if (lifted !== null && out !== lifted) bring(lifted);
  const holds = holdsOf(things, arms), told = useRef({ holds, box, lifted, near, out, leaves, also, quiets: dims });
  told.current = { holds, box, lifted, near, out, leaves, also, quiets: dims };
  useEffect(() => {
    const layer = (): HTMLDivElement => Object.assign(document.createElement("div"), { className: "hf-hold-layer" }), [back, behindHer, lone, fore, beforeHer] = [layer(), layer(), layer(), layer(), layer()];
    // The arm of what is pulled comes up behind her, but before the other hands.
    under().hold.append(back, behindHer, lone);
    under().front.append(fore, beforeHer);
    // No hand is seen without its arm: until both can be drawn there is none (2026-12-23).
    for (const x of [behindHer, beforeHer]) x.style.visibility = "hidden";
    put([behindHer, beforeHer]);
    const behind = body.arms(back), alone = body.arms(lone), before = body.arms(fore), still = calm(), seats = new Map<string, Seat>(), stood = new Map<number, Stood>(), pictures = new Map<string, HTMLElement>(), sizes = new Map<string, InHand>();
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
        // The hand that somebody stood in goes down with them, or, where they were set down, without them.
        if (spot.scene === true && goes.to === null) fades(img);
        else if (spot.palm === true) {
          const who = goes.to === null ? null : img.querySelector<HTMLElement>("[data-find]"); if (who !== null) goesOff(who, seat, goes.to, spot.thing.w * k, spot.thing.h * k, nth++); sinks(img, spot.thing.h * 1.5 * k);
        }
        else if (spot.whole !== null) sinks(img, spot.thing.h * 1.6 * k);
        else goesOff(img, seat, goes.to, spot.thing.w * k, spot.thing.h * k, nth++);
      }
    };
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
      if (ship == null || bow == null || stern == null) return;
      if (behind.there?.() === false || alone.there?.() === false || before.there?.() === false) return;
      if (!folded) { bear({ hang: false }); folded = true; for (const x of [behindHer, beforeHer]) x.style.visibility = ""; }
      const [w, h] = [innerWidth, innerHeight], { holds, box, lifted, near, out, also, quiets } = told.current, k = box.scale, dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (size !== `${w}x${h}`) { size = `${w}x${h}`; for (const a of [behind, alone, before]) a.size(w, h, Math.min(2, devicePixelRatio)); }
      const share = (quick: number): number => (still ? 1 : 1 - Math.exp(-dt * quick)), backAt = (x: number): Spot => ship.under(x) ?? stern;
      lets(new Set(holds.flatMap((x) => x.has.map((q) => q.id))));
      for (const arm of stood.keys()) if (!holds.some((x) => x.arm === arm)) stood.delete(arm);
      const drawn = holds.flatMap(({ arm, has }, i): (Reach & { readonly cuff: Cuff; readonly before: boolean })[] => {
        const [mine] = has, { whole } = mine, hand = whole?.hand ?? (mine.palm === true ? PALM.hand : HOLD), up = mine.id === lifted, fronted = mine.id === out, host = fronted ? beforeHer : behindHer, other = mine.palm === true ? (mine.scene === true ? stern.x > w * 0.5 : mine.thing.x > box.size.w * 0.55) : whole === null && otherHand(mine.find, mine.thing.x < box.size.w * 0.545);
        const size = sizeOf(mine, hand) * k, long = Math.hypot(hand.wrist.x - hand.pinch.x, hand.wrist.y - hand.pinch.y) * size, was = stood.get(arm), own = stern.x + (bow.x - stern.x) * rootAt(Math.max(0, arm), arms), all = [...host.querySelectorAll<HTMLImageElement>(`[data-hand="${arm}"] > img`)], imgs = all.filter((el) => el.dataset["ghost"] === undefined && el.dataset["shut"] === undefined), fist = all.find((el) => el.dataset["shut"] !== undefined);
        let g: Spot = { x: 0, y: 0 }, over = 0;
        has.forEach((q, j) => {
          const wants = q.shuts !== undefined ? 0.12 : /* somebody is brought down to her a little smaller */ (q.palm === true && up ? 0.86 : 1) * (q.grows ?? 1) * (q.id === near && lifted === null ? NEAR : 1) * (q.breathes === true && !still ? 1 + 0.05 * Math.sin(t / 900 + i) : 1), home = { x: q.thing.x * k + box.offset.x + (lifted === null || fronted || q.waits === true ? 0 : clear(arm, q.thing.x * k + box.offset.x, k)), y: q.thing.y * k + box.offset.y - (wants - 1) * long + sinksBy(q) * k + (still || q.scene === true ? 0 : Math.sin(t / 1150 + i * 1.7) * 3.2 * k) }, had = seats.get(q.id);
          // It comes up from behind her in the hand that has it.
          const from: Seat = still || (q.scene === true && had === undefined) ? { ...home, s: wants } : had ?? { x: home.x, y: home.y + 190 * k, s: 0.8 }, to = q.shuts !== undefined ? q.shuts : up && at !== undefined ? /* somebody is held by the feet: the hand is where it is pulled, and they stand over it */ { x: at.current.x, y: at.current.y - (q.palm === true ? 0.465 * wants * q.thing.h * k : 0) } : home, a = share(up ? 26 : 9);
          const p: Seat = { x: from.x + (to.x - from.x) * a, y: from.y + (to.y - from.y) * a, s: from.s + (wants - from.s) * share(q.shuts !== undefined ? 5 : 9) };
          seats.set(q.id, p); sizes.set(q.id, q);
          if (fronted && !up && Math.hypot(p.x - home.x, p.y - home.y) < 24 * k) bring(null);
          if (j === 0 && fronted) over = hangs(p, backAt(p.x).y, long);
          const img = host.querySelector<HTMLElement>(`[data-find="${q.id}"]`), page = root.current?.querySelector<HTMLElement>(`[data-find="${q.id}"]`), pic = img?.querySelector("img") ?? null;
          if (page != null) page.style.transform = `translate(${((p.x - q.thing.x * k - box.offset.x) / k).toFixed(1)}px, ${((p.y - q.thing.y * k - box.offset.y) / k).toFixed(1)}px)`;
          if (whole !== null) { if (imgs[0] !== undefined) pictures.set(q.id, imgs[0]); g = p; return; }
          // Where it is taken: at its side by a hand that stands up, at its upper edge by one that hangs, and what lies along her back at its end.
          const stands = q.palm === true ? (q.grasps === true ? [0.5, 1.05] as const : [0.5, 0.95] as const) : q.waits === true ? [other ? 0.84 : 0.16, 0.56] as const : takenBy(q.find, pic, other), taken = between({ x: stands[0], y: stands[1] }, q.palm === true ? { x: stands[0], y: stands[1] } : { x: 0.5 + (0.5 - stands[0]) * 0.4, y: 0.45 }, over), [bw, bh] = [q.thing.w * k, q.thing.h * k], fits = pic === null || pic.naturalWidth === 0 ? 0 : Math.min(bw / pic.naturalWidth, bh / pic.naturalHeight), fit = fits === 0 || pic === null ? { w: bw, h: bh } : { w: pic.naturalWidth * fits, h: pic.naturalHeight * fits }, more = q.more ?? 1;
          const lean = q.palm === true ? 0 : (still ? 0 : Math.sin(t / 1700 + i * 2.3) * 0.028) + (was === undefined || !fronted ? 0 : 0.2 * Math.sin(was.turn)), [c, s] = [Math.cos(lean), Math.sin(lean)], [ox, oy] = [(taken.x - 0.5) * fit.w * more * p.s, (taken.y - 0.5) * fit.h * more * p.s];
          if (img != null && q.scene === true && had === undefined && !still) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480 * pace(), easing: "ease-out" });
          if (img != null) { pictures.set(q.id, q.palm === true ? (img.parentElement ?? img) : img); img.style.transform = `translate(${(p.x - bw / 2).toFixed(1)}px, ${(p.y - bh / 2).toFixed(1)}px) scale(${p.s.toFixed(3)}) rotate(${lean.toFixed(4)}rad)`; }
          if (j === 0) g = { x: p.x + ox * c - oy * s, y: p.y + ox * s + oy * c };
        });
        if (arm < 0) return [];
        const comes = mine.scene !== true || still ? 1 : was === undefined ? 0.1 : was.comes + (1 - was.comes) * share(15); g = between({ x: own, y: backAt(own).y }, g, comes);
        const large = size * (mine.grasps === true || mine.shuts !== undefined ? Math.max(0.86, seats.get(mine.id)?.s ?? 1) : (seats.get(mine.id)?.s ?? 1));
        const side = mine.palm === true ? (other ? 1 : -1) : sideOf(g.x, own, was?.side, k), wants = fronted ? growsAt(own, /* an open palm lies out before its wrist */ mine.palm === true ? g.x - side * 0.8 * long * over : g.x, side, over, k) : own, grows = was === undefined || still ? wants : was.grows + (wants - was.grows) * share(9), spot = backAt(grows), sway = still ? 0 : 0.045 * Math.sin(t / 1900 + i * 2.1);
        // It leans the way its arm comes; one that waits lies along her back.
        const stands = sway + (mine.waits === true ? (other ? -1.36 : 1.36) : 0.6 * Math.max(-0.9, Math.min(0.9, Math.atan2(g.x - spot.x, 1.5 * Math.max(1, spot.y + 130 * k - g.y))))), to = mine.palm === true ? (other ? -1 : 1) * (PALM.level + (PALM.down - PALM.level) * over) + sway : pointsTo(stands, g.x, spot.x, side, over, k), turn = was === undefined || still ? to : turned(was.turn, to, share(fronted ? 13 : 7)), dims = mine.bright === true ? 0 : quiets * (lifted !== null ? (up ? 0 : 1) : near !== null && !has.some((q) => q.id === near) ? QUIET : 0), dim = was === undefined || still ? dims : was.dim + (dims - was.dim) * share(14);
        stood.set(arm, { turn, grows, side, dim, comes });
        const pose: Pose = { hand, at: g, turn, size: large, other };
        for (const el of imgs) el.style.transform = laidOn(pose);
        /* the arm goes over into the wrist that both have */ if (fist !== undefined) fist.style.transform = laidOn(closed(pose));
        const foot = onPage(pose, hand.wrist), much = mine.becomes ?? 1;
        for (const el of all) if (el.dataset["ghost"] !== undefined) el.style.transform = laidOn({ ...pose, size: large * much, at: between(foot, g, much) });
        const cuff = imgs[0] === undefined ? null : wristIn(imgs[0]);
        if (cuff === null) return [];
        const begins = onPage(pose, cuff.begins), ends = onPage(pose, cuff.whole), half = [cuff.begins.half * large, cuff.whole.half * large] as const, far = Math.max(1, Math.hypot(ends.x - begins.x, ends.y - begins.y)), [x, y] = [(ends.x - begins.x) / far, (ends.y - begins.y) / far];
        // Deep behind her back: where it begins is never seen.
        const base = { x: spot.x, y: spot.y + (mine.waits === true ? 24 : 60) * k }, wrist = { x: begins.x - x * 1.8 * half[0], y: begins.y - y * 1.8 * half[0] };
        const bends = elbowOf({ root: base, wrist, x, y, back: backAt(wrist.x).y, over, k }), /* behind her it never comes out under her */ elbow = over > 0 ? bends : { x: bends.x, y: Math.min(bends.y, backAt(bends.x).y + 2.5 * half[0]) };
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
    const { whole } = has[0], lit = has.some((t) => t.id === lifted), bright = has[0].bright === true, quiet = !bright && lifted === null && near !== null && !has.some((t) => t.id === near);
    return (
      <span key={has[0].id} data-hand={arm} className="hf-hold-hand" {...(whole === null ? {} : { "data-whole": "" })} {...(has[0].palm === true ? { "data-palm": "" } : {})} {...(has[0].shuts === undefined ? {} : { "data-shuts": "" })} {...(has[0].far === true ? { "data-far": "" } : {})} {...(lit ? { "data-lit": "" } : lifted !== null && !bright ? { "data-off": "" } : quiet ? { "data-quiet": "" } : {})} style={{ "--dims": dims } as CSSProperties}>
        {arm >= 0 && whole !== null && has[0].becomes !== undefined && <img data-ghost="" src={whole.src} alt="" decoding="sync" />}
        {arm >= 0 && has[0].palm !== true && <img src={whole?.src ?? handPicture(false)} alt="" decoding="sync" />}
        {arm >= 0 && has[0].before === true && <img src={PALM.src} alt="" decoding="sync" />}
        {has.map((t) => <span key={t.id} data-find={t.id} className="hf-hold-seen" {...(lifted === t.id ? { "data-lit": "" } : {})} style={{ width: t.thing.w * box.scale, height: t.thing.h * box.scale, "--more": t.more ?? 1 } as CSSProperties}>{whole === null && t.looks}</span>)}
        {arm >= 0 && whole === null && has[0].before !== true && <img src={has[0].palm === true ? /* its back is towards us: whoever stands in it is behind all of it */ PALM.src : handPicture(true)} alt="" decoding="sync" />}
        {arm >= 0 && has[0].palm === true && <img data-shut="" src={SHUT.src} alt="" decoding="sync" />}
      </span>
    );
  }), host, String(i)));
}

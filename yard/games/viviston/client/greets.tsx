// On the title her hands hang out of her as they do in a fight, and the nearest goes after the pointer (`greets.ts`).
// The arms are the fight's (`fight/arms.ts`), before her and under the page's words. They take no clicks.

import type { ReactNode } from "react";
import { useEffect } from "react";
import type { Arms, Reach, Spot } from "./fight/arms-types.ts";
import type { Clear, Room, Root, Said } from "./greets.ts";
import { Hands } from "./greets.ts";
import { afterHer, bear, calm as still, her, placeOf, under } from "./her-layer.tsx";
import { idle } from "./settled.ts";
import { pace as turning } from "./move/pace.ts";
import { body } from "./ship.ts";
import { sound } from "./sound/mouth.ts";
import { ahead } from "../ship-painted/ahead.ts";
import { pace } from "../ship/watch.ts";

/** What is the player's own, and what lies over the page. */
const THEIRS = 'button, a, input, [role="dialog"], [data-solid], [data-region^="drawer-"]';
/** So near to a button the hand goes home, in the window's pixels. */
const APART = 28;

const heard: Readonly<Record<Said, () => void>> = {
  reach: () => sound.arm({ gain: -14, rate: 1.25 }),
  shut: () => sound.closes(),
  open: () => sound.letGo({ gain: -9 }),
  turn: () => { sound.leaves({ gain: -9 }); sound.rack({ gain: -12, after: 1450 }); },
  beat: () => { void her()?.tell({ beats: true }); sound.groan({ gain: -10, after: 250 }); },
};

/** `long`: how long she is, in the window's pixels. `boxes`: how many racks she has. */
export function Greets({ arms: kinds, long, racks, phone }: { readonly arms: readonly string[]; readonly long: number; readonly racks: number; readonly phone: boolean }): ReactNode {
  useEffect(() => {
    const host = under().front, calm = still() || turning() === 0, k = long / 1624;
    const hands = new Hands(kinds.length, Math.random, (what) => heard[what]());
    // Beside a finger a hand has to be large enough to be seen.
    const large = Math.max(31 * k, 17);
    // On trial they lie along her back, as large as in a fight, and the nearest opens and goes after the pointer (asked for so, 2026-12-23).
    const rests = body.rests === true, sizes = rests ? { large, small: large } : { large }, FOLDED = 172 * k;
    // On a desk they stand over her back like cranes, as in the fight: how high a hand hangs, and how far beside it its arm leaves her (asked for so, 2026-12-23).
    const cranes = rests && !phone && body.stacks === true, high = cranes ? 0.078 * long : 0.1 * large, aside = cranes ? 0.0985 * long : FOLDED;
    // Made when she stands: what draws them holds the page up for as long as making half of her does (2026-12-23, measured).
    let arms: Arms | null = null;
    let room: Room = { k, ...sizes, above: [], below: [] }, pressable: readonly Clear[] = [], size = "", hung = "", frame = 0, last = 0, moved = -1e6, gone = false, folded = false;
    let at: { x: number; y: number } | null = null, down = false, seen = true, theirs = false;

    /** Where the page's words and buttons are: read when they may have changed, never while something moves. */
    const read = (): void => {
      const of = (css: string): Clear[] => [...document.querySelectorAll<HTMLElement>(css)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0).map(({ left, right, top, bottom }) => ({ left, right, top, bottom }));
      room = { k, ...sizes, above: of(".hf-name, .hf-hook, .hf-corner, .hf-keeps"), below: of(".hf-ways") }; pressable = of(".hf-ways, .hf-corner, .hf-keeps");
    };
    const beside = (x: number, y: number): boolean => pressable.some((c) => x > c.left - APART && x < c.right + APART && y > c.top - APART && y < c.bottom + APART);
    const move = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse" && !down) return;
      theirs = e.target instanceof Element && e.target.closest(THEIRS) !== null;
      at = { x: e.clientX, y: e.clientY }; moved = performance.now();
    };
    const press = (e: PointerEvent): void => {
      read();
      if (e.button !== 0 || !(e.target instanceof Element) || e.target.closest(THEIRS) !== null) return;
      at = { x: e.clientX, y: e.clientY }; down = true; seen = false; theirs = false; moved = performance.now();
    };
    const away = (): void => { at = null; };
    // However short a press is, one picture has it.
    const lift = (e: PointerEvent): void => { if (!down) return; const ends = (): void => { down = false; moved = performance.now(); if (e.pointerType !== "mouse") away(); }; if (seen) ends(); else then = ends; };
    let then: (() => void) | null = null;

    const roots: (Root | null)[] = kinds.map(() => null), seats = kinds.map((): number | null => null);
    const boxes = Array.from({ length: racks }, (_, i) => `box:${i}`);
    const where = (): { id: string; at: { x: number; y: number } }[] => boxes.flatMap((id) => { const p = placeOf(id); return p === null ? [] : [{ id, at: p }]; });
    /** Each has its own room on her back, from the bow on (asked for so, 2026-12-23). */
    const along = (i: number): number | undefined => { const bow = placeOf("rib:0")?.x, stern = placeOf("rib:4")?.x; return bow === undefined || stern === undefined ? undefined : stern + (bow - stern) * (0.1 + 1.12 * (kinds.length < 2 ? 0.5 : 1 - i / (kinds.length - 1))); };
    let drawn: readonly Reach[] = [];
    const told = { box: "", out: 0, roll: 0 };
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const ship = her();
      if (ship === null) return;
      // Told before she is seen: these are her arms here.
      if (!folded) { folded = true; bear({ hang: false }); if (rests) arms = body.arms(host); /* a few pictures, sent for with her own, and nothing to prepare */ else afterHer(() => { if (!gone) void ahead({ hands: ["plain"], foes: [] }).then(() => idle(() => { if (!gone) arms = body.arms(host); })); }); }
      if (ship.coming() || arms === null) return;
      const [w, h, dots] = [innerWidth, innerHeight, Math.min(pace.ratio(), 2)], as = `${w}x${h}x${dots}`;
      if (size !== as) { size = as; arms.size(w, h, dots); read(); }
      const dt = last === 0 ? 0 : Math.min(0.05, (t - last) / 1000); last = t;
      for (let i = 0; i < kinds.length; i++) {
        // Her back is open here: they stand on the posts between her bays, and not over a hole (asked for so, 2026-12-23).
        const post = cranes ? placeOf(`arm:${kinds.length - 1 - i}/${kinds.length}`) : null, seat = post !== null ? post.x + aside : rests ? along(i) : placeOf(`arm:${i}`)?.x; if (seat === undefined) continue;
        const x = (seats[i] = seats[i] === null ? seat : seats[i]! + (seat - seats[i]!) * 0.08), side = ship.under(rests ? x - aside : x), back = rests ? ship.under(x) : null; roots[i] = side === null ? null : { ...(back === null ? {} : { lies: { x, y: back.y - high } }), x: side.x, y: side.y, nx: side.nx, ny: side.ny, tone: side.tone };
      }
      const free = at !== null && !theirs && (down || !beside(at.x, at.y)) ? at : null;
      if (!calm) hands.step(t / 1000, dt, roots, room, { at: free, down, quiet: (performance.now() - moved) / 1000 }, where);
      // Where nothing is to move they hang there from the start, and are drawn once.
      else if (hung === as || roots.includes(null)) return;
      else { hung = as; for (let i = 0; i < 180; i++) hands.step(i / 60, 1 / 60, roots, room, { at: null, down: false, quiet: 0 }, where); }
      seen = true; then?.(); then = null;
      const it = hands.handled;
      if (it !== null) { Object.assign(told, it); void ship.tell({ handled: told }); } else if (told.box !== "") { void ship.tell({ handled: { box: told.box, out: 0, roll: 0 } }); told.box = ""; }
      const list: Reach[] = [];
      for (const q of hands.all) {
        const r = roots[q.i]; if (r == null || q.out <= 0) continue;
        const kind = kinds[q.i]!, px = hands.size(q, room);
        list.push({ id: `greet${q.i}`, looks: "plain", metal: false, ...(kind === "plain" ? {} : { arm: kind }), root: r, out: { x: r.nx, y: r.ny }, tone: r.tone, palm: { x: q.x, y: q.y }, on: q.on && (!rests || q.shut > 0.5) ? { x: q.onX, y: q.onY, r: px } : null, size: px, shut: q.shut, tremble: 0.3 * q.strain, tired: 0, limp: 0, lit: rests ? q.near : 0 });
      }
      // Whoever is nearest to us is drawn last.
      list.sort((a, b) => a.size - b.size);
      arms.draw(list, t / 1000, calm);
      drawn = list;
      pace.drew();
    };
    /** What was drawn last, as a picture that goes with the page's words, and with her: she shrinks onto the chart, and at their old size they hung loose over it (2026-12-23). The arms themselves are wanted at once by whoever comes next, and that may be a fight. */
    const fades = (): void => {
      const all = [...host.querySelectorAll("canvas")], from = all[0], last = document.createElement("canvas"), k = calm ? 0 : turning();
      if (from === undefined || arms === null || drawn.length === 0 || k === 0 || document.hidden) return;
      arms.draw(drawn, performance.now() / 1000, calm);
      last.width = from.width; last.height = from.height; last.className = "hff-arms"; for (const c of all) last.getContext("2d")?.drawImage(c, 0, 0);
      host.append(last);
      // Two places on her say how large she is now and where, against what she was in this picture.
      const ends = (): readonly [Spot, Spot] | null => { const a = placeOf("rib:0"), b = placeOf("rib:4"); return a === null || b === null ? null : [a, b]; }, was = ends();
      const along = (): void => {
        if (!last.isConnected) return;
        requestAnimationFrame(along);
        const now = ends(); if (was === null || now === null) return;
        const s = Math.hypot(now[1].x - now[0].x, now[1].y - now[0].y) / Math.max(1, Math.hypot(was[1].x - was[0].x, was[1].y - was[0].y));
        last.style.transform = `translate(${now[0].x - was[0].x * s}px, ${now[0].y - was[0].y * s}px) scale(${s})`;
      };
      last.style.transformOrigin = "0 0";
      along();
      last.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 * k, easing: "ease-in", fill: "forwards" }).finished.then(() => last.remove(), () => last.remove());
    };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", press, true); addEventListener("pointerup", lift, true); addEventListener("pointercancel", lift, true); document.documentElement.addEventListener("pointerleave", away);
    frame = requestAnimationFrame(draw);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move); removeEventListener("pointerdown", press, true); removeEventListener("pointerup", lift, true); removeEventListener("pointercancel", lift, true); document.documentElement.removeEventListener("pointerleave", away);
      if (told.box !== "") void her()?.tell({ handled: { box: told.box, out: 0, roll: 0 } });
      fades(); arms?.dispose(); bear({ hang: true });
    };
  }, [kinds.join(), long, racks, phone]);
  return null;
}

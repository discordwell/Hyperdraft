// The title: she lies there whole, and her cranes are at work. One of them at a time swings a container over and sets it down, her eye goes to it before it moves, the line of fire at her flukes breathes and the stars drift (asked for so, 2026-12-23).
// What is where is said by `look/work.ts`, the cranes are drawn by `look/cranes.ts`, and the containers that stand are her own. With less motion asked for nothing moves, and all is there.
import { type Painting, whenSharp } from "../look/softly.ts";
import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IN_BAY, cargoIn, cubiclesOf } from "../rules/cubicles.ts";
import { picture } from "../look/art.ts";
import { type Crane as Stands, cranes, EDGE, HER, JIBS, stance } from "../look/cranes.ts";
import { lasts } from "../look/doors.ts";
import { FLANK } from "../look/flank.ts";
import { box as drawn } from "../look/stow.ts";
import { type Crane, holdOf, inPainting, stoodIn, Works } from "../look/work.ts";
import { belongs, pictured, workEnds } from "./first/stands.ts";
import { bear, calm, her, under } from "./her-layer.tsx";
import { type Body, partsOf } from "./her.ts";
import { opening, pace } from "./move/pace.ts";
import { boxPaint, paintNumber } from "./racks.ts";
import { dealt } from "./shapes.ts";
import { sound } from "./sound/mouth.ts";
import { takesUp } from "./takes-up.ts";

const still = (): boolean => calm() || pace() === 0;
/** How long the cranes take to go down behind her back, and what one still has to its cubicle; the game comes as the last of her doors falls to, in ms (asked for so, 2026-12-23). */
const DOWN = 460, DROPS = 340, COMES = 1000 * lasts(true);
/** So far they go down, in dots of the painting, and so far under the line of her back they are out of sight. */
const DEEP = 250, BEHIND = 5;
/** The line of fire: where it is in the painting, and how far its light goes round it. */
const FIRE = { x: 4, y: 318, w: 220, h: 62, soft: 5 } as const;

/** Her line of fire alone, out of her own picture: what is nearly white of her flukes, and its light round it. */
async function fire(): Promise<HTMLCanvasElement> {
  const im = await picture(FLANK.picture), /* its file may be larger than its dots */ by = im.width / FLANK.w, { x, y, w, h, soft } = FIRE, line = Object.assign(document.createElement("canvas"), { width: w * 2, height: h * 2 }), g = line.getContext("2d", { willReadFrequently: true })!; g.drawImage(im, (x * HER.k + HER.x) * by, (y * HER.k + HER.y) * by, w * HER.k * by, h * HER.k * by, 0, 0, w * 2, h * 2);
  const dots = g.getImageData(0, 0, line.width, line.height); for (let i = 0; i < dots.data.length; i += 4) { const least = Math.min(dots.data[i]!, dots.data[i + 1]!, dots.data[i + 2]!); dots.data[i + 3] = (dots.data[i + 3]! * Math.min(1, Math.max(0, (least - 120) / 70))) | 0; } g.putImageData(dots, 0, 0);
  const lit = Object.assign(document.createElement("canvas"), { width: line.width, height: line.height }), l = lit.getContext("2d")!; l.filter = `blur(${soft * 2}px)`; l.drawImage(line, 0, 0); l.filter = "none"; l.globalAlpha = 0.7; l.drawImage(line, 0, 0); return lit;
}

/** `leaves`: this button is pressed, and all of it is put away. */
export function AtWork({ body, leaves }: { readonly body: Body; readonly leaves: HTMLElement | null }): ReactNode {
  const goes = useRef(leaves), takes = useRef<((button: HTMLElement) => () => void) | null>(null), taken = useRef<(() => void) | null>(null), again = useRef<(() => void) | null>(null); goes.current = leaves;
  const { racks, containers } = body, parts = useMemo(() => partsOf(body).filter((p) => p.seat !== undefined).length, [body]), many = Math.min(5, body.arms.length);
  useEffect(() => {
    // On a phone her sides are closed, and nothing of this is asked for there.
    if (FLANK.bays === undefined) return;
    const HERS = holdOf(FLANK.bays), BACK = FLANK.back.map(([x, y]) => inPainting({ x, y })), host = under().front, stops = still(), canvas = document.createElement("canvas"), g = canvas.getContext("2d")!; canvas.className = "hff-arms"; canvas.dataset["cranes"] = "coming"; host.append(canvas); const stand = belongs("cranes");
    const all = cargoIn(racks, parts, containers), own = all.slice(0, containers).filter((n) => HERS.cubicles[n] !== undefined), free = new Set(cubiclesOf(racks, parts).flatMap((c, n) => (c.is === "hers" && !own.includes(n) ? [n] : [])));
    // Fewer hands than posts stand spread along her, as they do in her picture.
    const works = new Works(HERS, own, free, dealt(`work ${racks} ${parts} ${containers}`), Array.from({ length: many }, (_, i) => Math.floor(((i + 0.5) * 5) / many)));
    const back = new Path2D(); back.moveTo(-400, -400); back.lineTo(-400, BACK[0]!.y + BEHIND); for (const p of BACK) back.lineTo(p.x, p.y + BEHIND); back.lineTo(2400, BACK.at(-1)!.y + BEHIND); back.lineTo(2400, -400); back.closePath();
    let frame = 0, last = 0, t = 0, gone = false, told: unknown = null, sees = "", laid = "", shown = "", left: number | null = null, falls: ReturnType<Works["drops"]> = new Map(), had: readonly Crane[] = [], boxes: readonly Painting[] = [], flame: HTMLCanvasElement | null = null, make: Awaited<ReturnType<typeof cranes>> | null = null, size = "", k = 0, ox = 0, oy = 0, d = 1;
    void Promise.all([cranes(), Promise.all([0, 1, 2, 3, 4, 5].map((n) => picture(`box-${n}`)))]).then(([it, those]) => { make = it; boxes = those; for (const im of those) whenSharp(im, () => { shown = ""; }); }, (e: unknown) => { console.warn("her cranes did not come", e); stand(); });
    if (!stops) void fire().then((it) => { if (gone) return; flame = it; it.className = "hf-fire"; host.append(it); laid = ""; }, () => undefined);
    /** Where she lies when nothing moves her, and how far she is from there now. */
    const lies = (): boolean => {
      const she = her(), a = she?.place("cubicle:0", true) ?? null, b = she?.place("cubicle:16", true) ?? null, now = she?.place("cubicle:0") ?? null; if (she === null || she.coming() || a === null || b === null || now === null) return false;
      const A = stoodIn(HERS, 0), B = stoodIn(HERS, 16); k = (a.x - b.x) / (A.x - B.x); ox = a.x - A.x * k; oy = a.y - A.y * k; d = Math.min(2, Math.max(1, devicePixelRatio));
      const as = `${innerWidth} ${innerHeight} ${d}`; if (size !== as) { size = as; canvas.width = Math.round(innerWidth * d); canvas.height = Math.round(innerHeight * d); shown = ""; }
      const at = `translate(${(now.x - a.x).toFixed(1)}px,${(now.y - a.y).toFixed(1)}px)`; if (canvas.style.transform !== at) { canvas.style.transform = at; if (flame !== null) flame.style.transform = at; }
      const lay = `${k.toFixed(4)} ${ox.toFixed(1)} ${oy.toFixed(1)}`; if (laid !== lay) { laid = lay; shown = ""; if (flame !== null) flame.style.cssText += `;left:${ox + FIRE.x * k}px;top:${oy + FIRE.y * k}px;width:${FIRE.w * k}px;height:${FIRE.h * k}px`; }
      return true;
    };
    const container = (n: number, x: number, y: number): void => { const paint = boxPaint(n, racks), room = Math.max(0, ...HERS.cubicles.filter((_, i) => i % 4 < 2 && Math.abs(HERS.cubicles[i]!.x - x) < 6).map((q) => (y + HERS.box.high / 2 - (q.y - q.high / 2)) / q.high)); drawn(g, { at: { x, y, ...HERS.box, deck: false }, picture: boxes[paintNumber(paint)] ?? boxes[0]!, paint, lit: 0, /* as deep as it is in, so much of the shade in there is on it */ shade: Math.min(1, room) }); };
    const draw = (now: number): void => {
      frame = requestAnimationFrame(draw); if (make === null || !lies()) return;
      const dt = last === 0 ? 0 : Math.min(0.1, (now - last) / 1000); last = now; /* she begins as her picture shows her */ if (!stops && left === null && !pictured()) t += dt;
      if (goes.current !== null && left === null && !stops) { left = now; falls = works.drops(); }
      const out = left === null ? 0 : now - left, { cranes: hands, did, sees: near } = left === null ? works.step(t) : { cranes: had, did: null, sees: null }; had = hands;
      // Her containers stand where the cranes have put them; the one in a hand is drawn here.
      const lands = falls.size === 0 || out >= DROPS; if (lands && works.elsewhere !== told) { told = works.elsewhere; void her()?.tell({ stands: works.elsewhere }); }
      if (did !== null) (did.what === "set" ? sound.rack : sound.leaves)({ gain: did.what === "set" ? -15 : -12, rate: 0.92 });
      const at = near === null ? "" : `${Math.round((ox + near.x * k) / 3)} ${Math.round((oy + near.y * k) / 3)}`; if (at !== sees) { sees = at; void her()?.tell({ sees: near === null ? null : { near: { x: ox + near.x * k, y: oy + near.y * k } } }); }
      // One that only leans is laid once and drawn as it leans, and all of it only when that can be seen.
      const all = hands.map(({ post, hand, kind }): Stands => ({ ...stance(post, hand), end: kind })), lean = hands.map((c) => Math.round(c.leans * 800) / 800), key = `${JSON.stringify([all.map((c) => [c.wrist.x, c.wrist.y, c.end]), lean])}${out}`; if (key === shown) return; shown = key;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); if (out > DOWN && lands) { canvas.dataset["cranes"] = "gone"; return; }
      g.setTransform(k * d, 0, 0, k * d, ox * d, oy * d); g.imageSmoothingQuality = "high"; const sinks = Math.min(1, out / DOWN) ** 2 * DEEP;
      g.save(); if (sinks > 0) { g.clip(back); g.translate(0, sinks); }
      all.forEach((c, i) => { const { box, post } = hands[i]!, foot = JIBS[post]!.post.y; g.save(); g.transform(1, 0, -lean[i]!, 1, lean[i]! * foot, 0); make!.draw(g, [c], () => { if (left === null && box !== null) container(box, c.wrist.x, c.wrist.y + EDGE + HERS.box.high / 2); }); g.restore(); }); g.restore();
      if (!lands) hands.forEach(({ post, hand }) => { const f = falls.get(post); if (f === undefined) return; const u = out / DROPS, on = u * u, x = hand.x + (f.to.x - hand.x) * Math.min(1, u * 1.6), y = hand.y + (f.to.y - hand.y) * on; container(f.box, x, y + EDGE + HERS.box.high / 2); });
      canvas.dataset["cranes"] = "here"; stand(); if (flame !== null) flame.dataset["lit"] = "true";
    };
    // The free place of her lower row that is nearest to the button; where none is free it goes in behind what stands there.
    takes.current = (button) => {
      const none = (): void => undefined; if (make === null || !lies() || /* it is no container */ button.querySelector(".hf-steel") === null) return none; const lower = HERS.cubicles.flatMap((_, n) => (n % IN_BAY >= IN_BAY / 2 && cubiclesOf(racks, parts)[n]?.is === "hers" ? [n] : [])), open = lower.filter((n) => free.has(n)), { left: x, width } = button.getBoundingClientRect(), far = (n: number): number => Math.abs(ox + stoodIn(HERS, n).x * k - x - width / 2), n = (open.length > 0 ? open : lower).sort((a, b) => far(a) - far(b))[0]; if (n === undefined) return none;
      return takesUp(button, make, () => { const at = her()?.place(`cubicle:${n}`) ?? null; return at === null ? null : { x: at.x, y: at.y, wide: HERS.box.wide * k, high: HERS.box.high * k, k }; }, COMES);
    };
    again.current = () => void her()?.tell({ stands: works.elsewhere });
    frame = requestAnimationFrame(draw);
    return () => { gone = true; stand(); again.current = takes.current = null; cancelAnimationFrame(frame); canvas.remove(); flame?.remove(); void her()?.tell({ sees: null }); };
  }, [racks, containers, parts, many]);
  // As her doors begin to fall she would have every container in its own cubicle again: here they stay where they stand.
  useLayoutEffect(() => { if (leaves !== null) { again.current?.(); taken.current = takes.current?.(leaves) ?? null; } }, [leaves]);
  // Before the next page says how she is there: her doors do not rise again for it, and her containers are where they belong.
  useLayoutEffect(() => () => { taken.current?.(); workEnds(); void her()?.tell({ stands: {} }); /* she goes off to the page that comes, and her doors rise on the way (asked for so, 2026-12-24) */ bear({ open: true, swings: opening() > 0 ? "unheard" : false }); }, []);
  return null;
}

/** A few small stars, the same ones every time. They stay where they are, all but one, which goes on so slowly that it is seen at the second look; and none is as bright as her hands (asked for so, 2026-12-23). */
export function Stars(): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!, draw = (): void => { const w = innerWidth, h = innerHeight, d = Math.min(2, Math.max(1, devicePixelRatio)), r = dealt("stars"), g = c.getContext("2d")!; c.width = w * d; c.height = h * d; for (let i = 0; i < 84; i++) { const x = r() * w * d, y = r() * h * d, s = (0.55 + 0.7 * r() ** 3) * d * Math.max(1, w / 1500); g.fillStyle = `rgba(236,220,222,${(0.25 + 0.4 * r() ** 2).toFixed(2)})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } };
    draw(); addEventListener("resize", draw); return () => removeEventListener("resize", draw);
  }, []);
  return createPortal(<><canvas ref={ref} className="hf-stars" /><i className="hf-star" /></>, under().sheet);
}

/** The first press puts all of it away, and then the game comes; a second one, wherever it is, goes in at once (asked for so, 2026-12-23). */
export type Leaves = {
  /** Which of the ways on was pressed, from the press until the page is gone: it is lit, and she goes on working for as long as something of the next page is on its way (asked for so, 2026-12-24). */
  readonly pressed: string | null;
  /** Its button, once she puts all of it away. */
  readonly leaves: HTMLElement | null;
  /** `comes`: what the next page still needs; null, nothing. While her picture still stands for her nothing here moves, and the shell waits for that page, also for its script, with this button lit (asked for so, 2026-12-24). */
  go(control: string, by: HTMLElement, comes: () => Promise<unknown> | null, what: () => void): void;
};
export function useLeaves(there: boolean): Leaves {
  const [leaves, leave] = useState<HTMLElement | null>(null), waits = useRef<(() => void) | null>(null), [pressed, press] = useState<string | null>(null);
  useEffect(() => {
    if (leaves === null) return; const now = (): void => { const what = waits.current; waits.current = null; what?.(); }, late = setTimeout(now, COMES);
    // The press that began it is over by the next one.
    addEventListener("pointerdown", now, true); addEventListener("keydown", now, true); return () => { clearTimeout(late); removeEventListener("pointerdown", now, true); removeEventListener("keydown", now, true); };
  }, [leaves]);
  const goes = (by: HTMLElement, what: () => void): void => { if (!there || still() || pictured()) return what(); waits.current = what; leave(by); };
  return { pressed, leaves, go: (control, by, comes, what) => {
    if (pressed !== null) return; press(control);
    const its = pictured() ? null : comes(); if (its === null) goes(by, what); else void its.then(() => goes(by, what));
  } };
}

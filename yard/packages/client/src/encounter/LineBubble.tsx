// A line of story over the one who says it (rule 175; ui-v2 D16; encounter
// v2 2.6): the case's opening line, or the line of a beat as it opens, in
// italic serif on paper, at most 12 words (lint 20), the speaker's face at its
// head. It is never a turn: it shows until the next action, play goes on under
// it, and the log keeps it.
// Its tail ends at the speaker's face: Augie, a bystander, an enemy on the
// board or one still waiting; a voice with no figure speaks from the picture's
// left edge. It never covers anyone's face, a chip, the case band or a tab
// (screen look 1, defect 11: in a crowd Big Sal's line stood on his Goon's
// jaw, and the Ragman's tail ended on his own chip): over the head where that
// is clear, else beside the face on either side, else over the speaker's own
// chips with its tail run down beside them to the face. The chip rows it keeps
// clear of are measured on the page, an arrival's that a staged spend brings
// in among them (screen look 2, defect 2). The case band is a wall: rather than
// lie over what the case asks, the line slides down beside the one who says it.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { bottom, triangleMeetsRect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";
import type { Said } from "./said.ts";
import { along } from "./Along.tsx";
import { SILENCE, hushed, talk, turnsIn, waits } from "./said.ts";
import { useHook } from "./hook.ts";
import { CAST, ON_HIS_BACK_IN } from "../assets/cast.ts";
import type { Snapshot } from "../shared/app/store.ts";
import { stageOf } from "../shared/app/stage.ts";
import { SIGNS } from "../run/hub/note-place.ts";
import { sizesDown, useTextPx } from "../shared/theme/text.ts";
import { EnemyFace, PersonFace } from "../shared/ui/Face.tsx";
import type { StageReach } from "../stage/reach.ts";
import { stageReach } from "../stage/reach.ts";
import { wiki } from "../shared/wiki/store.ts";

type Line = Said;

/** The widest a bubble is at u = 1, and the gap between it and what it stands over. */
const MAX_W = 330;
const GAP = 10;
/** How large its words are at u = 1, at the normal size of the words. */
const WORDS = 18;
/** How far the tail's foot stays from the bubble's ends, and its half width there, at u = 1. */
const TAIL = 18;
const TAIL_W = 7;

/** Where the speaker's head is: x, the top of the head and the speaker's height as drawn, or null for a voice with no figure in the picture. */
/**
 * Whether the enemy `uid` on the board says the line: its kind, and, for a speaker named by a fixed cast (rule 146),
 * that cast, so Fritz Haller's line goes over Haller and not over the first Goon (core2-client-asks, B2).
 */
const saysIt = (m: EncounterModel, line: Pick<Line, "who">, uid: number): boolean => line.who.by === "enemy" && m.kindOf(uid) === line.who.enemy && (line.who.cast === undefined || m.castOf(uid) === line.who.cast);

/** Whether figure `e`, a bystander or a waiting enemy, says the line. */
const extraSays = (line: Pick<Line, "who">, e: EncounterModel["extras"][number]): boolean =>
  line.who.by === "person" ? e.kind === "person" && e.id === line.who.person : line.who.by === "enemy" && e.kind === "waiting" && e.id === line.who.enemy && (line.who.cast === undefined || e.cast === line.who.cast);

/** How tall each of Augie's poses stands against his idle (style B's finals, alpha box on the shared canvas). */
const POSE_TOP: Readonly<Record<string, number>> = { lens: 0.6, force: 0.82, hurt: 0.93 };

export function speakerHead(m: EncounterModel, line: Pick<Line, "who">): { readonly x: number; readonly top: number; readonly h: number } | null {
  const l = m.layout;
  if (line.who.by === "augie") {
    // On his back his head is a little over half his height behind where he would stand, near the floor (stage/app.ts).
    if (ON_HIS_BACK_IN.has(m.enc.case.id)) return { x: l.augie.feet.x - 0.53 * l.augie.height, top: l.augie.feet.y - 0.28 * l.augie.height, h: l.augie.height };
    // Where the stage draws it; until then where the layout and his pose put it.
    const at = m.augie.head;
    if (at !== undefined) return { ...at, h: l.augie.feet.y - at.top };
    // His head where his pose puts it: the crouch is lower than his idle (Act 2's The Hill Account, beat 3: the tail
    // stopped a head over his crouch, at his idle's face).
    const h = l.augie.height * (POSE_TOP[m.augie.pose] ?? 1);
    return { x: l.augie.feet.x, top: l.augie.feet.y - h, h };
  }
  const i = m.pv.enemies.findIndex((e) => saysIt(m, line, e.uid));
  if (i >= 0) return { x: l.enemyFeet[i]!.x, top: l.enemyFeet[i]!.y - l.enemyDrawn[i]!, h: l.enemyDrawn[i]! };
  const x = m.extras.find((e) => extraSays(line, e));
  return x === undefined ? null : { x: x.feet.x, top: x.box.y, h: x.box.h };
}

const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** A face as the bubble keeps clear of it: the head's middle and the top fifth and more of the figure (cap to jaw). */
export const faceBox = (x: number, top: number, h: number): Rect => ({ x: x - 0.17 * h, y: top, w: 0.34 * h, h: 0.24 * h });

/** An enemy's intent as the layout stands it, over his head. */
export const chipBox = (c: ChipSlot, u: number): Rect => ({ x: c.over - CHIP_HALF * u, y: c.foot - CHIP_H * u, w: 2 * CHIP_HALF * u, h: CHIP_H * u });

/** Where a line that is up stands, from the speaker's head on. */
export type Stood = { readonly dx: number; readonly dy: number; readonly w: number; readonly h: number; readonly tail: BubblePlace["tail"] };

/** So much less must lie under it, in square px, before a line that is up goes to another place. */
const HOPS = 3000;

/** Where a bubble `w` by `h` stands: its corner, and the point its tail ends at (the speaker's face), relative to the corner; no tail for a voice. */
export type BubblePlace = { readonly x: number; readonly y: number; readonly tail: { readonly from: number; readonly side: "bottom" | "left" | "right"; readonly to: { readonly x: number; readonly y: number } } | null };

/**
 * A voice with no figure in the picture speaks from its left edge, under the case band, moved right past whatever stands
 * there: the IN PLAY rail, the guide's panel, a chip row; where nowhere is clear, on as little of them as can be. Regression (Her Mark 4b, 2026-12-10): Dunne's shout from off
 * the rally's reverse shot stood on the rail and hid its IN PLAY label (contrast 2.8 to 1).
 */
export function voicePlace(width: number, u: number, top: number, w: number, h: number, blocks: readonly Rect[]): BubblePlace {
  const last = Math.max(8, width - 8 - w);
  const covers = (x: number): number => blocks.reduce((sum, b) => sum + Math.max(0, Math.min(x + w, b.x + b.w) - Math.max(x, b.x)) * Math.max(0, Math.min(top + h, b.y + b.h) - Math.max(top, b.y)), 0);
  const tried = [12 * u, ...blocks.map((b) => b.x + b.w + GAP * u).sort((a, b) => a - b)].filter((x) => x <= last);
  const x = tried.reduce((best, at) => (covers(at) < covers(best) ? at : best), Math.min(12 * u, last));
  return { x, y: top, tail: null };
}

/**
 * Over the speaker's head where that covers nothing, its tail short and straight down; else beside the face on either
 * side, or lower down the body; else over the speaker's own chips, its tail run down beside them to the cheek; else
 * wherever it covers least. Never above the run bar, never on the case band's panel or a tab (`walls`), nor on a chip row
 * (`blocks`); the page measures both, in design pixels. One that is up (`stood`) stays on his one side, and goes where he
 * goes. Regression (2026-12-25): as the row closed up the Mayor's line was on his other side from one picture to the next.
 */
export function bubblePlace(m: EncounterModel, line: Line, w: number, h: number, sceneChips: boolean, blocks: readonly Rect[] = [], walls: readonly Rect[] = [], stood: Stood | null = null): BubblePlace {
  const l = m.layout;
  const u = l.u;
  const head = speakerHead(m, line);
  // Beside the tabs and what he keeps it may stand as high as the file: `x`, where it begins.
  const ceiling = (x: number) => (l.phone === true || x + w > l.runBar.x ? bottom(l.runBar) : 0) + 6 * u;
  if (head === null) {
    // Under the band as it is drawn, which a step of many tiles makes taller than the layout's.
    const foot = Math.max(l.band.y + l.band.h, ...walls.filter((b) => b.y < l.band.y + l.band.h && b.x < 12 * u + w).map(bottom)) + 6 * u;
    // Nor on his health and on what the steps told him, which hang there. Regression (somebody new by thumb, 2026-12-25): Dunne's last
    // word at the rally lay on all three.
    return voicePlace(l.backdrop.w, u, foot, w, h, [...(sceneChips && blocks.length === 0 ? [l.scene] : []), ...blocks, ...walls, ...(l.health === undefined ? [] : [l.health])]);
  }
  const augieSays = line.who.by === "augie";
  const own = faceBox(head.x, head.top, head.h);
  const his = augieSays ? null : speakerHead(m, { who: { by: "augie" } });
  const faces: Rect[] = [
    // The detective's as he stands, and where his pose puts it as he gets down to it. Regression (seen on the first boss's
    // first turn, 2026-12-24): he crouches there, and Captain Royce's line lay over his whole head.
    ...(his === null ? [] : [l.augie.feet.y - l.augie.height, his.top].map((top) => faceBox(his.x, top, l.augie.height))),
    ...m.pv.enemies.flatMap((e, i) => (saysIt(m, line, e.uid) ? [] : [faceBox(l.enemyFeet[i]!.x, l.enemyFeet[i]!.y - l.enemyDrawn[i]!, l.enemyDrawn[i]!)])),
    ...m.extras.filter((e) => !extraSays(line, e)).map((e) => faceBox(e.feet.x, e.box.y, e.box.h)),
    own,
  ];
  // A chip row as the layout stands it, before the page has measured it (`measured`).
  // Everyone else's body, which a bubble covers only where nothing better is clear.
  const body = (x: number, top: number, bh: number): Rect => ({ x: x - 0.2 * bh, y: top, w: 0.4 * bh, h: bh });
  const bodies: Rect[] = [
    ...(augieSays ? [] : [body(l.augie.feet.x, l.augie.feet.y - l.augie.height, l.augie.height)]),
    ...m.pv.enemies.flatMap((e, i) => (saysIt(m, line, e.uid) ? [] : [body(l.enemyFeet[i]!.x, l.enemyFeet[i]!.y - l.enemyDrawn[i]!, l.enemyDrawn[i]!)])),
    ...m.extras.filter((e) => !extraSays(line, e)).map((e) => e.box),
  ];
  const mine = m.pv.enemies.findIndex((e) => saysIt(m, line, e.uid));
  // Everybody's health too. Regression (2026-12-24, looked for on a phone): the first boss's line lay on both bars of his side.
  const plates: Rect[] = [...l.enemyPlates, l.playerPlate, ...(l.health === undefined ? [] : [l.health])];
  const things: Rect[] = [...l.chips.map((c) => chipBox(c, u)), ...(sceneChips ? [l.scene] : []), ...blocks, ...walls, ...plates];
  // The chips over the speaker's head: an enemy's own row, else any row the page stands right over the head (a waiting
  // figure's tell: screen M3, the Peacoat's door chip), which a tail run straight down would cross.
  const myChips =
    mine >= 0 && l.chips[mine] !== undefined
      ? chipBox(l.chips[mine]!, u)
      : (things.find((c) => c.x < head.x && c.x + c.w > head.x && c.y + c.h <= head.top + 0.1 * head.h && c.y + c.h > head.top - 2 * h) ?? null);
  const clampX = (x: number) => Math.max(8, Math.min(l.backdrop.w - 8 - w, x));
  const area = (r: Rect, of: readonly Rect[]) => of.reduce((a, c) => a + (overlaps(r, c) ? (Math.min(r.x + r.w, c.x + c.w) - Math.max(r.x, c.x)) * (Math.min(r.y + r.h, c.y + c.h) - Math.max(r.y, c.y)) : 0), 0);
  // Whether the tail, the whole wedge from its foot on the bubble to the face, crosses a chip row, the band or a tab: a
  // tail through a chip reads as the line's (screen M3: the Peacoat's line over his tell, its tail through the door
  // chip to his face), and through a number it splits it (the maintainer, 2026-12-05: Talk terms staged in Big Sal's
  // office, the tail of Sal's line through his arrival chip, "12" read as "1 2"). Sampled along its middle with a
  // price per sample, the tail lost to a bubble that covered a body, and slipped between two digits.
  const tailCrosses = (p: BubblePlace): boolean => {
    const t = p.tail;
    if (t === null) return false;
    const wedge = tailWedge(t, w, h, u).map((q) => ({ x: p.x + q.x, y: p.y + q.y }));
    return things.some((c) => triangleMeetsRect(wedge, c));
  };
  const cost = (p: BubblePlace) => {
    const r = { x: p.x, y: p.y, w, h };
    // On the page before anything: over its top edge it cost less than on the rule's slip, and Captain Royce's first line
    // stood where nobody could read it (seen on small phones, 2026-12-25); then not under the run bar, whose buttons lie on
    // its words. Off the band always, and
    // no tail through a chip; then a face covered is worst, then a chip, then someone's body.
    return (p.y < 0 ? 1e15 : p.y < ceiling(p.x) ? 1e12 : 0) + area(r, walls) * 1e6 + (tailCrosses(p) ? 1e8 : 0) + area(r, faces) * 100 + area(r, things) + area(r, bodies) * 0.2;
  };
  const out: BubblePlace[] = [];
  // Over the head: centred, else slid along; lifted over whatever stands beside the speaker.
  const lowest = head.top - GAP * u - h;
  const ys = [lowest, ...[...faces, ...things].map((c) => c.y - 4 * u - h)].filter((y) => y >= ceiling(0) && y <= lowest).sort((a, b) => b - a);
  const centred = clampX(head.x - w / 2);
  const xs = [centred, ...[...faces, ...things].flatMap((c) => [clampX(c.x - 6 * u - w), clampX(c.x + c.w + 6 * u)])]
    .filter((x) => x <= head.x - TAIL * u && x + w >= head.x + TAIL * u)
    .sort((a, b) => Math.abs(a - centred) - Math.abs(b - centred));
  if (myChips === null || myChips.y + myChips.h <= head.top - h) for (const y of ys) for (const x of xs) if (y >= ceiling(x)) out.push({ x, y, tail: { from: head.x - x, side: "bottom", to: { x: head.x - x, y: head.top + 0.04 * head.h - y } } });
  // Beside the face, on Augie's side first, then the other: level with it, a little higher, or lower down the body.
  const faceY = head.top + 0.12 * head.h;
  for (const side of [-1, 1] as const) {
    const x = side < 0 ? head.x - 0.2 * head.h - w : head.x + 0.2 * head.h;
    if (x < 8 || x + w > l.backdrop.w - 8) continue;
    for (const k of [0, -0.06, -0.12, 0.08, 0.16, 0.26, 0.36, 0.46, 0.56, 0.66]) {
      const y = faceY - h / 2 + k * head.h;
      const to = { x: head.x + side * 0.1 * head.h - x, y: faceY - y };
      out.push({ x, y, tail: { from: Math.max(12 * u, Math.min(h - 12 * u, faceY - y)), side: side < 0 ? "right" : "left", to } });
    }
  }
  // Over the speaker's own chips: the tail runs down beside them to the cheek.
  if (myChips !== null) {
    const top = myChips.y - GAP * u - h;
    // The tail's foot beside the chips, or further out, so a row wider than the head is not cut at its corner.
    for (const [side, off] of [-1, 1].flatMap((sd) => [6, 46, 86].map((o) => [sd as -1 | 1, o] as const))) {
      const foot = side < 0 ? myChips.x - off * u : myChips.x + myChips.w + off * u;
      const cheek = { x: head.x + side * 0.1 * head.h, y: head.top + 0.17 * head.h };
      for (const x of [clampX(foot - w + TAIL * u + TAIL_W * u), clampX(foot - w / 2), clampX(foot - TAIL * u - TAIL_W * u)]) {
        if (foot < x + TAIL * u || foot > x + w - TAIL * u) continue;
        for (const y of [top, ...things.map((c) => c.y - 4 * u - h)].filter((yy) => yy <= top)) out.push({ x, y, tail: { from: foot - x, side: "bottom", to: { x: cheek.x - x, y: cheek.y - y } } });
      }
    }
  }
  if (out.length === 0) return { x: centred, y: Math.max(ceiling(centred), lowest), tail: { from: head.x - centred, side: "bottom", to: { x: head.x - centred, y: head.top - Math.max(ceiling(centred), lowest) } } };
  const best = out.reduce((best, p) => (cost(p) < cost(best) ? p : best));
  const still = stood === null || stood.w !== w || stood.h !== h ? null : { x: head.x + stood.dx, y: head.top + stood.dy, tail: stood.tail };
  return still !== null && still.x >= 0 && still.x + w <= l.backdrop.w && cost(still) < cost(best) + HOPS ? still : best;
}

/** How wide any other line's may be on a phone, the wider first: beside a boss on the smallest there is room only for the narrower. */
const PHONE_W: readonly number[] = [MAX_W, 270];
/** How wide the hook's bubble may be, at u = 1: in four rows as any line is, in three, or in two, which on a phone stand under the heads and over the numbers. */
const HOOK_W: readonly number[] = [MAX_W, 460, 520];
/** A bubble as it comes out drawn at most `max` wide, its words `px` high at u = 1. */
type Shape = { readonly px: number; readonly max: number; readonly w: number; readonly h: number };
/** How far a line that is put in a clear place keeps from what it must not touch, at u = 1. */
const CLEAR = 8;
/** How much further off, at u = 1, a place behind his back is than one before his face. */
const BEHIND = 60;
/** And one that is all over somebody's body than one over the bare picture. */
const OVER = 300;

/**
 * Where the run's hook stands (hook.ts), a line twice as long as any other, said while everything a case opens on is up,
 * its odd rule at its largest too: of the places clear of every text, sign, number, face and card, its tail as well, the
 * one nearest to his mouth, in whichever of `shapes` comes nearest. Where the smallest phones leave none, it may hide
 * another's face, and still nothing that is read. Null where there is none. `keep`: what the page draws that it stands on
 * none of. Regression (2026-12-24, seen on a phone at the Night Court): of the few places `bubblePlace`
 * tries none was clear, and it lay on the rule.
 */
export function clearPlace(m: EncounterModel, shapes: readonly Shape[], keep: readonly Rect[]): (BubblePlace & Shape) | null {
  const l = m.layout;
  const u = l.u;
  const head = speakerHead(m, { who: { by: "augie" } })!;
  const wide = (r: Rect): Rect => ({ x: r.x - CLEAR * u, y: r.y - CLEAR * u, w: r.w + 2 * CLEAR * u, h: r.h + 2 * CLEAR * u });
  const others = [...l.enemyFeet.map((f, i) => ({ x: f.x, top: f.y - l.enemyDrawn[i]!, h: l.enemyDrawn[i]! })), ...m.extras.map((e) => ({ x: e.feet.x, top: e.box.y, h: e.box.h }))];
  const faces = others.map((o) => faceBox(o.x, o.top, o.h));
  const things = [...keep, ...l.chips.map((c) => chipBox(c, u)), ...l.enemyPlates, l.playerPlate, ...(l.health === undefined ? [] : [l.health]), l.runBar, l.hand];
  const bodies = [...others, { x: head.x, top: l.augie.feet.y - l.augie.height, h: l.augie.height }].map((o): Rect => ({ x: o.x - 0.2 * o.h, y: o.top, w: 0.4 * o.h, h: o.h }));
  // His mouth, or the part of his face that is left under what hangs over it: on a phone the rule's slip may.
  const mouth = (x: number): number => things.filter((r) => x > r.x && x < r.x + r.w && r.y <= head.top + 0.12 * head.h).reduce((y, r) => Math.max(y, r.y + r.h + 1), head.top + 0.12 * head.h);
  const inside = (at: number, from: number, to: number): number => Math.max(from, Math.min(to, at));
  /** The tail from a bubble at `x`, `y` to his face; null from under his chin. */
  const tailAt = (x: number, y: number, { w, h }: Shape): NonNullable<BubblePlace["tail"]> | null => {
    if (y + h <= head.top - GAP * u && x < head.x + 0.2 * head.h && x + w > head.x - 0.2 * head.h) return { side: "bottom", from: inside(head.x - x, TAIL * u, w - TAIL * u), to: { x: head.x - x, y: head.top + 0.04 * head.h - y } };
    const side = x >= head.x + 0.2 * head.h ? "left" : x + w <= head.x - 0.2 * head.h ? "right" : null;
    if (side === null) return null;
    const tip = head.x + (side === "left" ? 0.1 : -0.1) * head.h;
    return { side, from: inside(mouth(tip) - y, 12 * u, h - 12 * u), to: { x: tip - x, y: mouth(tip) - y } };
  };
  const shared = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const step = 5 * u;
  const nearest = (faces: readonly Rect[]): (BubblePlace & Shape) | null => {
    const off = [...things.map(wide), ...faces, faceBox(head.x, head.top, head.h)];
    let best: { readonly at: BubblePlace & Shape; readonly far: number } | null = null;
    for (const s of shapes)
      for (let y = 6 * u; y + s.h <= Math.min(l.playerPlate.y, l.hand.y); y += step)
        for (let x = 8; x + s.w <= l.backdrop.w - 8; x += step) {
          const tail = tailAt(x, y, s);
          if (tail === null) continue;
          const r = { x, y, w: s.w, h: s.h };
          const foot = tail.side === "bottom" ? { x: tail.from, y: s.h } : { x: tail.side === "left" ? 0 : s.w, y: tail.from };
          const far = Math.hypot(tail.to.x - foot.x, tail.to.y - foot.y) + (tail.side === "right" ? BEHIND * u : 0) + (OVER * u * bodies.reduce((n, b) => n + shared(r, b), 0)) / (s.w * s.h);
          if ((best !== null && far >= best.far) || off.some((o) => overlaps(r, o))) continue;
          const wedge = tailWedge(tail, s.w, s.h, u).map((q) => ({ x: x + q.x, y: y + q.y }));
          if ([...things, ...faces].some((o) => triangleMeetsRect(wedge, o))) continue;
          best = { at: { x, y, tail, ...s }, far };
        }
    return best?.at ?? null;
  };
  return nearest(faces) ?? nearest([]);
}

/**
 * Where a line stands at the first of `shapes`, its words largest first, at which it is whole on the page and lies on no
 * text, sign or number; as the last where there is none. Regression (2026-12-24, seen on a phone with the largest words): a boss's line stood half off it.
 */
export function linePlace(m: EncounterModel, line: Line, shapes: readonly Shape[], sceneChips: boolean, drawn: Drawn | null, stood: Stood | null = null): BubblePlace & Shape {
  const l = m.layout;
  const things = [...(drawn === null ? [] : [...drawn.walls, ...drawn.blocks]), ...l.chips.map((c) => chipBox(c, l.u)), ...l.enemyPlates, l.playerPlate, ...(l.health === undefined ? [] : [l.health])];
  let at: (BubblePlace & Shape) | null = null;
  for (const s of [...shapes.filter((s) => s.w === stood?.w && s.h === stood.h), ...shapes]) {
    const p = (at = { ...bubblePlace(m, line, s.w, s.h, sceneChips, drawn?.blocks, drawn?.walls, stood), ...s });
    if (p.x >= 0 && p.y >= 0 && p.x + p.w <= l.backdrop.w && p.y + p.h <= l.hand.y && !things.some((r) => overlaps(p, r))) break;
  }
  return at!;
}

/** The tail's wedge in the bubble's frame: its foot's two corners on the bubble's edge and its point on the face. */
export function tailWedge(t: NonNullable<BubblePlace["tail"]>, w: number, h: number, u: number): readonly { readonly x: number; readonly y: number }[] {
  const k = TAIL_W * u;
  if (t.side === "bottom") return [{ x: t.from - k, y: h - 1 }, t.to, { x: t.from + k, y: h - 1 }];
  if (t.side === "right") return [{ x: w - 1, y: t.from - k }, t.to, { x: w - 1, y: t.from + k }];
  return [{ x: 1, y: t.from - k }, t.to, { x: 1, y: t.from + k }];
}

/** A chip row's half width at u = 1, as the bubble keeps clear of it. */
const CHIP_HALF = 58;

/** What the page draws that a bubble keeps off, in design pixels: `walls` it is never on, `blocks` on only where nothing else is left. */
type Drawn = { readonly walls: readonly Rect[]; readonly blocks: readonly Rect[]; /** The odd rule's slip, while it is out (Says.tsx). */ readonly rule?: Rect; /** Augie's head (`headDrawn`). */ readonly head?: EncounterModel["augie"]["head"] };

/**
 * What the page draws that a bubble stands on none of, in design pixels: the case band's panel and its tabs, and every
 * chip row on the stage as it is drawn, with what stands out of it (a rider):
 * the enemies', the room's, the tell's, and an arrival's that a staged spend brings in. Screen look 2, defect 2
 * (2026-12-04): Talk terms staged before any play stood Big Sal's arrival chip under his opening line, because the
 * line kept clear of the layout's enemy rows and the room's slot only, and an arrival's row is the plan's, not the
 * layout's. Measured, so a row of any kind added later is kept clear of too.
 */
function measured(): Drawn {
  // The guided cellar's panel too: it stands in the left margin, where the first case's speaker does (screen fix 3: it
  // covered Bridget's opening line).
  // The cards in play too, which stand under the band at the left where a voice speaks (voicePlace),
  // and the odd rule's slip under the band and the sign it folds into (Says.tsx), with what it is read beside: the
  // list of what the case pays with, and the next card where it lies face up (FaceUp.tsx), and the
  // name of somebody he meets for the first time.
  const walls = drawnAt("[data-band], [data-band] .enc-tab, [data-region=guide] > *, [data-region=in-play] > *, [data-region=says], [data-region=rule-sign], [data-region=pays], [data-found-step], [data-face-up] > *, [data-name-under]");
  const [rule] = drawnAt("[data-region=says][data-out]");
  return { walls, blocks: drawnAt(SIGNS, true), ...(rule === undefined ? {} : { rule }) };
}

/** Where the page draws everything the selector finds, in design pixels; `whole`: each with whatever stands out of it. */
export function drawnAt(selector: string, whole = false): Rect[] {
  const app = typeof document === "undefined" ? null : document.querySelector<HTMLElement>("[data-region=app]");
  if (app === null) return [];
  const a = app.getBoundingClientRect();
  const k = app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  return [...new Set(document.querySelectorAll(selector))].flatMap((e) => {
    const rs = [e, ...(whole ? e.querySelectorAll("*") : [])].map((x) => x.getBoundingClientRect()).filter((r) => !whole || (r.width > 0 && r.height > 0));
    if (rs.length === 0) return [];
    const x0 = Math.min(...rs.map((r) => r.left));
    const y0 = Math.min(...rs.map((r) => r.top));
    return [{ x: (x0 - a.left) / k, y: (y0 - a.top) / k, w: (Math.max(...rs.map((r) => r.right)) - x0) / k, h: (Math.max(...rs.map((r) => r.bottom)) - y0) / k }];
  });
}

/**
 * Augie's head where the stage draws him at rest, if that is far from where his pose puts it, so that a bubble already up
 * hops for nothing less; undefined too while the stage draws him nowhere near his place. Regression
 * (2026-12-24, seen at the barber's): his crouch had not come over the line yet, he stood there, and the tail of his line
 * ended on his belly, where the crouch has its face.
 */
export function headDrawn(m: EncounterModel, face: ReturnType<StageReach["face"]>): EncounterModel["augie"]["head"] {
  if (face === null || ON_HIS_BACK_IN.has(m.enc.case.id)) return undefined;
  const { feet, height } = m.layout.augie;
  // The face box begins 0.12 of his height behind the middle of his head (stage/app.ts `face`).
  const head = { x: Math.round(face.x + 0.12 * height), top: Math.round(face.y) };
  if (Math.abs(head.top - (feet.y - height * (POSE_TOP[m.augie.pose] ?? 1))) < 0.15 * height) return undefined;
  // On the way in the stage may still hold him where the last fight had him.
  return Math.abs(head.x - feet.x) < 0.4 * height && head.top > feet.y - 1.15 * height && head.top < feet.y - 0.4 * height ? head : undefined;
}

/**
 * A line the profile changes (rule 150, run-whole R2): after a death in Act 2, Strand's warning at the Bell names the Cut.
 * The engine says the first; the second is the profile's.
 */
const PROFILE_LINES: readonly { readonly by: string; readonly says: string; readonly act: number; readonly then: string }[] = [
  { by: "strand", says: "This is company business, Mr. Sloane. Go home.", act: 2, then: "This is company business, Mr. Sloane. Go home, and stay out of Number Nine." },
];
export function profileLine(line: { readonly who: Line["who"]; readonly says: string }, deaths: readonly { readonly act: number }[]): string {
  const swap = PROFILE_LINES.find((p) => line.who.by === "person" && line.who.person === p.by && line.says === p.says && deaths.some((d) => d.act === p.act));
  return swap?.then ?? line.says;
}

/** The time the fight has lain open to him, in ms: none passes while something he opened lies over it (Store.covered). */
function useOpenTime(): { readonly now: () => number; readonly passes: boolean } {
  const store = useStore();
  const is = (): boolean => store.covered();
  const covered = useSyncExternalStore((heard) => {
    const off = [store.subscribe(heard), wiki.subscribe(heard)];
    return () => off.forEach((o) => o());
  }, is, is);
  const lost = useRef<{ since: number | null; ms: number }>({ since: null, ms: 0 }).current;
  if (covered) lost.since ??= performance.now();
  else if (lost.since !== null) {
    lost.ms += performance.now() - lost.since;
    lost.since = null;
  }
  return { now: () => (lost.since ?? performance.now()) - lost.ms, passes: !covered };
}

/** The line whose turn it is, of those said since your last action; none while `first`, somebody who speaks before them all, does, and none while `hush`. */
function useTurns(said: readonly Said[], first: boolean, hush: boolean): Said | null {
  const time = useOpenTime();
  const [now, setNow] = useState(time.now);
  const held = useRef(SILENCE);
  // Read as it is drawn, not in an effect: a line that goes with an action is gone in the same frame as what it did shows.
  const t = (held.current = first ? waits(said) : hush ? hushed(held.current, said, time.now()) : talk(held.current, said, Math.max(now, time.now())));
  const left = time.passes ? turnsIn(t, time.now()) : null;
  useEffect(() => {
    if (left === null) return undefined;
    const timer = setTimeout(() => setNow(time.now()), left + 1);
    return () => clearTimeout(timer);
  }, [t, time.passes]);
  return t.on;
}

/** How large `e` comes out with its words `px` high, at each of these widths at the most. */
function shapesOf(e: HTMLElement, px: number, u: number, widths: readonly number[]): readonly Shape[] {
  const { maxWidth, fontSize } = e.style;
  e.style.fontSize = `${px * u}px`;
  const shapes = widths.map((max): Shape => {
    e.style.maxWidth = `${max}px`;
    return { px, max, w: e.offsetWidth, h: e.offsetHeight };
  });
  Object.assign(e.style, { maxWidth, fontSize });
  return shapes;
}

/**
 * Who has the picture for his line now: the run's hook before anybody, then whoever has spoken since your last action, one after another.
 * On a phone there is no room for a line beside a blow: while a deed with blows in it is played, nobody speaks. Regression
 * (watch-blows3, 2026-12-25): the Mayor's line lay over his own man, who turned on him for 50.
 */
export type Speaks = { readonly hook: Said | null; readonly said: Said | null };
export function useSpeaks(snap: Snapshot, phone: boolean): Speaks {
  const store = useStore();
  const hook = useHook();
  const said = useTurns((snap.stage ?? stageOf(snap.obs))?.said ?? [], hook !== null, phone && store.timeline.strikes());
  return { hook, said };
}

export function LineBubble(props: { readonly m: EncounterModel; readonly speaks: Speaks; /** The windows the case's rule counts that are lit: no line lies on one. */ readonly lit: readonly Rect[]; /** A card is laid past the limit on a phone: the light and the number of whoever goes first for it need the room, and the line waits. */ readonly quiet: boolean }) {
  const snap = useSnap();
  const store = useStore();
  const { hook, said } = props.speaks;
  const line = hook ?? (said === null ? null : { ...said, says: profileLine(said, snap.profile.deaths) });
  const el = useRef<HTMLDivElement>(null);
  const u = props.m.layout.u;
  const px = useTextPx()(WORDS);
  /** As wide as `w` lets it be at the normal size, its words `px` high. */
  const widest = (w: number, px: number): number => Math.min(((w * px) / WORDS) * u, props.m.layout.backdrop.w - 16);
  const key = `${line?.says ?? ""}@${u}@${px}`;
  const [size, setSize] = useState<{ readonly key: string; readonly drawn: string; readonly shapes: readonly (readonly Shape[])[] } | null>(null);
  const ready = size !== null && size.key === key;
  const scene = (snap.intents.has("scene") ? snap.intents.get("scene")! : props.m.enc.scene.intent) ?? props.m.enc.scene.next ?? null;
  const page = ready ? (JSON.parse(size.drawn) as Drawn) : null;
  const drawn = page === null ? null : { ...page, walls: [...page.walls, ...props.lit] };
  const m: EncounterModel = drawn?.head === undefined ? props.m : { ...props.m, augie: { ...props.m.augie, head: drawn.head } };
  const stood = useRef<(Stood & { readonly key: string }) | null>(null);
  // The hook's place is looked for once for all the page draws, and not again at each picture of the deal; at the largest size that has a clear one.
  const clear = useMemo(() => {
    if (hook === null || drawn === null) return null;
    for (const shapes of size!.shapes) {
      const at = clearPlace(m, shapes, [...drawn.walls, ...drawn.blocks]);
      if (at !== null) return at;
    }
    return null;
  }, [hook, size?.key, size?.drawn]);
  const placed = line === null ? null : (clear ?? linePlace(m, line, ready ? (hook === null ? size.shapes.flat() : size.shapes.map((of) => of[0]!)) : [{ px, max: widest(MAX_W, px), w: widest(MAX_W, px), h: 64 * u }], scene !== null, drawn, stood.current?.key === key ? stood.current : null));
  useLayoutEffect(() => {
    const e = el.current;
    if (e === null || placed === null) return;
    const whole = (r: Rect): Rect => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) });
    const now = measured();
    const drawn = JSON.stringify({ walls: now.walls.map(whole), blocks: now.blocks.map(whole), ...(now.rule === undefined ? {} : { rule: whole(now.rule) }), head: headDrawn(props.m, stageReach(store).get()?.face() ?? null) } satisfies Drawn);
    const same = ready && Math.abs(placed.w - e.offsetWidth) <= 0.5 && Math.abs(placed.h - e.offsetHeight) <= 0.5;
    const head = line === null ? null : speakerHead(m, line);
    stood.current = !same || head === null ? null : { key, dx: placed.x - head.x, dy: placed.y - head.top, w: placed.w, h: placed.h, tail: placed.tail };
    if (!same || size.drawn !== drawn) setSize({ key, drawn, shapes: same ? size.shapes : sizesDown(WORDS, px).map((size) => shapesOf(e, size, u, (hook !== null ? HOOK_W : props.m.layout.phone === true ? PHONE_W : [MAX_W]).map((w) => widest(w, size)))) });
  });
  if (line === null || placed === null || props.quiet) return null;
  const { w: bw, h: bh, ...p } = placed;
  const t = p.tail;
  const uid = m.pv.enemies.find((e) => saysIt(m, line, e.uid))?.uid;
  // The tail: a wedge from its foot on the bubble's edge to the point on the speaker's face.
  const wedge = t === null ? null : tailWedge(t, bw, bh, u);
  // On a phone the odd rule's slip may leave no place beside it: then the line waits until the slip is back in the file
  // (styles.ts), or the words of the one lie on those of the other. Regression (seen by thumb at the Last Rally and at Benny's
  // Envelope on Hard, 2026-12-25): what a fourth card costs there could not be read before one was played.
  const rule = m.layout.phone === true && hook === null ? drawn?.rule : undefined;
  const onRule = rule !== undefined && (overlaps({ x: p.x, y: p.y, w: bw, h: bh }, rule) || (wedge !== null && triangleMeetsRect(wedge.map((q) => ({ x: p.x + q.x, y: p.y + q.y })), rule)));
  return (
    <div
      ref={el}
      data-line="true"
      {...(uid === undefined ? {} : along(uid))}
      data-region={hook === null ? undefined : "hook"}
      data-words="line"
      data-on-rule={onRule ? "true" : undefined}
      data-speaker={line.who.by === "augie" ? "augie" : line.who.by === "person" ? line.who.person : line.who.enemy}
      data-tail-to={t === null ? undefined : `${Math.round(p.x + t.to.x)},${Math.round(p.y + t.to.y)}`}
      className="enc-say"
      role="note"
      aria-label={`${line.name}: ${line.says}`}
      style={{ position: "absolute", left: p.x, top: p.y, width: "max-content", maxWidth: p.max, fontSize: p.px * u, zIndex: "var(--z-live)", pointerEvents: "none", visibility: ready ? "visible" : "hidden" }}
    >
      {wedge !== null && (
        <svg aria-hidden="true" width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
          <polygon data-tail="true" points={wedge.map((q) => `${q.x},${q.y}`).join(" ")} style={{ fill: "var(--paper)", stroke: "var(--shadow)", strokeWidth: 1 }} />
        </svg>
      )}
      <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 * u }}>
        <SpeakerFace m={m} line={line} size={30 * u} />
        <span>{line.says}</span>
      </span>
    </div>
  );
}

/**
 * The speaker's face at the line's head (art top-ups 2 and 3, 2026-12-05: "every spoken line shows its speaker's
 * face"): a person's bust, the voices' with no figure in the picture among them; Augie's; an enemy's, as it is drawn
 * (a cast with a portrait shows that person's bust, a Debtor the figure it is drawn as). No words: the name is the
 * line's accessible name.
 */
function SpeakerFace(props: { readonly m: EncounterModel; readonly line: Line; readonly size: number }) {
  const { m, line, size } = props;
  const w = line.who;
  if (w.by === "augie") return <PersonFace person="augie" act={m.act} size={size} ring="var(--on-paper)" />;
  if (w.by === "person") return <PersonFace person={w.person} act={m.act} size={size} ring="var(--on-paper)" />;
  const person = w.cast === undefined ? null : (CAST[w.cast] ?? null);
  if (person !== null) return <PersonFace person={person} act={m.act} size={size} ring="var(--on-paper)" />;
  const on = m.pv.enemies.find((e) => saysIt(m, line, e.uid));
  return <EnemyFace enemy={(on === undefined ? m.extras.find((e) => extraSays(line, e))?.figure : m.drawnAs(on.uid)) ?? w.enemy} act={m.act} size={size} ring="var(--on-paper)" />;
}

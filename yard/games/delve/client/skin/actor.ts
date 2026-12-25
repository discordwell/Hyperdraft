// Wren on the fight's stage while her row acts. A beat names a card (../plan.ts); the table says what she does for it
// (acts.ts); this takes her to the place, does it on the frame the replay lands it, and takes her straight on to the
// next, or home. She goes on from where she stands and the pose she is in, whenever a new act cuts in.
//
// Times are the stage's (packages/shell/src/stage/driver.ts), so Fast and a skip hurry her with everything else.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import type { Plan, Spot } from "../plan.ts";
import { INK as I } from "../skin.tsx";
import { moveOf, type Move } from "./acts.ts";
import type { Item } from "./held.ts";
import { MOTIONS, TOSSED, poseAt, type Motion } from "./motions.ts";
import { REST, between, headOf, type Body, type Hands } from "./wren.ts";

// How far an act is, is the shell's own `Act`, and means the same here, but for one thing: a card that strikes nobody is
// at 0.5 on the frame its work is done (`Plan.lead`), where the shell runs such a move evenly.

export type Foe = { readonly near: number; readonly x: number; readonly tall: number; readonly wide: number };

/** What the stage knows of where things stand, in its own pixels. */
export type Ground = {
  /** Wren's own place, and how tall she stands. */
  readonly home: number;
  readonly tall: number;
  /** One cell of her model, across the stage. */
  readonly cell: number;
  /** The middle of each block of the course, across the stage. */
  readonly spots: readonly number[];
  /** Where a block at `x` burns out: there, but always between her and the first of the foes. Absent: there. */
  burns?(x: number): number;
  /** Where who sleeps by the seam lies in his hollow. Absent: on no such page. */
  readonly den?: { readonly x: number; readonly y: number };
  /** The near side of who has the ore of this fight in it, where one has: she digs it there, and there is none at her row's end. */
  readonly holds?: number;
  /** Where a foe stands, where its near side is and how tall it is, or null once it has gone. */
  foe(id: FigureId): Foe | null;
  /** Every foe that stands, the front one first. */
  foes(): readonly Foe[];
};

/** A way across the stage. */
type Leg = { readonly t0: number; readonly t1: number; readonly from: number; readonly to: number };

/** An act under way or just done: what pieces.ts draws the things of it by. */
export type Running = {
  readonly name: string;
  readonly plan: Plan;
  readonly move: Move;
  readonly began: number;
  /** When each blow lands: those landed, then the one the replay is due to land next. */
  readonly contacts: number[];
  /** When the replay is to land each of them; empty where it has not said. */
  readonly due: readonly number[];
  landed: number;
  /** How she stood as it began. */
  readonly was: Body;
  /** Her ways: to it, on to its next foe, and on from it. */
  readonly ways: Leg[];
  /** What it is done to, across the stage. */
  readonly mark: number;
  /** Whether she has set off home, or on to the next card's place. */
  left: "home" | "on" | null;
  /** When it was cleared out of a foe's way, or null. */
  cleared: number | null;
  /** When the thing it lay on is thrown down (`Plan.thing`); null: it stands yet, or there is none. */
  downed: number | null;
  /** When she sets out: later than it begins where she does another card's act first (`Plan.by`). */
  readonly starts: number;
  readonly to: Act["to"];
  /** Its number in the order she has acted, for what falls differently each time. */
  readonly seed: number;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const both = (u: number) => u*u*(3-2*u);

/** After a blow she stays with it this long (ms) before she goes on. */
const STAY = { on: 120, home: 240 } as const;
/** The pose of an act comes out of the one before it over this long. */
const BLEND = 80;
/** An act's second half, where nothing cuts it short. */
export const TAIL = 330;
/** Where her next card waits, for a foe that comes in or what a blow brought down, she keeps the end of the swing so long and then stands, what she struck with in her hand: she was seen bent over her hammer for more than a second (2026-12-24, on film). */
const WAITS = { ms: 60, stands: 200 } as const;
/** She is standing in her place this long after she gets home. */
const SETTLE = 130;
/** She is out of a pose she stood in this long after she gives it up. */
const UP = 260;
/** A yawn of hers in one takes this long. */
const YAWN = 520;
/** What burns in her hand is blown out in this long, and smokes so long after. */
const PUFF = 420, SMOKES = 1500;
const burning = (item: Item, ink: string | null): Item => (ink === null ? item : { ...item, ink });
/** A stride covers up to this many of her cells, and takes no less than this long. */
const STRIDE = { far: 24, least: 60 } as const;
/** Her way on and home: cells a ms. */
const PACE = { on: .42, home: .27 } as const;
/** How long what an act built or threw may still be seen after its last blow. */
export const LINGER = 1000;
/** When what came of an act is gone: its time after the last blow, or sooner where a foe sets out at her (`cleared`). */
export const goneAt = (r: Running): number => Math.min(r.plan.thing === undefined ? r.contacts.at(-1)!+LINGER : (r.downed ?? Infinity)+BREAKS, (r.cleared ?? Infinity)+SINK);
/** A thing thrown down leans, breaks and is gone in this long. */
export const BREAKS = 760;
/** Whether what it lay on stands yet, and is to be thrown down. */
const waits = (r: Running) => r.plan.thing !== undefined && r.downed === null && r.cleared === null;
/** How long it takes to go. */
export const SINK = 220;

const HURT: Partial<Body> = { lean: -18, twist: -12, x: -3, y: -1, nod: -8, hx: 4, hy: 17, gx: -10, gy: 17, shut: 1, bx: -5, fx: -1, haft: 0 };

/** Her own pick, in her hand whenever no card has put another thing there. */
const IDLE_HANDS: Hands = { lead: { kind: "pick" }, off: null };

/** How far from her place the working end of what she holds is as the blow lands, in cells. */
export function reachOf(m: Move): number {
  const pose = poseAt(MOTIONS[m.motion], .5);
  return m.bare ? pose.x+pose.gx : headOf(pose, m.length).x;
}

export class Actor {
  /** The acts whose things may still be seen, the newest last. */
  readonly played: Running[] = [];
  private hurt: { readonly t: number; readonly hard: boolean } | null = null;
  private count = 0;
  private won = false;
  /** How she stands in her place while the foes act, where a card of her row has her stand so (`Motion.stays`), and since when she has given it up; and when a blow last did nothing to her in it. */
  private pose: { readonly move: Move; over: number | null; yawned: number; /** What burns in her hand is blown out. */ out: number } | null = null;
  /** Until when a number stands on the stage. */
  private numbers = -Infinity;
  ground: Ground;
  constructor(ground: Ground) { this.ground = ground; }

  clear() { this.played.length = 0; this.hurt = null; this.won = false; this.pose = null; }

  /** The blow that is landing wins the fight: she goes home from it only once no number hangs over the stage (2026-12-23, as asked: "gone before she takes the first step"). */
  wins() { this.won = true; }

  /** A number came at `t` and hangs there until `till`. */
  said(t: number, till: number) {
    this.numbers = Math.max(this.numbers, till);
    const r = this.last(), way = r?.ways.at(-1);
    if (!this.won || r?.left !== "home" || way === undefined || t >= way.t0 || way.t0 >= this.numbers) return;
    r.ways.pop();
    this.go(r, this.numbers, this.ground.home, true);
  }

  private last(): Running | undefined { return this.played.at(-1); }

  /** Where a card is done: at whom it strikes, at the face, on its block, or where she stands. */
  private place(card: string, spot: Spot, digs: boolean, sets: boolean, on: FigureId | null, now: number): { readonly goal: number; readonly mark: number } {
    const g = this.ground, m = moveOf(card, digs, sets), c = g.cell;
    const foe = on === null ? null : g.foe(on);
    if (m.stand === "foe" && foe !== null) return { goal: foe.near+3*c-reachOf(m)*c, mark: foe.near };
    if (m.stand === "face") {
      const mark = this.face();
      return { goal: mark-(reachOf(m)-1)*c, mark };
    }
    const x = spot === null || m.stand === "here" ? undefined : g.spots[Math.floor(spot)];
    if (x === undefined) return { goal: this.x(now), mark: this.x(now)+16*c };
    // The block that is to burn is before her, all of it.
    if (m.pieces.some(p => p.of === "burns")) {
      const mark = g.burns?.(x) ?? x;
      return { goal: Math.max(17*c, mark-m.back*c), mark };
    }
    // She stands on the block, a little back from its middle and never off the stage, and what she makes rises before her.
    const goal = Math.max(17*c, (x+(g.spots[Math.ceil(spot!)] ?? x))/2-Math.min(8, m.back)*c);
    return { goal, mark: goal+m.back*c };
  }

  /** Where she digs: at who holds the ore, or at the rock face at the row's end, the last block's far half. */
  face(): number {
    if (this.ground.holds !== undefined) return this.ground.holds;
    const s = this.ground.spots, a = s.at(-1) ?? this.ground.home, b = s.at(-2) ?? a-100;
    return a+(a-b)*.32;
  }

  /** A card acts: its beat, at `t`; its first blow lands at `blow`, or none does. `due`: when the replay lands each of them. */
  begin(name: string, plan: Plan, t: number, blow: number | null, due: readonly number[] = []) {
    this.won = false;
    const g = this.ground, c = g.cell;
    const later = plan.sets === true, move = moveOf(name, plan.digs > 0, later);
    if ((this.pose?.over ?? null) !== null) this.pose = null;
    const first = plan.on[0] ?? null;
    const { goal, mark } = this.place(name, plan.spot, plan.digs > 0, later, first, t);
    const from = this.x(t), was = this.body(t);
    if ((MOTIONS[move.motion] as Motion).stays !== undefined) this.pose = { move, over: null, yawned: -Infinity, out: Infinity };
    const contact = blow ?? t+plan.lead;
    const near = Math.abs(goal-from) < 2*c;
    const starts = t+(contact-t)*(plan.by?.ms ?? 0)/Math.max(1, plan.lead), early = (MOTIONS[move.motion] as Motion).there;
    const there = near ? contact : early !== undefined ? starts+(contact-starts)*early : Math.max(starts+30, contact-Math.min(70, (contact-starts)*.26));
    const foe = first === null ? null : g.foe(first);
    this.played.push({
      name, plan, move, began: t, contacts: [contact], due, landed: 0, was, ways: [{ t0: starts, t1: there, from, to: goal }], mark, left: null, cleared: null, downed: null, starts,
      to: foe === null ? null : { across: (foe.near-g.home)/g.tall, up: 0, tall: foe.tall/g.tall },
      seed: ++this.count,
    });
    if (plan.blows.length === 0) this.leave(this.last()!, contact);
    while (this.played.length > 10) this.played.splice(this.played.findIndex(r => !waits(r)), 1);
  }

  /** She comes in from `from`, over so long, to her own place, and has done nothing yet. */
  comes(from: number, t: number, ms: number) {
    const move = { ...moveOf("delve_pick"), pieces: [] }, { home } = this.ground;
    this.played.push({
      name: "comes", plan: { spot: null, lead: 0, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null }, move,
      began: t, contacts: [t-TAIL], due: [], landed: 0, was: REST, ways: [{ t0: t, t1: t+ms, from, to: home }], mark: home, left: "home", cleared: null, downed: null, starts: t, to: null, seed: ++this.count,
    });
  }

  /** A blow of hers landed at `t`; the replay is due to land the next `dur` after it. */
  landed(t: number, dur: number) {
    const r = this.last();
    if (r === undefined || r.landed >= r.plan.blows.length) return;
    r.contacts[r.landed++] = t;
    if (r.landed === r.plan.blows.length) {
      // Regression (2026-12-22, seen at the Den Mother): she was over her and away as the snap came, which bit at nobody.
      if (r.plan.answered !== true) this.leave(r, t);
      return;
    }
    r.contacts.push(t+dur);
    // A blow that goes through all of them carries her on to the next.
    const next = r.plan.blows[r.landed]!, foe = this.ground.foe(next);
    if (r.move.motion === "spin" && r.move.stand === "foe" && foe !== null && next !== r.plan.blows[r.landed-1])
      r.ways.push({ t0: t+30, t1: t+dur-30, from: this.x(t+30), to: foe.near+(3-reachOf(r.move))*this.ground.cell });
  }

  struck(t: number, hard: boolean) {
    if (!this.busy(t)) return;
    this.hurt = { t, hard };
    this.answered(t);
  }

  /** A foe has answered her last blow at `t`: she goes on. */
  answered(t: number) {
    const r = this.last();
    if (r !== undefined && r.plan.answered === true && r.left === null && r.landed >= r.plan.blows.length) this.leave(r, t);
  }

  /** Everything stands where `ground` has it now: on her way to her next card's foe, or about to set off, she goes to where that is. */
  aim(ground: Ground, t: number) {
    this.ground = ground;
    const r = this.last(), n = r?.plan.then ?? null, way = r?.ways.at(-1), foe = n?.on == null ? null : ground.foe(n.on);
    if (r?.left !== "on" || n === null || foe === null || way === undefined || moveOf(n.card, n.digs, n.sets === true).stand !== "foe") return;
    if (Math.abs(this.goalOf(n, t)-way.to) < ground.cell) return;
    if (t < way.t0) r.ways.pop();
    this.onward(r, Math.max(t, way.t0));
  }

  /** A foe sets out at her at `t`: what her finished acts have left standing goes down, so that its blow is seen. */
  clearWay(t: number) {
    for (const r of this.played) if (!waits(r) && r.landed >= r.plan.blows.length && t >= r.contacts.at(-1)!) r.cleared ??= t;
  }

  /** What her One Last Job lay on is thrown down at `t`. */
  downs(t: number) {
    for (const r of this.played) if (waits(r)) r.downed = t;
  }
  /** The act that has what `r` tends go its last times, or undefined: that is drawn lit, once, by it (pieces.ts). */
  jobOver(r: Running): Running | undefined {
    return this.played.find(p => p.plan.thing === r.name && p.plan.spot === r.plan.spot && p.began < r.began);
  }

  /** Whether she stands as a card has her stand while the foes act. */
  poses(t: number): boolean { return this.pose !== null && (this.pose.over === null || t < this.pose.over); }
  /** She gives that up. */
  straightens(t: number) { if (this.poses(t)) this.pose!.over = t; }
  /** What she has built takes a blow whole: her head goes back and her eyes shut, and she is as she was. */
  yawns(t: number) { if (this.poses(t)) this.pose!.yawned = t; }
  /** She blows out what burns in her hand. */
  blowsOut(t: number) { if (this.poses(t)) this.pose!.out = Math.min(this.pose!.out, t); }
  /** How she stands in her place: at rest, or as a card has her. */
  stance(t: number): Body {
    if (this.pose === null) return REST;
    const { move, over, yawned, out } = this.pose, m: Motion = MOTIONS[move.motion], up = over === null ? 0 : (t-over)/UP, u = (t-yawned)/YAWN, puff = (t-out)/PUFF;
    if (up >= 1) return REST;
    const still = poseAt(m, m.stays!), so = puff <= 0 || puff >= 1 ? still : between(still, { ...still, lean: still.lean+9, nod: still.nod+15, look: still.look-12, hx: still.hx-2 }, both(clamp(puff < .5 ? puff/.25 : (1-puff)/.5)));
    return between(u > 0 && u < 1 ? between(so, { ...so, nod: so.nod-34, look: so.look-24, shut: 1 }, both(clamp(u < .7 ? u/.3 : (1-u)/.3))) : so, REST, both(clamp(up)));
  }
  private idle(t: number): Hands {
    return this.pose === null || t >= (this.pose.over ?? Infinity)+UP*.6 ? IDLE_HANDS : this.kept(this.pose.move, this.pose.out, t);
  }

  /** What a card leaves in her hands as she stands so: her lit match, the pick she leans on, and nothing of the ore she has put back. */
  private kept({ motion, lead, off }: Move, out: number, t: number): Hands {
    return { lead: motion === "match" ? burning(lead!, t < out+PUFF*.3 ? I.flame : t < out+SMOKES ? I.mist : null) : motion === "thumb" ? null : lead, off };
  }

  /** The replay is over: she goes home, whatever was still to come. */
  rest(t: number) {
    this.straightens(t);
    const r = this.last();
    // A fight won before it was thrown down: it goes with the rest.
    for (const p of this.played) if (waits(p)) p.cleared = t;
    if (r !== undefined && r.left !== "home") this.go(r, t, this.ground.home, true);
  }

  /** The way on, once the act's last blow has landed at `t`. */
  private leave(r: Running, t: number) {
    if (r.plan.then === null) this.go(r, Math.max(t+STAY.home, this.won ? this.numbers : t), this.ground.home, true);
    else this.onward(r, t+STAY.on);
  }
  /** To her next card's place, from `t0`. */
  private onward(r: Running, t0: number) {
    this.go(r, t0, this.goalOf(r.plan.then!, t0), false);
  }
  private goalOf(n: NonNullable<Plan["then"]>, t: number): number { return n.rubs === true ? this.x(t) : this.place(n.card, n.spot, n.digs, n.sets === true, n.on, t).goal; }

  private go(r: Running, t0: number, to: number, home: boolean) {
    const from = this.x(t0), far = Math.abs(to-from)/this.ground.cell;
    const ms = far < 2 ? 0 : home ? clamp(far/PACE.home, 110, 460) : clamp(far/PACE.on, 100, 250);
    r.ways.push({ t0, t1: t0+ms, from, to });
    r.left = home ? "home" : "on";
  }

  /** Whether she is drawn by an act at `t`: from its beat until she stands in her place again. */
  busy(t: number): boolean {
    const r = this.last();
    return r !== undefined && (r.left !== "home" || t < this.end(r));
  }
  private end(r: Running) { return Math.max(r.ways.at(-1)!.t1, r.contacts.at(-1)!+TAIL)+SETTLE; }

  /** Whether anything of hers may still move at `t`. */
  moving(t: number): boolean {
    const r = this.last();
    return this.busy(t) || t < (this.pose?.over ?? -Infinity)+UP || t < (this.pose?.yawned ?? -Infinity)+YAWN || (this.pose !== null && t >= this.pose.out && t < this.pose.out+SMOKES) || (r !== undefined && t < goneAt(r)) || this.played.some(p => p.plan.thing !== undefined && t < goneAt(p));
  }

  /** Where her feet are across the stage. */
  x(t: number): number {
    for (let i = this.played.length-1; i >= 0; i--) {
      const r = this.played[i]!;
      if (t < r.began && i > 0) continue;
      const way = r.ways.findLast(w => w.t0 <= t) ?? r.ways[0]!;
      return way.from+(way.to-way.from)*glide((t-way.t0)/Math.max(1, way.t1-way.t0));
    }
    return this.ground.home;
  }

  /** The act as the shell's stage tells one. */
  act(t: number): Act | null {
    const r = this.last();
    if (r === undefined || !this.busy(t)) return null;
    const first = r.contacts[0]!, final = r.contacts.at(-1)!, of = r.plan.blows.length;
    let at: number, next = 0;
    // As many as had landed at `t`, which may be a moment ago (the trail of a swing looks back).
    const landed = r.contacts.slice(0, r.landed).filter(c => c <= t).length;
    if (t < first) at = .5*clamp((t-r.starts)/Math.max(1, first-r.starts));
    else if (landed < of) {
      at = .5;
      const a = r.contacts[landed-1] ?? first, b = r.contacts[landed] ?? first;
      // Where the replay is late (the foe bit back between two blows), she waits with it raised.
      next = landed === 0 ? 0 : t < b ? clamp((t-a)/(b-a)) : .56;
    } else at = .5+.5*clamp((t-final)/(r.left === "home" ? Math.max(TAIL, r.ways.at(-1)!.t1-final) : TAIL));
    if (t >= first && (MOTIONS[r.move.motion] as Motion).once === true) return { name: r.name, began: r.began, at: .5+.5*clamp((t-first)/(TAIL*1.6)), to: r.to, blows: { landed, of, next: 0 } };
    return { name: r.name, began: r.began, at, to: r.to, blows: { landed, of, next } };
  }

  body(t: number): Body {
    const r = this.last(), a = this.act(t);
    if (r === undefined || a === null) return this.stance(t);
    const c = this.ground.cell, over = this.over(t)/c;
    let p = this.aimed(r, poseAt(MOTIONS[r.move.motion], a.at, a.blows.next), a);
    r.ways.forEach((w, i) => {
      // On her way to it her arms are at the wind-up by the last strides; on her way on, they stay with the blow a moment.
      if (t >= w.t0) p = running(p, (w.to-w.from)/c, w, t, i === 0 ? [.25, .7] : i === r.ways.length-1 && r.left !== null ? [.9, 1.3] : [-1, 0]);
    });
    // Her knees come up over its back: she goes no higher than the stage has room for.
    if (over > 0) p = { ...p, y: p.y+Math.min(13, over*.62), fy: p.fy+Math.min(22, over), by: p.by+Math.min(20, over*.9), lean: p.lean+Math.min(16, over) };
    if (r.left === "home") {
      const home = this.end(r)-SETTLE;
      p = between(p, this.stance(t), both(clamp((t-home+60)/(SETTLE+40))));
    } else if (r.left === "on") p = between(p, this.stance(t), both(clamp((t-Math.max(r.ways.at(-1)!.t1, r.contacts.at(-1)!+TAIL)-WAITS.ms)/WAITS.stands)));
    const { by } = r.plan;
    if (by !== undefined && t < r.starts+BLEND) p = between(poseAt(MOTIONS[moveOf(by.card).motion], clamp((t-r.began)/Math.max(1, r.starts-r.began))*.72), p, both(clamp((t-r.starts)/BLEND)));
    p = between(r.was, p, both(clamp((t-r.began)/BLEND)));
    if (this.hurt !== null && t >= this.hurt.t) {
      const u = (t-this.hurt.t)/(this.hurt.hard ? 330 : 220);
      if (u < 1) p = between(p, { ...p, ...HURT }, u < .35 ? 1 : 1-both((u-.35)/.65));
    }
    return this.trailing(p, t);
  }

  /** How high she is over a foe that stands in her way: she goes over it, never through (2026-12-09, looker-screen 8). */
  private over(t: number): number {
    const way = this.last()?.ways.findLast(w => w.t0 <= t);
    if (way === undefined || t >= way.t1) return 0;
    const x = this.x(t), [a, b] = [Math.min(way.from, way.to), Math.max(way.from, way.to)];
    return Math.max(0, ...this.ground.foes().map(f => {
      const half = f.wide*.5+12*this.ground.cell, d = Math.abs(x-f.x)/half;
      return f.x > a+f.wide*.4 && f.x < b-f.wide*.1 && d < 1 ? (f.tall*.92)*Math.sqrt(1-d*d) : 0;
    }));
  }

  /** What is in her hands: the card's things until she has set them down, thrown them or gone on; then her pick. */
  hands(t: number): Hands {
    const r = this.last(), a = this.act(t);
    if (r === undefined || a === null) return this.idle(t);
    if (r.left === "home" && t > r.ways.at(-1)!.t0+90) return this.idle(t);
    const { lead, off, motion, pieces } = r.move, { by } = r.plan;
    // What she puts on first is in her other hand, and the tool it is for in her own.
    if (by !== undefined && t < r.starts-40) return { lead, off: moveOf(by.card).off };
    // What she puts back in the rock is of its metal.
    if (motion === "thumb") return { lead: a.at < .5 ? { ...lead!, ink: r.plan.metal ?? lead!.ink! } : null, off };
    if (motion === "match") return { lead: burning(lead!, a.at < .18 ? null : I.flame), off };
    const gone = motion === "throw" ? (a.at > .36 && a.at < .5) || a.at === .5 && (a.blows.next === 0 || a.blows.next > .86) || a.at > .5
      : motion === "toss" ? a.at >= TOSSED/2
      : motion === "plant" || motion === "stack" ? a.at >= .5
      : motion === "build" ? a.at > .9
      : false;
    // A spade slings a stone and stays in her hands.
    const flies = pieces.some((p) => p.of !== "throw" || p.item.kind === lead?.kind);
    return { lead: gone && flies ? null : lead, off };
  }

  /** The blow lands as high as what it lands on: she reaches up at the tall and goes down to the low. */
  private aimed(r: Running, p: Body, a: Act): Body {
    if (a.to === null || r.move.stand !== "foe") return p;
    const w = a.at < .5 ? both(clamp((a.at-.38)/.12)) : 1-both(clamp((a.at-.7)/.3));
    if (w === 0) return p;
    const hit = poseAt(MOTIONS[r.move.motion], .5);
    const d = clamp(a.to.tall*33*.6-headOf(hit, r.move.length).y, -9, 9)*w;
    return { ...p, hy: p.hy+d*.7, gy: p.gy+d*.7, lean: p.lean-d*.9, y: p.y+Math.min(0, d)*.35 };
  }

  /** Her scarf and her pack follow where she has just been, not where she is. */
  private trailing(p: Body, t: number): Body {
    const c = this.ground.cell;
    const v = (at: number) => clamp((this.x(at)-this.x(at-70))/c/70*5, -1, 1);
    const now = v(t), stop = v(t-70)-now, blown = Math.min(1, Math.abs(now)+Math.abs(stop)*.6);
    return {
      ...p,
      s1: REST.s1+(now < 0 ? -now*165 : -now*14)+stop*46+p.lean*.6+Math.sin(t/34)*9*blown,
      s2: REST.s2+(now < 0 ? -now*88 : -now*74)+stop*70+p.lean*.5+Math.sin(t/34-1.2)*26*blown,
      bag: clamp(-stop*1.6, -1.5, 2),
    };
  }
}

/** The way from one place to another: off quickly, and down on both feet. */
function glide(u: number): number {
  const x = clamp(u);
  return x+(both(x)-x)*.45;
}

/**
 * `p` with her feet running `cells` of `way`: strides as long as she has time for, each foot down where it lands until the
 * other has passed it. Her arms carry the tool until `arms[0]`, a share of the way, and are the act's own by `arms[1]`.
 */
function running(p: Body, cells: number, way: Leg, t: number, [arms, till]: readonly [number, number]): Body {
  const far = Math.abs(cells), ms = way.t1-way.t0;
  if (far < 2 || ms <= 0 || t >= way.t1+50) return p;
  const n = Math.max(1, Math.min(Math.round(far/STRIDE.far), Math.floor(ms/STRIDE.least)));
  const u = clamp((t-way.t0)/ms), q = glide(u)*n, i = Math.min(n-1, Math.floor(q)), f = q-i;
  const to = Math.sign(cells), long = far/n, reach = Math.min(9.5, long/2), up = Math.sin(Math.PI*f);
  // Over a long stride both feet are off the ground.
  const hop = up*Math.min(7, 1+long*.11), quick = Math.min(1, long/14);
  const swing = -reach+2*reach*both(f), stand = reach-2*reach*f;
  const lift = hop*.8+up*3.2, push = hop*.8, off = 40*f*quick, down = (10-20*f)*quick;
  const odd = i%2 === 1;
  // A step or two back she takes as she faces; further, she turns round and runs.
  const ahead = to > 0 || far < 17;
  const legs: Partial<Body> = {
    y: hop-1.5, yaw: ahead ? 66 : -58, look: ahead ? 74 : -50,
    fx: (odd ? stand : swing)*to, bx: (odd ? swing : stand)*to, fy: odd ? push : lift, by: odd ? lift : push,
    ft: odd ? off : down, bt: odd ? down : off,
  };
  const carry: Partial<Body> = {
    lean: to*13*quick, twist: to*Math.sin(Math.PI*q)*10,
    hx: ahead ? -5-3*Math.cos(Math.PI*q) : -4, hy: 12+up, hz: -4, ta: ahead ? -58 : 58, tz: 0, haft: 0,
    gx: 4*Math.cos(Math.PI*q)*to, gy: 14+up, gz: -5,
  };
  const on = Math.min(both(clamp((t-way.t0)/45)), 1-both(clamp((t-way.t1)/50)));
  const stepping = between(p, { ...p, ...legs }, on);
  return between(stepping, { ...stepping, ...carry }, on*(1-both(clamp((u-arms)/Math.max(.01, till-arms)))));
}

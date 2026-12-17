// The cage's rules as pure functions on a port (synthesis 20.1, item 2): every card word's act, the run-in, the end of
// the turn (shut, hold or burst), the turn's start. They read and write the fight only through `CagePort`, so the rules
// unit proves every promise of the cage on a fake room (test/helpers/fake-room.ts) before the module wires them to the
// engine (`cage/index.ts`, `cage/port.ts`). Owned by the T4 unit "rules".
//
// Where the synthesis leaves a case open, these follow `synthesis/sim.py`: Peer Pressure rounds half the push up
// (`(boxPush + 1) // 2`); Rattle the Bars, Behind the Bars, Everybody Back In and Cornered round down; a burst leaves a
// thing at half its nerve rounded down. Where the words decide a case the simulation played another way, the words win, each
// named at its line: a Spooked thing hears every Loud number twice in the cage too, Louder!'s own Loud counts twice,
// and Check the Locks draws for every 8 bars with no top.

import type { CageCardEv, CagePort, CageState, CageTuning, Cell, DoorPayload, EndResult, IdleWhy, RuleCtx, ThingView, TurnMark } from "../types.ts";
import { IDLE_WHY, key } from "../types.ts";

/** Basis points: tuning numbers read as shares of 10000. */
const BPS = 10000;

/** A fight's cage as it starts (13.1 `init`): no bars, no one in it, Hype at `hype` (The Biscuit Tin), nothing down; `written` things in the fight. */
export function emptyCage(written: number, hype: number): CageState {
  return {
    bars: 0,
    inCage: [],
    panic: {},
    hype,
    noise: 0,
    louder: false,
    megaphone: false,
    powers: { scaffold: false, echo: 0, wild: 0, amp: false },
    spooked: [],
    prized: [],
    cornered: {},
    found: [],
    drawn: 0,
    bigPlayed: 0,
    popperCount: 0,
    chalk: { ready: 0, pending: 0 },
    marks: [],
    cells: [],
    dares: 0,
    spent: { padlock: false, padded: false },
    written,
    arrived: {},
    called: [],
  };
}

/** A thing's Fright: its nerve less the nerve it has left, plus its panic (2.1). */
export function frightOf(s: CageState, th: ThingView): number {
  return th.nerve - th.left + (s.panic[key(th.uid)] ?? 0);
}

/** Whether a thing is in the cage now. */
export function inCage(s: CageState, uid: number): boolean {
  return s.inCage.includes(uid);
}

/** The things not shut in and not in the cage, in board order: what a card can aim at and what a loose rule reaches. */
export function loose(s: CageState, port: CagePort): readonly ThingView[] {
  return port.things().filter((th) => !inCage(s, th.uid));
}

/** The things in the cage, in the order they ran in. */
function caged(s: CageState, port: CagePort): readonly ThingView[] {
  const board = port.things();
  return s.inCage.flatMap((uid) => board.filter((th) => th.uid === uid));
}

/** A thing's push in the cage: its push and its panic (2.1; panic "off": its push alone). */
export function pushOf(s: CageState, th: ThingView, ctx: RuleCtx): number {
  return th.push + (ctx.t.panic === "on" ? (s.panic[key(th.uid)] ?? 0) : 0);
}

/** The push of everything in the cage, summed (2.4: the plate's "bars 6 / push 7"). */
export function cagePush(s: CageState, port: CagePort, ctx: RuleCtx): number {
  return caged(s, port).reduce((sum, th) => sum + pushOf(s, th, ctx), 0);
}

/** How many bars the cage is short of its push: 0 when the bars hold it or the cage is empty. */
export function short(s: CageState, port: CagePort, ctx: RuleCtx): number {
  if (s.inCage.length === 0) return 0;
  return Math.max(0, cagePush(s, port, ctx) - s.bars);
}

/** The health holding the door costs now (2.6): the door's price a bar short, Spare Key's where he holds it. */
export function holdPrice(s: CageState, port: CagePort, ctx: RuleCtx): number {
  return short(s, port, ctx) * (ctx.r.spare_key ? ctx.t.spareKey : ctx.t.doorPrice);
}

/** Whether `hold` is a payload now: the cage short, the door held under the tuning, and the price leaves him alive (2.6, promise 6). */
export function canHold(s: CageState, port: CagePort, ctx: RuleCtx): boolean {
  return ctx.t.door === "held" && short(s, port, ctx) > 0 && holdPrice(s, port, ctx) < port.health();
}

/** Whether the next door takes only the bars it needs (`cellBars: "needed"`, Scaffolding, or The Old Padlock's first door), not every bar. */
export function keepsSpare(s: CageState, ctx: RuleCtx): boolean {
  return ctx.t.cellBars === "needed" || s.powers.scaffold || (ctx.r.padlock && !s.spent.padlock);
}

/** Last One In's thing (13.5, G2): of the loose things at half their nerve or more, the one with the most nerve, the first on the board on a tie; null when none fits. */
export function pickRunner(s: CageState, port: CagePort, ctx: RuleCtx): number | null {
  let best: ThingView | null = null;
  for (const th of loose(s, port)) {
    if (frightOf(s, th) * 2 < th.nerve) continue;
    if (best === null || th.nerve > best.nerve) best = th;
  }
  return best === null ? null : best.uid;
}

/** A Hundred Days' thing (section 5): the thing in the cage that pushes hardest, the first in on a tie; null with the cage empty. */
export function pickLock(s: CageState, port: CagePort, ctx: RuleCtx): number | null {
  let best: ThingView | null = null;
  for (const th of caged(s, port)) if (best === null || pushOf(s, th, ctx) > pushOf(s, best, ctx)) best = th;
  return best === null ? null : best.uid;
}

/**
 * The Cornered stacks a thing that got out `times` times carries on its shown hit (2.6: `cornerBps` of the hit for each
 * time). 2.6 says "half again as hard" and no rounding, so it rounds down as `sim.py` cuts the hit to a whole (`int`): a
 * Cornered 9 hits 13. A thing that got out keeps one stack at the least, whatever its next hit (a hit of 1, a move with
 * no hit, a prize): the status is on it until it is caged (promise 8). T5 r5 triage F9: a hit of 1 carried 0 stacks, so
 * the screen said "Cornered ends" while the thing was still Cornered.
 */
export function corneredStacks(th: ThingView, times: number, ctx: RuleCtx): number {
  if (times <= 0) return 0;
  return Math.max(1, Math.floor((Math.max(0, th.hit) * ctx.t.cornerBps * times) / BPS));
}

// ---- Fright, the noise and the run-in (2.1, 2.3, 2.4) --------------------------------------------------------------

const viewOf = (port: CagePort, uid: number): ThingView | undefined => port.things().find((th) => th.uid === uid);

/** Frighten one thing n: the nerve it has left first, through the chassis (the card as its source); the rest is panic. */
function frighten(s: CageState, port: CagePort, uid: number, n: number): void {
  if (n <= 0) return;
  const th = viewOf(port, uid);
  if (th === undefined) return;
  const took = th.left > 0 ? port.loseNerve(uid, n) : 0;
  const past = n - took;
  if (past <= 0) return;
  s.panic[key(uid)] = (s.panic[key(uid)] ?? 0) + past;
  port.emit("panicked", past, uid);
}

/** Frighten every loose thing n. */
function frightenLoose(s: CageState, port: CagePort, n: number): void {
  if (n <= 0) return;
  for (const uid of loose(s, port).map((th) => th.uid)) frighten(s, port, uid, n);
}

/**
 * Every loose thing at its nerve runs in, then Everybody Back In's Fright lands for each one that ran, and again until
 * no one else runs (2.4). The echo is a share of each runner's own nerve, rounded down (`sim.py` `runIn`).
 */
function runIn(s: CageState, port: CagePort): void {
  for (;;) {
    const ran = loose(s, port).filter((th) => frightOf(s, th) >= th.nerve);
    if (ran.length === 0) return;
    for (const th of ran) {
      s.inCage.push(th.uid);
      port.emit("ran", 1, th.uid);
    }
    if (s.powers.echo <= 0) continue;
    for (const r of ran) frightenLoose(s, port, Math.floor((r.nerve * s.powers.echo) / 100));
  }
}

/**
 * A card's Loud number, as it lands (2.3, 3.1, 8.2): none for a card of Loud 1 under Indoor Voice; The Bullhorn's more
 * on the first card of the turn that is big as printed; twice for a card of the big noise's size under Make Some Noise!; twice under
 * Louder!, its own card's Loud among them (the words: "the rest of this turn"; `sim.py` left Louder!'s own out). It
 * lands on everything not shut in, twice on a Spooked thing wherever it stands (the card's words: "every Loud number
 * lands on it twice"; `sim.py` doubled it on a loose thing only), and not in the cage under Earplugs. A card whose Loud
 * is the big noise's size adds what landed to the big noise. Party Popper draws at the first card each turn whose Loud lands at
 * its size (`popperLoud`, the big noise's 3; T5 r8: at the first loud card of any size it drew every turn).
 *
 * A card's Loud is the Loud it has as it lands: The Bullhorn's card is "Loud 3 more", so an Encore (Loud 3) under it
 * is a card of Loud 6, counted in the big noise at 6 and twice under Make Some Noise! (T5 r5 triage F3: the big noise
 * read the printed Loud). The Bullhorn itself reads the printed Loud, so it lifts only a card a deck drafts as big.
 */
function noise(s: CageState, port: CagePort, n: number, ctx: RuleCtx): void {
  if (n <= 0) return;
  if (n === 1 && ctx.r.indoor) {
    port.emit("indoor", 0);
    return;
  }
  // The Bullhorn lifts the first card each turn that is big as printed (T5 r9, looker-rules finding 3; LN139, LN297): on
  // the first loud card of any size it made the starter's Surprise! Loud 4 every turn, a big card for Party Popper and
  // the big noise, and won 82% of runs with Popper and no card taken.
  const lift = ctx.r.bullhorn && s.bigPlayed === 0 && n >= ctx.t.bigLoud;
  if (n >= ctx.t.bigLoud) s.bigPlayed += 1;
  const loud = lift ? n + ctx.t.bullhorn : n;
  // A trophy that changes a number says so where it changes it (T5 r7, looker-screen S3).
  if (loud !== n) port.emit("bullhorn", loud);
  const big = loud >= ctx.t.bigLoud;
  let landed = loud;
  if (big && s.powers.amp) landed *= 2;
  if (s.louder) landed *= 2;
  // Earplugs says so where it keeps the noise off a thing in the cage (T5 r9, looker-screen S5).
  if (ctx.r.earplugs && s.inCage.length > 0) port.emit("earplugs", landed);
  for (const th of port.things()) {
    if (ctx.r.earplugs && inCage(s, th.uid)) continue;
    frighten(s, port, th.uid, s.spooked.includes(th.uid) ? landed * 2 : landed);
  }
  if (big) s.noise += landed;
  if (ctx.r.popper && loud >= ctx.t.popperLoud) {
    s.popperCount += 1;
    if (s.popperCount === ctx.t.popperNth) {
      port.emit("popper", ctx.t.popperLoud);
      port.draw(1);
    }
  }
}

/** A card word that did nothing says why (T5 r7, looker-screen S9). */
const idle = (port: CagePort, why: IdleWhy): void => port.emit("idle", IDLE_WHY.indexOf(why));

// ---- doors and bursts (2.5, 2.6, 5, 12.2) --------------------------------------------------------------------------

/** Take things off the cage's lists as they leave the fight. */
function forget(s: CageState, uids: readonly number[]): void {
  s.inCage = s.inCage.filter((u) => !uids.includes(u));
  s.spooked = s.spooked.filter((u) => !uids.includes(u));
  s.prized = s.prized.filter((u) => !uids.includes(u));
  for (const u of uids) {
    delete s.panic[key(u)];
    delete s.cornered[key(u)];
  }
}

type DoorHow = { readonly held: boolean; readonly mid: boolean; readonly hundred: boolean };

/**
 * A door shuts on `who` (every thing in the cage, or A Hundred Days' one): its mark first, then the bars the cell takes,
 * the cell, the chassis's one `cage`, and what a door pays. A cell takes every bar, only those it needs under
 * `cellBars: "needed"`, Scaffolding or The Old Padlock's first such door, and none for A Hundred Days (LN249); a held
 * door has used every bar. Ring Light and The Crowd Goes Wild pay on every door; a door of two or more readies The
 * Stick of Chalk for his next card.
 */
function door(s: CageState, port: CagePort, who: readonly number[], how: DoorHow, ctx: RuleCtx): TurnMark {
  const views = who.flatMap((uid) => {
    const th = viewOf(port, uid);
    return th === undefined ? [] : [th];
  });
  const mark: TurnMark = { kind: "door", heads: views.length, held: how.held, mid: how.mid };
  s.marks.push(mark);
  const before = s.bars;
  if (!how.hundred) {
    const push = views.reduce((sum, th) => sum + pushOf(s, th, ctx), 0);
    const needed = !how.held && keepsSpare(s, ctx);
    if (ctx.r.padlock) s.spent.padlock = true;
    s.bars = needed ? Math.max(0, s.bars - push) : 0;
  }
  const cell: Cell = { heads: views.length, kinds: views.map((th) => th.enemy), classes: views.map((th) => th.cls), row: port.row(), hundred: how.hundred };
  s.cells.push(cell);
  forget(s, who);
  // The door is told and the cage's state is whole before the chassis cages anyone: a door that takes the room's last
  // thing closes the fight inside `cage` (G3, LN248).
  const one = views[0];
  // Its line says the days it is shut in for (T5 r9, looker-first-timer F2: it said 1, so the days showed nowhere).
  if (how.hundred && one !== undefined) port.emit("locked", ctx.t.hundred, one.uid);
  else port.emit("shut", views.length);
  // The cell takes its bars, said where it takes them (T5 r7, looker-first-timer F1: the bars were gone with no line).
  if (before > s.bars) port.emit("taken", before - s.bars);
  port.cage(views.map((th) => th.uid));
  if (ctx.r.ring_light && ctx.t.ringLight > 0) {
    s.hype += ctx.t.ringLight;
    port.emit("ringHype", ctx.t.ringLight);
  }
  // The Crowd Goes Wild names itself where it pays (T5 r9, looker-screen S5: a bare "You gain 1 Hype.").
  if (s.powers.wild > 0 && views.length > 0) {
    s.hype += s.powers.wild * views.length;
    port.emit("wildHype", s.powers.wild * views.length);
  }
  // The Stick of Chalk lands with his next card (T5 r6): a door in the middle of a turn readies it once its own card is done.
  if (ctx.r.chalk && views.length >= 2) {
    if (how.mid) s.chalk.pending += ctx.t.chalk;
    else s.chalk.ready += ctx.t.chalk;
  }
  return mark;
}

/**
 * The Fright a thing gets out of a burst with (2.6): `burstBps` of its nerve, rounded down. cage.short says the rounding
 * from this (words.ts `burstRounding`), so the sentence and the burst cannot part (A1 r2, the verifier's finding 3).
 */
export const burstFright = (nerve: number, t: CageTuning): number => Math.floor((nerve * t.burstBps) / BPS);

/** The cage bursts (2.6): every bar gone, everything out at `burstFright` with no panic, Cornered once more but for The Padded Cage's first. */
function burst(s: CageState, port: CagePort, ctx: RuleCtx): TurnMark {
  const out = caged(s, port);
  const mark: TurnMark = { kind: "burst", out: out.length };
  s.marks.push(mark);
  const padded = ctx.r.padded && !s.spent.padded;
  if (ctx.r.padded) s.spent.padded = true;
  const bars = s.bars;
  s.bars = 0;
  for (const th of out) {
    const fright = burstFright(th.nerve, ctx.t);
    port.restoreNerve(th.uid, th.nerve - fright);
    delete s.panic[key(th.uid)];
    if (padded) continue;
    const times = (s.cornered[key(th.uid)] ?? 0) + 1;
    s.cornered[key(th.uid)] = times;
    port.corner(th.uid, corneredStacks(th, times, ctx));
  }
  s.inCage = [];
  port.emit("burst", out.length);
  // Every bar goes with it, said where it goes (T5 r8, looker-first-timer F1: "Cage: empty, 0 bars up" with no line).
  if (bars > 0) port.emit("broken", bars);
  return mark;
}

// ---- one card word (types.ts `CageCardEv`) -------------------------------------------------------------------------

/** Different statuses on a thing (Never Seen Anything Like It): Cornered, Spooked, Starstruck, a prize. */
function statusesOn(s: CageState, th: ThingView): number {
  return [(s.cornered[key(th.uid)] ?? 0) > 0, s.spooked.includes(th.uid), th.star, s.prized.includes(th.uid)].filter(Boolean).length;
}

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

function addBars(s: CageState, port: CagePort, n: number): void {
  if (n <= 0) return;
  s.bars += n;
  port.emit("barsUp", n);
}

function addHype(s: CageState, port: CagePort, n: number): void {
  if (n <= 0) return;
  s.hype += n;
  port.emit("hypeUp", n);
}

/** Draw n cards a card makes him draw, counted for Previously On. */
function draw(s: CageState, port: CagePort, n: number): void {
  if (n <= 0) return;
  const got = port.draw(n);
  s.drawn += got;
  if (got === 0) idle(port, "noCard");
}

/**
 * Spend his Hype (The Big Reveal, Cool Down): returns the Hype spent, which is what the card reads ("for each Hype
 * spent"; promise 17, a converter spends what it reads). Confetti Cannon spends half, rounded down, and keeps the rest
 * for the readers that do not spend it (The Unboxing, Crowd Barrier, Megaphone) and for Go Viral. T5 r5 triage F7: the
 * card read all of it while spending half, so Cool Down under Confetti gave 33 Block for 5 Hype spent, a cash-in that
 * kept half its fuel (LN139, LN141).
 */
function spendHype(s: CageState, port: CagePort, ctx: RuleCtx): number {
  const spent = ctx.r.confetti ? Math.floor(s.hype / 2) : s.hype;
  s.hype -= spent;
  if (spent > 0) port.emit("hypeSpent", spent);
  else idle(port, "noHype");
  if (ctx.r.confetti && s.hype > 0) port.emit("confetti", s.hype);
  return spent;
}

function calm(s: CageState, port: CagePort): number {
  let taken = 0;
  for (const uid of s.inCage) {
    taken += s.panic[key(uid)] ?? 0;
    delete s.panic[key(uid)];
  }
  if (s.inCage.length > 0) port.emit("calmed", taken);
  return taken;
}

/**
 * One card word's act (types.ts `CageCardEv`, each word's meaning there), on the card's target where it has one. `loud`
 * is the card's last word: The Stick of Chalk's Fright lands if it is ready, its noise lands (2.3; Louder!, Make Some
 * Noise!, Spooked, The Bullhorn, Indoor Voice, Earplugs, Party Popper; the big noise of 8.2), then the run-in runs (2.4;
 * Everybody Back In's echo) until no one else runs, and a Chalk this card's own door readied waits for the next card. `shutNow` and `lockOne` append their door's mark to `s.marks` before they cage anyone (LN248).
 *
 * An aimed word does nothing without a loose target: core aims at no thing in the cage (13.1 `atZero`).
 */
export function applyCardEv(s: CageState, port: CagePort, ev: CageCardEv, n: number, target: number | null, ctx: RuleCtx): void {
  const aim = target === null ? undefined : loose(s, port).find((th) => th.uid === target);
  switch (ev) {
    case "aimed": {
      if (aim === undefined) return;
      if (aim.hides && !s.found.includes(aim.uid)) {
        s.found.push(aim.uid);
        port.emit("found", 0, aim.uid);
      }
      // Megaphone names itself where its Fright lands, before the chassis names the card (T5 r9, looker-screen S5).
      if (s.megaphone && s.hype > 0) port.emit("megaphoneHit", s.hype, aim.uid);
      if (s.megaphone) frighten(s, port, aim.uid, s.hype);
      if (ctx.t.hypeRule === "aimed") frighten(s, port, aim.uid, s.hype);
      return;
    }
    case "scare":
      if (aim !== undefined) frighten(s, port, aim.uid, n);
      return;
    case "spook":
      if (aim !== undefined && !s.spooked.includes(aim.uid)) s.spooked.push(aim.uid);
      return;
    case "star":
      if (aim !== undefined) port.star(aim.uid);
      return;
    case "prize":
      if (aim !== undefined) prize(s, port, aim.uid);
      return;
    case "scareByHype":
      if (aim === undefined) return;
      // T5 r8, looker-first-timer F3: a reader that reads nothing says so.
      if (s.hype === 0) idle(port, "noHype");
      frighten(s, port, aim.uid, n * s.hype);
      return;
    case "scareByPush":
      if (aim === undefined) return;
      if (s.inCage.length === 0) idle(port, "emptyCage");
      // Half the push rounded up, as `sim.py` plays Peer Pressure (`(boxPush + 1) // 2`).
      frighten(s, port, aim.uid, Math.ceil((cagePush(s, port, ctx) * n) / 100));
      return;
    case "scareByStatuses":
      if (aim === undefined) return;
      if (statusesOn(s, aim) === 0) idle(port, "noStatus");
      frighten(s, port, aim.uid, n * statusesOn(s, aim));
      return;
    case "doubleFright":
      if (aim === undefined) return;
      if (frightOf(s, aim) === 0) idle(port, "noFright");
      frighten(s, port, aim.uid, frightOf(s, aim));
      return;
    case "loud":
      if (s.chalk.ready > 0) {
        const chalk = s.chalk.ready;
        s.chalk.ready = 0;
        frightenLoose(s, port, chalk);
      }
      noise(s, port, n, ctx);
      runIn(s, port);
      s.chalk.ready += s.chalk.pending;
      s.chalk.pending = 0;
      return;
    case "scareLoose":
      frightenLoose(s, port, n);
      return;
    case "bars":
      addBars(s, port, n);
      return;
    case "hype":
      addHype(s, port, n);
      return;
    case "draw":
      draw(s, port, n);
      return;
    case "calm":
      calm(s, port);
      return;
    case "prizeAll":
      for (const uid of loose(s, port).map((th) => th.uid)) prize(s, port, uid);
      return;
    case "scaffold":
      s.powers.scaffold = true;
      port.emit("power", 0);
      return;
    case "echo":
      s.powers.echo += n;
      port.emit("power", n);
      return;
    case "wild":
      s.powers.wild += n;
      port.emit("power", n);
      return;
    case "amp":
      s.powers.amp = true;
      port.emit("power", 0);
      return;
    case "megaphone":
      s.megaphone = true;
      port.emit("megaphone", 0);
      return;
    case "louder":
      s.louder = true;
      port.emit("louder", 0);
      return;
    case "barsByHype":
      addBars(s, port, n * s.hype);
      return;
    case "reveal":
      frightenLoose(s, port, n * spendHype(s, port, ctx));
      return;
    case "cooldown": {
      const block = n * spendHype(s, port, ctx);
      if (block > 0) port.block(block);
      return;
    }
    case "doubleHype":
      if (s.hype === 0) idle(port, "noHype");
      addHype(s, port, s.hype);
      return;
    case "hypeByPanic": {
      const panic = calm(s, port);
      if (panic === 0) idle(port, s.inCage.length === 0 ? "emptyCage" : "noPanic");
      addHype(s, port, panic);
      return;
    }
    case "scareByNoise":
      frightenLoose(s, port, n * s.noise);
      return;
    case "barsByNoise":
      addBars(s, port, n * s.noise);
      return;
    case "double":
      if (s.bars === 0) idle(port, "noBars");
      addBars(s, port, s.bars);
      return;
    case "rattle": {
      // T5 r7 (the dud census, LN85): n% of the bars come down, and every loose thing takes that much Fright, as Behind
      // the Bars turns n% into Block. It took every bar down for half of them as Fright, so the things its Fright ran in
      // met an empty cage and burst out (one for one, it read worse still: -0.45 against -0.18).
      const x = pct(s.bars, n);
      if (x <= 0) return idle(port, "noBars");
      s.bars -= x;
      port.emit("barsDown", x);
      frightenLoose(s, port, x);
      return;
    }
    case "behind": {
      const x = pct(s.bars, n);
      if (x <= 0) return idle(port, "noBars");
      s.bars -= x;
      port.emit("barsDown", x);
      port.block(x);
      return;
    }
    case "drawByHype":
      // Turn It Up (T5 r8, LN250): its draw reads the Show's own count, so the route pays for the card it draws.
      // T5 r9 (looker-rules 1, looker-screen S2, looker-first-timer F1): short of n it says so, never that there is none.
      if (n > 0 && s.hype < n) idle(port, s.hype === 0 ? "noHype" : "fewHype");
      if (n > 0) draw(s, port, Math.floor(s.hype / n));
      return;
    case "drawByBars":
      // A card for every n bars, with no top: the card's words name none (`sim.py` stopped at three).
      if (n > 0 && s.bars < n) idle(port, "fewBars");
      if (n > 0) draw(s, port, Math.floor(s.bars / n));
      return;
    case "barsByPush": {
      const x = pct(cagePush(s, port, ctx), n);
      if (x <= 0) idle(port, s.inCage.length === 0 ? "emptyCage" : "noPush");
      addBars(s, port, x);
      return;
    }
    case "drawByHeads":
      if (s.inCage.length === 0) idle(port, "emptyCage");
      draw(s, port, n * s.inCage.length);
      return;
    case "barsByClasses":
      if (s.inCage.length === 0) idle(port, "emptyCage");
      addBars(s, port, n * new Set(caged(s, port).map((th) => th.cls)).size);
      return;
    case "drawByDrawn":
      draw(s, port, n + s.drawn);
      return;
    case "runNow": {
      // Last One In (13.5, G2): the module picks the thing, frightens it to its nerve, and it runs in now.
      const uid = pickRunner(s, port, ctx);
      if (uid === null) return;
      const th = viewOf(port, uid);
      if (th !== undefined && th.left > 0) frighten(s, port, uid, th.left);
      runIn(s, port);
      return;
    }
    case "shutNow":
      // Slam the Door (LN249): on an empty cage or short bars nothing shuts and no mark is made; only its noise lands, and
      // a line says the door stays open (T5 r8, looker-screen S5).
      if (s.inCage.length === 0) return idle(port, "shutEmpty");
      if (short(s, port, ctx) > 0) return idle(port, "shutShort");
      door(s, port, [...s.inCage], { held: false, mid: true, hundred: false }, ctx);
      return;
    case "lockOne": {
      // A Hundred Days (section 5, LN249): the hardest pusher in the cage, a cell of its own, the bars left standing.
      const uid = pickLock(s, port, ctx);
      if (uid !== null) door(s, port, [uid], { held: false, mid: true, hundred: true }, ctx);
      return;
    }
    case "dared":
      s.dares += 1;
      if (ctx.r.pleaser && ctx.t.pleaser > 0) {
        s.hype += ctx.t.pleaser;
        port.emit("pleaserHype", ctx.t.pleaser);
      }
      return;
    default: {
      const never: never = ev;
      throw new Error(`the cage has no card word ${String(never)}`);
    }
  }
}

/** A prize (8.5): the thing loses its next move; the cage marks it for the chip and Never Seen Anything Like It. */
function prize(s: CageState, port: CagePort, uid: number): void {
  if (!port.hesitate(uid)) return;
  if (!s.prized.includes(uid)) s.prized.push(uid);
  port.emit("prized", 0, uid);
}

// ---- the end of the turn and the turn's start ----------------------------------------------------------------------

/**
 * The end of the turn (2.5, 2.6; 13.1 `hooks.turnEnd`): fork left's rule on the things left loose; then an empty cage
 * keeps its bars; bars that cover the push shut the door (one cell, the bars it takes under `cellBars`, Scaffolding and
 * The Old Padlock; Ring Light, The Crowd Goes Wild and The Stick of Chalk); a short cage under `hold` is held for its
 * price, past Block, and shuts; under `press` it bursts (bars gone, everything out at `burstBps` of its nerve with no
 * panic, Cornered once more but for The Padded Cage's first). Its mark is appended to `s.marks` before anyone is caged.
 * Nothing runs in at the turn's end: nothing is in the cage over the things' turn (promise 9).
 *
 * `hold` where it is not a payload (`canHold` false: the door not held under the tuning, or a price that would end the
 * run) is `press`: the module's `problem` refuses it first, and the rules never take the run for it.
 */
export function endOfTurn(s: CageState, port: CagePort, payload: DoorPayload, ctx: RuleCtx): EndResult {
  if (ctx.t.left !== "none") {
    for (const th of loose(s, port)) {
      if (frightOf(s, th) * 2 < th.nerve) continue;
      if (ctx.t.left === "cornered") {
        const times = (s.cornered[key(th.uid)] ?? 0) + 1;
        s.cornered[key(th.uid)] = times;
        port.corner(th.uid, corneredStacks(th, times, ctx));
      } else port.count(th.uid, ctx.t.bite[th.cls]);
    }
  }
  const who = [...s.inCage];
  if (who.length === 0) return { mark: null, shut: [], out: [], paid: 0 };
  if (short(s, port, ctx) === 0) return { mark: door(s, port, who, { held: false, mid: false, hundred: false }, ctx), shut: who, out: [], paid: 0 };
  if (payload === "hold" && canHold(s, port, ctx)) {
    // The hold first, then the health it costs, told once by the chassis's line (T5 r7, looker-screen S4: the price was
    // told twice, the loss before the hold).
    const paid = holdPrice(s, port, ctx);
    // Spare Key names itself where it sets the price (T5 r9, looker-screen S5).
    if (ctx.r.spare_key) port.emit("spareKey", ctx.t.spareKey);
    port.emit("held", paid);
    port.hurt(paid);
    return { mark: door(s, port, who, { held: true, mid: false, hundred: false }, ctx), shut: who, out: [], paid };
  }
  return { mark: burst(s, port, ctx), shut: [], out: who, paid: 0 };
}

/**
 * The turn's start (13.1 `hooks.turnStart`), turn `turn` of the fight: the big noise, Louder!, Megaphone, the cards
 * drawn and the loud cards played back to none; the marks emptied; the prizes of the turn before gone with the moves
 * they took; the count (12.4, LN249): every thing with `counts` that had a move in the turn before, made or lost to a
 * prize, counts on once (a thing that came in after it, `s.arrived`, has none to count); and each Cornered thing's
 * stacks sized again from its new intent.
 */
export function turnStartRules(s: CageState, port: CagePort, ctx: RuleCtx, turn: number): void {
  // The Biscuit Tin's Hype, set as the fight starts, is said as its first turn starts (T5 r7, looker-screen S2).
  if (turn === 1 && ctx.r.biscuit && s.hype > 0) port.emit("tinHype", s.hype);
  s.noise = 0;
  s.louder = false;
  s.megaphone = false;
  s.drawn = 0;
  s.bigPlayed = 0;
  s.popperCount = 0;
  s.marks = [];
  s.prized = [];
  if (turn > 1) {
    for (const th of port.things()) {
      if (th.counts <= 0) continue;
      const came = s.arrived[key(th.uid)];
      if (came !== undefined && came >= turn - 1) continue;
      port.count(th.uid, th.counts);
    }
  }
  for (const th of port.things()) {
    const times = s.cornered[key(th.uid)] ?? 0;
    if (times > 0) port.corner(th.uid, corneredStacks(th, times, ctx));
  }
}

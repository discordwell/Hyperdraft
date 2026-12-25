// The things that ask a question of their own (2026-12-22): the table, and every place the cage asks it. A new question
// is a file beside this one and a line in `FOES`; nothing else in the cage names a kind of thing. The cage's points
// reach a thing through the family `foes`, its own moves through core's `FoeRules` (cage/index.ts), and the rest through
// the functions below, each called at its one place in rules.ts and index.ts.

import type { CagePort, CageState, CardInfo, Cell, FoeState, OutKind, RuleCtx, ThingView } from "../../types.ts";
import type { Family, FoldCtx, PointCtx, Points } from "../ops/family.ts";
import { stubFamily } from "../ops/family.ts";
import type { ActNo, BarsAsked, CardDone, DoorAt, Fall, Foe, FoeCtx, FoeFold, FoeSelf } from "./foe.ts";
import { FOLD_POINTS, RUN_POINTS } from "./foe.ts";
import { balloons } from "./balloons.ts";
import { clerk } from "./clerk.ts";
import { bear } from "./bear.ts";
import { bigMoth } from "./big_moth.ts";
import { captain } from "./captain.ts";
import { chair } from "./chair.ts";
import { copy } from "./copy.ts";
import { crawler } from "./crawler.ts";
import { director } from "./director.ts";
import { extraDog } from "./extra_dog.ts";
import { fenceWalker } from "./fence_walker.ts";
import { gateFire } from "./gate_fire.ts";
import { gateGuard } from "./gate_guard.ts";
import { gold } from "./gold.ts";
import { gorilla } from "./gorilla.ts";
import { guard } from "./guard.ts";
import { gull } from "./gull.ts";
import { hut } from "./hut.ts";
import { king, pin } from "./king.ts";
import { lizard } from "./lizard.ts";
import { penguin } from "./penguin.ts";
import { scout } from "./scout.ts";
import { scrap } from "./scrap.ts";
import { suit } from "./suit.ts";
import { hands } from "./hands.ts";
import { head } from "./head.ts";
import { masked } from "./masked.ts";
import { moth } from "./moth.ts";
import { oldWing } from "./old_wing.ts";
import { patient } from "./patient.ts";
import { scp079 } from "./scp_079.ts";
import { scp096 } from "./scp_096.ts";
import { scp106 } from "./scp_106.ts";
import { scp035 } from "./scp_035.ts";
import { scp049 } from "./scp_049.ts";
import { scp1471 } from "./scp_1471.ts";
import { scp173 } from "./scp_173.ts";
import { scp1048 } from "./scp_1048.ts";
import { scp2317 } from "./scp_2317.ts";
import { scp3199 } from "./scp_3199.ts";
import { scp682 } from "./scp_682.ts";
import { scp914 } from "./scp_914.ts";
import { scp939 } from "./scp_939.ts";
import { scp2006 } from "./scp_2006.ts";
import { quiet } from "./quiet.ts";
import { rats } from "./rats.ts";
import { runner } from "./runner.ts";
import { shoes } from "./shoes.ts";
import { kennelDog } from "./kennel_dog.ts";
import { labRat } from "./lab_rat.ts";
import { pole } from "./pole.ts";
import { security } from "./security.ts";
import { specimen } from "./specimen.ts";
import { stormArm } from "./storm_arm.ts";
import { tapper } from "./tapper.ts";
import { thirdChair } from "./third_chair.ts";
import { twin } from "./twin.ts";
import { typewriter } from "./typewriter.ts";
import { vents } from "./vents.ts";
import { white } from "./white.ts";
import { squonk } from "./squonk.ts";
import { robot } from "./robot.ts";
import { brass } from "./brass.ts";
import { ink } from "./ink.ts";
import { grub } from "./grub.ts";
import { hawk } from "./hawk.ts";
import { hider } from "./hider.ts";
import { snake } from "./snake.ts";
import { squid } from "./squid.ts";
import { corgi } from "./corgi.ts";
import { goat } from "./goat.ts";
import { gator } from "./gator.ts";
import { truck } from "./truck.ts";
import { crab } from "./crab.ts";

/** Every kind of thing that asks a question, by its key: its id with no `beast_` and no act. */
export const FOES: Readonly<Record<string, Foe>> = {
  moth,
  chair,
  shoes,
  guard,
  hands,
  rats,
  bear,
  gold,
  big_moth: bigMoth,
  captain,
  copy,
  director,
  extra_dog: extraDog,
  head,
  patient,
  masked,
  quiet,
  security,
  white,
  specimen,
  vents,
  crawler,
  fence_walker: fenceWalker,
  clerk,
  typewriter,
  gate_guard: gateGuard,
  gate_fire: gateFire,
  kennel_dog: kennelDog,
  lab_rat: labRat,
  pole,
  storm_arm: stormArm,
  runner,
  third_chair: thirdChair,
  tapper,
  twin,
  old_wing: oldWing,
  scp_079: scp079,
  scp_049: scp049,
  scp_106: scp106,
  scp_682: scp682,
  scp_914: scp914,
  scp_035: scp035,
  scp_173: scp173,
  scp_096: scp096,
  scp_1048: scp1048,
  scp_2317: scp2317,
  scp_939: scp939,
  scp_2006: scp2006,
  scp_1471: scp1471,
  scp_3199: scp3199,
  // The small fry (2026-12-24).
  balloons,
  hut,
  gorilla,
  king,
  pin,
  lizard,
  penguin,
  scout,
  gull,
  suit,
  scrap,
  // More of the wiki in the rooms (2026-12-24).
  squonk,
  robot,
  brass,
  ink,
  grub,
  hawk,
  hider,
  snake,
  squid,
  corgi,
  goat,
  gator,
  truck,
  crab,
};

/** A kind's key, from its id: "specimen" for `beast_a2_specimen`. */
export const keyOf = (enemy: string): string => enemy.replace(/^beast_(a\d_)?/, "");

/** The act a kind is met in, from its id: 2 for `beast_a2_specimen`, 1 for one with no act in it. */
export const actOf = (enemy: string): ActNo => (/^beast_a2_/.test(enemy) ? 2 : /^beast_a3_/.test(enemy) ? 3 : 1);

/** What a kind asks, as every screen says it; null for one that asks nothing. */
export const saysOf = (enemy: string, hard: boolean): string | null => FOES[keyOf(enemy)]?.says(hard, actOf(enemy)) ?? null;

/** What a kind is, as its hover and its wiki page say it (`Foe.about`); null for one that says no more than what it does. */
export const aboutOf = (enemy: string): string | null => FOES[keyOf(enemy)]?.about ?? null;

/** What a thing asks now: its rule and what that does today, or that it is done for this fight. */
export function saysNow(s: CageState, th: Pick<ThingView, "uid" | "enemy" | "move">, hard: boolean): string | null {
  const foe = FOES[keyOf(th.enemy)];
  const me = s.foes?.[th.uid];
  if (me?.spent === true) return foe?.spent ?? null;
  const stands = me === undefined ? null : (foe?.stands?.(me, th.move ?? null) ?? null);
  if (stands !== null) return stands;
  const today = th.move == null ? null : (foe?.today?.(th.move, me) ?? null);
  return foe === undefined ? null : [(me?.slips === true ? foe.slipsSays : undefined) ?? foe.says(hard, actOf(th.enemy)), ...(today === null ? [] : [today])].join(" ");
}

/** Whether a kind that asks a question anywhere else asks none in this room (`CaseData.plain`). */
export const asksNothingIn = (enemy: string, ctx: Pick<RuleCtx, "plain">): boolean => FOES[keyOf(enemy)] !== undefined && ctx.plain?.includes(enemy) === true;

/** What a kind asks of the bars at a door, or null. */
export const barsOf = (enemy: string, hard: boolean): BarsAsked | null => FOES[keyOf(enemy)]?.bars?.(hard) ?? null;

/**
 * What a kind asks, for its wiki page: on Regular and on Hard where the two differ, then the rest of its rule. One that
 * puts a move in has said the first of it with its order (`putsOf`), so the rest is all.
 */
export function ruleOf(enemy: string): readonly string[] {
  const foe = FOES[keyOf(enemy)];
  if (foe === undefined) return [];
  if (foe.puts !== undefined && foe.puts.says === undefined) return foe.more ?? [];
  const [regular, hard] = [foe.says(false, actOf(enemy)), foe.says(true, actOf(enemy))];
  return [...(regular === hard ? [regular] : [`On Regular: ${regular}`, `On Hard: ${hard}`]), ...(foe.more ?? []), ...(foe.onHard === undefined ? [] : [`On Hard: ${foe.onHard}`])];
}

/** What of a kind's own rule is another on Hard, as it is there, a sentence or two a line; none for a kind that is the same. */
export function onHardOf(enemy: string): readonly string[] {
  const foe = FOES[keyOf(enemy)];
  if (foe === undefined) return [];
  const [regular, hard] = [foe.says(false, actOf(enemy)), foe.says(true, actOf(enemy))];
  return [...(hard === regular ? [] : [hard]), ...(foe.onHard === undefined ? [] : [foe.onHard])];
}

/** What a screen sees of what a thing holds; null for one that asks nothing. */
export function askOf(s: CageState, uid: number): Omit<FoeState, "own"> | null {
  const me = s.foes?.[uid];
  if (me === undefined) return null;
  const { own: _own, ...seen } = me;
  return seen;
}

// ---- who is asked ------------------------------------------------------------------------------------------------------

type Asked = { readonly foe: Foe; readonly me: FoeState; readonly uid: number };

/** Every thing that asks a question and has not gone, front to back; `s.foes` alone says who they are. */
function asking(s: CageState): readonly Asked[] {
  const all: Asked[] = [];
  if (s.foes === undefined) return all;
  for (const uid of Object.keys(s.foes)) {
    const me = s.foes[uid as unknown as number]!;
    const foe = FOES[me.ask];
    if (foe !== undefined) all.push({ foe, me, uid: Number(uid) });
  }
  return all;
}

const selfOf = (s: CageState, { me, uid }: Asked): FoeSelf => ({ s, uid, me, inside: s.inCage.includes(uid) });

function ctxOf(p: PointCtx, { me, uid }: Asked): FoeCtx {
  const { s, port, ctx, kit } = p;
  const now = (): ThingView | undefined => port.things().find((th) => th.uid === uid);
  const x: FoeCtx = {
    s, port, ctx, kit, uid, me,
    hard: ctx.hard === true,
    get th() {
      const th = now();
      if (th === undefined) throw new Error(`foes/${me.ask}.ts: thing ${uid} is off the board`);
      return th;
    },
    get inside() {
      return s.inCage.includes(uid);
    },
    get move() {
      const th = now();
      return th === undefined || th.justIn === true ? null : (th.move ?? null);
    },
    get act() {
      return actOf(x.th.enemy);
    },
    get nth() {
      return asking(s).filter((a) => a.me.ask === me.ask && a.uid < uid).length;
    },
    sign: (kind, on, n, to) => port.sign({ foe: uid, kind, on, ...(n === undefined ? {} : { n }), ...(to === undefined ? {} : { to }) }),
    take: (cards, as = "takes") => {
      if (cards.length === 0) return;
      for (const card of cards) port.take(card);
      me.holds = [...(me.holds ?? []), ...cards];
      if (as === "takes") x.sign("takes", { thing: uid }, cards.length);
      else for (const card of cards) x.sign("sinks", { card });
    },
    drop: (cards) => {
      if (cards.length === 0) return;
      me.holds = (me.holds ?? []).filter((card) => !cards.includes(card));
      x.sign("drops", { thing: uid }, cards.length);
      for (const card of cards) port.letGo(card);
    },
    giveBack: (cards = me.holds ?? []) => {
      if (cards.length === 0) return;
      const left = (me.holds ?? []).filter((card) => !cards.includes(card));
      if (left.length > 0) me.holds = left;
      else delete me.holds;
      x.sign("givesBack", { thing: uid }, cards.length);
      port.give(cards);
      foesDrew(p);
    },
    strikeFlat: (amount) => port.strikeFlat(uid, amount),
    show: (move) => port.showMove(uid, move),
  };
  return x;
}

/** Asks the hook `k` of every thing still on the board that has it, front to back, each read as its turn in the line comes. Once he is down none does more. */
function each<K extends keyof Foe>(p: PointCtx, k: K, ask: (hook: NonNullable<Foe[K]>, x: FoeCtx) => void): void {
  for (const a of asking(p.s)) {
    const hook = a.foe[k];
    if (p.port.health() <= 0) return;
    if (hook === undefined || p.s.foes?.[a.uid] === undefined || !p.port.things().some((th) => th.uid === a.uid)) continue;
    ask(hook as NonNullable<Foe[K]>, ctxOf(p, a));
  }
}

// ---- as it comes and goes ------------------------------------------------------------------------------------------------

/** Gives every thing on the board that asks a question in this room its state, where it has none: as it comes in, and as each turn starts. */
export function foesEnter(p: PointCtx): void {
  for (const th of p.port.things()) {
    const ask = keyOf(th.enemy);
    const foe = FOES[ask];
    if (foe === undefined || p.s.foes?.[th.uid] !== undefined || p.ctx.plain?.includes(th.enemy) === true) continue;
    const slips = p.ctx.slips?.includes(th.enemy) === true;
    if (foe.onlySlips === true && !slips) continue;
    const me: FoeState = { ask, ...(slips ? { slips: true as const } : {}) };
    (p.s.foes ??= {})[th.uid] = me;
    foe.enters?.(ctxOf(p, { foe, me, uid: th.uid }));
  }
}

/** A thing's rule ends as it leaves the board or the fight closes (`falls`), and its state with it; one that got out goes on with nothing gathered. */
export function foeFalls(p: PointCtx, uid: number, how: Fall): void {
  const a = asking(p.s).find((x) => x.uid === uid);
  if (a === undefined) return;
  const x = ctxOf(p, a);
  a.foe.falls?.(x, how);
  // A fight that closes leaves the deck whole, wherever its cards lie.
  if (how !== "close") x.giveBack();
  if (how === "burst" || how === "out") delete a.me.gathered;
  else delete p.s.foes![uid];
}

/** The fight has closed: the rule of every thing still on the board ends. */
export function foesClose(p: PointCtx): void {
  for (const a of asking(p.s)) foeFalls(p, a.uid, "close");
}

// ---- his turn --------------------------------------------------------------------------------------------------------------

/** Cards have come to his hand after the deal. */
export const foesDrew = (p: PointCtx): void => each(p, "drew", (hook, x) => hook(x));

/** Why no thing lets this card be played now, the first that says so; null where it can be. */
export function foesShut(p: PointCtx, card: CardInfo): string | null {
  let why: string | null = null;
  each(p, "shuts", (hook, x) => void (why ??= hook(x, card)));
  return why;
}

/** Where a card aimed at a thing lands, by uid: each thing in turn sends on what the one before it left; null where none does. */
export function foesReach(p: PointCtx, card: CardInfo, at: number): readonly number[] | null {
  let on: readonly number[] = [at];
  let sent = false;
  each(p, "reaches", (hook, x) => {
    on = on.flatMap((uid) => {
      const th = p.port.things().find((t) => t.uid === uid);
      const to = th === undefined ? null : hook(x, card, th);
      if (to !== null) sent = true;
      return to ?? [uid];
    });
  });
  return sent ? [...new Set(on)] : null;
}

/** Whether the card he plays, or the next he will, misses a thing whole by the thing's own rule (`Foe.misses`). */
export function foeMisses(s: CageState, uid: number): boolean {
  const a = asking(s).find((y) => y.uid === uid);
  return a?.foe.misses?.(selfOf(s, a)) === true;
}

/** Whether a thing has seen a card of this kind before (`Foe.knows`). */
export function foeKnows(s: CageState, uid: number, kind: string): boolean {
  const a = asking(s).find((y) => y.uid === uid);
  return a?.foe.knows?.(selfOf(s, a), kind) === true;
}

/** What n Fright of a card's own comes to on a thing: half, rounded up, so that none is ever nothing, where the thing has seen the card before. `each`: what lands at once, of a noise that lands more than once. */
export function takenBy(s: CageState, uid: number, card: Pick<CardInfo, "kind"> | null, n: number, each = n): number {
  if (n <= 0 || card === null || !foeKnows(s, uid, card.kind)) return n;
  return n - Math.floor(each / 2) * Math.floor(n / each) - Math.floor((n % each) / 2);
}

/** What a thing's own rule counts on this turn, for the page: the cards that still reach it (`Foe.finds`), and the Fright it stands at once its move changes (`Foe.brink`), `fright` what it has. Each is left out where its rule counts none. */
export function foeCounts(s: CageState, th: ThingView, fright: number): { readonly finds?: number; readonly brink?: number } {
  const a = asking(s).find((y) => y.uid === th.uid);
  const finds = a?.foe.finds?.(selfOf(s, a)), more = a?.foe.brink?.(selfOf(s, a), th) ?? null;
  return { ...(finds === undefined ? {} : { finds }), ...(more === null ? {} : { brink: fright + more }) };
}

/** Whom a thing's next move is for in place of him, and the Fright it gives that one (`Foe.shoots`); null where it is for him. */
export function foeShoots(s: CageState, port: CagePort, uid: number): { readonly on: number; readonly n: number } | null {
  const a = asking(s).find((y) => y.uid === uid);
  return a?.foe.shoots?.({ ...selfOf(s, a), row: port.things() }) ?? null;
}

/** Whether a thing's own rule lets him play no card he aims now (`Foe.shuts`). */
export function foeShutsAim(s: CageState, uid: number): boolean {
  const a = asking(s).find((y) => y.uid === uid);
  return (a?.foe.shuts?.(selfOf(s, a), { aimed: true }) ?? null) !== null;
}

/** Who keeps a thing out of the cage now, by uid: itself by its own rule, or another, which is the one told where both do. Null where nothing does. */
export function foeKeeps(s: CageState, port: CagePort, th: ThingView): number | null {
  const by = asking(s).filter((a) => a.foe.waits?.({ ...selfOf(s, a), row: port.things() }, th) === true).map((a) => a.uid);
  return by.find((uid) => uid !== th.uid) ?? by[0] ?? null;
}
export const foesWait = (s: CageState, port: CagePort, th: ThingView): boolean => foeKeeps(s, port, th) !== null;

/** A thing has run in: every rule that meets a run-in, and then whoever goes along with it, front to back, each a run-in of its own. */
function foesRan(p: PointCtx & { readonly th: ThingView }): void {
  runs.ran!(p);
  each(p, "follows", (hook, x) => {
    if (x.inside || foesWait(p.s, p.port, x.th) || !hook(x, p.th)) return;
    x.sign("follows", { thing: x.uid });
    x.kit.goIn(x.uid);
  });
}

/** Where Fright that would be panic on a thing goes by its own rule (`Foe.passes`); `by`: who has passed it on already. */
export function foesPass(p: PointCtx, uid: number, past: number, by: readonly number[]): number | null | undefined {
  const a = asking(p.s).find((y) => y.uid === uid);
  return a?.foe.passes?.(ctxOf(p, a), past, p.kit.loose().filter((th) => th.uid !== uid && !by.includes(th.uid)));
}

/** A card of his is done. */
export const foesDone = (p: PointCtx, card: CardDone): void => each(p, "done", (hook, x) => hook(x, card));

/** Whether a thing's rule gives the card that is done back to his hand (`Foe.handsBack`). */
export const foesHandBack = (s: CageState, card: number): boolean => asking(s).some((a) => a.foe.handsBack?.(selfOf(s, a), card) === true);

// ---- the push --------------------------------------------------------------------------------------------------------------

/** What a thing's own rule adds to its number: what it has gathered, and what its company adds now. */
export function foesPush(s: CageState, ctx: RuleCtx, uid: number): number {
  const me = s.foes?.[uid];
  if (me === undefined) return 0;
  return (me.gathered ?? 0) + (FOES[me.ask]?.pushes?.({ ...selfOf(s, { foe: FOES[me.ask]!, me, uid }), ctx, hard: ctx.hard === true }) ?? 0);
}

/** Whose push a thing in the cage halves, and which thing does, by uid; null where none does. `caged`: each thing in the cage with its push without that half. */
export function foesHalve(s: CageState, caged: () => readonly { readonly uid: number; readonly push: number }[]): { readonly by: number; readonly on: number } | null {
  for (const a of asking(s)) {
    const on = a.foe.halves !== undefined && s.inCage.includes(a.uid) ? a.foe.halves({ ...selfOf(s, a), caged: caged() }) : null;
    if (on !== null) return { by: a.uid, on };
  }
  return null;
}

/** Whether a thing is in the cage for good (`Foe.stays`), by its kind and by its uid. */
export const staysIn = (enemy: string): boolean => FOES[keyOf(enemy)]?.stays === true;
export const foeStays = (s: CageState, uid: number): boolean => FOES[s.foes?.[uid]?.ask ?? ""]?.stays === true;

/** The bars have given: what each thing that stays in the cage does to him, the first in there first. */
export const foesBreakIn = (p: PointCtx): void => each(p, "breaksIn", (hook, x) => hook(x, x.kit.pushOf(x.th)));

/** Who of the loose things leans on the bars from outside. */
export const foesOutside = (s: CageState, loose: readonly ThingView[]): readonly ThingView[] =>
  loose.filter((th) => asking(s).some((a) => a.uid === th.uid && a.foe.outside?.(selfOf(s, a)) === true));

// ---- the door ----------------------------------------------------------------------------------------------------------------

/** The steps before the bars are counted, in order. */
const BEFORE_DOOR = ["types", "walks", "overnight", "pulls"] as const;

/** Whether any thing on the board may change the cage before a door at the turn's end is judged. */
export const foesWalkIn = (s: CageState): boolean => asking(s).some((a) => BEFORE_DOOR.some((k) => a.foe[k] !== undefined));

/** His turn ends, before the bars are counted: each step of the whole row, front first. */
export function foesWalk(p: PointCtx): void {
  const { s } = p;
  // A one-hand room left with no card played is walked past, whoever a silent turn would bring in (one-hand.ts).
  if (s.oneHand !== undefined && p.port.firstCard()) return;
  for (const k of BEFORE_DOOR) {
    const inCage = [...s.inCage];
    const asked: string[] = [];
    each(p, k, (hook, x) => {
      if (x.th.justIn === true || inCage.includes(x.uid) || x.inside) return;
      hook(x, { inCage, nth: asked.filter((ask) => ask === x.me.ask).length });
      asked.push(x.me.ask);
    });
  }
}

/** And then what each thing still loose does to him before the door is judged, front first. */
export const foesLast = (p: PointCtx): void =>
  each(p, "last", (hook, x) => {
    if (!x.inside) hook(x);
  });

/** Each thing on the board that says which bars count at its door, by uid, with how many of those up now do. */
export const foesCount = (s: CageState): readonly { readonly uid: number; readonly bars: number }[] =>
  asking(s).flatMap((a) => (a.foe.counts === undefined ? [] : [{ uid: a.uid, bars: Math.min(s.bars, a.foe.counts(selfOf(s, a))) }]));

/** Who in the cage gets out as this door shuts, and how: each judged on the door as it stands, before any gets out. */
export function foesSlip(p: PointCtx, door: DoorAt): readonly { readonly uid: number; readonly kind: OutKind }[] {
  const out: { uid: number; kind: OutKind }[] = [];
  each(p, "slips", (hook, x) => {
    const kind = x.inside ? hook(x, door) : null;
    if (kind !== null) out.push({ uid: x.uid, kind });
  });
  return out;
}

/** A door has shut without them; whoever's rule now puts a move in shows it at once. */
export function foesShutOut(p: PointCtx, door: { readonly cell: Cell; readonly held: boolean; readonly mid: boolean }): void {
  each(p, "shut", (hook, x) => hook(x, door));
  foesPutIn(p);
}
/** Whoever's rule puts a move in now shows it, in the middle of his turn: a door has shut, or one of them lost its move to a prize. */
const foesPutIn = (p: PointCtx): void =>
  each(p, "puts", (put, x) => {
    if (put.when(x)) p.port.showMove(x.uid, put.move);
  });

// ---- its own move (core `FoeRules`, wired in cage/index.ts) --------------------------------------------------------------------

/** The move a kind's rule puts in the place of its order's, by name, and when, in its own words (`says`); null for one that makes its order's alone. */
export function putsOf(enemy: string): { readonly move: string; readonly says: string; readonly hard?: string } | null {
  const foe = FOES[keyOf(enemy)];
  if (foe?.puts === undefined) return null;
  const [regular, hard] = [foe.puts.says ?? foe.says(false, actOf(enemy)), foe.puts.says ?? foe.says(true, actOf(enemy))];
  return { move: foe.puts.move, says: regular, ...(hard === regular ? {} : { hard }) };
}

/** One thing's question with what its hooks are given; null for a thing that asks none. */
export function foeAt(p: PointCtx, uid: number): { readonly foe: Foe; readonly x: FoeCtx } | null {
  const a = asking(p.s).find((y) => y.uid === uid);
  return a === undefined ? null : { foe: a.foe, x: ctxOf(p, a) };
}

// ---- the cage's points ------------------------------------------------------------------------------------------------------

type AnyRun = (x: FoeCtx, p: object) => void;
type AnyFold = (x: FoeFold, p: object) => number;
const mine = (p: object, uid: number): boolean => "th" in p && (p.th as ThingView).uid === uid;

/** A point that changes the fight, asked of every thing on the board. */
const run =
  (k: (typeof RUN_POINTS)[number]) =>
  (p: PointCtx): void =>
    each(p, "at", (at, x) => (at[k] as AnyRun | undefined)?.(x, { ...p, mine: mine(p, x.uid) }));

/** A point that folds a number (`field`), asked of every thing that asks a question. */
const fold =
  (k: (typeof FOLD_POINTS)[number], field: string) =>
  (p: FoldCtx): number =>
    asking(p.s).reduce(
      (n, a) => {
        const h = a.foe.at?.[k] as AnyFold | undefined;
        return h === undefined ? n : h({ ...selfOf(p.s, a), ctx: p.ctx, hard: p.ctx.hard === true }, { ...p, [field]: n, mine: mine(p, a.uid) });
      },
      (p as unknown as Record<string, number>)[field]!,
    );

/** The bars each thing kept down of those put up at the last asking of `barsPut`, by uid (`foesTook`). */
let took: readonly { readonly uid: number; readonly n: number }[] = [];
/** What each thing kept down, or took, of the bars a card has just been asked for: read right after the points' `barsPut`. */
export const foesTook = (): readonly { readonly uid: number; readonly n: number }[] => took;
/** `barsPut`, each thing given what the one before it left, and what each of them kept noted. */
const barsPut = (p: Parameters<NonNullable<Points["barsPut"]>>[0]): number => {
  const by: { readonly uid: number; readonly n: number }[] = [];
  let n = p.n;
  for (const a of asking(p.s)) {
    const left = a.foe.at?.barsPut?.({ ...selfOf(p.s, a), ctx: p.ctx, hard: p.ctx.hard === true }, { ...p, n, mine: false }) ?? n;
    if (left < n) by.push({ uid: a.uid, n: n - left });
    n = left;
  }
  took = by;
  return n;
};

/** The number each folded point hands on (ops/index.ts `at`). */
const FIELD: Readonly<Record<(typeof FOLD_POINTS)[number], string>> = {
  loud: "n", hush: "n", hears: "n", noisePanic: "rough", room: "room", heads: "heads", barsLeft: "left", holdPrice: "price", hypeRead: "hype", barsPut: "n", hypeGiven: "n",
};

const runs = Object.fromEntries(RUN_POINTS.map((k) => [k, run(k)])) as Pick<Points, (typeof RUN_POINTS)[number]>;
const folds = Object.fromEntries(FOLD_POINTS.map((k) => [k, fold(k, FIELD[k])])) as unknown as Pick<Points, (typeof FOLD_POINTS)[number]>;

/** The family through which the cage's points ask the table: it builds no card's word and no trophy. */
export const foes: Family = {
  ...stubFamily("foes", "P-foes", []),
  at: {
    ...runs,
    ...folds,
    barsPut,
    turnStart: (p) => {
      foesEnter(p);
      runs.turnStart!(p);
    },
    ran: foesRan,
    afterDraw: (p) => each(p, "starts", (hook, x) => hook(x, p.turn)),
    burst: (p) => foeFalls(p, p.th.uid, "burst"),
    prized: (p) => {
      runs.prized!(p);
      foesPutIn(p);
    },
  },
};

// The trophies' plain uses (2026-12-23, the coordinator): each trophy is good by itself in most decks, and what it does with
// one certain card or kind of card is on top of that. Of 58 trophies, 29 did nothing in the first fight after they were
// taken for four decks of five (246 fights on Hard, nine kinds of deck).
//
// What each gives and when is data (content/relics.ts `PLAIN`), and this family gives it, at the points of ops/family.ts:
// one place acts, whatever the trophy. A trophy's words are its rule's, in one sentence or two, and read the same data. The
// uses that change a number on the way (Tally Wall's, The Padded Cage's push) stand with their trophy's rule.

import type { EncSim, Game, Json } from "../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { PlainUse } from "../../content/relics.ts";
import { PLAIN, TROPHIES } from "../../content/relics.ts";
import type { CageRun, CageState, RuleCtx, ThingView, TrophyKey } from "../types.ts";
import { CAGE } from "../types.ts";
import type { Family, PointCtx, Points } from "./ops/family.ts";
import { giveCreeped } from "./ops/dread.ts";
import { famOf } from "./ops/index.ts";
import { giveJittery } from "./ops/marks.ts";
import { PUTS_BARS } from "./now.ts";
import { BAR, BLOCK, FOE_HP, moneyWorth } from "./value.ts";

/** What the plain uses keep in a fight (`CageState.fam.plain`): those given already that come once a fight or once a turn, and his health as it began. */
export type PlainState = { fight: TrophyKey[]; turn: TrophyKey[]; health: number | null };

const fresh = (): PlainState => ({ fight: [], turn: [], health: null });
const peek = (s: CageState): PlainState | undefined => s.fam?.plain;

/** A trophy's plain use, where it has one here. */
const useOf = (k: TrophyKey): PlainUse | undefined => (PLAIN as Partial<Readonly<Record<TrophyKey, PlainUse>>>)[k];
const USES = Object.entries(PLAIN) as readonly (readonly [TrophyKey, PlainUse])[];
const heldOn = (r: RuleCtx["r"], on: PlainUse["on"]): typeof USES => USES.filter(([k, u]) => u.on === on && r[k]);

/** The loose thing with the most nerve, the first on the board on a tie. */
const hardest = (all: readonly ThingView[]): readonly ThingView[] => all.reduce<readonly ThingView[]>((best, th) => (best[0] === undefined || th.nerve > best[0].nerve ? [th] : best), []);

/** Whom a use reaches: the thing it is about, one loose thing, every one, or every one but the thing it is about. */
function reached(u: PlainUse, p: PointCtx, it: ThingView | undefined): readonly ThingView[] {
  switch (u.to) {
    case "it":
      return it === undefined ? [] : [it];
    case "one":
      return hardest(p.kit.loose());
    case "others":
      return p.kit.loose().filter((th) => th.uid !== it?.uid);
    default:
      return p.kit.loose();
  }
}

/** Gives a trophy's plain use, `it` the thing it is about where there is one; nothing where it came already this fight or this turn. */
function give(k: TrophyKey, u: PlainUse, p: PointCtx, it?: ThingView): void {
  const { s, port, kit } = p;
  if (u.once !== undefined) {
    if (peek(s)?.[u.once].includes(k) === true) return;
    famOf(s, "plain")[u.once].push(k);
  }
  // Mixed Bag's Block and bars are said with its Hype, in one line.
  const tell = (n: number, uid?: number): void => (u.hype === undefined ? port.emit(`plain:${k}`, n, uid) : undefined);
  const block = (u.block ?? 0) * (u.each === "loose" ? kit.loose().length : 1);
  if (block > 0) {
    tell(block);
    port.block(block);
  }
  if (u.bars !== undefined) {
    s.bars += u.bars;
    tell(u.bars);
  }
  if (u.hype !== undefined) kit.addHype(u.hype, `plain:${k}`);
  if (u.draw !== undefined) {
    tell(u.draw);
    if (u.on === "second") port.draw(u.draw);
    else kit.dig(u.draw);
  }
  if (u.heal !== undefined) {
    const got = port.heal(u.heal);
    if (got > 0) tell(got);
  }
  if (u.calm !== undefined && it !== undefined) {
    const off = s.panic[String(it.uid)] ?? 0;
    delete s.panic[String(it.uid)];
    if (off > 0) tell(off, it.uid);
  }
  if (u.fright !== undefined) {
    const to = reached(u, p, it);
    if (to.length > 0) tell(u.fright, u.to === "it" ? it?.uid : undefined);
    for (const th of to) kit.frighten(th.uid, u.fright);
  }
  if (u.loud !== undefined) {
    tell(u.loud);
    s.noise += u.loud;
    kit.noise({ landed: u.loud, rough: u.loud });
  }
  for (const th of u.creep === undefined && u.spook === undefined && u.jitter === undefined ? [] : reached(u, p, it)) {
    if (u.creep !== undefined) giveCreeped(p, th.uid, u.creep, k);
    if (u.jitter !== undefined) giveJittery(s, port, th.uid, u.jitter);
    if (u.spook !== undefined) {
      for (let i = 0; i < u.spook; i++) s.spooked.push(th.uid);
      tell(u.spook, th.uid);
    }
  }
}

const giveAll = (on: PlainUse["on"], p: PointCtx, it?: ThingView): void => {
  for (const [k, u] of heldOn(p.ctx.r, on)) give(k, u, p, it);
};

/** The money each trophy's plain use pays as a fight is won (`close`), and the reward page names it by (index.ts `extra`). */
export function plainPays(es: EncSim, s: CageState, r: RuleCtx["r"]): readonly { readonly trophy: TrophyKey; readonly n: number }[] {
  const before = new Set(((es.run.mech?.[CAGE] as unknown as CageRun | undefined)?.cells ?? []).flatMap((c) => c.kinds));
  const found = new Set(s.cells.flatMap((c) => c.kinds).filter((x) => !before.has(x))).size;
  const health = peek(s)?.health ?? null;
  const times = (on: PlainUse["on"]): number => (on === "won" || (on === "unhurt" && health !== null && es.run.hp >= health) ? 1 : on === "found" ? found : on === "door" ? s.cells.length : 0);
  return USES.flatMap(([trophy, u]) => (r[trophy] && u.money !== undefined && times(u.on) > 0 ? [{ trophy, n: u.money * times(u.on) }] : []));
}

/** The card that would bring a fight's first use is paid by the trophy's own rule: the first is spent, and no later card is it. */
const spend = (on: PlainUse["on"], p: PointCtx): void => {
  for (const [k, u] of heldOn(p.ctx.r, on)) if (u.once !== undefined && peek(p.s)?.[u.once].includes(k) !== true) famOf(p.s, "plain")[u.once].push(k);
};

const at: Points = {
  turnStart: (p) => {
    const { s, port, ctx, kit, turn } = p;
    if (turn === 1 && heldOn(ctx.r, "unhurt").length > 0) famOf(s, "plain").health = port.health();
    const st = peek(s);
    if (st !== undefined && st.turn.length > 0) st.turn = [];
    if (turn === 1) giveAll("fight", p);
    if (turn === 2) giveAll("second", p);
    giveAll("turn", p);
    // What a turn's start frightened out of its last nerve runs in at once, as it does after a card.
    if (USES.some(([k, u]) => ctx.r[k] && (u.fright !== undefined || u.loud !== undefined) && (u.on === "turn" || (turn === 1 && u.on === "fight")))) kit.runIn();
  },
  aim: (p) => giveAll("aim", p, p.th),
  ran: (p) => giveAll("runIn", p, p.th),
  door: (p) => {
    for (const [k, u] of heldOn(p.ctx.r, "caught")) give(k, { ...u, ...(u.heal === undefined ? {} : { heal: u.heal * p.cell.kinds.length }) }, p);
  },
  // The Stick of Chalk is out as a fight starts, as after a door on one (rules.ts `loud`).
  init: ({ s, ctx }) => {
    if (ctx.r.chalk) s.chalk.ready = ctx.t.chalk;
  },
  // Party Popper's and Whistle's first card, where that card is not one their rule pays already.
  afterNoise: (p) => (p.big ? spend : giveAll)("noise", p),
  played: (p) => {
    (p.landed < p.ctx.t.bigLoud ? giveAll : spend)("card", p);
    if (p.card?.words?.some((w) => PUTS_BARS.has(w)) === true) giveAll("bars", p);
    if (p.landed > 0 || heldOn(p.ctx.r, "quiet").length === 0) return;
    giveAll("quiet", p);
    p.kit.runIn();
  },
  close: ({ es, s, ctx, won }) => {
    const pays = won ? plainPays(es, s, ctx.r) : [];
    for (const { trophy, n } of pays) emitMech(es, CAGE, `plain:${trophy}`, n);
    return pays.reduce((sum, x) => sum + x.n, 0);
  },
};

// ---- words and worth ----------------------------------------------------------------------------------------------------

const cards = (n: number): string => (n === 1 ? "a card" : `${n} cards`);

/** A plain use in a sentence of its own, for the trophies whose rule is not said in one sentence with it. */
export function plainSaid(k: keyof typeof PLAIN): string {
  const u: PlainUse = PLAIN[k];
  const first = u.once === "fight" ? "each fight" : "each turn";
  switch (u.on) {
    case "fight":
      if (u.loud !== undefined) return `Each fight starts with Loud ${u.loud}.`;
      if (u.fright !== undefined) return `As each fight starts, every loose thing takes ${u.fright} Fright.`;
      if (u.spook !== undefined) return "Each fight starts with one thing Spooked.";
      if (u.creep !== undefined) return `Each fight starts with ${u.creep} ${u.creep === 1 ? "Chill" : "Chills"} on every thing.`;
      if (u.hype !== undefined) return `Each fight starts with ${u.block} Block, ${u.bars} bars and ${u.hype} Hype.`;
      if (u.jitter !== undefined) return `Each fight's first things take ${u.jitter} more Fright when aimed at.`;
      return `Each fight starts with ${u.block} Block${u.each === "loose" ? " for each loose thing" : ""}.`;
    case "second":
      return `As each fight's second turn starts, draw ${cards(u.draw!)}.`;
    case "turn":
      return `As each turn starts, every loose thing takes ${u.fright} Fright.`;
    case "runIn":
      if (u.calm !== undefined) return `The first thing to run in ${first} runs in calm.`;
      if (u.draw !== undefined) return `The first thing to run in ${first} draws you ${cards(u.draw)}.`;
      return u.block !== undefined ? `Each thing that runs in gives you ${u.block} Block.` : `Each thing that runs in gives every loose thing ${u.fright} Fright.`;
    case "caught":
      return `Each thing a door shuts in heals ${u.heal} health.`;
    case "aim":
      if (u.draw !== undefined) return `The first card you aim ${first} draws you ${cards(u.draw)}.`;
      return u.to === "others" ? `Each turn's first aimed card gives other loose things ${u.fright} Fright.` : `Each turn's first aimed card frightens ${u.fright} more.`;
    case "quiet":
      return `Each turn's first Quiet card gives every loose thing ${u.fright} Fright.`;
    case "won":
      return `Each fight you win pays ${u.money} prize money more.`;
    case "unhurt":
      return `A fight won unhurt pays ${u.money} prize money more.`;
    case "found":
      return `The first of each kind you shut in pays ${u.money} prize money.`;
    default:
      throw new Error(`${TROPHIES[k].name}'s plain use is said in its rule's own sentence`);
  }
}

/** Each plain use's line in the log, by what it gave. */
function line(ev: string, n: number, names: readonly string[]): string | null {
  const k = ev.slice("plain:".length) as TrophyKey;
  const u = useOf(k);
  if (!ev.startsWith("plain:") || u === undefined) return null;
  const name = TROPHIES[k].name;
  const it = names[0] ?? "a thing";
  if (u.hype !== undefined) return `${name}: ${u.block} Block, ${u.bars} bars and ${n} Hype.`;
  if (u.block !== undefined) return `${name}: you gain ${n} Block.`;
  if (u.bars !== undefined) return `${name}: you put up ${n === 1 ? "1 bar" : `${n} bars`}.`;
  if (u.draw !== undefined) return `${name}: you draw ${n === 1 ? "a card" : `${n} cards`}.`;
  if (u.heal !== undefined) return `${name}: you heal ${n} health.`;
  if (u.calm !== undefined) return `${name}: ${it} runs in with ${n} extra push less.`;
  if (u.money !== undefined) return `${name}: ${n} prize money more.`;
  if (u.spook !== undefined) return `${name}: ${it} is Spooked.`;
  if (u.loud !== undefined) return `${name}: Loud ${n}.`;
  if (u.fright !== undefined) return u.to === "it" ? `${name}: ${it} takes ${n} Fright more.` : `${name}: every ${u.to === "others" ? "other " : ""}loose thing takes ${n} Fright.`;
  return null;
}

/** How often each comes in the fight the trophies' worths are sized on (value.ts `A_FIGHT`: three turns, two doors, 1.5 things loose, 2.5 run-ins). */
const TIMES: Readonly<Record<PlainUse["on"], number>> = { fight: 1, second: 0.9, turn: 3, runIn: 2.5, door: 2, caught: 2.5, aim: 6, card: 1, noise: 1, quiet: 3, bars: 3, won: 1, unhurt: 0.5, found: 1.2 };
const LOOSE = 1.5;
/** A drawn card stands for the starter's Surprise!. */
const DRAWN = 5;
/** The panic a thing runs in with: a card's Fright past the nerve it had left. */
const PANIC = 2;

/** A point of Hype for a deck that may read none. */
const HYPE = 0.3;

/** What a trophy's plain use is worth a fight, in health: the run policy adds it to its rule's worth. */
export function plainWorth(game: Game, k: TrophyKey): number {
  const u = useOf(k);
  if (u === undefined) return 0;
  const times = u.once === "fight" ? 1 : u.once === "turn" ? Math.min(3, TIMES[u.on]) : TIMES[u.on];
  const reach = u.to === "it" || u.to === "one" ? 1 : u.to === "others" ? 0.7 : LOOSE;
  const each =
    (u.block ?? 0) * (u.each === "loose" ? LOOSE + 0.5 : 1) * BLOCK + (u.bars ?? 0) * BAR + (u.hype ?? 0) * HYPE * FOE_HP + (u.draw ?? 0) * DRAWN * FOE_HP + (u.heal ?? 0) + (u.calm === undefined ? 0 : PANIC * BAR) + (u.money ?? 0) * moneyWorth(game) +
    ((u.fright ?? 0) + (u.loud ?? 0) + (u.creep ?? 0) * 1.5 + (u.jitter ?? 0) * 3 + (u.spook ?? 0) * 2) * reach * FOE_HP;
  return each * times;
}

export const plain: Family = {
  id: "plain",
  part: "P-trophies",
  words: [],
  fresh: (): Json => fresh(),
  apply: (ev) => {
    throw new Error(`the trophies' plain uses have no card word ${ev}`);
  },
  text: (ev) => ev,
  worth: () => 0,
  grows: {},
  line,
  counts: () => [],
  value: () => 0,
  at,
  trophies: {},
};

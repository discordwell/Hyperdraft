// What everybody in Only Skating gets to do, counted: what each card, part, gift and prize gives, saves, returns or denies
// (docs/yard/only-skating/acts.md says what that is for), and how many acts are had in whole runs on Hard, hers and theirs.
//
//   node games/only-skating/players/acts.ts --table [--md]                        the pool by the four, read from its data
//   node games/only-skating/players/acts.ts --play careful --runs 40 --from 2000 --workers 3 --out acts.jsonl
//   node games/only-skating/players/acts.ts --read acts.jsonl [more.jsonl]
//
// `--play` takes any row of rows.ts, a board (`careful@hold-it`) and a part given or kept from her (`careful+toe_caps`) with it. A
// run is a line of the file as soon as it ends, and one the file holds is not played again. `careful~lands` never rides on, and
// `careful~rides` rides on until a landing would win the fight: what the choice she has every turn is worth.
//
// `--set tuning.mech.line.closing.first=3` changes a number of the pack before the runs (several: `a=1;b=2`), for a count before and after.
//
// The four, as they are here:
// - **gives**: a card drawn, an energy, a trick that goes off again;
// - **saves**: what is begun is there next turn: the line and its bar, her Block, her hand, what a landing leaves standing,
//   and a ride whose price is paid (a wipe-out that costs nothing);
// - **returns**: a card that was played is in her hand again;
// - **denies**: a foe's turn that never comes, or comes to less (`halve`).
// The rest is size: points, symbols, Block for the turn, health, coin. A card that costs nothing gives the energy it does not ask.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, CardUid, EventBlock, GameEvent, GameState, LogEntry, Observation } from "../../../packages/core/src/index.ts";
import { compareRiskWrites, defOf, faceOf } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { CARD_KEYS, FIGHTS, PART_KEYS } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { blessingNumbers, blessingsOf } from "../mechanics/debt/blessings.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { COUNTS, IFS, MOMENTS, clauseWords } from "../mechanics/line/effects.ts";
import { PART_ROWS, partWords } from "../mechanics/line/parts.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import type { ActKey, BlessingId, Clause, Do } from "../mechanics/types.ts";
import { LINE, LINE_EV, parsePayload } from "../mechanics/types.ts";
import { debtRunOf, lineOf, lineView } from "./record.ts";
import type { Run } from "./rows.ts";
import { armOf, playRow, playerOf } from "./rows.ts";

// ---- the pool, by the four ------------------------------------------------------------------------------------------------

export const FOUR = ["gives", "saves", "returns", "denies"] as const;
export type Four = (typeof FOUR)[number];

/** Which of the four each word a card may say is; one that is only size is none of them. */
const OF_ACT: Partial<Readonly<Record<ActKey, Four>>> = {
  draw: "gives", energy: "gives", again: "gives", twice: "gives", redeal: "gives", add: "gives", later: "gives", freeGrind: "gives", cheaper: "gives",
  top: "returns", hand: "returns",
  halve: "denies", flinch: "denies",
  stays: "saves", holdBar: "saves", noFall: "saves", softFall: "saves", scabOver: "saves", deathGrip: "saves", hang: "saves",
  land: "saves", landAll: "saves",
};
/** The three acts of the first cards that are named beside their clauses. */
const NAMED: Readonly<Record<string, Four>> = { scabOver: "saves", deathGrip: "saves" };

const N = LINE_TUNING.parts;
/** What a part does and how much, where the rule reads it by its key and no clause of it says so: read here from that rule. */
const OF_PART: Partial<Readonly<Record<PartKey, readonly [does: readonly Four[], acts: string]>>> = {
  folded_deck: [["saves"], `the bar at a ride, and ${N.foldStays} symbol at a landing`],
  night_wheels: [["gives"], `${N.nightWheels} cards on turn 1 and after a ride`],
  flat_bar: [["gives"], "each card's cost over 1; takes 1 of one that is free"],
  razor_tail: [["gives"], "an energy for each plain card, once a fight"],
  wood_chipper: [["gives"], `${N.chips} plays a fight, card and energy; a card of the deck`],
  provosts_whistle: [["denies"], "every foe's turn at a line's second ride"],
  bail_money: [["denies"], "one turn, the one she would die on"],
  long_ride_home: [["saves"], "the bar of the first line that could win, after turn 1"],
  cargo_shorts: [["saves"], `the hand; ${N.cargoFewer} card a turn fewer`],
  blood_tape: [["gives"], `energy at ${N.bloodPer} health each, no end`],
  sponsors_sticker: [["gives"], `${N.stickerEnergy} energy a turn`],
  double_set: [["gives"], "a second landing a turn"],
  bolts: [["saves"], `1 trick a landing, at ${N.boltsTimes} times its points`],
  training_wheels: [["saves"], "every ride's fall"],
  thin_soles: [["gives"], `${N.thinDraw} cards a turn`],
  velvet_rope: [["denies"], "one foe's turn and the first closing in"],
  loose_trucks: [["gives"], `${N.looseEnergy} energy a turn, from turn 2`],
  twin_tail: [["gives"], "a trick for each one played at no energy"],
  pro_model: [["gives"], "a card and an energy for each Style, once a fight"],
  unbending_plate: [["saves"], "all her Block, every turn"],
  can_of_worms: [["saves"], "the symbols of the last 3 cards eaten, on every line"],
  finders_keepers: [["gives", "returns"], "1 card a turn, and once more for each turn it waited, 5 at most, coin, health and a Fix once"],
  stamp_of_approval: [["gives", "returns"], `${N.stampCards} of her last trick as turn 1 ends, for good; ${N.stampFree} free`],
  bald_grip_tape: [["gives"], "2 cards for each Grip"],
};
const G = (id: BlessingId): Readonly<Record<string, number>> => blessingNumbers(id);
const OF_GIFT: Readonly<Record<BlessingId, readonly [does: readonly Four[], acts: string]>> = {
  frenzy: [["gives"], `${G("frenzy")["energy"]} energy a turn`],
  edge: [["saves"], "the spins at a ride"],
  bloodIn: [[], ""], callus: [[], ""], regrowth: [[], ""],
  overgrowth: [["saves"], "all her Block, every turn"],
  more: [["gives"], `${G("more")["cards"]} cards a turn`],
  again: [["gives"], "a trick's symbols a turn"],
  afterglow: [["gives", "saves"], `${G("afterglow")["energy"]} energy on turn 1 and after a ride; ${G("afterglow")["saves"]} symbol a flip`],
  foresight: [["saves"], `${G("foresight")["grip"]} Grip a turn, so a ride`],
  loophole: [["denies"], `${G("loophole")["late"]} closings in, and a Bailiff's turn`],
  upTheSleeve: [["gives"], `${G("upTheSleeve")["less"]} energy a turn`],
};

const often = (c: Clause, style: boolean): string => clauseWords(c, style);
const says = (cs: readonly Clause[], style: boolean, of: Four): string => cs.filter((c) => c.do.some((d: Do) => OF_ACT[d.act] === of)).map((c) => often(c, style)).join(" ");

/** What one of a word is, in acts of hers: a card in hand, an energy, a trick more. Of a foe's turn, the share of it that does not come. */
const HERS: Partial<Readonly<Record<ActKey, number>>> = { draw: 1, energy: 1, again: 1, twice: 1, redeal: 1, add: 1, later: 1, freeGrind: 2, cheaper: 1, top: 1, hand: 1, stays: 1, wipe: -1, pebble: -1 };
const THEIRS: Partial<Readonly<Record<ActKey, number>>> = { halve: 0.5 * COUNTS.foes.usual, flinch: COUNTS.foes.usual };
/** How often a moment comes and how much of a thing is counted, at the game's own usual numbers (`effects.ts` MOMENTS and COUNTS). */
function amounts(fx: readonly Clause[], style: boolean, unit: Partial<Readonly<Record<ActKey, number>>>): number {
  return fx.reduce((n, c) => {
    const times = (style ? MOMENTS[c.on].perFight : c.on === "held" || c.on === "play" ? 1 : MOMENTS[c.on].perPlay) * (c.if === undefined ? 1 : IFS[c.if].often);
    return n + times * c.do.reduce((m, d) => m + (unit[d.act] ?? 0) * d.n * (d.per === undefined ? 1 : COUNTS[d.per].usual / (d.every ?? 1)), 0);
  }, 0);
}
/** The acts of hers a card is up by: a trick's each time it is played, over one that costs an energy and does nothing but itself; a Style's each fight, its card and its energy taken off. */
export function actsOf(key: CardKey, tier: 0 | 1): { readonly hers: number; readonly theirs: number } {
  const c = POOL[key];
  const fx = c.fx?.[tier] ?? [];
  const style = c.style === true;
  const face = (c.draw?.[tier] ?? 0) + (c.energy?.[tier] ?? 0) + (c.energyNext?.[tier] ?? 0);
  return { hers: face + amounts(fx, style, HERS) + (style ? -1 - c.cost[tier] : 1 - c.cost[tier]), theirs: amounts(fx, style, THEIRS) };
}

export type PoolRow = {
  readonly key: string;
  readonly name: string;
  readonly what: "card" | "card, fixed" | "part" | "gift" | "prize";
  readonly rarity: string;
  /** What it pays: its Energy, and what else it takes. */
  readonly pays: string;
  /** The first act of a run it can be had in, and where. */
  readonly from: string;
  readonly does: Readonly<Partial<Record<Four, string>>>;
  /** How much: her acts more a play, a turn or a fight, and foes' turns fewer. */
  readonly acts: string;
};

/** What else a card asks than its energy, in its words. */
function price(key: CardKey, tier: 0 | 1): string {
  const c = POOL[key];
  const out = [`${c.cost[tier]} energy`];
  if (c.snap?.[tier] === true) out.push("Snap");
  for (const x of c.fx?.[tier] ?? []) {
    if (x.purse !== undefined || x.spend !== undefined) out.push(`${x.spend === "all" ? "all her" : x.spend} ${x.purse ?? "Grip"}`);
    for (const d of x.do) if (["lose", "wipe", "clear", "shave", "pebble"].includes(d.act)) out.push(d.act === "lose" ? `${d.n} health${d.per === undefined ? "" : " each"}` : d.act === "wipe" ? "a wipe-out" : d.act === "pebble" ? "a Pebble" : "the bar");
  }
  if (c.calls !== undefined) out.push(`${c.calls} Bailiffs`);
  return out.join(", ");
}

/** A card as it is, or fixed, by the four. */
export function cardRow(key: CardKey, tier: 0 | 1): PoolRow {
  const c = POOL[key];
  const fx = c.fx?.[tier] ?? [];
  const style = c.style === true;
  const does: Partial<Record<Four, string>> = {};
  const add = (f: Four, words: string): void => void (words !== "" && (does[f] = does[f] === undefined ? words : `${does[f]} ${words}`));
  const [draw, energy, next] = [c.draw?.[tier] ?? 0, c.energy?.[tier] ?? 0, c.energyNext?.[tier] ?? 0];
  if (c.cost[tier] === 0) add("gives", "Costs nothing.");
  if (draw > 0) add("gives", `Draw ${draw}.`);
  if (energy > 0) add("gives", `Gain ${energy} energy.`);
  if (next > 0) add("gives", `${next} more energy next turn.`);
  for (const f of FOUR) add(f, says(fx, style, f));
  // What goes on by itself: a word that comes again with every ride, every turn, or each time something is done to her.
  const goes = fx.filter((x) => ["ride", "turn", "hit", "hurt", "end", "blockGained", "gripSpent", "shed", "wipeOut"].includes(x.on) && !x.do.some((d) => OF_ACT[d.act] !== undefined || d.act === "wipe"));
  if (goes.length > 0) add("saves", goes.map((x) => often(x, style)).join(" "));
  if (c.pocket?.[tier] === true) add("saves", "Stays in her hand.");
  for (const a of c.acts ?? []) if (NAMED[a] !== undefined) add(NAMED[a]!, a === "scabOver" ? "Her Block lasts another turn." : "The first wipe-out costs nothing.");
  const { hers, theirs } = actsOf(key, tier);
  const n = (x: number): string => `${x > 0 ? "+" : x < 0 ? "\u2212" : ""}${Math.abs(Math.round(x * 10) / 10)}`;
  const acts = `${n(hers)} ${style ? "a fight" : "a play"}${theirs === 0 ? "" : `, ${n(-theirs)} of theirs`}`;
  return { acts, key: tier === 0 ? key : `${key}+`, name: `${c.name}${tier === 1 ? "+" : ""}`, what: tier === 0 ? "card" : "card, fixed", rarity: c.rarity, pays: price(key, tier), from: c.rarity === "starter" ? "the starter" : "Act 1, any reward", does };
}

function partRow(key: PartKey): PoolRow {
  const p = PARTS[key];
  const fx = PART_ROWS[key].fx ?? [];
  const words = partWords(key, LINE_TUNING);
  const does: Partial<Record<Four, string>> = {};
  const four = OF_PART[key]?.[0] ?? FOUR.filter((f) => fx.some((c) => c.do.some((d) => OF_ACT[d.act] === f)));
  for (const f of four) does[f] = words;
  const at = p.from;
  const fightAt = at === undefined || typeof at === "string" ? null : "trick" in at ? at.trick : [at.fight].flat()[0]!;
  const anywhere = p.found === true || (typeof at === "object" && "too" in at);
  const first = anywhere || fightAt === null ? 1 : (FIGHTS[fightAt]?.act ?? 1);
  const where = at === "run" ? "the first stash" : at === "shop" ? "a shop" : at === "road" ? "the undercity" : fightAt !== null ? ("trick" in (at as object) ? "a spot's trick" : p.rarity === "boss" ? "its boss" : "one hard fight's own") : p.rarity === "boss" ? "a boss" : "any shop or hard fight", seldom = p.found === true ? ", seldom a hard fight" : typeof at === "object" && "too" in at ? ", or any shop or hard fight" : "";
  const own = amounts(fx, true, HERS);
  const theirs = amounts(fx, true, THEIRS);
  const acts = OF_PART[key]?.[1] ?? (own === 0 && theirs === 0 ? "" : `${own > 0 ? `+${r1(own)} a fight` : ""}${theirs > 0 ? `\u2212${r1(theirs)} of theirs a fight` : ""}`);
  return { acts, key, name: p.name, what: at === "road" ? "prize" : "part", rarity: p.rarity, pays: p.most === undefined ? "a place" : `${-p.most} most health`, from: `Act ${first}, ${where}${seldom}`, does };
}

/** Every card an offer deals and the starter's, each fixed too, every part, gift and prize. */
export function poolRows(): readonly PoolRow[] {
  const cards = CARD_KEYS.filter((k) => POOL[k] !== undefined && POOL[k].rarity !== "special").flatMap((k) => [cardRow(k, 0), cardRow(k, 1)]);
  const gifts = blessingsOf().map((b): PoolRow => ({ key: b.id, name: b.name, what: "gift", rarity: "gift", pays: "a debt and its Bailiffs", from: "Act 1, the gods", acts: OF_GIFT[b.id][1], does: Object.fromEntries(OF_GIFT[b.id][0].map((f) => [f, b.says])) }));
  return [...cards, ...PART_KEYS.map(partRow), ...gifts];
}

/** Words of a thing that does none of the four. */
const SIZE = "size only";
export function tableOf(rows: readonly PoolRow[], md: boolean): string {
  const fours = (r: PoolRow): string => FOUR.filter((f) => r.does[f] !== undefined).join(", ") || SIZE;
  const words = (r: PoolRow): string => [...new Set(FOUR.flatMap((f) => r.does[f] ?? []))].join(" ");
  if (!md) return rows.map((r) => `${r.what.padEnd(12)} ${r.name.padEnd(26)} ${fours(r).padEnd(22)} ${r.acts.padEnd(26)} ${r.pays.padEnd(28)} ${r.from.padEnd(30)} ${words(r)}`).join("\n");
  // A page has a card and the same card fixed on one row: what the fix changes stands after the arrow.
  const both = (a: string, b: string | undefined): string => (b === undefined || a === b ? a : `${a || "nothing"} \u2192 ${b || "nothing"}`);
  const head = (what: string): string[] => ["", `### ${what}`, "", "| | Which | How much | How | It pays | From |", "|---|---|---|---|---|---|"];
  const line = (r: PoolRow, fixed?: PoolRow): string => `| ${[r.name, both(fours(r), fixed && fours(fixed)), both(r.acts, fixed?.acts), both(words(r), fixed && words(fixed)), both(r.pays, fixed?.pays), `${r.rarity === "gift" ? "" : `${r.rarity}; `}${r.from}`].map((x) => x.replaceAll("|", "/")).join(" | ")} |`;
  const of = (...what: PoolRow["what"][]): readonly PoolRow[] => rows.filter((r) => what.includes(r.what));
  return [...head("Cards, and what the fix makes of them"), ...of("card").map((r) => line(r, rows.find((x) => x.key === `${r.key}+`))), ...head("Parts"), ...of("part").map((r) => line(r)), ...head("What comes up out of the undercity"), ...of("prize").map((r) => line(r)), ...head("Gifts"), ...of("gift").map((r) => line(r))].join("\n");
}

/** How many of a kind of thing do each of the four, and how many are size and nothing else. */
export function talliesOf(rows: readonly PoolRow[]): string {
  const kinds: readonly PoolRow["what"][] = ["card", "card, fixed", "part", "prize", "gift"];
  const n = (what: PoolRow["what"], f: Four | null): number => rows.filter((r) => r.what === what && (f === null ? FOUR.every((x) => r.does[x] === undefined) : r.does[f] !== undefined)).length;
  return ["| | Of | Give | Save | Return | Deny | Size only |", "|---|---|---|---|---|---|---|", ...kinds.map((k) => `| ${k} | ${rows.filter((r) => r.what === k).length} | ${[...FOUR, null].map((f) => n(k, f)).join(" | ")} |`)].join("\n");
}

// ---- the acts that are had, from played runs -------------------------------------------------------------------------------

/**
 * One turn of hers and theirs after it. `end`: L landed, R rode on, S stood with an empty line, W won it. Hers: cards played, those
 * that took no energy, energy paid, energy left, cards drawn, tricks that went off (a copy is one too), cards of the line that were
 * there as the turn began, cards in it at the end, what the landing dealt. Theirs: moves shown as her turn began, made, held (they
 * lost the turn), felled first; what they hit for, what her Block took of it, the closing-in hit, the health she lost; moves that hit,
 * and those of them her Block took whole. Then the Block she had at the end, what of it was still there as her next turn began, and
 * the cards left in her hand.
 */
export type TurnActs = {
  readonly end: "L" | "R" | "S" | "W";
  plays: number; free: number; paid: number; left: number; drawn: number; tricks: number; carried: number; line: number; deals: number;
  shown: number; made: number; held: number; felled: number; hit: number; stopped: number; closing: number; lost: number; hits: number; whole: number;
  block: number; kept: number; hand: number;
  /** Foes who came in while it was still her turn: each of them sits theirs out. */
  came?: number;
};
/** What one thing did in a fight: times played, energy it gave or saved, cards it drew, tricks it set off again, times it was back, foes' turns it took. */
export type By = { plays?: number; energy?: number; draws?: number; again?: number; back?: number; held?: number; kept?: number; rode?: number; block?: number };
export type FightActs = { readonly fight: string; readonly act: number; readonly tier: string; readonly turns: readonly TurnActs[]; readonly by: Readonly<Record<string, By>>; readonly won: boolean };
/** An offer as she answered it: the act, what kind, what was there, what she took (null: nothing). */
export type Offer = readonly [act: number, kind: string, shown: readonly string[], took: string | null];
export type ActsRun = Run & { readonly acts: readonly FightActs[]; readonly answers: readonly Offer[] };

const blank = (): Omit<TurnActs, "end"> & { end: TurnActs["end"] } => ({ end: "S", plays: 0, free: 0, paid: 0, left: 0, drawn: 0, tricks: 0, carried: 0, line: 0, deals: 0, shown: 0, made: 0, held: 0, felled: 0, hit: 0, stopped: 0, closing: 0, lost: 0, hits: 0, whole: 0, block: 0, kept: 0, hand: 0 });

/** What a thing's clause is, by the words it was heard with. */
const heardAs = new Map<string, readonly Do[]>();
for (const k of CARD_KEYS) for (const t of [0, 1] as const) for (const c of POOL[k]?.fx?.[t] ?? []) for (const st of [false, true]) heardAs.set(`${POOL[k].name}: ${clauseWords(c, st)}`, c.do);
for (const k of PART_KEYS) for (const c of PART_ROWS[k].fx ?? []) heardAs.set(`${k}:${c.on}`, c.do);
const REPEATS: ReadonlySet<string> = new Set(["twin_tail"]);
const HOLDS_FOES: ReadonlySet<string> = new Set(["provosts_whistle", "velvet_rope"]);
const isBlock = (e: LogEntry): e is EventBlock => "block" in e;

/** Counts one run as it is played: hand `watch` to `playRow`. */
export class Counter {
  readonly fights: FightActs[] = [];
  readonly answers: Offer[] = [];
  private at: { fight: string; act: number; tier: string; turns: TurnActs[]; by: Record<string, By> } | null = null;
  private turn = blank();
  /** The foes whose move this turn she was shown, and what became of it. */
  private due = new Map<number, "due" | "held" | "felled">();
  private readonly keyOf = new Map(Object.keys(FIGHTS).map((k) => [k.replace(/-/g, "_"), k]));

  private add(key: string, what: keyof By, n = 1): void {
    if (this.at === null || n === 0) return;
    const b = (this.at.by[key] ??= {});
    b[what] = (b[what] ?? 0) + n;
  }

  private nameOf(s: GameState, uid: number): string {
    const c = s.run.deck[uid as CardUid];
    return c === undefined ? "?" : `${c.card as string}${c.tier > 0 ? "+" : ""}`;
  }

  /** Her turn begins: what each foe shows is due. */
  private begins(s: GameState): void {
    this.turn = blank();
    if (s.screen.screen !== "encounter") return;
    const { enc } = s.screen;
    this.due = new Map();
    // One that rests of its own accord shows no move.
    for (const e of enc.enemies) if (e.hp > 0 && !e.justIn && e.intent !== null && !e.intent.hesitate) this.due.set(e.uid as number, "due");
    this.turn.shown = this.due.size;
    this.turn.carried = lineOf(s)?.cards.length ?? 0;
  }

  watch = (before: GameState, action: Action, after: GameState, events: readonly LogEntry[], seen: Observation): void => {
    this.answer(before, action, seen);
    if (before.screen.screen !== "encounter" && after.screen.screen !== "encounter") return;
    if (before.screen.screen !== "encounter") {
      if (after.screen.screen !== "encounter") return;
      const id = after.screen.enc.caseId as string;
      const key = this.keyOf.get(id) ?? id;
      this.at = { fight: key, act: Number(after.run.act), tier: FIGHTS[key]?.tier ?? "?", turns: [], by: {} };
      this.begins(after);
      this.turn.drawn = after.screen.screen === "encounter" ? after.screen.enc.piles.hand.length : 0;
      this.standing(after, true);
      return;
    }
    if (this.at === null) return;
    const { enc } = before.screen;
    const t = this.turn;
    const line = lineOf(before);
    // The Double Set's first landing is no end of her turn.
    const goesOn = after.screen.screen === "encounter" && after.screen.enc.turn === enc.turn;
    const lands = action.t === "endTurn" && enc.pending === null;
    const ends = lands && !goesOn;
    const played = action.t === "play" ? this.nameOf(before, (action as { readonly card: CardUid }).card as number) : null;
    const printed = action.t === "play" ? (faceOf(game, before.run, (action as { readonly card: CardUid }).card)?.cost ?? 0) : 0;
    if (played !== null) {
      t.plays++;
      this.add(played, "plays");
    }
    if (lands) t.deals += lineView(seen)?.lands.find((l) => l.payload === (action as { readonly payload: string }).payload)?.landing.deals ?? 0;
    if (ends) {
      const p = parsePayload((action as { readonly payload: string }).payload);
      t.left = enc.player.energy;
      t.line = line?.cards.length ?? 0;
      t.hand = enc.piles.hand.length;
      t.end = p === null || p.t === "ride" ? (t.line === 0 ? "S" : "R") : "L";
      if (t.end === "R") for (const c of line?.cards ?? []) this.add(this.nameOf(before, c.uid), "rode");
    }

    let giver = played ?? (ends ? "the turn" : "a choice");
    let blocks = giver;
    let again = played;
    let holding: number[] = [];
    let tricks = 0;
    let firstCost = true;
    /** What the card took of her energy. */
    let asked = 0;
    let phase: "hers" | "theirs" | "next" = "hers";
    let [theirHit, theirStop, block] = [0, 0, enc.player.block];
    let foes = enc.enemies.filter((e) => e.hp > 0).map((e) => ({ uid: e.uid as number, justIn: e.justIn === true }));
    let nextDraws = 0;
    const own = (uid: number | undefined, relic: string | undefined): string => (uid !== undefined ? this.nameOf(before, uid) : (relic ?? "?"));
    const read = (e: GameEvent, inAct: boolean): void => {
      if (e.e === "mech" && e.by === LINE) {
        if (e.ev === LINE_EV.trick) tricks++;
        if (e.ev === LINE_EV.rode || e.ev === LINE_EV.closedIn) t.closing += e.n;
        if (e.ev !== LINE_EV.fired) return;
        const relic = e.about?.relic as string | undefined;
        const who = own(e.about?.card as number | undefined, relic);
        const does = e.told === undefined ? undefined : (heardAs.get(e.told) ?? (relic === undefined ? undefined : PART_ROWS[relic as PartKey]?.fx?.[0]?.do));
        if (does?.some((d) => d.act === "draw" || d.act === "energy" || d.act === "redeal") === true) giver = who;
        if (does?.some((d) => d.act === "block") === true) blocks = who;
        if (does?.some((d) => d.act === "again" || d.act === "twice") === true || REPEATS.has(who)) again = who;
        if (holding.length > 0 && (HOLDS_FOES.has(who) || does?.some((d) => d.act === "flinch") === true)) {
          this.add(who, "held", holding.length);
          holding = [];
        }
        return;
      }
      if (e.e === "energy" && phase === "hers") {
        if (e.delta < 0 && played !== null && firstCost) {
          firstCost = false;
          asked = -e.delta;
          t.paid += asked;
        } else if (e.delta > 0) this.add(giver, "energy", e.delta);
      }
      if (e.e === "cardMoved" && e.to === "hand") {
        if (phase === "next") nextDraws += e.from === "window" || e.from === "unseen" ? 1 : 0;
        else if (e.from === "window" || e.from === "unseen") {
          t.drawn++;
          this.add(giver, "draws");
        } else if (played !== null && e.from === "resolving") this.add(played, "back");
      }
      if (e.e === "intent" && e.hesitate && phase === "hers" && e.actor !== null && this.due.get(e.actor as number) === "due") {
        this.due.set(e.actor as number, "held");
        holding.push(e.actor as number);
      }
      if (e.e === "defeated") {
        if (phase === "hers" && this.due.get(e.enemy as number) === "due") this.due.set(e.enemy as number, "felled");
        foes = foes.filter((f) => f.uid !== (e.enemy as number));
      }
      if (e.e === "arrived") {
        foes.push({ uid: e.enemy as number, justIn: true });
        if (phase === "hers") t.came = (t.came ?? 0) + 1;
      }
      if (e.e === "hit" && e.target.unit === "player" && inAct) {
        theirHit += e.amount;
        theirStop += e.absorbed + (e.taken ?? 0);
      }
      if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 && e.cause !== "heal" && phase !== "next") t.lost -= e.delta;
      if (e.e === "block" && e.unit.unit === "player") {
        if (phase === "next" && e.delta < 0) t.kept = Math.max(0, block + e.delta);
        if (e.delta > 0) this.add(blocks, "block", e.delta);
        block = e.after;
      }
    };
    const walk = (es: readonly LogEntry[], inAct: boolean): void => {
      for (const e of es) {
        if (!isBlock(e)) {
          read(e, inAct);
          continue;
        }
        if (e.block === "enemyTurn") {
          phase = "theirs";
          t.block = block;
          const acting = foes.filter((f) => !f.justIn).map((f) => f.uid);
          let i = 0;
          for (const x of e.children) {
            if (!isBlock(x) || x.block !== "enemyAct") {
              isBlock(x) ? walk(x.children, false) : read(x, false);
              continue;
            }
            while (i < acting.length && !foes.some((f) => f.uid === acting[i])) i++;
            const uid = acting[i++];
            [theirHit, theirStop] = [0, 0];
            const had = t.lost;
            walk(x.children, true);
            if (uid !== undefined && this.due.get(uid) === "due") t.made++;
            t.hit += theirHit;
            t.stopped += theirStop;
            if (theirHit > 0) t.hits++;
            if (theirHit > 0 && t.lost === had) t.whole++;
          }
          continue;
        }
        if (e.block === "turnStart") {
          phase = "next";
          t.kept = block;
        }
        walk(e.children, inAct);
      }
    };
    walk(events, false);
    t.tricks += tricks;
    if (played !== null) {
      if (firstCost) t.free++;
      const saved = printed - asked;
      if (saved > 0) this.add(this.cheapens(before, played), "energy", saved);
      if (tricks > 1) this.add(again === played && !this.repeats(played) && this.waited(before, (action as { readonly card: CardUid }).card as number) ? "finders_keepers" : (again ?? "?"), "again", tricks - 1);
    } else if (tricks > 0) this.add(again ?? "a ride", "again", tricks);
    const [was, now] = [line?.next.back.length ?? 0, after.screen.screen === "encounter" ? (lineOf(after)?.next.back.length ?? 0) : 0];
    if (now > was && lineOf(after) !== null) for (const uid of lineOf(after)!.next.back.slice(was)) this.add(this.nameOf(after, uid), "back");

    if (!ends && after.screen.screen === "encounter") return;
    t.held = [...this.due.values()].filter((x) => x === "held").length;
    t.felled = [...this.due.values()].filter((x) => x === "felled").length;
    if (after.screen.screen !== "encounter") {
      if (after.run.hp > 0) t.end = "W";
      this.at.turns.push(t);
      this.fights.push({ ...this.at, won: after.run.hp > 0 });
      this.at = null;
      return;
    }
    this.at.turns.push(t);
    if (t.kept > 0) this.add(this.keeper(before), "kept", t.kept);
    this.begins(after);
    this.turn.drawn = nextDraws;
    this.standing(after, false);
  };

  private repeats(name: string): boolean {
    const fx = POOL[name.replace("+", "") as CardKey]?.fx ?? [];
    return fx.some((cs) => cs.some((c) => c.do.some((d) => d.act === "again" || d.act === "add")));
  }
  private waited(s: GameState, uid: number): boolean {
    return lineOf(s)?.company.waits?.uid === uid;
  }

  /** Who made a card cheaper than it is printed: itself, or the thing of hers that does. */
  private cheapens(s: GameState, name: string): string {
    const c = POOL[name.replace("+", "") as CardKey];
    if (c?.fx?.some((cs) => cs.some((x) => x.do.some((d) => d.act === "cheaper"))) === true) return name;
    const has = (k: string): boolean => (s.run.relics as readonly string[]).includes(k);
    if (has("flat_bar")) return "flat_bar";
    if (has("stamp_of_approval") && (lineOf(s)?.company.stamped.length ?? 0) > 0) return "stamp_of_approval";
    if (has("razor_tail")) return "razor_tail";
    if (has("wood_chipper")) return "wood_chipper";
    if (debtRunOf(s.run).blessings.some((b) => b.id === "upTheSleeve") && (lineOf(s)?.tricksThisTurn ?? 1) === 0) return "upTheSleeve";
    if (has("blood_tape")) return "blood_tape";
    return "wax";
  }

  private keeper(s: GameState): string {
    if (debtRunOf(s.run).blessings.some((b) => b.id === "overgrowth")) return "overgrowth";
    if ((s.run.relics as readonly string[]).includes("unbending_plate")) return "unbending_plate";
    const line = lineOf(s);
    const card = line?.cards.find((c) => /^(wallride|jersey_barrier|curl_up)/.test(this.nameOf(s, c.uid)));
    return card === undefined ? "Last Rail" : this.nameOf(s, card.uid);
  }

  /** What her turns begin with over the three energy and the five cards, by who gives it. */
  private standing(s: GameState, first: boolean): void {
    if (s.screen.screen !== "encounter") return;
    const has = (k: string): boolean => (s.run.relics as readonly string[]).includes(k);
    const gift = (k: string): boolean => debtRunOf(s.run).blessings.some((b) => b.id === k);
    const line = lineOf(s);
    const rode = line?.rode === true;
    if (gift("frenzy")) this.add("frenzy", "energy", 1);
    if (gift("afterglow") && (first || rode)) this.add("afterglow", "energy", 1);
    if (has("sponsors_sticker") && line?.sponsored === true) this.add("sponsors_sticker", "energy", LINE_TUNING.parts.stickerEnergy);
    if (has("loose_trucks")) this.add("loose_trucks", "energy", LINE_TUNING.parts.looseEnergy);
    if (gift("more")) this.add("more", "draws", 2);
    if (has("thin_soles")) this.add("thin_soles", "draws", LINE_TUNING.parts.thinDraw);
    if (has("night_wheels") && (first || rode)) this.add("night_wheels", "draws", LINE_TUNING.parts.nightWheels);
  }

  /** What she was offered, as she answers it. */
  private answer(s: GameState, a: Action, seen: Observation): void {
    const at = s.screen;
    const act = Number(s.run.act);
    if (at.screen === "reward") {
      const head = at.queue[0];
      if (head === undefined || !("options" in head)) return;
      const shown = (head.options as readonly unknown[]).map((o) => (typeof o === "string" ? o : String((o as { readonly card?: string; readonly thing?: string }).card ?? JSON.stringify(o))));
      if (a.t === "takeCard") this.answers.push([act, head.choice, shown, a.card as string]);
      else if (a.t === "takeRelic") this.answers.push([act, head.choice, shown, a.relic as string]);
      else if (a.t === "skipCard" || a.t === "leaveRelic") this.answers.push([act, head.choice, shown, null]);
    } else if (at.screen === "fence" && a.t === "buyRelic") this.answers.push([act, "shop", at.stock.relics.map((r) => r.relic as string), a.relic as string]);
    const god = a.t === "mech" ? /^take:(.+)$/.exec(a.payload) : null;
    const hub = (seen.screen as { readonly hub?: readonly { readonly key: string; readonly by: string }[] }).hub ?? [];
    if (god !== null) this.answers.push([act, "gods", hub.flatMap((h) => /^mech:debt:take:(.+)$/.exec(h.key)?.[1] ?? []), god[1]!]);
  }
}

/**
 * How a player ends her turns, whatever she would rather: `lands` never rides on with a line she could land; `rides` rides on
 * where the landing she was about to make would not win the fight, `RIDES` times on one line at most and while she has the health for it.
 */
export const MANNERS = ["lands", "rides"] as const;
type Manner = (typeof MANNERS)[number];
const RIDES = 3;
const LANDS_AT = 25;
function mannered(inner: Bot, manner: Manner): Bot {
  return {
    name: `${inner.name}, ${manner}`,
    reset: () => inner.reset(),
    decide: (obs, model) => {
      const d = inner.decide(obs, model);
      const view = lineView(obs);
      if (view === null || !(d.key as string).startsWith("endTurn") || view.lands.length === 0) return d;
      const ends = obs.legal.filter((l) => l.action.t === "endTurn");
      const p = parsePayload((ends.find((l) => l.key === d.key)!.action as { readonly payload: string }).payload);
      const ride = ends.find((l) => parsePayload((l.action as { readonly payload: string }).payload)?.t === "ride");
      const best = [...view.lands].sort((a, b) => Number(b.landing.endsFight) - Number(a.landing.endsFight) || b.landing.fells.length - a.landing.fells.length || b.landing.deals - a.landing.deals)[0]!;
      const land = ends.find((l) => (l.action as { readonly payload: string }).payload === best.payload);
      if (manner === "lands") return (p === null || p.t === "ride") && land !== undefined && best.landing.deals > 0 ? { ...d, key: land.key } : d;
      const taken = view.lands.find((l) => p !== null && l.payload === (ends.find((x) => x.key === d.key)!.action as { readonly payload: string }).payload);
      return taken !== undefined && !taken.landing.endsFight && ride !== undefined && obs.run.hp >= LANDS_AT && view.closing.turns < RIDES ? { ...d, key: ride.key } : d;
    },
  };
}

/** One number of the pack changed before a run is played (`--set tuning.mech.line.ride.energy=9`), for a count before and after. */
function setIn(path: string): void {
  const [where, value] = path.split("=") as [string, string];
  const keys = where.split(".");
  let at = game.content as unknown as Record<string, unknown>;
  for (const k of keys.slice(0, -1)) {
    if (typeof at[k] !== "object" || at[k] === null) throw new Error(`the pack has no ${where}`);
    // The pack's own tables are read only: a changed one is a copy in its place.
    at = (at[k] = Array.isArray(at[k]) ? [...(at[k] as unknown[])] : { ...(at[k] as object) }) as Record<string, unknown>;
  }
  if (!(keys.at(-1)! in at)) throw new Error(`the pack has no ${where}`);
  at[keys.at(-1)!] = JSON.parse(value);
}

/** A row of `--play`: one of rows.ts's, and after a `~` the manner she ends her turns in. */
const botOf = (row: string, search: readonly string[]): Bot => {
  const [player, manner] = row.split("~") as [string, Manner | undefined];
  const bot = playerOf(player, search);
  return manner === undefined ? bot : mannered(bot, manner);
};

export function playActs(row: string, runSeed: number, bot: Bot): ActsRun {
  const c = new Counter();
  const run = playRow(row.split("~")[0]!, runSeed, bot, undefined, c.watch);
  return { ...run, row, acts: c.fights, answers: c.answers };
}

export const readActs = (files: readonly string[]): ActsRun[] => files.flatMap((f) => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as ActsRun) : []));

// ---- reading them -------------------------------------------------------------------------------------------------------------

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const pct = (a: number, b: number): string => `${b === 0 ? "-" : Math.round((100 * a) / b)}%`;
const r1 = (n: number): string => n.toFixed(1);

/** What is counted of a set of fights, a turn of hers and a fight. */
export function countsOf(fights: readonly FightActs[]) {
  const ts = fights.flatMap((f) => f.turns);
  const of = (k: Exclude<keyof TurnActs, "end">): number => sum(ts.map((t) => t[k] ?? 0));
  const played = sum(ts.map((t) => t.plays));
  const again = sum(fights.flatMap((f) => Object.values(f.by).map((b) => b.again ?? 0)));
  const lands = ts.filter((t) => t.end === "L" || t.end === "W");
  // A fight's last turn stops when it is won, so what is left over then says nothing of what she was short of.
  const others = ts.filter((t) => t.end !== "W" && t.plays > 0);
  return {
    fights: fights.length, turns: ts.length, turnsAFight: ts.length / Math.max(1, fights.length),
    plays: played / ts.length, free: of("free") / Math.max(1, played), drawn: of("drawn") / ts.length, paid: of("paid") / ts.length, left: of("left") / ts.length, hand: of("hand") / ts.length,
    leftOthers: mean(others.map((t) => t.left)), handOthers: mean(others.map((t) => t.hand)), spentOthers: others.filter((t) => t.left === 0).length / Math.max(1, others.length),
    again: again / ts.length, carried: of("carried") / ts.length,
    /** Cards played, tricks that went off again and tricks still up from the turn before: all that is at work in a turn. */
    acts: (played + again + of("carried")) / ts.length,
    rides: ts.filter((t) => t.end === "R").length / ts.length, idle: ts.filter((t) => t.plays === 0).length / ts.length,
    deals: mean(lands.filter((t) => t.deals > 0).map((t) => t.deals)), line: mean(lands.map((t) => t.line)),
    shown: of("shown") / ts.length, made: of("made") / ts.length, madeAFight: of("made") / Math.max(1, fights.length), shownAFight: of("shown") / Math.max(1, fights.length),
    felled: of("felled") / Math.max(1, of("shown")), held: of("held") / Math.max(1, of("shown")), never: 1 - of("made") / Math.max(1, of("shown")),
    /** Fights in which no foe ever made a move, and those whose first turn left nobody to make one. */
    quiet: fights.filter((f) => f.turns.every((t) => t.made === 0)).length / Math.max(1, fights.length), firstTurn: fights.filter((f) => f.turns[0] !== undefined && f.turns[0].felled + f.turns[0].held >= f.turns[0].shown).length / Math.max(1, fights.length),
    through: (of("hits") - of("whole")) / Math.max(1, of("shown")),
    whole: of("whole") / Math.max(1, of("hits")), hit: of("hit") / Math.max(1, fights.length), stopped: of("stopped") / Math.max(1, of("hit")), lost: of("lost") / Math.max(1, fights.length),
    came: of("came") / Math.max(1, fights.length), block: of("block") / ts.length, kept: of("kept") / ts.length,
  };
}
export type Counts = ReturnType<typeof countsOf>;

/** How often a number is higher in one of `a` than in one of `b`: 0.5, it says nothing; 1, always. */
export function aucOf(a: readonly number[], b: readonly number[]): number {
  if (a.length === 0 || b.length === 0) return 0.5;
  return mean(a.map((x) => mean(b.map((y) => (x > y ? 1 : x === y ? 0.5 : 0)))));
}

const cut = (k: string): string => k.replace("+", "");

export function pageOfActs(runs: readonly ActsRun[]): string {
  const out: string[] = [];
  const won = runs.filter((r) => r.won);
  const lost = runs.filter((r) => !r.won);
  out.push(`${runs.length} runs on Hard, ${won.length} won; lost in act 1: ${lost.filter((r) => r.act === 1).length}, 2: ${lost.filter((r) => r.act === 2).length}, 3: ${lost.filter((r) => r.act === 3).length}, 4: ${lost.filter((r) => r.act === 4).length}`);
  const acts = [1, 2, 3, 4].map((a) => countsOf(runs.flatMap((r) => r.acts.filter((f) => f.act === a))));
  const row = (name: string, of: (c: Counts) => string): string => `| ${name} | ${acts.map((c) => (c.turns === 0 ? "-" : of(c))).join(" | ")} |`;
  out.push("", "| | Act 1 | Act 2 | Act 3 | Act 4 |", "|---|---|---|---|---|",
    row("fights", (c) => String(c.fights)),
    row("her turns a fight", (c) => r1(c.turnsAFight)),
    row("**ours a turn**: cards played", (c) => r1(c.plays)),
    row("of them at no energy", (c) => pct(c.free, 1)),
    row("cards drawn", (c) => r1(c.drawn)),
    row("energy paid, left over", (c) => `${r1(c.paid)}, ${r1(c.left)}`),
    row("cards left in her hand", (c) => r1(c.hand)),
    row("on a turn that does not win the fight: energy, cards left", (c) => `${r1(c.leftOthers)}, ${r1(c.handOthers)}`),
    row("of those turns, no energy left", (c) => pct(c.spentOthers, 1)),
    row("tricks that went off again", (c) => c.again.toFixed(2)),
    row("cards still in the line from before", (c) => r1(c.carried)),
    row("all at work in a turn", (c) => r1(c.acts)),
    row("all at work in a fight", (c) => r1(c.acts * c.turnsAFight)),
    row("turns ended riding", (c) => pct(c.rides, 1)),
    row("turns with no card played", (c) => pct(c.idle, 1)),
    row("a landing deals", (c) => c.deals.toFixed(0)),
    row("**theirs a turn**: moves shown", (c) => r1(c.shown)),
    row("moves made", (c) => r1(c.made)),
    row("moves shown, made in a fight", (c) => `${r1(c.shownAFight)}, ${r1(c.madeAFight)}`),
    ...(runs.some((r) => r.acts.some((f) => f.turns.some((t) => t.came !== undefined))) ? [row("foes a fight who came in on her turn and sat theirs out", (c) => r1(c.came))] : []),
    row("never made", (c) => pct(c.never, 1)),
    row("felled first", (c) => pct(c.felled, 1)),
    row("held", (c) => pct(c.held, 1)),
    row("fights whose first turn left nobody to make a move", (c) => pct(c.firstTurn, 1)),
    row("fights in which no foe ever made one", (c) => pct(c.quiet, 1)),
    row("hits her Block took whole", (c) => pct(c.whole, 1)),
    row("moves shown that took health of hers", (c) => pct(c.through, 1)),
    row("they hit for in a fight, health it cost", (c) => `${c.hit.toFixed(0)}, ${c.lost.toFixed(0)}`),
    row("Block as their turn begins, still there after it", (c) => `${c.block.toFixed(0)}, ${c.kept.toFixed(0)}`));

  // Where hers come from.
  const by = new Map<string, Required<By>>();
  for (const f of runs.flatMap((r) => r.acts)) for (const [k, b] of Object.entries(f.by)) {
    const key = cut(k);
    const x = by.get(key) ?? { plays: 0, energy: 0, draws: 0, again: 0, back: 0, held: 0, kept: 0, rode: 0, block: 0 };
    for (const w of Object.keys(x) as (keyof By)[]) x[w] += b[w] ?? 0;
    by.set(key, x);
  }
  const heldIn = (k: string): number => runs.filter((r) => r.parts.includes(k) || r.deck.some((c) => cut(c) === k) || (r.gifts ?? []).some((g) => g[0] === k) || r.acts.some((f) => Object.keys(f.by).some((x) => cut(x) === k))).length;
  const top = (w: keyof By, n: number): string => {
    const xs = [...by].filter(([k, b]) => b[w] > 0 && k !== "the turn" && k !== "a choice").sort((a, b) => b[1][w] - a[1][w]);
    const all = sum(xs.map(([, b]) => b[w]));
    return `${all} in all: ${xs.slice(0, n).map(([k, b]) => `${k} ${pct(b[w], all)} (${heldIn(k)} runs)`).join(", ")}`;
  };
  // How many acts a thing gives in a turn of the fights it did anything in, after Act 1.
  const gives = new Map<string, [acts: number, turns: number]>();
  for (const f of runs.flatMap((r) => r.acts.filter((x) => x.act > 1))) for (const [k, b] of Object.entries(f.by)) {
    const n = (b.energy ?? 0) + (b.draws ?? 0) + (b.again ?? 0) + (b.back ?? 0) + (b.held ?? 0);
    const at = gives.get(cut(k)) ?? [0, 0];
    if (n > 0) gives.set(cut(k), [at[0] + n, at[1] + f.turns.length]);
  }
  const most = [...gives].filter(([k, x]) => x[1] >= 25 && !["a choice", "their own"].includes(k)).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]).slice(0, 20);
  out.push("", `acts a turn, where it did anything, from Act 2: ${most.map(([k, [n, t]]) => `${k} ${(n / t).toFixed(1)} (${heldIn(k)} runs)`).join(", ")}`);
  out.push("", `energy given or saved: ${top("energy", 14)}`, `cards drawn: ${top("draws", 14)}`, `tricks again: ${top("again", 12)}`, `back in hand: ${top("back", 10)}`, `foes' turns held: ${top("held", 8)}`, `Block she put up: ${top("block", 14)}`, `Block kept: ${top("kept", 8)}`, `rode in a line: ${top("rode", 12)}`);

  // Won against lost: each run's own mean of an act's fights, without the fight that ended it.
  const whole = (r: ActsRun, a: number): Counts | null => {
    const fs = r.acts.filter((f) => f.act === a && f.won);
    return fs.length < 2 ? null : countsOf(fs);
  };
  const reads: readonly (readonly [string, (c: Counts) => number])[] = [
    ["cards played a turn", (c) => c.plays], ["cards drawn a turn", (c) => c.drawn], ["share played at no energy", (c) => c.free], ["tricks again a turn", (c) => c.again], ["still in the line a turn", (c) => c.carried], ["all at work a turn", (c) => c.acts],
    ["a landing deals", (c) => c.deals], ["dealt for each act", (c) => c.deals / Math.max(0.1, c.acts)], ["Block as their turn begins", (c) => c.block], ["Block kept", (c) => c.kept],
    ["their moves never made", (c) => c.never], ["their moves made a fight", (c) => c.madeAFight], ["her turns a fight", (c) => c.turnsAFight],
  ];
  for (const a of [1, 2, 3]) {
    const [w, l] = [won, lost].map((rs) => rs.flatMap((r) => whole(r, a) ?? []));
    out.push("", `Act ${a}, runs won ${w!.length}, lost later ${l!.length}: won, lost, how often the won run's is the higher`);
    for (const [name, of] of reads) out.push(`  ${name.padEnd(28)} ${mean(w!.map(of)).toFixed(2).padStart(8)} ${mean(l!.map(of)).toFixed(2).padStart(8)}   ${aucOf(w!.map(of), l!.map(of)).toFixed(2)}`);
  }

  // What one thing makes of a run: Acts 2 and 3 of the fights that had it against those that did not.
  const holds = (r: ActsRun, k: string, act: number): boolean => {
    const at = r.began.find((b) => b[0] === act);
    return at !== undefined && (at[2].includes(k) || at[1].some((c) => cut(c) === k)) || (r.gifts ?? []).some((g) => g[0] === k && g[1] < act);
  };
  const things = [...PART_KEYS, ...CARD_KEYS, ...blessingsOf().map((b) => b.id)] as readonly string[];
  out.push("", "in Acts 2 and 3, begun with it and without: runs, won; all at work a turn; a landing deals; their moves made a fight; health a fight");
  const lines: [number, string][] = [];
  for (const k of things) {
    const split = (has: boolean): { readonly runs: number; readonly won: number; readonly c: Counts } => {
      const at = runs.flatMap((r) => [2, 3].filter((a) => holds(r, k, a) === has && r.acts.some((f) => f.act === a)).map((a) => [r, a] as const));
      const rs = [...new Set(at.map(([r]) => r))];
      return { runs: rs.length, won: rs.filter((r) => r.won).length, c: countsOf(at.flatMap(([r, a]) => r.acts.filter((f) => f.act === a))) };
    };
    const [y, n] = [split(true), split(false)];
    if (y.runs < 5 || n.runs < 5) continue;
    const say = (x: typeof y): string => `${String(x.won).padStart(3)}/${String(x.runs).padEnd(3)} ${r1(x.c.acts).padStart(5)} ${x.c.deals.toFixed(0).padStart(5)} ${x.c.madeAFight.toFixed(1).padStart(4)} ${x.c.lost.toFixed(1).padStart(5)}`;
    lines.push([y.c.acts - n.c.acts, `  ${k.padEnd(24)} ${say(y)}   | ${say(n)}`]);
  }
  out.push(...lines.sort((a, b) => b[0] - a[0]).map((l) => l[1]));

  // What is taken whenever it is there, and what never is.
  const offers = new Map<string, [shown: number, took: number, wonWith: number]>();
  for (const r of runs) for (const [, , shown, took] of r.answers) for (const x of new Set(shown)) {
    const o = offers.get(x) ?? [0, 0, 0];
    offers.set(x, [o[0] + 1, o[1] + (took === x ? 1 : 0), o[2] + (took === x && r.won ? 1 : 0)]);
  }
  const rows = [...offers].filter(([, o]) => o[0] >= 4).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]);
  const say = ([k, o]: readonly [string, [number, number, number]]): string => `${k} ${o[1]}/${o[0]}`;
  out.push("", `taken most when offered (4 times or more): ${rows.slice(0, 40).map(say).join(", ")}`, `never taken: ${rows.filter(([, o]) => o[1] === 0).map(say).join(", ")}`);
  const answers = runs.flatMap((r) => r.answers.filter((x) => x[1] === "card"));
  out.push(`card rewards passed: ${answers.filter((x) => x[3] === null).length} of ${answers.length}`);
  return out.join("\n");
}

if (!isMainThread && (workerData as { readonly acts?: readonly string[] } | null)?.acts !== undefined) {
  compareRiskWrites(false);
  const bots = new Map<string, Bot>();
  const { acts: search, sets } = workerData as { readonly acts: readonly string[]; readonly sets: readonly string[] };
  for (const x of sets) setIn(x);
  parentPort!.on("message", ({ row, runSeed }: { readonly row: string; readonly runSeed: number }) => {
    if (!bots.has(row)) bots.set(row, botOf(row, search));
    parentPort!.postMessage(playActs(row, runSeed, bots.get(row)!));
  });
} else if (isMainThread && process.argv[1]?.endsWith("players/acts.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  if (process.argv.includes("--read")) console.log(pageOfActs(readActs(process.argv.slice(process.argv.indexOf("--read") + 1).filter((a) => !a.startsWith("--")))));
  else if (process.argv.includes("--table")) console.log([talliesOf(poolRows()), tableOf(poolRows(), process.argv.includes("--md"))].join("\n"));
  else if (arg("--play") !== undefined) {
    const out = arg("--out") ?? "acts.jsonl";
    const rows = arg("--play")!.split(",");
    for (const r of rows) armOf(r.split("~")[0]!);
    const had = new Set(readActs([out]).map((r) => `${r.row}:${r.seed}`));
    const jobs = seedsOf("dev", Number(arg("--runs") ?? 40), Number(arg("--from") ?? 0)).flatMap((runSeed) => rows.map((row) => ({ row, runSeed }))).filter((j) => !had.has(`${j.row}:${j.runSeed}`));
    const search = arg("--steps") === undefined ? [] : ["--max-steps", arg("--steps")!];
    const sets = arg("--set")?.split(";") ?? [];
    await Promise.all(
      Array.from({ length: Math.min(Number(arg("--workers") ?? 3), jobs.length) }, () => new Promise<void>((done, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { acts: search, sets } });
        const next = (): void => {
          const j = jobs.shift();
          if (j === undefined) void w.terminate().then(() => done());
          else w.postMessage(j);
        };
        w.on("message", (r: ActsRun) => {
          appendFileSync(out, `${JSON.stringify(r)}\n`);
          next();
        });
        w.on("error", fail);
        next();
      })),
    );
  }
}

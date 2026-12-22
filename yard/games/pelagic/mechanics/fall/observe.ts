// What the screen and the text game see of the fall (T4 unit fall-value; the architect's headers, 2026-12-19; 6.1
// `observe`, `narrate`, `tell`, `amountNow`, `cause`). `observe` is `FallView` below, in `mech.fall`: the graphics lane's
// screen draws it and nothing else, so its shape is the contract with that lane (the screens of bible/screens.json).
//
// The view is the table a Magic player knows (the Combat screen's row): each follower with its printed and present
// numbers, what it ate, its damage this round and the order the game proposes for it (or, once her turn has ended, the
// order it took, which the hunt's turn reads); the sources with their colours and whether they are rested; the mana she
// may spend; the fall and what her side put down this turn; Grown on each foe; each kin with the numbers a follower has
// (a creature is its power and toughness on both sides), whether it is tapped, and whom it will block and why for the
// proposed orders (promise 9, the rule on the screen); the
// hand's limit. Every number is read from the rules' own readers (floor.ts, round.ts), never worked out again here.

import type { CardUid, EncSim, EnemyUid, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import type { BlockWhy, Clause, Colour, FallAmount, FallState, KinBlock, ManaPool, Order, OrderKind, StrikeRef } from "../types.ts";
import { COLOUR_WORD, COLOURS, FALL_EV, parsePayload } from "../types.ts";
import { amountOf } from "./cardop.ts";
import { manaNow } from "./counts.ts";
import { cardOf, faceAt, fallKeepsakes, foeOf } from "./data.ts";
import { canBlock, faceOfFollower, foePowerOf, powerOf, pumpOf, theHunter, toughnessOf } from "./floor.ts";
import { handLimit } from "./hand.ts";
import { fallEndTurn, followerName } from "./payload.ts";
import { rivalHand, rivalLaid } from "./rival.ts";
import { byJoined, isKin, kinBlocks, stings } from "./round.ts";
import { kitName } from "./run.ts";
import { fallTuning } from "./tuning.ts";

/** Power and toughness, as a creature of either side has them. */
export type Body = { readonly power: number; readonly toughness: number };

/** How a number on a plate stands to the printed one: as printed, more, or less. */
export type Against = "printed" | "more" | "less";

/**
 * What a creature's plate says, one form for both sides (2026-12-21, the owner: "let's just do everything with power &
 * toughness, full MTG!"): its power now, its toughness less the damage on it, and how each stands to the printed number.
 */
export type PlateNumbers = Body & { readonly powerIs: Against; readonly toughnessIs: Against };

const against = (now: number, printed: number): Against => (now > printed ? "more" : now < printed ? "less" : "printed");

/** A creature's plate from its printed body, its body now and the damage on it. */
export function plateOf(printed: Body, now: Body, damage: number): PlateNumbers {
  const toughness = now.toughness - damage;
  // Damage shows as less whatever it grew to, as a player of Magic reads it.
  return { power: now.power, toughness, powerIs: against(now.power, printed.power), toughnessIs: damage > 0 ? "less" : against(toughness, printed.toughness) };
}

/** A body as it is said and drawn: "1/5". Nothing else in the game has this form. */
export const bodyWord = (b: Body): string => `${b.power}/${b.toughness}`;

/** One follower as the screen draws it. `order` is the order the payload proposed for it, or null. */
export type FollowerView = {
  readonly id: number;
  readonly kind: string;
  readonly name: string;
  /** Its card's uid (it stands in the exhausted pile), or null for a fry or a kit piece. */
  readonly card: number | null;
  readonly tier: number;
  readonly printed: Body;
  /** Its power and its whole toughness now, `damage` not taken off. */
  readonly now: Body;
  /** What its plate says: the numbers now, the damage taken off the toughness. */
  readonly plate: PlateNumbers;
  readonly bites: number;
  /** This round's +power/+toughness from cards, gone as her next turn starts. */
  readonly pump: { readonly power: number; readonly toughness: number };
  /** Damage on it this round, worn off as her next turn starts (promise 11). */
  readonly damage: number;
  readonly isNew: boolean;
  /** It struck, ate or tended this turn, so it cannot guard in the hunt's turn; untapped as her next turn starts. */
  readonly tapped: boolean;
  readonly order: OrderKind | null;
  /** For a guard, the shown strike it stands against: the hunter's (`h`) or a kin's uid. */
  readonly guards: StrikeRef | null;
  /** Its row on the floor (two rows of three, promise 30) and its place in the row. */
  readonly row: 0 | 1;
  readonly place: number;
};

/** One kin as the screen draws it: the numbers a follower has, by the same names. */
export type KinView = {
  readonly uid: number;
  readonly name: string;
  readonly printed: Body;
  /** Its power and its whole toughness now, `damage` not taken off. */
  readonly now: Body;
  readonly plate: PlateNumbers;
  /** What it ate this fight, each bite +1/+1. */
  readonly bites: number;
  /** Damage on it this round, worn off as her next turn starts. */
  readonly damage: number;
  /** It struck or ate in the hunt's last turn, so it cannot block this turn; it untaps as the hunt's next turn begins. */
  readonly tapped: boolean;
  /** Whether it may block this turn: untapped, and neither Dazzled nor Grabbed. */
  readonly canBlock: boolean;
  /** Any damage it deals a follower kills it. */
  readonly stings: boolean;
  /** The striker it will block for the orders shown, and why; null: none. */
  readonly blocks: { readonly striker: number; readonly why: BlockWhy } | null;
};

/** A kin's block (promise 9) with the names the text game says it by. */
export type BlockView = KinBlock & { readonly kinName: string; readonly strikerName: string };

/** The fall's view, as `observe` returns it (plain JSON). */
export type FallView = {
  readonly followers: readonly FollowerView[];
  readonly floor: number;
  readonly sources: readonly { readonly card: number; readonly colours: readonly Colour[]; readonly rested: boolean }[];
  readonly mana: ManaPool;
  /** The mana she may spend now: the pool and each ready seam (counts.ts `manaNow`). */
  readonly manaNow: number;
  readonly fall: number;
  readonly putDown: number;
  readonly glowing: boolean;
  readonly glowNext: boolean;
  readonly away: boolean;
  readonly handLimit: number;
  readonly blocks: readonly BlockView[];
  /** The kin standing, in the board's order. The hunter is no creature: it has a life total, core's `hp`, and no body. */
  readonly kin: readonly KinView[];
  /** Grown on each foe, by uid. */
  readonly grown: Readonly<Record<string, number>>;
  /** The payload the game proposes for this turn's end, while it is her turn; null after. */
  readonly proposed: string | null;
  /** Kit pieces waiting for a place on a full floor, by name (promise 30). */
  readonly kitWaiting: readonly string[];
  /** Whether the opening six were dealt again (promise 19); said on the fight's first turn. */
  readonly dealtAgain: boolean;
  /** F1's deck foe's hand, face up, in the order it plays (rival.ts `rivalHand`); null under the built arm. */
  readonly rivalHand: readonly string[] | null;
  /** F1's deck foe's laid sources, what it can pay each turn; null under the built arm. */
  readonly rivalSources: number | null;
};

/** The orders the screen shows: the game's proposal while it is her turn, else the orders the round took. */
function shownOrders(es: EncSim, s: FallState): { readonly proposed: string | null; readonly orders: readonly Order[] } {
  if (es.enc.outcome !== null || es.enc.phase !== "player") return { proposed: null, orders: s.orders };
  const proposed = fallEndTurn.menu(es)[0] ?? null;
  const p = proposed === null ? null : parsePayload(proposed);
  return { proposed, orders: p === null || "refused" in p ? [] : p.orders };
}

/** The kin standing as the screen draws them, each with the block it makes among these. */
export function kinViews(es: EncSim, s: FallState, blocks: readonly KinBlock[]): readonly KinView[] {
  return es.enc.enemies
    .filter((e) => isKin(es, e))
    .map((e): KinView => {
      const uid = e.uid as number;
      const def = es.game.content.enemies[e.enemy];
      const printed: Body = { power: foeOf(es.game, e.enemy)?.power ?? 0, toughness: def?.hp ?? e.maxHp };
      // A kin's toughness is its most health and the damage on it what is gone of it (foes.ts).
      const now: Body = { power: foePowerOf(es, s, e), toughness: e.maxHp };
      const damage = e.maxHp - e.hp;
      const b = blocks.find((x) => x.kin === uid);
      return {
        uid,
        name: def?.name ?? "A kin",
        printed,
        now,
        plate: plateOf(printed, now, damage),
        bites: s.grown[String(uid)] ?? 0,
        damage,
        tapped: s.tapped.includes(uid),
        canBlock: canBlock(s, e),
        stings: stings(es, e),
        blocks: b === undefined ? null : { striker: b.striker, why: b.why },
      };
    });
}

export function fallView(es: EncSim, s: FallState): FallView {
  const { game } = es;
  const t = fallTuning(game);
  const perRow = Math.ceil(t.floor / 2);
  const { proposed, orders } = shownOrders(es, s);
  const followers = byJoined(s.followers).map((f, i): FollowerView => {
    const body = faceOfFollower(game, f).body ?? { power: 0, toughness: 0 };
    const o = orders.find((x) => x.follower === f.id);
    const printed: Body = { power: body.power, toughness: body.toughness };
    const now: Body = { power: powerOf(es, s, f), toughness: toughnessOf(es, s, f) };
    return {
      id: f.id,
      kind: f.kind,
      name: followerName(game, f),
      card: f.card,
      tier: f.tier,
      printed,
      now,
      plate: plateOf(printed, now, f.damage),
      bites: f.bites,
      pump: pumpOf(s, f),
      damage: f.damage,
      isNew: f.isNew,
      tapped: f.tapped,
      order: o?.kind ?? null,
      guards: o?.guards ?? null,
      row: i < perRow ? 0 : 1,
      place: i % perRow,
    };
  });
  const named = new Map(followers.map((f) => [f.id, f.name]));
  const kinName = (uid: number): string => {
    const e = enemyByUid(es, uid as EnemyUid);
    return (e === null ? undefined : game.content.enemies[e.enemy]?.name) ?? "A kin";
  };
  const met = kinBlocks(es, s, orders);
  const blocks = met.map((b): BlockView => ({ ...b, kinName: kinName(b.kin), strikerName: named.get(b.striker) ?? "a follower" }));
  return {
    followers,
    floor: t.floor,
    sources: s.sources.map((x) => ({ card: x.card, colours: [...x.colours], rested: x.rested })),
    mana: { ...s.mana },
    manaNow: manaNow(es, s),
    fall: s.fall,
    putDown: s.putDown,
    glowing: s.glowing,
    glowNext: s.glowNext,
    away: s.away,
    handLimit: handLimit(game, es.run),
    blocks,
    kin: kinViews(es, s, met),
    grown: { ...s.grown },
    proposed,
    kitWaiting: s.kitWaiting.map((k) => kitName(game, k)),
    dealtAgain: s.dealtAgain,
    rivalHand: rivalHandNow(es, s),
    rivalSources: fallTuning(es.game).foe === "rival" ? rivalLaid(s) : null,
  };
}

/** The deck foe's hand while its hunter stands, under F1's `rival` arm alone. */
function rivalHandNow(es: EncSim, s: FallState): readonly string[] | null {
  if (fallTuning(es.game).foe !== "rival") return null;
  const hunter = theHunter(es);
  return hunter === null ? null : rivalHand(es, s, hunter);
}

export function fallObserve(es: EncSim, s: FallState): Json {
  return fallView(es, s) as unknown as Json;
}

// ---- the text game's lines ---------------------------------------------------------------------------------------------

const ORDER_WORD: Readonly<Record<OrderKind, string>> = { s: "strikes", g: "guards", e: "eats", t: "tends", w: "waits" };

/** "2 Glow, 1 Heat", the pool's colours; "1 of any colour"; "1 from a seam". */
function manaWords(v: FallView): string {
  const parts = COLOURS.filter((c) => v.mana[c] > 0).map((c) => `${v.mana[c]} ${COLOUR_WORD[c]}`);
  if (v.mana.any > 0) parts.push(`${v.mana.any} of any colour`);
  const pool = COLOURS.reduce((n, c) => n + v.mana[c], v.mana.any);
  const seams = v.manaNow - pool;
  if (seams > 0) parts.push(`${seams} from ${seams === 1 ? "a seam" : "seams"}`);
  return parts.length === 0 ? "none" : parts.join(", ");
}

function followerLine(f: FollowerView): string {
  const marks: string[] = [];
  if (f.bites > 0) marks.push(`ate ${f.bites}`);
  if (f.damage > 0) marks.push(`${f.damage} damage`);
  if (f.isNew) marks.push("new");
  else if (f.tapped) marks.push("tapped");
  if (f.order !== null && f.order !== "w") marks.push(f.order === "g" ? `guards ${f.guards === "h" ? "the hunter's strike" : `foe #${f.guards}`}` : ORDER_WORD[f.order]);
  return `  ${f.id}. ${f.name} ${bodyWord(f.plate)}${marks.length === 0 ? "" : ` (${marks.join(", ")})`}`;
}

/** Why a kin blocks, as a player says it. */
export const BLOCK_WHY: Readonly<Record<BlockWhy, string>> = {
  kills: "it kills it and lives",
  lives: "it lives through it",
  trades: "both die",
  saves: "to save the hunter",
};

/** The fall's lines for the text game: plain, one thing a line (LN2060b), and nothing the chassis already says. */
export function fallNarrate(view: Json, words: Words): readonly string[] {
  void words;
  const v = view as unknown as FallView;
  const lines: string[] = [];
  lines.push(`The fall: ${v.fall}${v.putDown > 0 ? ` (${v.putDown} put down by you this turn)` : ""}.`);
  lines.push(`Mana: ${manaWords(v)}.`);
  if (v.sources.length > 0) lines.push(`Sources: ${v.sources.map((x) => `${x.colours.map((c) => COLOUR_WORD[c]).join("/")}${x.rested ? " (spent)" : ""}`).join(", ")}.`);
  lines.push(`Your floor, ${v.followers.length} of ${v.floor}:${v.followers.length === 0 ? " empty." : ""}`);
  for (const f of v.followers) lines.push(followerLine(f));
  const names = new Map(v.followers.map((f) => [f.id, f.name]));
  for (const k of v.kin) {
    const can = k.tapped ? "tapped, cannot block" : !k.canBlock ? "cannot block" : k.blocks === null ? "untapped, can block" : `will block ${names.get(k.blocks.striker) ?? "a follower"} ${k.blocks.striker}: ${BLOCK_WHY[k.blocks.why]}`;
    lines.push(`${k.name} #${k.uid} ${bodyWord(k.plate)}: ${can}${k.damage > 0 ? `, ${k.damage} damage` : ""}.`);
  }
  if (v.glowing) lines.push("Your floor glows this round.");
  else if (v.glowNext) lines.push("Your floor glows next round.");
  if (v.away) lines.push("Away: the next hit on you this round is stopped.");
  lines.push(`Hand limit: ${v.handLimit}.`);
  if (v.kitWaiting.length > 0) lines.push(`Waiting for a place: ${v.kitWaiting.join(", ")}.`);
  if (v.dealtAgain) lines.push("Your opening hand was dealt again.");
  if (v.rivalHand !== null) lines.push(`The hunter's hand: ${v.rivalHand.length === 0 ? "empty" : v.rivalHand.join(", ")}.`);
  if (v.rivalSources !== null) lines.push(`The hunter's sources: ${v.rivalSources}.`);
  return lines;
}

/** A line for each event of the round ("Follower 2 eats 2."), or null for one the text game leaves unsaid. */
export function fallTell(ev: MechEvent, words: Words): string | null {
  const who = ev.about?.block === undefined ? "A follower" : `Follower ${ev.about.block}`;
  switch (ev.ev) {
    case FALL_EV.spend:
      return "A card over your hand's limit is spent.";
    case FALL_EV.eat:
      return `${who} eats ${ev.n}.`;
    case FALL_EV.gulp:
      return `${who} gulps ${ev.n}.`;
    case FALL_EV.block:
      return `A kin blocks follower ${ev.n}.`;
    case FALL_EV.strike:
      return `${who} strikes the hunter for ${ev.n}.`;
    case FALL_EV.sink:
      return `${ev.n} sinks into the fall.`;
    case FALL_EV.tend:
      return `${who} tends: ${ev.n} into the fall.`;
    case FALL_EV.vent:
      return ev.n > 0 ? `${ev.n} vented from the fall.` : null;
    case FALL_EV.guard:
      return `${who} guards and takes ${ev.n}.`;
    case FALL_EV.huntEats:
      return `The hunt eats ${ev.n}.`;
    case FALL_EV.stays:
      return "A kin stays back.";
    case FALL_EV.late:
      return `The fight runs long: the hunter Grows ${ev.n}.`;
    case FALL_EV.join:
      return `Follower ${ev.n} joins your floor.`;
    case FALL_EV.flee:
      return ev.n === 1 ? "A kin flees." : `${ev.n} kin flee.`;
    case FALL_EV.dealt:
      return "Your opening hand is dealt again.";
    case FALL_EV.look:
      return `You look at the top ${ev.n === 1 ? "card" : `${ev.n} cards`} of your deck.`;
    case FALL_EV.pick:
      return ev.n <= 1 ? "You take the top card of your deck." : `You take one of the top ${ev.n} cards of your deck; the others go to the bottom.`;
    default:
      return null;
  }
}

// ---- a card's number now ------------------------------------------------------------------------------------------------

/** What a Vent deals for each food now: the tuning's `vent` and Warm Stone's more (cardop.ts `vent`). */
export function ventEach(es: EncSim): number {
  return fallTuning(es.game).vent + fallKeepsakes(es.game, es.run).reduce((m, k) => m + (k.k === "ventMore" ? k.n : 0), 0);
}

const readsCount = (a: FallAmount): a is Exclude<FallAmount, number> => typeof a !== "number";

/** A clause's number now where it reads a count (the fall, what was put down, the inks, the Shoal), else null. */
function clauseNow(es: EncSim, s: FallState, c: Clause): number | null {
  switch (c.do) {
    case "damage":
      return readsCount(c.n) ? amountOf(es, s, c.n) : null;
    case "pump":
      return readsCount(c.power) ? amountOf(es, s, c.power) : readsCount(c.toughness) ? amountOf(es, s, c.toughness) : null;
    case "eat":
      return Math.min(c.n, s.fall);
    case "double":
      return s.fall;
    case "vent": {
      const n = c.n === "all" ? s.fall : c.n === "putDown" ? s.putDown : amountOf(es, s, c.n);
      return Math.min(n, s.fall) * ventEach(es);
    }
    default:
      return null;
  }
}

/** A card's number as it stands now (a Vent with 3 in the fall reads 12), or null where it reads no count. */
export function fallAmountNow(es: EncSim, s: FallState, card: CardUid): number | null {
  const inst = es.run.deck[card];
  const fc = inst === undefined ? null : cardOf(es.game, inst.card);
  if (inst === undefined || fc === null) return null;
  const face = faceAt(es.game, fc, inst.tier);
  const clauses = [...(face.does ?? []), ...(fc.source?.onLay ?? []), ...(face.triggers ?? []).flatMap((tr) => tr.does)];
  for (const c of clauses) {
    const n = clauseNow(es, s, c);
    if (n !== null) return n;
  }
  return null;
}

/** The cause of a loss in words ("the hunt"). */
export const FALL_CAUSE = "the hunt";

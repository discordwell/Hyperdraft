// The fight as the water draws it: every fish with its order and what becomes of it, every kin with what it will do and
// whom it holds, each strike of the hunt's with its guards, the food, the two lives, and whether the turn wins or kills.
// Read from the observation and the engine's own answer to the plan (turn.tsx `outcomeOf`, `ahead`; the fall's
// `kinBlocks`), never worked out here. While END TURN plays, it is the turn that was promised, until the last of it has
// played (the undo check, 2026-12-21: the numbers switched to the next turn's as it began, so nobody could check one).

import type { EnemyView, IntentView } from "../../../../packages/core/src/index.ts";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import type { ActView, BlindView, EatView, GuestView, HunterView, LentView, PlateNumbers, RiseView } from "../../mechanics/fall/observe.ts";
import { foeOf } from "../../mechanics/fall/data.ts";
import { plateOf } from "../../mechanics/fall/observe.ts";
import type { BlockWhy, Told, Who } from "../../mechanics/types.ts";
import { FALL_EV } from "../../mechanics/types.ts";
import { figureOf } from "../../skin/roster.ts";
import type { FollowerView, Held, KinView, Model, OrderChoice, Outcome, PgObs, StrikeAhead, StrikePart, StrikeRef, TurnView, FallView } from "../shape.tsx";
import { FIG, endedHere, mechOf, stingTaken } from "../shape.tsx";
import { foesInOrder, isBoss, isHunter } from "../table.tsx";
import { asTold, standNow } from "../told.ts";
import { ahead, orderOf } from "../turn.tsx";
import type { Fate } from "./fate.ts";
import { fateOf } from "./fate.ts";
import { ruleOf } from "./signs.ts";
import type { Pt } from "./measure.ts";
import { clamp } from "./measure.ts";
import type { FoodPart } from "./heap.ts";
import { foodParts } from "./heap.ts";
import type { Own, Tail } from "./own.ts";
import { leavesBy, ownOf, rests, sleepsOn, tailOf } from "./own.ts";

/**
 * A guest on the back of the one that carries it: a creature of its own, with no place of its own. `pale`: the card in the
 * hand is it, and it would ride here. `goes`: what becomes of it with the key in the hand or by the end of the hunt's turn:
 * it sinks in its host's place, or it swims off one that sinks or leaves.
 */
export type Rider = { readonly id: number; readonly fig: FigureId; readonly name: string; readonly art: string; readonly view: GuestView; readonly pale: boolean; readonly goes: "sinks" | "off" | null };

/** A guest on another's back that serves this one too (Manta). `comes`: with the card in the hand let go. */
export type Lent = LentView & { readonly comes: boolean };

/** The Sting on a creature: what it loses to it when it next takes it, by the plan and with the key in the hand; `sinks`: that is its end. */
export type Stings = { readonly n: number; readonly sinks: boolean };

export type Fish = {
  readonly id: number;
  readonly fig: FigureId;
  readonly name: string;
  readonly art: string;
  readonly view: FollowerView;
  readonly order: OrderChoice;
  /** Its place in the plan: of the guards on one strike, the first of them meets it first. */
  readonly nth: number;
  /** What its plate says: its numbers now. */
  readonly plate: PlateNumbers;
  /** What they come to this turn by the plan (it eats, it strikes), with the key in the hand let go (a card, an Act, an ink), where that is not what they are. */
  readonly then: PlateNumbers | null;
  /** It joined this turn and is not Quick: it may guard or wait. */
  readonly fresh: boolean;
  readonly tapped: boolean;
  readonly ate: number;
  /** `now`: the key in the hand sinks it as it is let go. */
  readonly dies: "now" | "end" | "hunt" | null;
  /** What becomes of it by the plan that is no death: the hunter has it inside, or had it there and it is out again, or it stands on the hunt's side as one of its kin. */
  readonly goes: "in" | "over" | "back" | null;
  /** The hunter eats it as the hunt's turn begins, and has so much from it on each of its strikes: it guards nothing by then. */
  readonly eaten: number | null;
  /** The body it has over there. */
  readonly stands: { readonly power: number; readonly toughness: number } | null;
  /** It sinks to make room for one that comes with the key in the hand. */
  readonly room: boolean;
  /** The key in the hand takes it off her floor alive: back to her hand, or gone. */
  readonly leaves: boolean;
  /** Its Act: what it does, whether it can now and why not, and what it names. Null for one with none. */
  readonly act: ActView | null;
  /** Its Rise: whether it can go up to the hand now, and why not. Null for one with none. */
  readonly rise: RiseView | null;
  readonly takes: number;
  readonly strike: { readonly n: number; readonly at: number | "h" } | null;
  /** What its strike has beyond its power, from a keepsake, its shoal or a held trick: seen on it while it stands to strike (a 1/1 with the Sword Tip hit for 5 and said 1/1, 2026-12-23). */
  readonly adds: number;
  /**
   * How often it strikes as its strike comes, which the plan may change. Regression (a player on a phone, 2026-12-28): Rent Book has her biggest
   * strike once more, and "1/4 ×2" stood on a Brittle Star that struck once, for the Goatfish that ate first was the biggest by then.
   */
  readonly times: number;
  /** Each of its strikes, in order: the first may be the harder one ("37 x2" was read as 74 and dealt 70: a stranger's play, 2026-12-23). */
  readonly blows: readonly number[];
  /** What it throws at a hunter that does not take all of it: no hit takes so much from it, its kin ward it, or it is curled up; null where all of it lands. */
  readonly cut: number | null;
  /** It strikes at one that lies under the mud, or stands too high for it, and does nothing to it. */
  readonly lost: boolean;
  /** The hunter eats it as it sinks, and has health for it. */
  readonly feeds: boolean;
  /** The power it is left with once its strike has slimed it; null for one that is not slimed by the plan. */
  readonly slimes: number | null;
  /** What its strike carries past the kin that holds it. */
  readonly past: number;
  readonly parts: readonly StrikePart[];
  /** A hidden strike may yet change what becomes of it. */
  readonly doubt: boolean;
  /** The strike whose Beckon pulls it in front of Maren, with no order of hers. */
  readonly pulled: StrikeRef | null;
  /** Its guests, in the order they came aboard. */
  readonly riders: readonly Rider[];
  readonly lent: readonly Lent[];
  readonly stings: Stings | null;
  /** It sinks as her next turn starts: the hunter's ring leaves no place for it. */
  readonly crowded: boolean;
};

/** The part of the hunter a fish of hers strikes, or would where it is held; null for any other. */
export const strikesPart = (b: Pick<Board, "kin">, f: Pick<Fish, "strike">): Kin | null => (f.strike === null || f.strike.at === "h" ? null : (b.kin.find((k) => k.part && k.uid === f.strike!.at) ?? null));

/** What a foe has said it will do. A kin that is Dazzled does nothing. */
/** How much harder the brood makes every strike of the others this turn: 1, and 1 for each that is down by then (own.ts `broods`), while that rule counts. */
export const broodsBy = (b: Pick<Board, "outcome" | "hunter">): number => 1 + ((b.hunter?.own?.hushed ?? 0) > 0 ? 0 : (b.outcome?.own?.figure ?? b.hunter?.own?.wears ?? 0));
export type Does = "strike" | "eat" | "grow" | "brood" | "call" | "wait" | "hidden" | "nothing";

export type Kin = {
  readonly uid: number;
  readonly fig: FigureId;
  readonly name: string;
  readonly art: string;
  readonly view: KinView;
  readonly foe: EnemyView;
  readonly plate: PlateNumbers;
  readonly then: PlateNumbers | null;
  readonly does: Does;
  readonly tapped: boolean;
  readonly dazzled: boolean;
  readonly holds: { readonly fish: number; readonly why: BlockWhy } | null;
  /** Its shield is out: nothing of hers is held by it, and it would throw itself before a strike that fells the hunter. With the key in the hand let go. */
  readonly saves: boolean;
  readonly dies: "now" | "end" | "hunt" | null;
  readonly takes: number;
  readonly ate: number;
  /** For one that shows Eat: how much it will get (0: nothing is left for it by then) and what it then is. */
  readonly eats: EatView | null;
  readonly stings: Stings | null;
  /** It is one of the bodies the hunter is (mechanics/fall/parts.ts): hers are sent at it. */
  readonly part: boolean;
  /** It has no eyes: light slides off it, and nothing Dazzles it. */
  readonly blind: boolean;
  /** It was one of hers: `art` is that one's, and it stands there as clear as glass. */
  readonly glass: boolean;
  /** As `Fish.eaten`: the hunter eats its own. */
  readonly eaten: number | null;
};

export type Hunter = { readonly uid: number; readonly fig: FigureId; readonly name: string; readonly art: string; readonly boss: boolean; readonly foe: EnemyView; readonly hp: number; readonly max: number; readonly after: number; readonly dies: boolean; /** The plan ends with it gone alive, by its own rule, and the hunt won. */ readonly leaves: boolean; readonly does: Does; /** It has a quiet turn: nothing of it strikes. */ readonly rests: boolean; readonly tail: Tail | null; /** What its own rule comes to; null for one with none. */ readonly own: Own | null; /** The first turn a player ever has with it: its rule stands there in words. */ readonly greets: boolean; /** What each of its strikes is stronger by for what it has grown and eaten, and by this turn's end. */ readonly grown: { readonly now: number; readonly then: number }; readonly ate: number; readonly eats: EatView | null; readonly stings: Stings | null; /** Its stage and the turns they start, how its frenzy grows, the body it rises in when it falls. */ readonly view: HunterView | null; /** What a boss's rule makes of whom. */ readonly fate: Fate | null; /** Of one that blinds her: what she has spent on each colour and which go dark, with the key in the hand let go. */ readonly blind: BlindView | null; /** Of a hunter that is several bodies: its own, now and by the plan. */ readonly body: { readonly plate: PlateNumbers; readonly then: PlateNumbers | null } | null; /** Of one that breaks in two by the plan: the health each half will have. */ readonly splits: number | null };

/** One that would come with the key in the hand: a pale shape where it would stand. `goes`: it sinks, or leaves, by that key too. `late`: no key brings it, it joins by itself once the turn is ended. */
export type Ghost = { readonly id: number; /** Its card, whose place it takes where she gives it one (stand.ts `giveSeat`). */ readonly card?: number | null; readonly name: string; readonly art: string; readonly plate: PlateNumbers; /** Its numbers are not said: it may come whole or young, and has still to be told which. */ readonly bare?: true; readonly goes: boolean; readonly late: boolean; /** It cannot be sent at the hunter the turn it comes. One with Quick can. */ readonly fresh: boolean; /** Where its card was let go, for one that waits to be told whom it names (naming.tsx): it comes from there, in so many ms. */ readonly from?: Pt & { readonly ms: number } };
/** Kin still to come, by the turn they come on. */
export type Coming = { readonly turn: number; readonly kin: readonly { readonly name: string; readonly art: string }[] };

/** A lane, one for each strike the hunt shows (`ref`): a strike coming across the water at Maren, or a dark one of which only that it comes is known. */
export type Lane = StrikeAhead & { readonly fig: FigureId; readonly hidden: boolean; /** Its kin is tired now, and strikes all the same. */ readonly tapped: boolean; /** The card in the hand would have it come for less, whomever she gives it to. */ readonly less?: true };

/** A blow the key in the hand has one of hers strike at once: who strikes, whom it hits (the kin that blocks it, or the hunter), for how much, and what it takes back. */
export type Swift = { readonly who: number; readonly foe: FigureId; readonly n: number; readonly back: number };

/** Those blows as the engine's own run of the key tells them, each striker's on one foe together. */
function swiftOf(told: readonly Told[]): readonly Swift[] {
  const out = new Map<string, Swift>();
  for (const t of told) {
    const lands = t.ev === FALL_EV.strike || t.ev === FALL_EV.blow;
    // One with no power hits nobody, and is hit by who blocks it all the same: so a ghost sank and nobody saw of what.
    if ((!lands && t.ev !== FALL_EV.block && t.ev !== FALL_EV.hurt) || t.who === undefined || !("f" in t.who) || t.foe === undefined || !("e" in t.foe)) continue;
    const [who, foe] = [t.who.f, FIG.foe(t.foe.e as number)];
    const was = out.get(`${who}>${foe}`) ?? { who, foe, n: 0, back: 0 };
    out.set(`${who}>${foe}`, { ...was, n: was.n + (lands ? t.n : 0), back: was.back + (t.ev === FALL_EV.hurt ? t.n : 0) });
  }
  return [...out.values()];
}

export type Board = {
  /** The fight and turn it is of: a new one lets everyone settle. */
  readonly key: string;
  readonly turn: number;
  /** The turn as far as it is told: her next one is here once it is told to begin. */
  readonly at: number;
  /** She may move her fish now. */
  readonly planning: boolean;
  /** END TURN is playing out what was promised. */
  readonly playing: boolean;
  readonly fish: readonly Fish[];
  /**
   * With a card held over a foe, the fight without it, by which the foes stand (stand.ts): the numbers say what it would do,
   * and nobody leaves from under it. Regression (the lead's play, 2026-12-24): a Nip over the gannet that held a strike showed
   * it gone home, so the card was over nothing, and over it again: let go, it did nothing as often as not, and nothing said why.
   */
  readonly stood: Board | null;
  /** Those of hers that can do nothing now but wait. */
  readonly idle: ReadonlySet<number>;
  /** The strikes that come and have no guard yet, and those of hers at home that may still stand before one of them, new ones too. One that strikes and may still guard has a shield of its own in the water (shield.ts). */
  readonly open: ReadonlySet<StrikeRef>;
  readonly shields: ReadonlySet<number>;
  readonly kin: readonly Kin[];
  readonly hunter: Hunter | null;
  /** A boss's hunt that he has not come into yet. */
  readonly nears: boolean;
  readonly lanes: readonly Lane[];
  /** The strikes of the next turn, as the plan leaves the hunt: none where that is not known, or it ends with this one. */
  readonly next: readonly Lane[];
  /** What all the hunt's strikes of a turn come to, by the turn, from this one to the first of its frenzy; nothing where it strikes in the dark. */
  readonly hard: ReadonlyMap<number, number>;
  /** `simmers`: of the food there now, what her stove burns as her turn ends. */
  readonly food: { readonly now: number; readonly after: number; readonly eaten: number; readonly simmers: number; /** What each pays of a cost, and what is left of the last that did (Paid in Fish). */ readonly pays: FallView["foodPays"]; /** How many the key in the hand pays, or null where there is none to ask. */ readonly paid: number | null; /** Who leaves and who takes what of it (heap.ts). */ readonly parts: readonly FoodPart[] };
  /** Her places: how many are hers now, of how many, and how many as her next turn starts. */
  readonly floor: { readonly now: number; readonly all: number; readonly next: number; /** Those a sign of hers closes, from 0 (stand.ts `SIX`), and how many of them, the first, have hung since the fight before. */ readonly signs: readonly number[]; readonly old: number };
  /** What falls as her next turn starts for the health that goes in this one: so much for each, and all of it by the orders shown (Chum). */
  readonly bait: Outcome["bait"];
  /** The mana that waits for her next turn beside what her sources and stones give, by the orders shown, and the food that turns into it (Oil Flask). */
  readonly mana: Outcome["mana"];
  /** `arms`: how many cards her ink takes, so many places stand over her head. */
  readonly maren: { readonly hp: number; readonly max: number; readonly after: number; readonly arms: number; /** How many of her own arms are off her and fight for themselves. */ readonly given: number; /** The card in the hand would have one more go. */ readonly gives: boolean };
  /** A hidden strike of the hunt's may do more than anything here says. */
  readonly doubt: boolean;
  readonly verdict: "wins" | "dies" | null;
  /** Whether each of the fight's deeds is done as this turn leaves it, with what is held let go; null while nothing is known of it. */
  readonly deeds: readonly boolean[] | null;
  /** What each keepsake heals her by, as this turn would end now. */
  readonly heals: ReadonlyMap<string, number>;
  readonly outcome: Outcome | null;
  readonly ghosts: readonly Ghost[];
  /** Those who come with the ink in her arms and have no place yet (whose.tsx): what they are, as they join. */
  readonly waits: readonly string[];
  readonly swift: readonly Swift[];
  /** Cards the key in the hand would draw or look at, which nobody can know yet. */
  readonly draws: number;
  readonly comes: readonly Coming[];
  /** The fish whose Act waits for what it names. */
  readonly acting: number | null;
};

/** Whether it is still that hunt: its hunter may come into it after her, but none takes another's place. */
export const sameHunt = (was: Board, b: Board): boolean => was.key === b.key && (was.hunter === null || was.hunter.uid === b.hunter?.uid);

/** Whether the replay that plays now is END TURN's: the page still presents the turn that was planned. */
export function playingOf(m: Pick<Model, "obs" | "shown" | "shell">): boolean {
  const was = m.shown;
  if (m.shell.replayKind === null || was === null || was.plan === null || was.screen.view !== "encounter") return false;
  const now = m.obs;
  return now === null || now.screen.view !== "encounter" || now.screen.turn !== was.screen.turn || endedHere(now);
}

/** The observation the water is drawn from: the turn being played out, else the newest. */
export function boardObs(m: Pick<Model, "obs" | "shown" | "shell">): PgObs | null {
  if (playingOf(m)) return m.shown;
  return m.obs !== null && m.obs.screen.view === "encounter" ? m.obs : m.shown;
}

const eventOf = (i: IntentView | null, ev: string): boolean => i?.parts.some((p) => p.part === "mech" && p.ev === ev) === true;

function doesOf(e: EnemyView, dazzled: boolean): Does {
  if (dazzled) return "nothing";
  if (e.intentHidden === true) return "hidden";
  const i = e.intent;
  if (i === null || i.hesitate) return "nothing";
  if (i.parts.some((p) => p.part === "hit")) return "strike";
  if (eventOf(i, "eat")) return "eat";
  if (i.parts.some((p) => p.part === "arrives" || p.part === "call")) return "call";
  if (eventOf(i, "grow")) return "grow";
  if (eventOf(i, "brood")) return "brood";
  return "wait";
}

const samePlate = (a: PlateNumbers, b: PlateNumbers): boolean => a.power === b.power && a.toughness === b.toughness;
const other = (then: PlateNumbers | null | undefined, now: PlateNumbers): PlateNumbers | null => (then === null || then === undefined || samePlate(then, now) ? null : then);

/** How much a foe says that it grows this turn. */
const growsBy = (e: EnemyView): number => (e.intentHidden === true || e.intent?.hesitate === true ? 0 : (e.intent?.parts ?? []).reduce((all, p) => all + (p.part === "mech" && p.ev === "grow" ? (p.n ?? 0) : 0), 0));
const grownOf = (e: EnemyView): number => (e.statuses as Readonly<Record<string, number | undefined>>)["grown"] ?? 0;
/** What a kin that says it grows is once it has: its numbers rise on it as an eater's do. */
function growing(e: EnemyView, stopped: boolean, now: PlateNumbers, loses: number): PlateNumbers {
  const n = stopped ? 0 : growsBy(e);
  return n === 0 ? now : { power: now.power + n, toughness: now.toughness + n - loses, powerIs: "more", toughnessIs: "more" };
}

const isOf = (t: Told, id: number): boolean => t.who !== undefined && "f" in t.who && t.who.f === id;

/** What a run does with a guest that rides now: the first of what it tells of it. One that joins has come off a host that went (mechanics/fall/verbs/join.ts `swimOn`). */
export function guestGoes(told: readonly Told[], id: number): Rider["goes"] {
  const mine = told.filter((t) => isOf(t, id));
  // Grown up at its host's meal it joins too, and stays (played, 2026-12-28: a young Sunfish floated loose over the fry it was one body with).
  const first = mine.find((t, i) => t.ev === FALL_EV.sink || (t.ev === FALL_EV.join && mine[i - 1]?.ev !== FALL_EV.grown));
  return first === undefined ? null : first.ev === FALL_EV.sink ? "sinks" : "off";
}

/** An enemy's figure by the name the fall says it by (its arrivals are names). */
const arts = new Map<string, string>();
function artOfKin(name: string): string {
  if (arts.size === 0) for (const [id, d] of Object.entries(game.content.enemies)) arts.set(d.name, figureOf("foe", id));
  return arts.get(name) ?? figureOf("foe", name);
}

/** How the fight would stand as this turn ends, for what hangs on her line. */
export type AsItEnds = Pick<Board, "deeds" | "heals">;
const NO_HEALS: AsItEnds["heals"] = new Map();
/** What each keepsake heals her by, of all a turn tells. */
function healsBy(told: readonly Told[]): AsItEnds["heals"] {
  const by = new Map<string, number>();
  for (const { ev, n, cause } of told) if (ev === FALL_EV.heals && cause?.by === "keepsake") by.set(cause.key, (by.get(cause.key) ?? 0) + n);
  return by;
}

/**
 * The board of a fight page, or null off one. `held`: what is in the hand, and what it would do where it is: a fish by the
 * order it would take there, anything else by the key it would send, with what that does at once.
 */
export function boardOf(m: Pick<Model, "obs" | "shown" | "view" | "shell"> & Partial<Pick<Model, "local">>, held: Held | null = null): Board | null {
  const playing = playingOf(m);
  const o = boardObs(m);
  const mech = mechOf(o);
  if (o === null || mech === null || o.screen.view !== "encounter") return null;
  const enc = o.screen;
  const t: TurnView | null = playing ? null : o.turn;
  const lifted = held === null || t === null ? null : ahead(t, held);
  // What the key in the hand does as it is let go. Where the turn cannot be asked past it (it opens a look), what she has
  // planned stays, under the sign of what is not known.
  const key = lifted?.now ?? null;
  const plan = lifted !== null && (lifted.outcome !== null || key?.won === true) ? lifted : o.plan;
  // Nobody changes place for a card in the hand: the numbers say what it would do, and her fish wait where she sent them till it is let go.
  // Regression (2026-12-22): a fish out to strike swam home as the Argonaut was lifted, and the card let go on it fell on open water.
  const draft = (held?.t === "key" ? o.plan : plan)?.draft ?? null;
  // One whose strike the key in the hand takes away does go, for it is what the key wins her: the light put out the strike Bosun stood against, the number
  // stayed what it was, and it was thought broken (a stranger's play, 2026-12-23). Where the card is held over one of hers, all stay where they are.
  const next = held?.t === "key" && lifted !== null && lifted.outcome !== null && !/=f\d/.test(held.key) ? lifted.draft : null;
  const out = plan?.outcome ?? null;
  const after = out?.after ?? null;
  const v = m.view?.encounter ?? null;
  // Her next turn has begun in what is told: what the last one was to bring is there, and what grows now grows past it.
  // Regression (2026-12-23): a Bosun that Iron Coat grew as the turn began said "5/6 → 4/5".
  const begun = playing && v !== null && v.turn !== enc.turn;
  // While a step is told its numbers stand as far as it is told (told.ts); who stands and what is to come are the step's end.
  const stand = standNow(m);
  const fall = asTold(mech.fall, stand, v?.enemies ?? []);
  const marked = (e: EnemyView): EnemyView => { const now = stand === null ? undefined : v?.enemies.find((x) => x.uid === e.uid); return now === undefined ? e : { ...e, statuses: now.statuses }; };
  // A hunter that dies as her turn ends strikes no more, dark or not: nothing is left to doubt then.
  const chief = enc.enemies.find(isHunter);
  const over = chief !== undefined && after?.foes[chief.uid as number]?.dies === "end";

  const told = [...(key?.told ?? []), ...(out?.told ?? [])];
  const ridersOf = (f: FollowerView): readonly Rider[] => {
    const rider = (g: GuestView, pale: boolean): Rider => ({ id: g.id, fig: FIG.follower(g.id), name: g.name, art: figureOf("follower", g.kind), view: g, pale, goes: pale ? null : guestGoes(told, g.id) });
    const then = key?.fall.followers.find((x) => x.id === f.id)?.guests ?? [];
    // One of hers that would become one with it (One Body) stays where it is until then: it is what she is about to press.
    const here = new Set(fall.followers.flatMap((x) => [x.id, ...x.guests.map((g) => g.id)]));
    return [...f.guests.map((g) => rider(g, false)), ...then.filter((g) => !here.has(g.id)).map((g) => rider(g, true))];
  };
  /** Who serves it from another's back, and who would with the key in the hand let go: one that rides already and serves all of hers from then on (the Manta's own card held) comes to it as well. */
  const lentTo = (f: FollowerView): readonly Lent[] => {
    const now = new Set(f.lent.map((x) => x.id));
    const then = key?.fall.followers.find((x) => x.id === f.id)?.lent ?? [];
    return [...f.lent.map((x) => ({ ...x, comes: false })), ...then.filter((x) => !now.has(x.id)).map((x) => ({ ...x, comes: true }))];
  };
  /** What a foe's Sting takes from it: as the hunt's turn starts, by the engine's run of it, or, where it does not come to that, what stands on it. */
  const stingOf = (uid: number, now: number, sinks: boolean): Stings | null => {
    if (stand !== null && now !== (mech.fall.kin.find((k) => k.uid === uid)?.stung ?? mech.fall.hunter?.stung)) return now > 0 ? { n: now, sinks: false } : null;
    const taken = stingTaken(out?.told ?? [], uid);
    const n = taken ?? (key?.fall.kin.find((k) => k.uid === uid)?.stung ?? (key?.fall.hunter?.uid === uid ? key.fall.hunter.stung : now));
    return n > 0 ? { n, sinks: sinks && taken !== null } : null;
  };
  const pulled = new Map((out?.strikes ?? []).flatMap((s) => s.guards.filter((g) => out!.pulled.includes(g.follower)).map((g) => [g.follower, s.ref] as const)));
  /** Hers take theirs as her next turn starts, past everything the plan comes to. */
  const stings = (f: FollowerView, dies: Fish["dies"]): Stings | null => {
    if (dies !== null || (stand !== null && f.stung === 0)) return null;
    const x = (out?.stings ?? fall.stings).find((q) => q.follower === f.id);
    return x === undefined ? null : { n: x.n, sinks: x.sinks };
  };
  // The most one hit takes from the hunter, where its hunt counts it in hits.
  const most = fall.hunter?.own?.count?.what === "hits" ? (fall.hunter.own.count.each ?? Infinity) : Infinity;
  const blunts = fall.hunter?.own?.word === "wards" || fall.hunter?.own?.word === "curls";
  const fate = fateOf(fall, out, chief === undefined ? null : ruleOf({ foe: chief }));
  const mealOf = (who: FigureId): number | null => (fate?.word === "smallest" ? (fate.meals.find((x) => x.who === who)?.n ?? null) : null);
  // The first told to strike has a shield to put somewhere too, for as long as it is the first (Glass Eye).
  const first = fall.firstGuards ? draft?.orders.find((x) => x.kind === "s")?.follower : undefined;
  const fish = fall.followers.map((f): Fish => {
    const a = after?.followers[f.id];
    const throws = out?.strikers[f.id]?.parts.reduce((n, x) => n + x.n, 0) ?? 0;
    const crossed = out?.crosses.find((x) => x.follower === f.id);
    const capped = a?.strike?.at === "h" && throws > most;
    const cut = capped || (blunts && a?.strike?.at === "h" && throws > a.strike.n);
    // One that strikes is as it strikes; another, as her turn ends. What is bitten out of either is gone from what it says.
    const bodyIn = (x: Outcome | null) => {
      const ends = x?.after.followers[f.id]?.body ?? null;
      const struck = x?.strikers[f.id];
      return struck === undefined ? ends : ends !== null && x!.strikes.some((l) => l.bites === f.id) ? { power: struck.power, toughness: ends.toughness } : struck;
    };
    const mine = key?.hers[f.id];
    // What the slime leaves of it is what the turn makes of it. Regression (a player, 2026-12-28): what it struck with stood between, and as they struck "2/5 → 3/5 → 2/5" meant nothing.
    const slimes = (out?.told ?? []).find((x) => x.ev === FALL_EV.slimes && isOf(x, f.id))?.n ?? null;
    const body = ((b) => (b === null || slimes === null || a?.dies != null ? b : { ...b, power: slimes }))(bodyIn(out));
    const planned: OrderChoice = draft === null ? { kind: "w" } : orderOf(draft, f.id);
    const left = next === null || planned.guards === undefined || (mine !== undefined && mine.fate !== "stays") ? planned : orderOf(next, f.id);
    const order = left.guards === undefined ? left : planned;
    // Regression (the lead, 2026-12-22): a young Wreckfish that would eat its last food said 5/5 all the turn, was read as grown, and struck for 1.
    const comes = begun || (mine !== undefined && mine.fate !== "stays") ? null : body !== null ? plateOf(f.printed, body, key?.fall.followers.find((x) => x.id === f.id)?.damage ?? f.damage) : mine === undefined ? null : plateOf(f.printed, mine.body, 0);
    return {
      id: f.id,
      fig: FIG.follower(f.id),
      name: f.name,
      art: figureOf("follower", f.kind),
      view: f.id === first ? { ...f, both: true } : f,
      order,
      nth: draft?.orders.findIndex((x) => x.follower === f.id) ?? -1,
      plate: f.plate,
      then: other(comes, f.plate),
      fresh: f.isNew && !f.ready,
      tapped: f.tapped,
      ate: a?.eats ?? 0,
      dies: mine?.fate === "sinks" ? "now" : (a?.dies ?? null),
      goes: mine?.fate === "sinks" ? null : out?.swallows.includes(f.id) === true ? "in" : out?.enters.includes(f.id) === true ? (fate?.word === "mouth" && fate.opens ? "back" : "in") : crossed !== undefined ? "over" : null,
      eaten: mine?.fate === "sinks" ? null : mealOf(FIG.follower(f.id)),
      stands: mine?.fate === "sinks" ? null : (crossed?.body ?? null),
      room: mine?.room === true,
      leaves: mine?.fate === "leaves",
      act: f.act,
      rise: f.rise,
      takes: a?.takes ?? 0,
      strike: capped ? { n: most, at: "h" } : (a?.strike ?? null),
      times: out?.strikers[f.id]?.times ?? f.strikes,
      blows: (a?.lands ?? []).map((x, i, all) => {
        if (i === 0) return capped ? most : (a?.strike?.n ?? x.n);
        // Of a blow that a kin or the hunter's last health stops short it is said what it throws, as of the first one.
        const short = x.at !== "h" || ((fall.hunter !== null && out?.after.foes[fall.hunter.uid]?.dies === "end") && i === all.length - 1);
        return Math.min(x.at === "h" ? most : Infinity, short ? Math.max(x.n, throws - (out?.strikers[f.id]?.parts.find((p) => p.by === "first")?.n ?? 0)) : x.n);
      }),
      cut: cut ? throws : null,
      lost: (out?.told ?? []).some((x) => x.ev === FALL_EV.unfound && isOf(x, f.id)),
      feeds: (out?.told ?? []).some((x) => x.ev === FALL_EV.feeds && isOf(x, f.id)),
      slimes,
      past: a?.past ?? 0,
      parts: out?.strikers[f.id]?.parts ?? [],
      adds: (out?.strikers[f.id]?.parts ?? []).reduce((n, x) => n + (x.by === "power" ? 0 : x.n), 0),
      doubt: a?.doubt === true && !over,
      pulled: pulled.get(f.id) ?? null,
      riders: ridersOf(f),
      lent: lentTo(f),
      stings: stings(f, a?.dies ?? null),
      crowded: out?.ring?.sinks.includes(f.id) === true,
    };
  });

  // While the turn plays, every foe it began with; else those the replay shows standing.
  const foes = foesInOrder(enc.enemies.filter((e) => playing || v === null || v.enemies.some((x) => x.uid === e.uid)).map(marked));
  const hpNow = (e: EnemyView): number => v?.enemies.find((x) => x.uid === e.uid)?.hp ?? (playing ? 0 : e.hp);
  /** A body of a hunter that is several, as the plan leaves it: what its strike comes for, and the health it keeps. */
  const bodyThen = (uid: number, now: PlateNumbers, left: number, strikes: boolean): PlateNumbers => {
    const amount = strikes ? (out?.strikes.find((x) => x.foe === uid)?.amount ?? now.power) : now.power;
    return { power: amount, toughness: left, powerIs: amount > now.power ? "more" : now.powerIs, toughnessIs: left < now.toughness ? "less" : now.toughnessIs };
  };
  const kin = foes.flatMap((e): Kin[] => {
    const uid = e.uid as number;
    const view = fall.kin.find((k) => k.uid === uid);
    if (view === undefined) return [];
    const a = after?.foes[uid];
    const b = (plan?.blocks ?? []).find((x) => x.kin === uid);
    const ate = a?.eats ?? 0;
    const hit = key?.foes[uid];
    const gone = hit?.gone === true || hit?.sinks === true;
    const part = foeOf(game, e.enemy)?.part === true;
    return [{
      uid,
      fig: FIG.foe(uid),
      name: view.name,
      art: view.was === null ? figureOf("foe", e.enemy as string) : figureOf("follower", view.was),
      view,
      foe: e,
      plate: view.plate,
      then: gone || begun ? null : part ? other(bodyThen(uid, view.plate, a?.hp ?? hit?.hp ?? hpNow(e), doesOf(e, view.dazzled) === "strike"), view.plate) : other(growing(e, view.dazzled || (a?.dies ?? null) !== null, key?.fall.kin.find((k) => k.uid === uid)?.plate ?? view.plate, a?.loses ?? 0), view.plate),
      does: doesOf(e, view.dazzled),
      tapped: view.tapped,
      dazzled: view.dazzled,
      holds: b === undefined ? null : { fish: b.striker, why: b.why },
      saves: !gone && b === undefined && (key === null ? view : key.fall.kin.find((k) => k.uid === uid))?.saves === true,
      dies: gone ? "now" : (a?.dies ?? null),
      takes: a?.loses ?? 0,
      ate,
      eats: out?.eats.find((x) => x.foe === uid) ?? null,
      stings: gone ? null : stingOf(uid, view.stung, a?.dies === "hunt"),
      part,
      blind: foeOf(game, e.enemy)?.blind === true,
      glass: view.was !== null,
      eaten: mealOf(FIG.foe(uid)),
    }];
  });
  const h = foes.find(isHunter);
  const ha = h === undefined ? undefined : after?.foes[h.uid as number];
  // Of several bodies the hunter's own is what is left of all the health once each part's is off it (mechanics/fall/parts.ts).
  const ownBody = ((): Hunter["body"] => {
    const body = fall.hunter?.body ?? null;
    if (h === undefined || body === null) return null;
    const uid = h.uid as number;
    const parts = foes.filter((e) => e !== h && foeOf(game, e.enemy)?.part === true);
    // What a part loses is off it a moment before it is off all of them, and is never the own body's to have.
    const now = clamp(hpNow(h) - parts.reduce((n, e) => n + hpNow(e), 0), 0, body.left);
    const left = after === null && key === null ? now : Math.max(0, (after?.foes[uid]?.hp ?? key?.foes[uid]?.hp ?? h.hp) - parts.reduce((n, e) => n + (after?.foes[e.uid as number]?.hp ?? key?.foes[e.uid as number]?.hp ?? e.hp), 0));
    const plate: PlateNumbers = { power: body.power, toughness: now, powerIs: fall.hunter!.own!.word === "splits" || fall.hunter!.own!.now === null ? "printed" : "more", toughnessIs: "printed" };
    return { plate, then: playing || begun ? null : other(bodyThen(uid, plate, left, body.power > 0), plate) };
  })();
  const leaves = leavesBy(out);
  const eats = h === undefined ? null : (out?.eats.find((x) => x.foe === (h.uid as number)) ?? null);
  const grown = h === undefined ? 0 : grownOf(h);
  // One that sleeps has said it waits, and strikes all the same once her orders wake it.
  const strikes = out?.strikes.some((x) => x.foe === (h?.uid as number | undefined) && x.comes) === true;
  const splits = begun ? null : (out?.told.find((t) => t.ev === FALL_EV.splits)?.n ?? null);
  const own = h === undefined ? null : ownOf(fall.hunter, h, key, out);
  const rule = h === undefined ? null : ruleOf({ foe: h });
  // One that sleeps through this turn is the harder for it.
  const slept = rule?.word === "sleeps" && own !== null && sleepsOn(own) ? rule.harder : 0;
  const hunter: Hunter | null = h === undefined ? null : { uid: h.uid as number, fig: FIG.foe(h.uid as number), name: h.name, art: figureOf("foe", h.enemy as string), boss: isBoss(h), foe: h, hp: leaves && playing && v !== null && !v.enemies.some((x) => x.uid === h.uid) ? (ha?.hp ?? h.hp) : hpNow(h), max: h.maxHp, after: key?.won === true ? 0 : begun ? hpNow(h) : (splits ?? ha?.hp ?? key?.foes[h.uid as number]?.hp ?? h.hp), dies: key?.won === true || (ha !== undefined && ha.dies !== null && !leaves), leaves, does: strikes && doesOf(h, false) === "wait" ? "strike" : doesOf(h, false), rests: rests(h), tail: tailOf(fall.hunter, h, out), own, greets: (v?.turn ?? enc.turn) === 1 && m.local?.met !== undefined && !m.local.met.includes(h.enemy as string), ate: ha?.eats ?? 0, grown: { now: grown, then: begun ? grown : Math.max(grown, grownOf(chief!) + growsBy(h) + (eats?.gives ?? 0) + (fate?.word === "clasp" ? fate.soon - fate.arms : 0) + (fall.hunter?.growsNext ?? 0) + slept) }, eats, stings: stingOf(h.uid as number, fall.hunter?.stung ?? 0, ha?.dies === "hunt" && !leaves), view: fall.hunter, fate, blind: (key?.fall ?? fall).blind, body: ownBody, splits };

  // Before the engine has an answer to the plan (her stones wait for their colours), the strikes as the fall shows them.
  const shown = out?.strikes ?? fall.strikes.map((x): StrikeAhead => ({ ref: x.ref, foe: x.foe, amount: x.n ?? 0, flags: x.flags, comes: key?.won !== true, lands: x.n ?? 0, reaches: 0, bites: null, guards: [], answers: [], brings: 0, lit: x.lit }));
  // Of a dark strike the outcome says nothing, not even that it comes: it does, unless the fight is won or its foe gone by then.
  const dark = (foe: number): boolean => foes.some((e) => (e.uid as number) === foe && e.intentHidden === true);
  const lanes = shown.map((x): Lane => ({ ...x, comes: dark(x.foe) ? key?.won !== true && after?.foes[x.foe]?.dies !== "end" : x.comes, fig: FIG.foe(x.foe), hidden: dark(x.foe), tapped: kin.some((k) => k.uid === x.foe && k.tapped) }));

  const soon = (out?.next ?? []).map((x): Lane => ({ ref: x.ref, foe: x.foe, amount: x.amount, flags: x.flags, comes: true, lands: x.amount, reaches: 0, bites: null, guards: [], answers: [], brings: 0, lit: false, fig: FIG.foe(x.foe), hidden: x.hidden === true, tapped: false }));
  const all = (x: readonly Lane[]): number => x.reduce((n, l) => n + (l.comes ? l.amount : 0), 0);
  // Of the next turn the plan knows more than the hunt left to itself does.
  const hard = new Map((o.plan?.hard ?? []).map((n, i) => [enc.turn + 1 + i, i === 0 && out !== null ? all(soon) : n]));
  if (hard.size > 0) hard.set(enc.turn, all(lanes));

  // Who comes with it, in the order they join. One that boards another is no body of its own, and is not told here.
  const cast = Object.values(key?.hers ?? {}).filter((x) => x.fresh).map((x): Ghost => {
    const view = key!.fall.followers.find((f) => f.id === x.id);
    const cards = game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>;
    return { id: x.id, card: view?.card ?? null, name: view?.name ?? cards[x.kind]?.name ?? x.kind, art: figureOf("follower", x.kind), plate: view?.plate ?? plateOf(x.body, x.body, 0), goes: x.fate !== "joins", late: false, fresh: view !== undefined && view.isNew && !view.ready };
  });
  // Regression (the player of 2026-12-22): a Coelacanth that comes from the hand as the fourth of hers sinks was in no number before END TURN.
  const ghosts = [...cast, ...(playing ? [] : (out?.joins ?? [])).map((f): Ghost => ({ id: f.id, name: f.name, art: figureOf("follower", f.kind), plate: f.plate, goes: false, late: true, fresh: false }))];

  // A kin the card in the hand would bring, one that the hunter had swallowed, say: with those still to come, as the first of them.
  const brought = playing ? [] : (key?.fall.kin ?? []).filter((x) => !fall.kin.some((k) => k.uid === x.uid)).map((x) => ({ name: x.name, art: artOfKin(x.name) }));

  // While END TURN plays it is so still as it was when it was pressed.
  const mayDo = (f: Fish): readonly OrderChoice[] => (o.turn?.choices[f.id] ?? []).flatMap((w) => (w.key === null || w.order.kind === "w" ? [] : [w.order]));
  const guarded = new Set(fish.flatMap((f) => (f.order.guards === undefined ? [] : [f.order.guards])));
  const open = new Set(lanes.flatMap((l) => ((l.comes || l.hidden) && !l.flags.includes("squeeze") && l.guards.length === 0 && !guarded.has(l.ref) ? [l.ref] : [])));
  const shields = (f: Fish): boolean => f.order.kind === "w" && f.pulled === null && f.dies !== "now" && !f.leaves && mayDo(f).some((x) => x.kind === "g" && open.has(x.guards!));

  const acting = m.local?.act ?? null;
  const wins = after !== null && hunter !== null && (hunter.dies || hunter.leaves) && after.hp > 0;
  const foodAfter = after?.fall ?? key?.fall.fall ?? fall.fall;
  const artOf = (who: Who): string | null => ("f" in who ? (fish.find((f) => f.id === who.f)?.art ?? ghosts.find((g) => g.id === who.f)?.art ?? null) : "e" in who ? (hunter?.uid === who.e ? hunter.art : (kin.find((x) => x.uid === who.e)?.art ?? null)) : null);
  return {
    key: `${o.run.act}:${o.run.map?.at ?? ""}`,
    turn: enc.turn,
    at: v?.turn ?? enc.turn,
    planning: t !== null && t.spend?.open !== true,
    playing,
    fish,
    stood: held?.t === "key" && /^play:\d+:e\d/.test(held.key) ? boardOf(m) : null,
    idle: new Set(fish.flatMap((f) => (mayDo(f).length === 0 ? [f.id] : []))),
    open,
    shields: new Set(fish.flatMap((f) => (shields(f) ? [f.id] : []))),
    kin,
    hunter,
    nears: hunter === null && enc.enemies.some((e) => isHunter(e) && isBoss(e)),
    lanes,
    next: soon,
    hard,
    food: { now: fall.fall, after: foodAfter, eaten: out?.huntEats ?? 0, simmers: fall.simmers, pays: fall.foodPays, paid: key === null ? null : (key.told ?? []).reduce((n, x) => (x.ev === FALL_EV.paid ? n + x.n : n), 0), parts: playing ? [] : foodParts(told, fall.fall, foodAfter, artOf) },
    // A place that the card in the hand opens is open while it is held (Says Who? against a ring); one it closes has its sign (scene.ts `offers`), and stays a place to let it go on.
    floor: { now: Math.max(fall.floor, key?.fall.floor ?? 0), all: fall.places, next: out?.ring?.places ?? fall.floor, signs: fall.closed.at.map((n) => n - 1), old: fall.closed.old },
    bait: out === null || out.after.hp === 0 || over ? { each: 0, comes: 0 } : out.bait,
    mana: out === null || out.after.hp === 0 || over ? { more: 0, food: 0 } : out.mana,
    maren: { hp: m.view?.hp ?? o.run.hp, max: o.run.maxHp, after: after?.hp ?? key?.hp ?? o.run.hp, arms: fall.ink.takes, given: fall.armsOff, gives: (key?.fall.armsOff ?? 0) > fall.armsOff },
    doubt: (after?.hidden === true && !over) || lifted?.doubt === true,
    deeds: after?.deeds ?? key?.fall.deeds.map((d) => d.now) ?? null,
    heals: playing || begun || over ? NO_HEALS : healsBy(out?.told ?? []),
    verdict: lifted !== null ? lifted.verdict : after === null ? null : wins ? "wins" : after.hp === 0 ? "dies" : null,
    outcome: out,
    ghosts,
    waits: key?.waits ?? [],
    swift: swiftOf(key?.told ?? []),
    draws: key?.unknown.draws ?? 0,
    // Once the hunt has turned none comes but those that brings, and the plan that turns it says so.
    comes: [...(brought.length === 0 ? [] : [{ turn: enc.turn, kin: brought }]), ...(hunter?.own?.turns === true ? (out?.arrivals ?? []) : fall.arrivals).map((x): Coming => ({ turn: x.turn, kin: x.kin.map((name) => ({ name, art: artOfKin(name) })) }))],
    acting: t !== null && fall.followers.some((f) => f.id === acting && f.act?.can === true) ? acting : null,
  };
}

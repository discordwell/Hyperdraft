// What a foe does about you: one rule each, with its number on the foe's plate. A move that depends on what you did is
// always the one shown now, and every number is the one that would land if you ended the turn here.

import type { ActionId, CardId, CardUid, CaseDef, Difficulty, EffectSource, EncSim, EnemyId, EnemyState, EnemyUid, IntentView, Json, Mechanic, PatternDef, TraitDef } from "../../../packages/core/src/index.ts";
import {
  actionDef, actionText, addBlock, addEnemy, applyStatus, arrivalOrigin, cardDef, changeEnergy, changeStacks, cloneState, createLog, dealHit, defOf, defeatEnemies, drive, emitMech, encSim, enemyByUid, enemyDef, enemyMaxHp, evalAmount, faceNow, faceOf, forecastTurn, handAtEndOfTurn, healEnemy, heldBy, intentView, loseHp, playCost, mechState, pluralOf, settle, staticsOf, takeCard, toHandOrDiscard,
} from "../../../packages/core/src/index.ts";
import type { CountOf, Rule } from "./kinds.ts";
import { AMBUSH, MARKS, WICK } from "./kinds.ts";
import { THEIRS, lightIsTaken } from "./deals.ts";
import type { Waiting } from "./road.ts";
import { giveFirefly, isFirefly } from "./made.ts";

/** Who comes after a boss that falls: `held` where you still hold energy as it falls, `spent` where you hold none. */
export type Rise = readonly EnemyId[] | { readonly held: readonly EnemyId[]; readonly spent: readonly EnemyId[] };

export type Trait =
  | { readonly is: "guard" }
  | { readonly is: "crust"; readonly n: number }
  | { readonly is: "hide"; readonly n: number; readonly cracks?: number }
  | { readonly is: "shut"; readonly n: number }
  | { readonly is: "heavy"; readonly n: number }
  | { readonly is: "swells"; readonly n: number }
  | { readonly is: "echoes" }
  | { readonly is: "spines"; readonly n: number }
  | { readonly is: "flinches"; readonly n: number }
  | { readonly is: "counts"; readonly every: number; readonly hit: number }
  | { readonly is: "thief" }
  | { readonly is: "drinks"; readonly n: number }
  | { readonly is: "fears" }
  | { readonly is: "tolls"; readonly n: number }
  | { readonly is: "twin"; readonly n: number }
  | { readonly is: "rights"; readonly n: number }
  | { readonly is: "arms"; readonly n: number }
  | { readonly is: "splits"; readonly into: EnemyId }
  | { readonly is: "falls"; readonly into: EnemyId; readonly count: number; readonly name: string }
  /** `into`: what two of them become. */
  | { readonly is: "joins"; readonly into: EnemyId; readonly name: string }
  | { readonly is: "shoal"; readonly n: number }
  | { readonly is: "cornered"; readonly twice: Readonly<Record<ActionId, ActionId>> }
  | { readonly is: "asleep"; readonly action: ActionId }
  | { readonly is: "mends"; readonly n: number }
  | { readonly is: "baits"; readonly n: number }
  | { readonly is: "last" }
  | { readonly is: "rings"; readonly n: number }
  | { readonly is: "eats"; readonly n: number }
  | { readonly is: "dims" }
  | { readonly is: "mourns"; readonly n: number }
  | { readonly is: "leads" }
  | { readonly is: "answers"; readonly attack: Readonly<Record<ActionId, ActionId>> }
  | { readonly is: "dial" }
  | { readonly is: "nails" }
  | { readonly is: "learns" }
  | { readonly is: "fog"; readonly n: number }
  | { readonly is: "locks"; readonly n: number }
  /** `n`: the Flame it gains when the other falls. */
  | { readonly is: "calls"; readonly n: number }
  | { readonly is: "withdraws" }
  | { readonly is: "tide" }
  /** `n`: how many of your turns it lies there. */
  | { readonly is: "hatches"; readonly n: number; readonly into: EnemyId; readonly name: string }
  | { readonly is: "burns"; readonly n: number; readonly flame: number }
  | { readonly is: "buries" }
  | { readonly is: "wing"; readonly n: number }
  | { readonly is: "pulls"; readonly draw: number; readonly energy: number }
  /** `every`: the health it loses for them to come up; `hits`: how much harder it hits for each it holds. */
  | { readonly is: "swallows"; readonly n: number; readonly every: number; readonly hits: number }
  /** `by`: the ones it lies behind, and how many of them there were. */
  | { readonly is: "caged"; readonly by: EnemyId; readonly n: number; readonly name: string }
  /** `apart`: of several alike who come together, each is one move further in than the one before it. */
  | { readonly is: "returns"; readonly then: readonly Rise[]; readonly says: string; readonly apart?: true };

/**
 * What a room does to the foes in it, under `mech.foes` of the fight: the Flame each comes with while the lantern is
 * dark, and who comes once those before them have fallen (`then`). A foe that stood alone fell to one long turn before it
 * had moved, whatever its health (three first players of three, 2026-12-22); the bosses that come back did not.
 */
export type Room = { readonly dark: number; readonly then?: readonly Rise[]; readonly bare?: Bare; /** Who comes on Hard, in place of those. */ readonly onHard?: { readonly then: readonly Rise[]; readonly bare?: Bare } };
/** A fight's room as a run of this difficulty meets it. */
export function roomOn(c: CaseDef | undefined, difficulty: Difficulty): Room | undefined {
  const room = c?.mech?.["foes"] as unknown as Room | undefined;
  return room?.onHard === undefined || difficulty !== "hard" ? room : { dark: room.dark, ...room.onHard };
}
/** What you hold back as the last one falls, for who comes next in an ordinary fight to come without Block: exactly 1 energy where a room names nothing else. */
export type Bare = { readonly hold: "cards" | "block"; readonly n: number };
/** "you have 1 energy left then". */
export const bareWords = (bare: Bare | undefined): string =>
  bare === undefined ? "you have 1 energy left then" : bare.hold === "cards" ? `you hold ${bare.n} or more cards then` : `you have ${bare.n} or more Block then`;

export type TraitName = Trait["is"];
type Of<K extends TraitName> = Extract<Trait, { readonly is: K }>;

/**
 * A foe's own count: Crust left, arms up, cards until it strikes, whether it has cracked, woken or gone down, what each half has as it breaks,
 * the health at which what it swallowed comes up.
 * `knows`: the names one that learns was hit by this turn, each with the card that taught it until that card's play is over.
 */
type Own = { n: number; hits: number; from: number; knows?: Record<CardId, CardUid | null> };
type Fight = {
  plays: number;
  /** The cards of this turn that cost nothing, as far as they have been answered. */
  free: number;
  last: "attack" | "other" | null;
  aimed: boolean;
  /** What the turn ended with, for the blows that read it while the foes act: energy, cards in hand, and what a thief would take of them. */
  light: number;
  left: number;
  /** Those in the air as it ended. */
  aloft?: readonly EnemyUid[];
  /** Whether that energy counted as 1; none again once your next turn has begun. */
  spark?: boolean;
  over: readonly CardUid[];
  foes: Record<string, Own>;
  took: Record<string, CardUid[]>;
  down: { enemy: EnemyId; hp: number }[];
  next: Rise[];
  /** What the hit now landing has over its foe's Block and health, and whose hit it is: gone again once that foe has fallen. */
  rest?: { readonly n: number; readonly by: EffectSource };
  /** The rest of a blow is landing on those who have come. */
  goes?: boolean;
  /** Whom the rest of a blow has gone on into since the card now played began. */
  fed?: EnemyUid[];
  /** Those that have got up again, and do it once. */
  righted: EnemyId[];
  /** The cards of this turn's hand that were locked, and how many plays into the turn they open. */
  locked: CardUid[];
  opens: number;
  /** The last card you played this turn, for one who buries it. */
  latest?: CardUid | null;
  /** Whom the last card that hit anyone hit, whatever turn that was; and whom the card now played has hit so far. */
  struck: EnemyUid[];
  striking: EnemyUid[];
};

const REST_ONE = "What is left of the blow goes on into it.", REST_ALL = "What is left of the blow goes on into each of them.";
const WORDS: { readonly [K in TraitName]: { readonly title: string; readonly says: (t: Of<K>, foe: string) => string } } = {
  guard: { title: "Guard", says: () => "Takes the first card you aim each turn." },
  crust: { title: "Crust", says: () => "Takes half while it has Crust. Each hit knocks one off." },
  hide: { title: "Hide", says: (t) => (t.cracks === undefined ? `Each hit does ${t.n} less. Bleeding gets under it.` : `Each hit does ${t.n} less, until one of ${t.cracks} or more cracks it.`) },
  shut: { title: "Shut", says: (t) => `Takes half from the first ${t.n} cards you play each turn.` },
  heavy: { title: "Heavy", says: (t) => `Only the first ${t.n} hits each turn hurt it. Bleeding gets under it.` },
  swells: { title: "Swells", says: (t) => `Each hit on it from your cards adds ${t.n} to its damage this turn.` },
  echoes: { title: "Echoes", says: () => "Its blow gains half of the hardest hit a card gave it this turn." },
  spines: { title: "Spines", says: (t) => `Each hit from a card you play pricks you for ${t.n}.` },
  flinches: { title: "Flinches", says: (t) => `Loses its move if it loses ${t.n} health in your turn.` },
  counts: { title: "Counts", says: (t) => `Every ${t.every}th card you play, it hits you for ${t.hit}.` },
  thief: { title: "Thief", says: () => "Drops what it took when it falls." },
  drinks: { title: "Drinks light", says: (t) => `Hits ${t.n} harder for each energy you end your turn with.` },
  fears: { title: "Fears light", says: () => "Hits half as hard if you end your turn with energy left." },
  tolls: { title: "Tolls", says: (t) => `Hits ${t.n} harder for each card left in your hand.` },
  twin: { title: "Twin", says: (t) => `If it stands when your turn ends, its fallen twin gets up with ${t.n} health.` },
  rights: { title: "Rights itself", says: (t) => `If you hold exactly 1 energy when it falls, it gets up once with ${t.n} health.` },
  arms: { title: "Arms up", says: () => "Hits you once with each arm that is up. Each hit on it sends one under until your next turn." },
  splits: { title: "Splits", says: () => "At half its health it breaks in two. Each has all the health that is left, and makes no move that turn." },
  falls: { title: "Falls apart", says: (t) => `When it falls, ${t.count} ${t.name}s are left. Two that stand when your next turn ends join again.` },
  joins: { title: "Joins", says: (t, foe) => `When your turn ends, two ${foe}s become one ${t.name} with the health of both.` },
  shoal: { title: "Shoal", says: (t) => `Hits ${t.n} harder for each other of its kind.` },
  cornered: { title: "Cornered", says: () => "At half its health or less, it strikes twice." },
  asleep: { title: "Asleep", says: () => "Sleeps until it is hit. Bleeding does not wake it. Wakes once nobody else is awake." },
  mends: { title: "Mends", says: (t) => `Mends ${t.n} each time you play a card that costs nothing.` },
  baits: { title: "Bait", says: (t) => `Each turn it puts a Firefly in your hand. Gains ${t.n} Flame for each Firefly you play.` },
  last: { title: "Last stand", says: () => "If a hit fells it, it still makes its move as your turn ends, and only then falls. Bleeding ends it at once." },
  rings: { title: "Rings", says: (t) => `As each turn of yours after the first starts, every foe gains ${t.n} Flame.` },
  eats: { title: "Eats Flame", says: (t) => `Each hit that hurts you takes ${t.n} of your Flame and burns with it.` },
  dims: { title: "Puts out Flame", says: () => "As each of your turns starts, half your Flame goes out." },
  mourns: { title: "Mourns", says: (t) => `Gains ${t.n} Flame each time another enemy falls.` },
  leads: { title: "Leads", says: () => "When it falls, the others leave." },
  answers: { title: "Answers", says: () => "Does one thing if your last card was an attack, another if it was not." },
  dial: { title: "Turns", says: () => "Each card you play turns it to its next move." },
  locks: { title: "Locks", says: (t) => `Locks the first and last card of your hand as your turn starts. Play ${t.n} others to open them.` },
  nails: { title: "Boards up", says: () => "When you gain Block, it nails as much onto itself. Its Block stays until you knock it off." },
  fog: { title: "Fog", says: (t) => `Takes half while you hold less than ${t.n} energy.` },
  swallows: { title: "Swallows", says: (t) => `As each of your turns starts, it swallows the top ${t.n} cards of your draw pile, and hits ${t.hits} harder for each it holds. Each time it has lost ${t.every} health, they all come up into your hand.` },
  caged: { title: "Caged", says: (t) => `Takes half while a ${t.name} stands. Strikes once more for each ${t.name} that has fallen.` },
  learns: { title: "Remembers", says: () => "Takes half from a card if one of that name has already hit it this turn." },
  calls: { title: "Call and answer", says: (t) => `Takes half from a card if the last card that hit anyone hit it. When the other falls it loses this rule and gains ${t.n} Flame.` },
  tide: { title: "Tide", says: () => "Every other turn it is all wave, and takes half." },
  hatches: { title: "Hatches", says: (t) => `Hatches into a ${t.name} as your ${["", "1st", "2nd", "3rd"][t.n + 1] ?? `${t.n + 1}th`} turn starts.` },
  burns: { title: "Burns down", says: (t) => `Each time it moves, it loses ${t.n} health and gains ${t.flame} Flame.` },
  buries: { title: "Buries", says: () => "As your turn ends, it buries the last card you played. They all come back when it falls." },
  wing: { title: "Takes wing", says: (t) => `Once it has lost ${t.n} health in your turn, nothing more hurts it until your next.` },
  pulls: { title: "Spring tide", says: (t) => `While it stands, each turn you draw ${t.draw} more cards and have ${t.energy} energy less.` },
  withdraws: { title: "Draws in", says: () => "Takes half from an attack played right after an attack." },
  returns: { title: "Comes back", says: (t) => `${t.says} If it falls on your turn, what comes strikes as that turn ends. ${REST_ONE}` },
};

/** A trait in words, for the foe's page and the text game. */
export function traitDef(t: Trait, foe: string): TraitDef {
  const w = WORDS[t.is] as { readonly title: string; readonly says: (t: Trait, foe: string) => string };
  return { id: t.is, name: w.title, says: w.says(t, foe) };
}

/** One mark on a foe's plate: its name, its number where it counts something, and its rule. */
/** `adds`: what one more hit adds, where that is the number to know and what has come of it stands in its blow. */
export type Mark = { readonly id: string; readonly title: string; readonly n: number | null; readonly says: string; readonly adds?: number; readonly or?: Or };
/** The move a foe would make instead of the one it shows: were your last card an attack, or were it none. */
export type Or = { readonly last: "attack" | "other"; readonly move: IntentView };
/** `locked`: the cards of the hand that are locked now; `opens`: how many more cards open them. */
export type FoesView = { readonly foes: Readonly<Record<string, readonly Mark[]>>; readonly locked: readonly { readonly uid: CardUid; readonly name: string }[]; readonly opens: number };

const traitsOf = (es: EncSim, enemy: EnemyId): readonly Trait[] => (enemyDef(es.game.content, enemy).mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? [];
const traitOf = <K extends TraitName>(es: EncSim, e: Pick<EnemyState, "enemy">, is: K): Of<K> | undefined => traitsOf(es, e.enemy).find((t): t is Of<K> => t.is === is);

const fresh = (es: EncSim, e: EnemyState): Own => ({ n: traitOf(es, e, "crust")?.n ?? traitOf(es, e, "arms")?.n ?? traitOf(es, e, "heavy")?.n ?? traitOf(es, e, "counts")?.every ?? e.hp - (traitOf(es, e, "swallows")?.every ?? e.hp), hits: 0, from: e.hp, ...(traitOf(es, e, "learns") === undefined ? {} : { knows: {} }) });
const read = (es: EncSim, s: Fight, e: EnemyState): Own => s.foes[e.uid] ?? fresh(es, e);
const own = (es: EncSim, s: Fight, e: EnemyState): Own => (s.foes[e.uid] ??= fresh(es, e));

/** Breaks one that splits, once it is down to half: it is at 0, and `foeFell` brings in its halves with what was left. */
function breaks(es: EncSim, s: Fight, e: EnemyState): boolean {
  if (traitOf(es, e, "splits") === undefined || e.hp <= 0 || e.hp * 2 > e.maxHp) return false;
  own(es, s, e).n = e.hp;
  e.hp = 0;
  return true;
}

/** Whether one that comes and goes with the tide is all wave in that turn: in your first, so that there is light to hold back for the next. */
const isWave = (turn: number): boolean => turn % 2 === 1;
/** The last card played this turn, wherever it lies now. */
export const lastPlayed = (es: EncSim): CardUid | null => (mechState(es, foes) as unknown as Fight).latest ?? null;
/** The card one who buries would take if your turn ended now: the last one played, if it still lies in a pile of yours. An Old Cork has put it on top of the draw pile by then, and it is dug out from there. */
const nextBuried = (es: EncSim, s: Fight): CardUid | null => {
  const uid = s.latest ?? null, { discard, hand, window, unseen } = es.enc.piles;
  return uid !== null && [...discard, ...hand.map((h) => h.uid), ...(relicRules(es, "cork").length > 0 ? [...window, ...unseen] : [])].includes(uid) ? uid : null;
};
/** How much more health one that takes wing can lose before it is in the air. */
const beforeWing = (es: EncSim, s: Fight, e: EnemyState, t: Of<"wing">): number => Math.max(0, t.n - (read(es, s, e).from - e.hp));

/** Whether it is in the air: once your turn is over, one that was as it ended, until your next. */
const inAir = (es: EncSim, s: Fight, e: EnemyState, t: Of<"wing">): boolean => (yourTurn(es) ? beforeWing(es, s, e, t) === 0 : s.aloft?.includes(e.uid) === true);

const isDown = (es: EncSim, s: Fight, e: EnemyState): boolean => traitOf(es, e, "last") !== undefined && read(es, s, e).n > 0;
/** One that a hit had felled goes, once its move is made. */
function fall(es: EncSim, s: Fight, e: EnemyState): void {
  if (!isDown(es, s, e)) return;
  e.hp = 0;
  settle(es);
}

/** What a relic or a Power lays down for the whole fight, by the wick's own name for it. */
const relicRules = (es: EncSim, of: Rule): number[] => staticsOf(es, "mech").flatMap((x) => (x.id === WICK && x.of === of ? [x.n] : []));
const yourTurn = (es: EncSim): boolean => es.enc.phase === "player";
const light = (es: EncSim, s: Fight): number => (yourTurn(es) ? es.enc.player.energy : s.light);
/** The cards left in your hand: under the Ember Grate those the turn's end throws away have burned by then. */
const left = (es: EncSim, s: Fight): number => (!yourTurn(es) ? s.left : es.enc.piles.hand.length - (relicRules(es, "grate").length === 0 ? 0 : handAtEndOfTurn(es).thrown.length));
/** What "it hits you" is where no move of its own does it: a blow like the others, which can miss (Blow Out the Lamp). */
const BLOW = ["blow"];
/** A hit word (ops.ts AttackOp `flags`): this blow comes down with everything its foe has nailed on. */
export const PLANKS = "planks";
/**
 * The hand from the card a thief takes first: the one that costs most now, and of two the later. It took the last one, which
 * was a Soot or a Cocoon nobody missed (three guests, 2026-12-23); and then a Slipstream that said 1, by the cost printed on
 * it, and left a Breakwater that said 2 (2026-12-24).
 */
const dearestFirst = (es: EncSim): CardUid[] => {
  const cost = (uid: CardUid): number => { const face = faceNow(es, uid); return face === null || face.keywords.includes("unplayable") ? -1 : playCost(es, uid, face); };
  return es.enc.piles.hand.map((h) => h.uid).reverse().sort((a, b) => cost(b) - cost(a));
};
const cardName = (es: EncSim, uid: CardUid): string => cardDef(es.game.content, es.run.deck[uid]!.card).name;
const nameOf = (es: EncSim, id: EnemyId): string => enemyDef(es.game.content, id).name;
/** The names it has learned this turn, in order, for its plate and the text game; null for one that learns none. */
const known = (es: EncSim, mine: Own): string | null => {
  const names = Object.keys(mine.knows ?? {}).map((id) => cardDef(es.game.content, id as CardId).name);
  return names.length === 0 ? null : names.join(", ");
};
/** Whether it takes half from this card. All the hits of one play count in full, also where the card happens twice. */
const knows = (es: EncSim, mine: Own, card: CardUid): boolean => {
  const by = mine.knows?.[es.run.deck[card]!.card];
  return by !== undefined && by !== card;
};
/** Whether one of the two choirs still has the other to answer. */
const answered = (es: EncSim, e: EnemyState): boolean => traitOf(es, e, "calls") !== undefined && es.enc.enemies.some((x) => x.uid !== e.uid && x.hp > 0 && traitOf(es, x, "calls") !== undefined);
/** Whether the next card, or the next attack, does it half. All the hits of one play count alike, also where the card happens twice. */
const halves = (es: EncSim, s: Fight, e: EnemyState): boolean => (answered(es, e) && s.struck.includes(e.uid)) || (traitOf(es, e, "withdraws") !== undefined && s.last === "attack");
const rises = (r: Rise, held: boolean): readonly EnemyId[] => ("held" in r ? (held ? r.held : r.spent) : r);

/** The top cards of your draw pile go down, as many as lie there: a pile that is out is not shuffled for it, so a hand is always left to draw. */
function swallow(es: EncSim, e: EnemyState): void {
  const { window, unseen } = es.enc.piles;
  for (const uid of [...window, ...unseen].slice(0, traitOf(es, e, "swallows")?.n ?? 0)) takeCard(es, uid, e.uid);
}
/** Who does so as your next turn starts, and how many it takes. */
export function takesTop(es: EncSim): { readonly uid: EnemyUid; readonly n: number } | null {
  const by = es.enc.enemies.find((e) => traitOf(es, e, "swallows") !== undefined);
  return by === undefined ? null : { uid: by.uid, n: traitOf(es, by, "swallows")!.n };
}
/** What it swallowed comes up, once it has lost enough; of what it loses in its own turn, as yours starts, so that its blow is the one its plate showed. As it falls, core gives back what it holds. */
function comeUp(es: EncSim, s: Fight, e: EnemyState): void {
  const t = traitOf(es, e, "swallows"), mine = read(es, s, e);
  if (t === undefined || !yourTurn(es) || e.hp <= 0 || e.hp > mine.n) return;
  own(es, s, e).n = mine.n - t.every * Math.ceil((mine.n - e.hp + 1) / t.every);
  for (const uid of heldBy(es, e.uid)) toHandOrDiscard(es, uid);
}
/** How many of those it lies behind still stand. */
const cage = (es: EncSim, t: Of<"caged">): number => es.enc.enemies.filter((e) => e.enemy === t.by && e.hp > 0).length;

/** The cards of your hand that are locked. One that has left it, and comes back, comes back open. */
const lockedNow = (es: EncSim, s: Fight): readonly CardUid[] => s.locked.filter((uid) => es.enc.piles.hand.some((h) => h.uid === uid));
/**
 * Locks both ends of the hand, for one who does. What opens them is there in the hand: with one card between them that can
 * be played, one is enough, and with none nothing is locked, or the turn would be over before it began.
 */
function lock(es: EncSim, s: Fight): void {
  const by = es.enc.enemies.find((e) => traitOf(es, e, "locks") !== undefined), hand = es.enc.piles.hand.map((h) => h.uid);
  const between = hand.slice(1, -1).filter((uid) => faceOf(es.game, es.run, uid)?.keywords.includes("unplayable") === false).length;
  if (by === undefined || between === 0) return;
  s.locked = [hand[0]!, hand.at(-1)!];
  s.opens = Math.min(traitOf(es, by, "locks")!.n, between);
  emitMech(es, "foes", "locks", s.opens, () => `${nameOf(es, by.enemy)} locks ${s.locked.map((uid) => cardName(es, uid)).join(" and ")}.`, { foe: by.uid });
}
/** Opens what is locked: enough cards have been played, or the one with the keys has fallen. */
function open(es: EncSim, s: Fight): void {
  const cards = lockedNow(es, s);
  if (cards.length > 0) emitMech(es, "foes", "opens", cards.length, () => `Unlocked: ${cards.map((uid) => cardName(es, uid)).join(" and ")}.`);
  Object.assign(s, { locked: [], opens: 0 });
}

/** The move its pattern chose for this turn, before anything you did. */
function chosen(p: PatternDef, taken: number): ActionId {
  if (p.then.kind !== "cycle") throw new Error("a foe's moves go round in order");
  return p.opener[taken] ?? p.then.order[(taken - p.opener.length + p.then.order.length) % p.then.order.length]!;
}

/** Shows each foe's move as what you have done this turn leaves it. */
function show(es: EncSim, s: Fight): void {
  if (!yourTurn(es) || es.enc.outcome !== null) return;
  for (const e of es.enc.enemies) {
    if (e.intent === null || e.intent.hesitate) continue;
    const pattern = enemyDef(es.game.content, e.enemy).pattern;
    let action = chosen(pattern, e.cursor.taken - 1);
    let stops = false;
    for (const t of traitsOf(es, e.enemy)) {
      if (t.is === "answers" && s.last === "attack") action = t.attack[action] ?? action;
      if (t.is === "dial") action = chosen(pattern, e.cursor.taken - 1 + s.plays);
      if (t.is === "cornered" && e.hp * 2 <= e.maxHp) action = t.twice[action] ?? action;
      if (t.is === "asleep" && read(es, s, e).n === 0) action = t.action;
      if (t.is === "flinches" && read(es, s, e).from - e.hp >= t.n) stops = true;
    }
    if (action === e.intent.action && !stops) continue;
    e.intent = { action, hesitate: stops };
    es.log.emit({ e: "intent", actor: e.uid, action, hesitate: stops });
  }
}

function comeIn(es: EncSim, enemy: EnemyId, hp?: number, skip = 0): EnemyState | null {
  const uid = addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), cast: null, ownStep: null, from: null, ...(skip === 0 ? {} : { skip }), ...(hp === undefined ? { left: healthOf(es, enemy) } : { hp }) });
  return enemyByUid(es, uid);
}

/**
 * Two that join become one with the health and the marks of both, and it moves in the turn of the foes. Four of eight
 * late fights ended in felling Droplets one by one, and nothing hung on which or when (three guests, 2026-12-22).
 */
function join(es: EncSim): void {
  for (;;) {
    // One that bleeds out as it moves is as good as felled.
    const [one, other] = es.enc.enemies.filter((e) => !e.justIn && traitOf(es, e, "joins") !== undefined && e.statuses.bleeding < e.hp);
    if (one === undefined || other === undefined) return;
    const whole = comeIn(es, traitOf(es, one, "joins")!.into, one.hp + other.hp);
    if (whole === null) return;
    whole.justIn = false;
    // "No foe moves this turn", said Dead Calm, and what two held Droplets became struck for 17 (a guest, 2026-12-23).
    if ([one, other].some((e) => e.intent?.hesitate === true)) losesMove(whole);
    const marks = MARKS.map((id) => [id, one.statuses[id] + other.statuses[id]] as const);
    defeatEnemies(es, [one.uid, other.uid], "fled");
    for (const [id, n] of marks) if (n > 0) applyStatus(es, { unit: "enemy", uid: whole.uid }, id, n, { source: { src: "case" }, target: null, subject: null, paired: false });
  }
}

/** The health a foe comes into this fight with: a part of it is gone before the Wrecker's Lamp. */
const healthOf = (es: EncSim, id: EnemyId): number => {
  const whole = enemyMaxHp(es.game, es.run, enemyDef(es.game.content, id), es.game.content.cases[es.enc.caseId]);
  return relicRules(es, "wreck").reduce((hp, n) => hp - Math.floor(hp / n), whole);
};

/** Who has still to come in, and with what health where not its own: a boss's next shapes, a twin that gets up, what a foe falls into. */
function toCome(es: EncSim, s: Fight): (readonly [EnemyId, number?])[] {
  const shapes = (r: Rise) => rises(r, light(es, s) > 0).map((id) => [id] as const);
  return [
    ...s.next.flatMap(shapes), ...s.down.map((t) => [t.enemy, t.hp] as const),
    ...es.enc.enemies.flatMap((e) => traitsOf(es, e.enemy).flatMap((t): (readonly [EnemyId, number?])[] =>
      t.is === "rights" ? (s.righted.includes(e.enemy) ? [] : [[e.enemy, t.n]]) : t.is === "falls" ? Array.from({ length: t.count }, () => [t.into]) : t.is === "returns" ? t.then.flatMap(shapes) : t.is === "splits" ? [[t.into, Math.floor(e.maxHp / 2)]] : [])),
  ];
}
/** Whether a win now would light the lantern by its energy, as the lantern reads it (wick.ts). */
const onOne = (es: EncSim): boolean => countOf(es, "wins") > 0;
/** What the wick's own rules count now (wick.ts). */
const countOf = (es: EncSim, of: CountOf): number =>
  evalAmount(es, { base: 0, per: 1, of: { count: "mech", id: WICK, of } }, { source: { src: "case" }, target: null, subject: null, paired: false });
/** The health of all who have still to come in. */
export const healthToCome = (es: EncSim): number =>
  toCome(es, mechState(es, foes) as unknown as Fight).reduce((n, [id, hp]) => n + (hp ?? healthOf(es, id)), 0);

/**
 * The next of a boss's shapes, or of a room's foes, comes up; returns who. It can be hurt at once: out of reach until the
 * next hand, as it was at a beacon from 22 December on, it capped a great turn where one counts most. 2026-12-28, the owner:
 * "It's fun to hit big combos and chunk through enemies but you have to earn it". In a hard fight and at a beacon it makes
 * the move it shows as the turn ends; in an ordinary one it comes behind Block.
 */
function rise(es: EncSim, s: Fight, apart = false): EnemyUid[] {
  const next = s.next.shift();
  if (next === undefined) return [];
  const ids = rises(next, light(es, s) > 0), came: EnemyUid[] = [];
  for (const [i, id] of ids.entries()) {
    const e = comeIn(es, id, undefined, apart ? ids.slice(0, i).filter((x) => x === id).length : 0);
    if (e === null) continue;
    came.push(e.uid);
    // What it counts from the health it came with is set before anything takes from that.
    own(es, s, e);
    darken(es, e, apart ? ids.length : 1);
    const brace = heldBack(es, s) ? 0 : braceOf(es, id);
    if (brace > 0) addBlock(es, { unit: "enemy", uid: e.uid }, brace);
    if (!yourTurn(es) || !atOnce(es)) continue;
    e.justIn = false;
    if (calmed(es)) losesMove(e);
  }
  return came;
}
/** What is left of the blow that felled those before them goes on into everyone who has come for them. Flame and Exposed were counted in the blow. */
function goOn(es: EncSim, s: Fight, { n, by }: NonNullable<Fight["rest"]>, came: readonly EnemyUid[]): void {
  const into = came.filter((uid) => enemyByUid(es, uid) !== null);
  if (into.length === 0 || es.enc.outcome !== null) return;
  emitMech(es, "foes", "rest", n, () => `What is left of the blow goes on: ${n} damage.`);
  (s.fed ??= []).push(...into);
  s.goes = true;
  for (const uid of into) dealHit(es, by, by.src === "enemy" ? null : { unit: "player" }, { unit: "enemy", uid }, n, false);
  delete s.goes;
}
/** "No foe moves this turn", said Dead Calm, and who came in for the last to fall struck for 24 (2026-12-24). */
const calmed = (es: EncSim): boolean => (es.enc.mech?.[WICK] as { readonly hold?: boolean } | undefined)?.hold === true;
const losesMove = (e: EnemyState): void => { if (e.intent !== null) e.intent = { ...e.intent, hesitate: true }; };
/**
 * Whether who comes next makes a move on the turn it comes: in a hard fight and at a beacon, where the plate says so
 * before. In an ordinary one it waits (2026-12-06, the owner: "when you defeat the current enemy and new enemies come in, they should not attack right away.").
 */
const atOnce = (es: EncSim): boolean => es.game.content.cases[es.enc.caseId]?.tier !== "normal";

/**
 * The Block who comes next in an ordinary fight comes behind, which stands until it moves: it waits a turn, and six people
 * felled nearly every one in that turn (22 December). Bleeding goes under it. It comes without where you held something
 * back as the last before it fell: these foes were no more than a longer health bar (three guests, 2026-12-23). With 1
 * energy asked for in every room, each was the same sum as the fight's end (three guests, 2026-12-23), so who comes says what.
 */
const braceOf = (es: EncSim, id: EnemyId): number => (atOnce(es) ? 0 : Math.floor(healthOf(es, id) * 0.75));
/** Whether you hold back what the room asks for: energy and cards as your turn ended, where that turn is over. */
function heldBack(es: EncSim, s: Fight): boolean {
  const bare = roomOf(es)?.bare, over = s.spark !== undefined;
  if (bare === undefined) return s.spark ?? countOf(es, "spark") > 0;
  return (bare.hold === "block" ? es.enc.player.block : over ? s.left : es.enc.piles.hand.length) >= bare.n;
}

const roomOf = (es: EncSim): Room | undefined => roomOn(es.game.content.cases[es.enc.caseId], es.run.difficulty);
/** The names a card's hits have taught are known from here on, to the card itself too: its burning comes after its play. */
export function playOver(es: EncSim): void {
  for (const { knows: has = {} } of Object.values((mechState(es, foes) as unknown as Fight).foes)) for (const name of Object.keys(has)) has[name as CardId] = null;
}
/** Whom the rest of this card's blow has gone on into: a wave that rolls on (Bow Wave) has been there once. */
export const fedOn = (es: EncSim): readonly EnemyUid[] => (mechState(es, foes) as unknown as Fight).fed ?? [];
/**
 * The Flame a foe comes with while your lantern is dark. An ambush's own does not come on top: the greater of the two
 * counts. Together they struck for 44 at the least, on a first hand of 4 cards that could block 11 (a test player, 2026-12-22).
 * `among`: so many come at once and share it.
 */
function darken(es: EncSim, e: EnemyState, among = 1): void {
  const { lit, waiting, dreads } = es.enc.mech?.[WICK] as unknown as { readonly lit: number; readonly waiting: readonly Waiting[]; readonly dreads: boolean };
  const dark = Math.max(0, (roomOf(es)?.dark ?? 0) - waiting.reduce((n, w) => n + (w.from === AMBUSH ? (w.foes?.flame ?? 0) : 0), 0));
  // Not at a beacon: the Harbour Master strikes eight times, and there the first act cost 24 health of 64 where it costs 8 (29 trial runs, 2026-12-23).
  const theirs = lightIsTaken(es.game) && es.game.content.cases[es.enc.caseId]?.tier !== "boss" ? THEIRS : 0;
  const flame = (lit === 0 && dreads ? Math.ceil(dark / among) : 0) + theirs;
  if (flame > 0) applyStatus(es, { unit: "enemy", uid: e.uid }, "grit", flame, { source: { src: "case" }, target: null, subject: null, paired: false });
}

/** Who comes next, said on the plate of everyone who has to fall first: "the Lamprey (130 health)", "3 more Choristers (38 health each)". */
function nextWords(es: EncSim, s: Fight): string | null {
  const next = s.next[0], ids = next === undefined ? [] : rises(next, light(es, s) > 0);
  if (ids.length === 0) return null;
  const said = [...new Set(ids)].map((id) => {
    const n = ids.filter((x) => x === id).length, more = es.enc.enemies.some((e) => e.enemy === id), has = `${healthOf(es, id)} health`;
    return n === 1 ? `${more ? "another" : "the"} ${nameOf(es, id).replace(/^The /, "")} (${has})` : `${n} ${more ? "more " : ""}${pluralOf(nameOf(es, id))} (${has} each)`;
  });
  // Two of two readers took "the others leave" for the end of the fight, with who comes said apart from it (2026-12-22).
  const leader = es.enc.enemies.find((e) => traitOf(es, e, "leads") !== undefined), others = es.enc.enemies.length > 1;
  const falls = leader !== undefined ? `When the ${nameOf(es, leader.enemy).replace(/^The /, "")} falls${others ? ", the others leave and" : ","}` : `When ${others ? "the last of these" : "it"} falls,`;
  const many = ids.length > 1;
  if (!atOnce(es)) {
    const braces = [...new Set(ids.map((id) => braceOf(es, id)))];
    // A foe about to bleed out: whether the seven cards still in the hand would count was not to be known (a new player, 2026-12-28).
    const bare = roomOf(es)?.bare, late = bare?.hold === "block" ? "" : ` If that is after your turn, the ${bare === undefined ? "energy you ended it with counts" : "cards you ended it with count"}.`;
    return `${falls} ${said.join(" and ")} ${many ? "come" : "comes"} with ${braces.join(" and ")} Block${many ? " each" : ""}, or with none if ${bareWords(bare)}. ${many ? "They make" : "It makes"} no move that turn. ${many ? REST_ALL : REST_ONE}${late}${rulesOf(es, ids)}`;
  }
  return `${falls} ${said.join(" and ")} ${many ? "come" : "comes"}. If that is on your turn, ${many ? "they strike" : "it strikes"} as that turn ends. ${many ? REST_ALL : REST_ONE}${opening(es, s, next!)}`;
}

/** How many foes are still to come: the number by the sign that says some do. */
const stillToCome = (es: EncSim, s: Fight, waves: readonly Rise[]): number => waves.reduce((n, r) => n + rises(r, light(es, s) > 0).length, 0);

/**
 * The rules of those who come and can be struck at once: a test player threw Fireflies at an Urchin just in and paid for
 * each, since only its health and Block had been told (2026-12-22).
 */
const rulesOf = (es: EncSim, ids: readonly EnemyId[]): string =>
  [...new Set(ids)].flatMap((id) => traitsOf(es, id).map((t) => ` ${nameOf(es, id)}: ${traitDef(t, nameOf(es, id)).says}`)).join("");

/**
 * What those who come next strike with as they come, for one that strikes at once: the fight as it stands is played on in
 * a copy. Three of three guests met such a blow unwarned, and one died of it at 19 health (2026-12-22).
 */
function opening(es: EncSim, s: Fight, next: Rise, apart = false): string {
  if (!atOnce(es)) return "";
  // Counted as felled by the next card; or, for one that turns with each card, by what your turn ends with.
  const comes = (plays: number): { readonly at: EncSim; readonly then: Fight } => {
    const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), then = mechState(at, foes) as unknown as Fight;
    at.enc.enemies = [];
    Object.assign(then, { next: [next], plays, light: light(es, s), left: left(es, s) });
    rise(at, then, apart);
    show(at, then);
    return { at, then };
  };
  const { at, then } = comes(s.plays + 1);
  const said = [...new Set(at.enc.enemies.map((e, i) => {
    const alike = at.enc.enemies.filter((x) => x.enemy === e.enemy);
    const named = `${alike.length === 1 ? "the" : alike.every((x) => x.intent!.action === e.intent!.action) ? "each" : "one"} ${nameOf(at, e.enemy).replace(/^The /, "")}`;
    const move = moveText(at, e, e.intent!.action);
    if (traitOf(at, e, "answers") !== undefined) return marksOf(at, then, e).find((m) => m.id === "answers")!.says;
    const turns = traitOf(at, e, "dial");
    if (turns !== undefined) {
      const { at: late } = comes(s.plays), last = late.enc.enemies[i]!;
      // The cards of the turns before do not count: a player had counted them too (a new player, 2026-12-28).
      return `If your next card fells this, ${named} opens with ${move}. If it falls as your turn ends: ${moveText(late, last, last.intent!.action)}. Each card you play in the turn it comes turns it to its next move.`;
    }
    const drinks = traitOf(at, e, "drinks");
    return `${named[0]!.toUpperCase()}${named.slice(1)} opens with ${move}.${drinks === undefined ? "" : ` ${traitDef(drinks, "").says}`}`;
  }))];
  return ` ${said.join(" ")}`;
}

/** The fight as this foe comes to act, if your turn ended now: where its plate reads its blow. */
const asItActs = (es: EncSim, e: EnemyState): EncSim => forecastTurn(es).enemies.get(e.uid)?.at ?? es;
/**
 * A move of a foe as its plate would say it. The signs read the marks as they stood in your turn, so with 1 Exposed on
 * you, gone by the time it strikes, the Star Dial's said 100 for a blow of 67: a test player lost a run by it (2026-12-23).
 */
const moveText = (es: EncSim, e: EnemyState, id: ActionId): string => moveAt(asItActs(es, e), e, id);
const moveAt = (es: EncSim, e: EnemyState, id: ActionId): string =>
  actionText({ game: es.game, combat: { es, ctx: { source: { src: "enemy", enemy: e.uid }, target: null, subject: null, paired: false } } }, actionDef(enemyDef(es.game.content, e.enemy).pattern, id, es.run.difficulty), "enemy");

/**
 * What the second hit of its move does once the first has fed it: the plate said 28 twice for the Noon Eater's Breach, and 58
 * landed (2026-12-25).
 */
function onceFed(es: EncSim, e: EnemyState, most: number): string {
  if (e.intent === null || e.intent.hesitate) return "";
  const at = encSim({ game: es.game, state: cloneState(asItActs(es, e).state), log: createLog(false) }), flame = Math.min(most, at.enc.player.statuses.grit);
  if (flame === 0) return "";
  changeStacks(at, { unit: "player" }, "grit", -flame);
  changeStacks(at, { unit: "enemy", uid: e.uid }, "grit", flame);
  const fed = intentView(at, { actor: { actor: "enemy", uid: e.uid }, intent: e.intent, at, shown: true, nothing: null });
  const second = fed?.parts.find((p) => p.part === "hit" && p.hits > 1);
  return second?.part === "hit" ? ` If the first hit hurts you, the second does ${second.perHit}.` : "";
}

/**
 * Its next move by the energy your turn would end with. Three of three guests took a blow twice the one they read, because
 * the plate said "counts what you hold now" (2026-12-22): both numbers stand there instead.
 */
function byEnergy(es: EncSim, e: EnemyState, ...ends: readonly [string, number][]): string {
  if (e.intent === null) return "";
  const said = ends.map(([what, energy]) => {
    const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
    at.enc.player.energy = energy;
    return `With ${what}: ${moveText(at, enemyByUid(at, e.uid)!, e.intent!.action)}.`;
  });
  return ` ${said.join(" ")}`;
}

/** One a hit has felled, with its move still to make. */
const downWords = "It is down. It makes this move as your turn ends, then falls. Bleeding on it ends it first.";
function marksOf(es: EncSim, s: Fight, e: EnemyState): Mark[] {
  const mine = read(es, s, e);
  const says = (t: Trait): string => traitDef(t, nameOf(es, e.enemy)).says;
  const mark = (t: Trait, n: number | null, said = says(t)): Mark[] => {
    return [{ id: t.is, title: traitDef(t, "").name, n, says: said }];
  };
  /** One that counts down the health lost in this turn: its number is what is left of it, and so say its words. */
  const toGo = (t: Of<"flinches" | "wing">, n: number): Mark[] => mark(t, n, n === t.n ? says(t) : `${says(t)} ${n} more to go.`);
  const pattern = enemyDef(es.game.content, e.enemy).pattern;
  let acts: EncSim | null = null;
  // As the sign over the foe has it: two hits of 4 are 2×4. Regression (a new player, 2026-12-27): here they were "4x2".
  const move = (id: ActionId): string => moveAt((acts ??= asItActs(es, e)), e, id).replace(/(\d+)x(\d+)/g, "$2×$1");
  const marks = traitsOf(es, e.enemy).flatMap((t): Mark[] => {
    switch (t.is) {
      case "guard":
        return s.aimed ? [] : mark(t, null);
      case "crust":
        return mine.n > 0 ? mark(t, mine.n) : [];
      case "hide":
        return mine.n > 0 ? [] : mark(t, t.n);
      case "shut":
        return s.plays < t.n ? mark(t, t.n - s.plays) : [];
      case "swells":
        return mark(t, t.n * mine.hits).map((m) => ({ ...m, adds: t.n }));
      case "echoes":
        return mark(t, Math.floor(mine.n / 2));
      case "flinches":
        return mine.from - e.hp >= t.n ? [] : toGo(t, t.n - (mine.from - e.hp));
      case "counts": case "arms": case "heavy":
        return mark(t, mine.n);
      case "drinks":
        return mark(t, t.n * light(es, s), says(t) + byEnergy(es, e, ["none", 0], ["1", 1]));
      case "tolls":
        return mark(t, t.n * left(es, s));
      case "asleep":
        return mine.n === 0 ? mark(t, null) : [];
      case "fog": {
        const more = light(es, s) - t.n;
        return mark(t, more < 0 ? null : more, `${says(t)} ${more < 0 ? "It takes half now." : more === 0 ? "Spend any more and it takes half." : `You can spend ${more} more before it does.`}`);
      }
      case "learns": {
        const names = known(es, mine);
        return mark(t, Object.keys(mine.knows ?? {}).length, names === null ? says(t) : `${says(t)} So far: ${names}.`);
      }
      case "eats":
        return mark(t, t.n, says(t) + onceFed(es, e, t.n));
      case "spines": case "twin": case "mourns": case "mends": case "rings": case "baits":
        return mark(t, t.n);
      case "dims":
        return mark(t, Math.floor(es.enc.player.statuses.grit / 2));
      case "rights":
        return s.righted.includes(e.enemy) ? [] : mark(t, onOne(es) ? t.n : null);
      case "falls":
        return mark(t, t.count, `When it falls, ${t.count} ${t.name}s are left (${healthOf(es, t.into)} health each). Two that stand when your next turn ends join again.`);
      case "joins": {
        // Two that came in this turn have the next to be parted in.
        if (others(es, e).length === 0) return [];
        if (e.justIn) return mark(t, null, says(t).replace("your turn", "your next turn"));
        // Each one's own move is shown as 0, since it is gone by then: the blow that does come is told here.
        const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
        join(at);
        const whole = at.enc.enemies.find((x) => x.enemy === t.into && enemyByUid(es, x.uid) === null);
        return whole === undefined ? [] : mark(t, null, `${says(t)} ${whole.intent!.hesitate ? "It makes no move." : `It uses ${moveText(at, whole, whole.intent!.action)}.`}`);
      }
      case "splits":
        return mark(t, Math.floor(e.maxHp / 2));
      case "shoal":
        return mark(t, t.n * others(es, e).length);
      case "returns":
        return mark(t, stillToCome(es, s, t.then), traitDef(t, "").says + opening(es, s, t.then[0]!, t.apart));
      case "swallows": {
        const down = heldBy(es, e.uid), left = Math.max(0, e.hp - Math.max(0, mine.n));
        return [...mark(t, left), ...(down.length === 0 ? [] : [{ id: "belly", title: "In its belly", n: down.length, says: `${down.map((c) => cardName(es, c)).join(", ")}. It hits ${t.hits * down.length} harder for them. They come up once it has lost ${left} more health.` }])];
      }
      case "caged": {
        const stand = cage(es, t);
        return mark(t, stand, `${says(t)} ${stand === 0 ? `No ${t.name} stands.` : `${stand} still ${stand === 1 ? "stands" : "stand"}.`}`);
      }
      case "fears":
        return mark(t, null, says(t) + byEnergy(es, e, ["none", 0], ["any", 1]));
      case "cornered": case "leads": case "nails":
        return mark(t, null);
      case "last":
        return mine.n === 0 ? mark(t, null) : [{ id: "down", title: "Down", n: null, says: downWords }];
      case "answers": {
        const base = chosen(pattern, e.cursor.taken - 1), struck = t.attack[base] ?? base;
        const said = mark(t, null, `If your last card is an attack: ${move(struck)}. If not: ${move(base)}.`);
        if (e.intent === null || e.intent.hesitate) return said;
        const last = e.intent.action === struck ? "other" : "attack";
        const or = intentView(es, { actor: { actor: "enemy", uid: e.uid }, intent: { action: last === "attack" ? struck : base, hesitate: false }, at: asItActs(es, e), shown: true, nothing: null });
        return or === null ? said : said.map((m) => ({ ...m, or: { last, move: or } }));
      }
      case "dial":
        // Every move ahead, in order: the round is what a turn is counted by.
        return mark(t, null, `Each card you play turns it to its next move. Next: ${Array.from({ length: pattern.then.kind === "cycle" ? pattern.then.order.length - 1 : 1 }, (_, i) => move(chosen(pattern, e.cursor.taken + s.plays + i))).join(". Then: ")}.`);
      case "calls":
        return !answered(es, e) ? [] : halves(es, s, e) ? [{ id: "hushed", title: "Takes half", n: null, says: `${says(t)} Your next card does it half.` }] : mark(t, null);
      case "tide":
        return isWave(es.enc.turn) ? [{ id: "wave", title: "All wave", n: null, says: "Takes half this turn, and all of it next turn." }] : mark(t, null, "Takes all of it this turn, and half next turn.");
      case "hatches": {
        const more = t.n + 1 - es.enc.turn;
        return mark(t, more, `${more > 1 ? `In ${more} turns` : "As your next turn starts"}, a ${t.name} comes out (${healthOf(es, t.into)} health).`);
      }
      case "burns":
        return mark(t, t.n);
      case "buries": {
        const next = nextBuried(es, s), down = heldBy(es, e.uid);
        return mark(t, down.length, `${says(t)}${next === null ? "" : ` Now: ${cardName(es, next)}.`}${down.length === 0 ? "" : ` Buried so far: ${down.map((c) => cardName(es, c)).join(", ")}.`}`);
      }
      case "wing": {
        return inAir(es, s, e, t) ? [{ id: "aloft", title: "In the air", n: null, says: "Nothing hurts it until your next turn." }] : toGo(t, beforeWing(es, s, e, t));
      }
      case "pulls":
        return mark(t, null);
      case "withdraws":
        return halves(es, s, e) ? [{ id: "drawn", title: "Drawn in", n: null, says: `${says(t)} Your last card was an attack.` }] : mark(t, null);
      case "locks": {
        const shut = lockedNow(es, s).length > 0 ? s.opens - s.plays : 0;
        return mark(t, shut, `${says(t)} ${shut === 0 ? "Nothing is locked now." : `${shut} more to go.`}`);
      }
      case "thief": {
        const has = s.took[e.uid] ?? [];
        if (has.length > 0) return mark(t, has.length, `Has your ${has.map((c) => cardName(es, c)).join(", ")}. It drops it when it falls.`);
        return mark(t, null);
      }
    }
  });
  const shown = e.intent === null || e.intent.hesitate ? null : actionDef(pattern, e.intent.action, es.run.difficulty);
  if (shown?.effect.some((op) => op.op === "attack" && op.flags?.includes(PLANKS)) === true)
    marks.push({ id: "planks", title: shown.name, n: Math.floor((asItActs(es, e).enc.enemies.find((x) => x.uid === e.uid)?.block ?? e.block) / 2), says: "Hits 1 harder for every 2 Block it has." });
  const then = nextWords(es, s);
  if (then !== null) marks.push({ id: "next", title: "More to come", n: stillToCome(es, s, s.next), says: then });
  return e.justIn ? [{ id: "new", title: "Just in", n: null, says: "Makes no move this turn, and does not bleed yet. The move it shows is for the next." }, ...marks] : marks;
}

const others = (es: EncSim, e: EnemyState): EnemyState[] => es.enc.enemies.filter((x) => x.uid !== e.uid && x.enemy === e.enemy);

/** What a foe still to come costs, on the scale a foe on the board does: its health, and that it stands. */
const costOf = (es: EncSim, enemy: EnemyId, hp?: number): number => 4 + 0.6 * (hp ?? healthOf(es, enemy));

/**
 * The least and the most a fight just begun can strike for as its first turn ends, by what its foes read of that turn:
 * the energy and the cards kept, whether the last card was an attack, how many were played.
 */
export function firstBlows(es: EncSim): { readonly least: number; readonly most: number } {
  const any = (...names: readonly TraitName[]): boolean => es.enc.enemies.some((e) => names.some((is) => traitOf(es, e, is) !== undefined));
  const rounds = Math.max(1, ...es.enc.enemies.flatMap((e) => (traitOf(es, e, "dial") === undefined ? [] : [enemyDef(es.game.content, e.enemy).pattern.actions.length])));
  const blows: number[] = [];
  for (const energy of any("drinks", "fears") ? [es.enc.player.energy, 0] : [es.enc.player.energy])
    for (const last of any("answers") ? [null, "attack"] as const : [null])
      for (const held of any("tolls") ? [true, false] : [true])
        for (let plays = 0; plays < rounds; plays++) {
          const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), s = mechState(at, foes) as unknown as Fight;
          Object.assign(s, { last, plays });
          at.enc.player.energy = energy;
          if (!held) at.enc.piles.hand = [];
          show(at, s);
          blows.push(forecastTurn(at).hits);
        }
  return { least: Math.min(...blows), most: Math.max(...blows) };
}

/** Whoever takes the first card you aim, while that is still to come. */
const guardNow = (es: EncSim, s: Fight): EnemyState | undefined => (s.aimed ? undefined : es.enc.enemies.find((e) => traitOf(es, e, "guard") !== undefined));
/** Whether a card can be aimed at this foe: at nobody but a guard while it takes the first. */
export function canAimAt(es: EncSim, uid: EnemyUid): boolean {
  const s = mechState(es, foes) as unknown as Fight, e = enemyByUid(es, uid);
  return e !== null && (guardNow(es, s) === undefined || traitOf(es, e, "guard") !== undefined);
}

/** A locked card that has gone from the hand is out of the lock's reach. */
const unlocked = (_es: EncSim, s: Fight, card: CardUid): void => { s.locked = s.locked.filter((uid) => uid !== card); };

const mechanic: Mechanic<Fight & Json> = {
  id: "foes", role: "risk", secondWay: false, writes: ["enemies", "statuses", "hand"], tuning: {}, rules: [], check: () => [],
  init(es) {
    // Whoever stands here as the fight opens; the rest have it as they come in (`comeIn`).
    for (const e of es.enc.enemies) e.hp = Math.min(e.hp, healthOf(es, e.enemy));
    return { plays: 0, free: 0, last: null, aimed: false, light: 0, left: 0, over: [], foes: {}, took: {}, down: [], next: [...(roomOf(es)?.then ?? [])], righted: [], locked: [], opens: 0, struck: [], striking: [] } as Fight & Json;
  },

  canPlay: (es, s, card) => {
    const more = s.opens - s.plays;
    return lockedNow(es, s).includes(card) ? `It is locked until you play ${more} more ${more === 1 ? "card" : "cards"}.` : null;
  },

  aimed(es, s, _card, target) {
    const guard = guardNow(es, s);
    if (guard === undefined || traitOf(es, enemyByUid(es, target)!, "guard") !== undefined) return target;
    emitMech(es, "foes", "guards", 1, () => `${nameOf(es, guard.enemy)} steps in front.`, { foe: guard.uid });
    return guard.uid;
  },

  foes: {
    /** The text page tells a foe's own traits by its kind; this one comes and goes. */
    traits: (es, s, uid) => {
      const then = nextWords(es, s);
      const e = enemyByUid(es, uid), back = e === null ? undefined : traitOf(es, e, "returns"), names = e === null ? null : known(es, read(es, s, e));
      return [...(back === undefined ? [] : [{ id: "opens", name: "Then", says: opening(es, s, back.then[0]!, back.apart).trim() }]), ...(names === null ? [] : [{ id: "known", name: "So far", says: `${names}.` }]), ...(e !== null && isDown(es, s, e) ? [{ id: "down", name: "Down", says: downWords }] : []), ...(then === null ? [] : [{ id: "next", name: "More to come", says: then }])];
    },
    /** Three test players read "Asleep" on a foe that had woken, since a kind's own traits stood there to its end (2026-12-23). */
    traitsOver(es, s, uid) {
      const e = enemyByUid(es, uid);
      if (e === null) return [];
      const { n } = read(es, s, e);
      const over = (t: Trait): boolean => (t.is === "asleep" || t.is === "hide" || t.is === "last" ? n > 0 : t.is === "crust" ? n === 0 : t.is === "calls" ? !answered(es, e) : t.is === "rights" && s.righted.includes(e.enemy));
      return traitsOf(es, e.enemy).filter(over).map((t) => t.is);
    },
    /** What a hit comes to on this foe, asked as it lands and as a card says its number. */
    takes(es, s, uid, amount, source) {
      const e = enemyByUid(es, uid);
      if (e === null) return amount;
      const mine = read(es, s, e);
      let n = amount;
      for (const t of traitsOf(es, e.enemy)) {
        if (t.is === "crust" && mine.n > 0) n = Math.ceil(n / 2);
        // A card you play, and not what a relic or a Power does, nor what was set last turn: 12 on the list did 6 (2026-12-24).
        if (t.is === "shut" && s.plays < t.n && source?.src === "card" && es.enc.piles.resolving !== null) n = Math.ceil(n / 2);
        if (t.is === "caged" && cage(es, t) > 0) n = Math.ceil(n / 2);
        if (t.is === "learns" && source?.src === "card" && knows(es, mine, source.card)) n = Math.ceil(n / 2);
        // What is set for next turn lands once that turn's energy is there.
        if (t.is === "fog" && source !== null && light(es, s) < t.n) n = Math.ceil(n / 2);
        // What a card left for this turn lands by itself, and is no card you play.
        if ((t.is === "calls" || t.is === "withdraws") && source?.src === "card" && (t.is === "calls" || source.attack) && es.enc.piles.resolving !== null && halves(es, s, e)) n = Math.ceil(n / 2);
        // What is set for next turn lands in the next.
        if (t.is === "tide" && isWave(es.enc.turn + (source === null ? 1 : 0))) n = Math.ceil(n / 2);
        if (t.is === "wing" && source !== null && inAir(es, s, e, t)) n = 0;
        if ((t.is === "heavy" && mine.n === 0) || (t.is === "last" && mine.n > 0)) n = 0;
        if (t.is === "hide" && mine.n === 0 && n < (t.cracks ?? Infinity)) n = Math.max(0, n - t.n);
      }
      return n;
    },
    /** Nothing hurts one in the air, Bleeding neither: it lost 7 to it under the words "nothing more hurts it" (2026-12-24). */
    bleeds(es, s, uid, n) {
      const e = enemyByUid(es, uid), t = e === null ? undefined : traitOf(es, e, "wing");
      return e !== null && t !== undefined && inAir(es, s, e, t) ? 0 : n;
    },
    /**
     * What Bleeding leaves of it as it is about to move: at half it breaks here as it does under a hit, and makes no move.
     * Regression (a first player, 2026-12-22): Bleeding took the Rose Window to 101 of 224, it stood whole, and its blow ended the run.
     */
    acts(es, s, uid) {
      const e = enemyByUid(es, uid);
      if (e === null || !breaks(es, s, e)) return false;
      // At 0 it falls by the same way as under a hit, and its halves come in before the fight is judged won.
      settle(es);
      return true;
    },
    /** One that was down has made its move, and falls; one that burns down is shorter by a piece, and hotter. */
    acted(es, s, uid) {
      const e = enemyByUid(es, uid)!, t = traitOf(es, e, "burns");
      fall(es, s, e);
      if (t === undefined || e.hp <= 0) return;
      loseHp(es, { unit: "enemy", uid }, t.n, { src: "enemy", enemy: uid });
      if (e.hp > 0) applyStatus(es, { unit: "enemy", uid }, "grit", t.flame, { source: { src: "enemy", enemy: uid }, target: null, subject: null, paired: false });
      settle(es);
    },
    /** As many hits as it has arms up, or one more for each it lay behind; and with the weight of its planks, where the blow is made with them. */
    attack(es, s, uid, as) {
      const e = enemyByUid(es, uid);
      if (e === null) return null;
      if (as.flags.includes(PLANKS)) return { amount: as.amount + Math.floor(e.block / 2), times: as.times };
      const caged = traitOf(es, e, "caged");
      if (caged !== undefined) return { amount: as.amount, times: as.times + Math.max(0, caged.n - cage(es, caged)) };
      return traitOf(es, e, "arms") === undefined ? null : { amount: as.amount, times: read(es, s, e).n };
    },
  },

  draw: (es, _s, n) => n + es.enc.enemies.reduce((more, e) => more + (traitOf(es, e, "pulls")?.draw ?? 0), 0),

  hitWords: (_game, flag, at) => (flag === PLANKS && at === undefined ? "1 more for every 2 Block it has" : null),
  foesKeepBlock: (es, _s, uid) => { const e = enemyByUid(es, uid); return e !== null && traitOf(es, e, "nails") !== undefined; },

  foeHit(es, s, hit) {
    const e = enemyByUid(es, hit.foe)!, past = hit.amount - e.block - e.hp;
    delete s.rest;
    const t = traitOf(es, e, "hide");
    if (t?.cracks !== undefined && hit.amount >= t.cracks) own(es, s, e).n = 1;
    // A hand of 300 and more settled the late fights before a foe had moved, whatever its health (three guests, 2026-12-23).
    // One just in has no move this turn to make, and falls as any other.
    if (traitOf(es, e, "last") !== undefined && !e.justIn && hit.amount - e.block >= e.hp) {
      own(es, s, e).n = 1;
      return e.block + e.hp - 1;
    }
    if (past > 0) s.rest = { n: past, by: hit.source };
    return hit.amount;
  },

  afterFoeHit(es, s, hit) {
    // Nothing answers what is left of a blow: who comes opens as was told, and three Choristers would have sung half of it back.
    const played = es.enc.piles.resolving !== null && s.goes !== true;
    if (played && hit.source.src === "card" && !s.striking.includes(hit.foe)) s.striking.push(hit.foe);
    const e = enemyByUid(es, hit.foe);
    if (e === null) return;
    const mine = own(es, s, e);
    // What lands by itself as a turn starts is no choice of yours, and nothing answers it.
    // Nor is a foe's own blow that the light sent here (Look Over There).
    const yours = played && hit.source.src !== "enemy";
    if (yours) mine.hits += 1;
    for (const t of traitsOf(es, e.enemy)) {
      if ((t.is === "crust" || t.is === "arms" || t.is === "heavy") && mine.n > 0) mine.n -= 1;
      if (t.is === "asleep") mine.n = 1;
      if (t.is === "echoes" && yours) mine.n = Math.max(mine.n, hit.amount);
      if (t.is === "learns" && yours && hit.source.src === "card") {
        const name = es.run.deck[hit.source.card]!.card, has = (mine.knows ??= {});
        if (!(name in has)) {
          has[name] = hit.source.card;
          emitMech(es, "foes", "learns", Object.keys(has).length, () => `${nameOf(es, e.enemy)} remembers ${cardDef(es.game.content, name).name}.`, { foe: e.uid });
        }
      }
      if (t.is === "splits") breaks(es, s, e);
      if (t.is === "swallows") comeUp(es, s, e);
      // The card's own hits alone, as its words say. The prick itself may land here, sent to the brightest or thrown back by Turn the Wave, and one that pricked for that went on until the foe fell (test players, 2026-12-24).
      if (t.is === "spines" && yours && hit.source.src === "card") dealHit(es, { src: "enemy", enemy: e.uid }, { unit: "enemy", uid: e.uid }, { unit: "player" }, t.n, false);
    }
    show(es, s);
  },

  foeFell(es, s, foe) {
    for (const card of s.took[foe.uid] ?? []) toHandOrDiscard(es, card);
    delete s.took[foe.uid];
    const { rest } = s, came: EnemyUid[] = [];
    delete s.rest;
    for (const t of traitsOf(es, foe.enemy)) {
      if (t.is === "locks") open(es, s);
      if (t.is === "splits") for (let i = 0, half = read(es, s, foe).n; half > 0 && i < 2; i++) comeIn(es, t.into, half);
      if (t.is === "falls") for (let i = 0; i < t.count; i++) comeIn(es, t.into);
      if (t.is === "returns") {
        s.next = [...t.then];
        came.push(...rise(es, s, t.apart));
      }
      if (t.is === "rights" && !s.righted.includes(foe.enemy) && onOne(es)) {
        s.righted.push(foe.enemy);
        const up = comeIn(es, foe.enemy, t.n);
        if (up !== null && yourTurn(es)) up.justIn = false;
        // It is the same king: a move it was to lose is lost all the same (2026-12-24).
        if (up !== null && foe.intent?.hesitate === true) losesMove(up);
      }
      if (t.is === "twin") {
        if (es.enc.enemies.some((e) => traitOf(es, e, "twin") !== undefined)) s.down.push({ enemy: foe.enemy, hp: t.n });
        else s.down = [];
      }
      if (t.is === "leads") {
        // Who comes next is there before the others leave: an empty board is a fight won.
        const left = es.enc.enemies.map((e) => e.uid);
        came.push(...rise(es, s));
        defeatEnemies(es, left, "fled");
      }
    }
    if (es.enc.outcome !== null) return;
    if (es.enc.enemies.length === 0) came.push(...rise(es, s));
    // One that leaves with its health has not fallen.
    if (foe.hp <= 0) for (const e of es.enc.enemies) {
      const t = traitOf(es, e, "mourns") ?? (traitOf(es, foe, "calls") === undefined ? undefined : traitOf(es, e, "calls"));
      if (t !== undefined) applyStatus(es, { unit: "enemy", uid: e.uid }, "grit", t.n, { source: { src: "enemy", enemy: e.uid }, target: null, subject: null, paired: false });
    }
    show(es, s);
    if (rest !== undefined) goOn(es, s, rest, came);
  },

  foeDeals(es, s, uid, amount) {
    const e = enemyByUid(es, uid);
    if (e === null) return amount;
    let n = amount;
    let half = false;
    for (const t of traitsOf(es, e.enemy)) {
      if (t.is === "swells") n += t.n * read(es, s, e).hits;
      if (t.is === "echoes") n += Math.floor(read(es, s, e).n / 2);
      if (t.is === "swallows") n += t.hits * heldBy(es, uid).length;
      if (t.is === "drinks") n += t.n * light(es, s);
      if (t.is === "tolls") n += t.n * left(es, s);
      if (t.is === "shoal") n += t.n * others(es, e).length;
      if (t.is === "fears") half ||= light(es, s) > 0;
    }
    return half ? Math.ceil(n / 2) : n;
  },

  afterHit(es, _s, hit) {
    const lost = hit.lost ?? 0;
    if (lost <= 0 || hit.source.src !== "enemy" || !hit.attack) return;
    const e = enemyByUid(es, hit.source.enemy);
    if (e === null) return;
    const eats = traitOf(es, e, "eats");
    const flame = eats === undefined ? 0 : Math.min(eats.n, es.enc.player.statuses.grit);
    if (flame === 0) return;
    changeStacks(es, { unit: "player" }, "grit", -flame);
    changeStacks(es, { unit: "enemy", uid: e.uid }, "grit", flame);
  },

  enemyOp: {
    apply(es, s, ev, _n, by) {
      // Told, so that the move it shows is one it makes: with nothing told it read "does nothing now: it would change nothing".
      if (ev === "sleep" && by !== null) emitMech(es, "foes", "sleeps", 1, () => `${nameOf(es, enemyByUid(es, by)!.enemy)} sleeps on.`, { foe: by });
      const [card, ...rest] = s.over;
      if (ev !== "steal" || by === null || card === undefined) return;
      const { piles } = es.enc;
      const from = piles.hand.some((h) => h.uid === card) ? "hand" as const : "discard" as const;
      if (from === "hand") piles.hand = piles.hand.filter((h) => h.uid !== card);
      else if (piles.discard.includes(card)) piles.discard = piles.discard.filter((c) => c !== card);
      else return;
      s.over = rest;
      (s.took[by] ??= []).push(card);
      es.log.emit({ e: "cardMoved", card, from, to: "gone", index: 0 });
      emitMech(es, "foes", "steals", 1, () => `${nameOf(es, enemyByUid(es, by)!.enemy)} takes ${cardName(es, card)}.`, { foe: by, card });
    },
    text: (ev) => (ev === "steal" ? "takes the costliest card left in your hand" : "sleeps"),
  },

  hooks: {
    turnStart(es, s) {
      if (es.enc.turn === 1) for (const e of es.enc.enemies) darken(es, e);
      const gone = es.enc.turn > 1 && es.enc.enemies.some((e) => traitOf(es, e, "dims") !== undefined) ? Math.floor(es.enc.player.statuses.grit / 2) : 0;
      if (gone > 0) changeStacks(es, { unit: "player" }, "grit", -gone);
      if (es.enc.turn > 1) for (const n of es.enc.enemies.flatMap((e) => traitOf(es, e, "rings")?.n ?? []))
        for (const e of es.enc.enemies) applyStatus(es, { unit: "enemy", uid: e.uid }, "grit", n, { source: { src: "case" }, target: null, subject: null, paired: false });
      Object.assign(s, { plays: 0, free: 0, last: null, latest: null, aimed: false, over: [], locked: [], opens: 0, striking: [] });
      // Two that slept on side by side gave every turn after for nothing.
      const still = es.enc.enemies.every((e) => traitOf(es, e, "asleep") !== undefined && own(es, s, e).n === 0);
      for (const e of es.enc.enemies) {
        const mine = own(es, s, e);
        mine.hits = 0;
        mine.from = e.hp;
        mine.n = (traitOf(es, e, "arms") ?? traitOf(es, e, "heavy"))?.n ?? (traitOf(es, e, "echoes") === undefined ? mine.n : 0);
        if (still) mine.n = 1;
        comeUp(es, s, e);
        swallow(es, e);
      }
      for (const e of [...es.enc.enemies]) {
        const t = traitOf(es, e, "hatches");
        if (t === undefined || es.enc.turn <= t.n) continue;
        comeIn(es, t.into);
        defeatEnemies(es, [e.uid], "fled");
      }
      show(es, s);
    },
    /** One that came as the turn began has seen your whole turn when it ends, and moves then. */
    turnBegun(es, s) {
      delete s.spark;
      delete s.fed;
      for (const e of es.enc.enemies) e.justIn = false;
      // A moth goes to a light: nothing in the last coast stood against a hand of Fireflies, and three foes asked for the same empty lantern (three guests, 2026-12-23).
      for (const e of es.enc.enemies) if (traitOf(es, e, "baits") !== undefined) giveFirefly(es);
      // Once the hand is whole, with what a Power or a relic drew into it as the turn began.
      lock(es, s);
    },
    afterDraw(es) {
      for (const e of es.enc.enemies) {
        const less = Math.min(traitOf(es, e, "pulls")?.energy ?? 0, es.enc.player.energy);
        if (less <= 0) continue;
        emitMech(es, "foes", "ebbs", less, () => `${nameOf(es, e.enemy)} pulls ${less} energy out of your turn.`, { foe: e.uid });
        changeEnergy(es, -less);
      }
    },
    cardExhausted: unlocked,
    cardDrawn: unlocked,
    // As much, and not half: with half, a player who took no notice of it lost 2 health more than one who did; with as much, 26 (test players, 2026-12-23).
    blockGained(es, _s, n) {
      for (const e of es.enc.enemies) if (traitOf(es, e, "nails") !== undefined) addBlock(es, { unit: "enemy", uid: e.uid }, n);
    },
    cardDone(es, s, card, target) {
      s.plays += 1;
      delete s.fed;
      if (s.locked.length > 0 && s.plays >= s.opens) open(es, s);
      s.last = defOf(es.game, es.run, card).type === "attack" ? "attack" : "other";
      s.latest = card;
      if (target !== null) s.aimed = true;
      if (s.striking.length > 0) Object.assign(s, { struck: s.striking, striking: [] });
      // By a hit it broke as the hit landed; by Bleeding a card brought on it stood whole until the next hit (a guest, 2026-12-23).
      if (es.enc.enemies.filter((e) => breaks(es, s, e)).length > 0) settle(es);
      for (const e of es.enc.enemies) comeUp(es, s, e);
      // The cards that cost nothing are counted by the lantern, a step before this one.
      const free = countOf(es, "free");
      if (free > s.free) for (const e of es.enc.enemies) {
        const t = traitOf(es, e, "mends");
        if (t !== undefined) healEnemy(es, e.uid, t.n);
      }
      s.free = free;
      if (isFirefly(es, card)) for (const e of es.enc.enemies) {
        const t = traitOf(es, e, "baits");
        if (t !== undefined) applyStatus(es, { unit: "enemy", uid: e.uid }, "grit", t.n, { source: { src: "enemy", enemy: e.uid }, target: null, subject: null, paired: false });
      }
      playOver(es);
      for (const e of [...es.enc.enemies]) {
        const t = traitOf(es, e, "counts");
        if (t === undefined) continue;
        const mine = own(es, s, e);
        mine.n -= 1;
        if (mine.n > 0) continue;
        mine.n = t.every;
        dealHit(es, { src: "enemy", enemy: e.uid }, { unit: "enemy", uid: e.uid }, { unit: "player" }, t.hit, false, BLOW);
        if (es.enc.outcome !== null) return;
      }
      show(es, s);
    },
    turnEnd(es, s) {
      s.light = es.enc.player.energy;
      s.left = es.enc.piles.hand.length;
      s.spark = countOf(es, "spark") > 0;
      s.over = dearestFirst(es);
      s.aloft = es.enc.enemies.flatMap((e) => { const t = traitOf(es, e, "wing"); return t !== undefined && beforeWing(es, s, e, t) === 0 ? [e.uid] : []; });
      const digs = es.enc.enemies.find((e) => traitOf(es, e, "buries") !== undefined), buried = nextBuried(es, s);
      if (digs !== undefined && buried !== null) {
        takeCard(es, buried, digs.uid);
        emitMech(es, "foes", "buries", 1, () => `${nameOf(es, digs.enemy)} buries ${cardName(es, buried)}.`, { foe: digs.uid, card: buried });
      }
      for (const mine of Object.values(s.foes)) if (mine.knows !== undefined) mine.knows = {};
      for (const twin of s.down.splice(0)) comeIn(es, twin.enemy, twin.hp);
      // One that is down and has lost its move has nothing left to stand for.
      for (const e of [...es.enc.enemies]) if (e.intent?.hesitate === true) fall(es, s, e);
      join(es);
      drive(es);
    },
  },

  value(es, s) {
    if (es.enc.outcome !== null) return 0;
    let n = -toCome(es, s).reduce((sum, [id, hp]) => sum + costOf(es, id, hp), 0);
    for (const e of es.enc.enemies) {
      if (traitOf(es, e, "thief")) n -= 3 * (s.took[e.uid]?.length ?? 0);
      n -= heldBy(es, e.uid).length;
      // The test players count a foe's Block for half, since it goes as the foe moves. This one's does not.
      if (traitOf(es, e, "nails")) n -= 0.3 * e.block;
    }
    return n;
  },
  /** A fallen twin gets up as the turn ends, unless the other falls first. */
  coming: (_es, s) => s.down.length,
  onFall(es, s) {
    const halves = es.enc.enemies.filter((e) => traitOf(es, e, "splits") !== undefined).length;
    return toCome(es, s).length - s.down.length - halves;
  },
  observe: (es, s): Json => ({ foes: Object.fromEntries(es.enc.enemies.map((e) => [e.uid, marksOf(es, s, e)])), locked: lockedNow(es, s).map((uid) => ({ uid, name: cardName(es, uid) })), opens: Math.max(0, s.opens - s.plays) }) as unknown as Json,
  narrate: (view) => {
    const { foes, locked, opens } = view as unknown as FoesView, shut = locked.map((c) => c.name);
    return [
      ...Object.entries(foes).flatMap(([uid, marks]) => (marks.length === 0 ? [] : [`#${uid}: ${marks.map((m) => `${m.title}${m.n === null ? "" : ` ${m.n}`}`).join(", ")}`])),
      ...(shut.length === 0 ? [] : [`Locked: ${shut.join(" and ")}. Play ${opens} more ${opens === 1 ? "card" : "cards"} to open ${shut.length === 1 ? "it" : "them"}.`]),
    ];
  },
};
export const foes = mechanic as unknown as Mechanic;

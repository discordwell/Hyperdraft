// The lantern and its rules: energy that lands on 1, the lights a run keeps, cards that burn, Fireflies, lines that wait
// for next turn, and what Powers and relics answer. The cards say what they do in the names of kinds.ts.

import type {
  CardDef, CardFace, CardId, CardUid, DelayedEffect, Effect, EffectCtx, EnemyUid, EncSim, Game, Json, Mechanic, Op, RelicId, RunState, StatusId, Subject, UnitRef,
} from "../../../packages/core/src/index.ts";
import {
  LAST_STOP, addBlock, applyStatus, beginModuleChoice, bleed, cardId, changeEnergy, changeStacks, createCard, dealHit, defOf, drive, emitMech, enemyByUid, enemyDef, evalAmount, faceNow, evalCondition, fireHook, forecastTurn, gainGold, gainPlace, handAtEndOfTurn, healRun, kindSaid, mechState, openPlayerTurn,
  loseBlock, loseHp, namesChosen, needsTarget, pushEffect, raiseMostHealth, relicDef, relicId, runLines, standingOr, staticsOf, statusesOf, toDrawTop, toExhausted, toHandOrDiscard,
} from "../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Happened, Need, Rule, Side } from "./kinds.ts";
import { MARKS, WICK } from "./kinds.ts";
import { beamed, beams, countsAsOne, holds, rules, wouldBeam } from "./beam.ts";
import { giveFirefly, isFirefly, make } from "./made.ts";
import { cardWords, lineWords } from "./words.ts";
import { MONEY } from "../content/economy.ts";
import { DECK_KINDS, kindsIn } from "../content/deck-kinds.ts";
import { broken, deckWorth, drawnFirst, leftStanding, relicInDeck, thrown, turnsLeft, unarmed } from "./worth.ts";
import { CARRIED, FEWER, MORE, PICKS, everyCardBurns, everyCardTwice, handStays, lightIsTaken, litByEveryWin } from "./deals.ts";
import type { Road, Waiting } from "./road.ts";
import { canAimAt, fedOn, lastPlayed, takesTop } from "./foes.ts";
import { addCard, atBeacon, carriedWords, closeFight, drawBy, energyBy, hub, openFight, sees, waitingIn } from "./road.ts";
import { fightLines } from "./tells.ts";

/**
 * `spark`: Flame for ending a turn on energy that counts as 1. `carry`: Flame the next fight starts with for the first light,
 * and `more` for each after it: at 2 for every light a player who kept them began the first beacon with 12 Flame and won it on turn 1 (three
 * new players of three, 2026-12-22). A `carry` of 0 leaves the lantern dark whatever is won, to measure what it is worth. `lean`: how much likelier a card of the deck's own kind
 * is to stand first on a page, once the deck is wholly of that kind. `beacon`: most health for each light a beacon takes;
 * 0 leaves the lantern lit past it, to measure what that is worth. `warm`: health for each light a win puts out. Nine new
 * players won 102 fights of 105 on 1 energy, mostly by throwing an idle card at a foe already beaten: the light had no
 * price once a win was safe (2026-12-22). Now that win asks which to have, the light or the health. `dark`: cards the first
 * hand is short of in the dark, from Act 2 on: foes with more Flame were "a number on the page" to three guests of three.
 * `spend`: 1 lets Pip spend every light at once in a beacon's fight (`spendGives`), on trial (2026-12-28) and 0 in the game.
 */
export const WICK_TUNING = { spark: 2, carry: 2, more: 1, lean: 8, beacon: 2, warm: 3, dark: 1, spend: 0 };
/** The trial's name among the game's tunings (content/index.ts), and in the page's address, `?light=spend` (client/light-trial.ts). */
export const LIGHT_TRIAL = "light-spend";
/**
 * What so many lights give, spent at once: a card for each, and energy that grows, 1 for the first and for each after it one
 * more than for the one before. With as many cards as energy five lights felled every beacon of Act 1 and 10 of 12 of Act 2
 * in that one turn; so it is 7 of 8 and 2 of 8 (the strongest program, 2026-12-28).
 */
export const spendGives = (lights: number): { readonly energy: number; readonly cards: number } => ({ energy: (lights * (lights + 1)) / 2, cards: lights });
/** What the press does, said before it. The last beacon ends the run, and so no road is dark after it. */
export function spendRule({ lights, energy, cards, waits, last }: Spend): string {
  return `Gain ${energy} energy and draw ${cards} ${cards === 1 ? "card" : "cards"} now.${waits === 0 ? "" : ` Your hand has no room for ${waits}: ${waits === 1 ? "it comes" : "they come"} as you play.`} ${lights === 1 ? "The light goes" : `All ${lights} lights go`} out${last ? "." : `, and your lantern is dark after this fight, however you win. The beacon gives no max health.`}`;
}
export const wickRule = "End your turn with exactly 1 energy to gain 2 Flame: +2 damage per hit for this fight.";
export const carryRule = "Win a fight with exactly 1 energy left and your lantern stays lit: start the next one with 2 Flame, and 1 more for each win like it in a row. Win with any other and it goes out: each light in it heals you 3.";
/** The same by the button, under its own name: with the rest of the rules after it nobody read it to the end (a stranger, 2026-12-23). */
export const stakeRule = `Your lantern stays lit: the next fight starts with ${WICK_TUNING.carry} Flame, and ${WICK_TUNING.more} more for each win like it in a row. If not, it goes out, and each light in it heals you ${WICK_TUNING.warm}.`;
/** What a win brings under a North Star, whose lantern never grows (a new player, 2026-12-28: "I could not tell why it did not grow"). */
export const oneRule = `Your lantern stays lit: the next fight starts with ${WICK_TUNING.carry} Flame. The North Star keeps it at 1 light. If not, it goes out, and that light heals you ${WICK_TUNING.warm}.`;
export const darkBrief = "In the dark you start with 1 card fewer, and foes with Flame.";
/** Without it a streak ran through all three acts, and a run that kept it began every fight of the third with 16 Flame and more: each was over before a foe had moved. */
export const beaconRule = "Light a beacon and gain 2 max health for each light in your lantern. Then all but one go out.";
/** A light was a small gift before: a run won as often with none (7 of 27 starts either way, 2026-12-22), and two fights of three began without. The numbers are the rooms' (content/coasts.ts `DARK`). */
export const darkRule = "From Act 2 on, a dark lantern takes 1 card from a first hand of 5 or more, and every foe starts with Flame.";
/** For a lantern that is never lit (`darkCosts`). */
export const neverRule = "Your lantern never stays lit, but the dark no longer takes a card from you or gives foes Flame.";
/** What the dark costs, between fights; `card`: also a card of the next first hand (`shortHand`). */
export const darkShort = (card: boolean): string => (card ? "You start with 1 card fewer, foes with Flame" : "Foes start with Flame");
/** The first hand the dark takes a card from. With a Tide Clock or a Black Candle it left 3 cards for 5 energy: three guests of three met it, and one lost the run there (2026-12-23). */
const WHOLE_HAND = 5;
/** Regression (2026-12-22): a deck that had burned every card that strikes, and kept three that block, stood a hundred turns before a foe that could not get through. */
export const unarmedRule = "When you have burned every card that can hurt a foe, each turn starts with a Firefly in your hand.";
const options = () => [""];

/** What the run keeps: the lantern's lights, what the last fight did to them, the Block a Limpet holds, and the road (mechanics/road.ts). */
export type Lantern = { readonly lit: number; readonly last: "lit" | "kept" | "out" | "dark" | "given" | null; readonly gave?: number; readonly healed?: number; readonly road?: Road; /** What the run counts its money in: a run from before 2026-12-23 has nothing here, and gold (client/saved.ts). */ readonly money?: typeof MONEY; /** The cards an Oilskin Bag holds for the next fight, as they lay in the hand of the win. */ readonly bag?: readonly CardUid[] };

/**
 * What the fight's page shows of it: the lights and what one more would give, the energy that counts as 1 (`ones`), and
 * what the plays of this turn have left waiting.
 */
export type WickView = {
  readonly lit: number; readonly next: number; readonly played: number; readonly caught: number; readonly ones: readonly number[];
  readonly twice: number; readonly wave: number; readonly raft: number; readonly waves: number;
  /** Which card from now Every Third Wave has happen twice: 1 is the next; 0 without that Power. */
  readonly third: number;
  /** The Flame a turn ended on such an energy gives. */
  readonly spark: number;
  /** The first hand of this fight is a card short, for want of a light. */
  readonly dark: boolean;
  /** Keep It Lit: every win gives a light, and a turn ended on another energy puts out the lantern and all Flame. */
  readonly everyWin: boolean;
  /** A North Star: the lantern holds one light and no more. */
  readonly one: boolean;
  /** The most health this fight's beacon gives for each light it takes, or 0 where the lights stay yours. */
  readonly beacon: number;
  /** What winning on the energy you have now would do to the lantern; null where it is never lit. */
  readonly won: { readonly lit: number; readonly last: Lantern["last"]; readonly pays: number; readonly gave: number; readonly heals: number; /** The energy the win is read by: what is left once the card that wins is done. Unknown of one that is over. */ readonly on?: number; /** The next fight begins in a dark that costs something. */ readonly costs?: true } | null;
  /** The same of a win on no energy, on exactly 1, and on more. */
  readonly wins: { readonly none: Won; readonly one: Won; readonly more: Won } | null;
  /** Whom the foes' blows land on if the turn ends now, one after another: a foe, or "you". Null where nothing turns them. */
  readonly lured: readonly (EnemyUid | "you")[] | null;
  /** The cards of the hand that are for one foe and, played now, would go to every foe. */
  readonly beams: readonly number[];
  /** The next hits on you that miss; and how many of each foe's do as the turn ends now, by its uid. */
  readonly misses: number;
  readonly missing: Readonly<Record<number, number>>;
  /** The foes' names for whoever reads the fight as text: of two alike each with its number, as they stand there. */
  readonly called: Readonly<Record<number, string>>;
  /** The cards on top of the draw pile that are known, the next one first. */
  readonly top: readonly string[];
  /** Who takes the top cards of that pile as your next turn starts, before you draw, and how many. */
  readonly takes: { readonly who: string; readonly n: number } | null;
  /** Your next turn goes down to 1 energy (Owe the Ferryman). */
  readonly owes: boolean;
  /** The Flame of a foe that falls is yours. */
  readonly snuffs: boolean;
  /** Marks on foes never fade. */
  readonly stays: boolean;
  /** The card that lies on top of your draw pile once this turn has ended, by an Old Cork. */
  readonly cork: string | null;
  /** What spending every light now would do; null where that cannot be done. */
  readonly spend: Spend | null;
  /** The lights spent in this fight, and the cards of them that still wait for room in the hand. */
  readonly spent: number;
  readonly due: number;
  /** Whom the Block you lose as your next turn starts hits, by a Harbour Wall, for how much, and what of it that one's own Block stops. */
  readonly wall: { readonly foe: EnemyUid; readonly n: number; readonly stopped: number } | null;
};

type Won = NonNullable<WickView["won"]>;
/** `waits`: how many of the cards the hand has no room for yet. `last`: no fight comes after this one. */
export type Spend = { readonly lights: number; readonly energy: number; readonly cards: number; readonly waits: number; readonly last: boolean };

/** What the page of a fight shows of the lantern's rules. */
export const wickOf = (enc: { readonly mech?: Readonly<Record<string, Json>> | undefined }): WickView | null => (enc.mech?.[WICK] as unknown as WickView | undefined) ?? null;

/** Something a Power or a relic may answer, in the order it happened. `seen`: how many Powers were in play by then. */
type Event = { readonly ev: Happened; readonly n?: number; readonly card?: CardUid; readonly foe?: EnemyUid; readonly seen: number };

/** The card being played, from its cost to its last word. */
type Play = {
  card: CardUid | null;
  cost: number;
  habits: number;
  /** Its cost or its words brought the energy to a number that counts as 1. */
  landed: boolean;
  /** It was paid for while Round She Goes held: what it aims at one foe goes to every foe, both times where it happens twice. */
  beam: boolean;
  /** Every Third Wave or the run's deal has it happen twice; Twin Stars would; its second time has begun. */
  third: boolean;
  twins: boolean;
  again: boolean;
  back: boolean;
  /** The Black Candle lit it, or it says so itself: it burns once it is done. */
  burns: boolean;
  spent: number;
  /**
   * The energy its words had still to give as a foe last fell to it. A fight that is won stops the card there, so
   * Kingfisher's "If it fells the foe, gain 1 energy" never came for the last foe, and the lantern went out on 0 (a test
   * player, 2026-12-22): the win counts it.
   */
  owed: number;
  burnt: number;
  /** How many of those were Fireflies. */
  flies: number;
  out: number;
  dropped: number;
  dealt: Record<string, number>;
};

export type Fight = {
  lit: number;
  /** The marks each card has put on a foe since the last one was played, each told once: a card that burns another is not that other, and what a card does as it burns is still its own. */
  marked?: string[];
  /** The lights spent in it, all at once, and the cards of them that wait for room in the hand, this turn. */
  spent?: number;
  due?: number;
  /** What the road left waiting in it. */
  readonly waiting: readonly Waiting[];
  /** The energy the last turn ended on. */
  ended?: number;
  cover: number;
  deck: number;
  brighter: number;
  /** Something has been set for next turn in this fight. */
  set: boolean;
  raft: number;
  hold: boolean;
  /** The Black Candle has doubled a card this turn. */
  candled: boolean;
  wave: number;
  /** The foes hit whoever has the most Flame. */
  decoy?: true;
  /** How often a lamp was drunk this turn, by every Drink the Lamp Dry together. */
  sips?: number;
  /** The next hits on you miss, one for each of these, and give so much Flame as they do. */
  misses?: number[];
  /** Whom their blows have gone to since the turn ended, one after another (0 is you). */
  lured?: number[];
  twice: number;
  stayed: Record<string, number>;
  /** Cards played this turn, or since an upgraded Every Third Wave came into play. */
  plays: number;
  /** 99 before the first turn has ended: neither few nor many. */
  lastPlays: number;
  /** Cards burned this turn. */
  ashes?: number;
  /** The Block you have once your turn has ended, less what each blow has taken of it; none between the start of a turn and its end. */
  kept?: number;
  caught: number;
  /** Flame of fallen foes that waits for the end of the card being played (`takeLight`). */
  taken?: number;
  /** A dark lantern costs something in this fight (`darkCosts`). */
  dreads: boolean;
  free: number;
  /** The hits of the foe now acting: whether any landed, and whether one hurt. */
  struck: { hit: boolean; hurt: boolean };
  play: Play;
  /** Burned cards whose own words wait. */
  burning: CardUid[];
  queue: Event[];
  reacting: boolean;
  now: Event | null;
};

const noPlay = (): Play => ({ card: null, cost: 0, habits: 0, landed: false, third: false, twins: false, again: false, beam: false, back: false, burns: false, spent: 0, owed: 0, burnt: 0, flies: 0, out: 0, dropped: 0, dealt: {} });
const PLAYER: UnitRef = { unit: "player" };
const SELF: EffectCtx = { source: { src: "module", id: WICK }, target: null, subject: null, paired: false };
const own = (ev: Does, n = 1): Op => ({ op: "mech", id: WICK, ev, n });
const key = (name: string): CardId => cardId(`moth_${name}`);

const tuned = (game: Game): typeof WICK_TUNING => (game.content.tuning as { readonly mech?: { readonly wick?: typeof WICK_TUNING } }).mech?.wick ?? WICK_TUNING;

/** The Flame a fight begins with after `lit` such wins in a row. */
export function flameOf(lit: number, game?: Game): number {
  const { carry, more } = game === undefined ? WICK_TUNING : tuned(game);
  return lit === 0 || carry === 0 ? 0 : carry + more * (lit - 1);
}

export const lanternOf = (run: { readonly mech?: Readonly<Record<string, Json>> }): Lantern => (run.mech?.[WICK] as Lantern | undefined) ?? { lit: 0, last: null };

const dataOf = (def: CardDef): CardData | null => (def.type === "junk" ? null : ((def.mech?.[WICK] as unknown as CardData | undefined) ?? null));
const sideOf = (es: EncSim, card: CardUid): Side => dataOf(defOf(es.game, es.run, card))?.sides[es.run.deck[card]!.tier > 0 ? 1 : 0] ?? {};

/** The relic that brings a standing rule, where one does. */
const relicOf = (es: EncSim, of: Rule): RelicId | undefined => es.run.relics.find((r) => relicDef(es.game.content, r).passives.statics.some((s) => s.mod === "mech" && s.id === WICK && s.of === of));
/** What a relic does by its rule and not by a trigger, it is seen to do (`MechAbout.relic`), and to which foe. */
function worked(es: EncSim, of: Rule, foe?: EnemyUid): void {
  const relic = relicOf(es, of);
  if (relic !== undefined) emitMech(es, WICK, "relic", 1, () => "", { relic, ...(foe === undefined ? {} : { foe }) });
}
/** Rules that hold or do not: a second Power that brings one brings nothing more. */
const ONCE: ReadonlySet<Rule> = new Set(["third", "asOne", "beam"]);
const holdsOnce = (game: Game, card: CardId): boolean => {
  const def = game.content.cards[card]!;
  if (def.type !== "habit") return false;
  return def.base.passives.statics.some((s) => s.mod === "mech" && s.id === WICK && ONCE.has(s.of as Rule));
};
/** The same for a run between fights, where only relics hold. */
export const heldRule = (game: Game, run: RunState, of: Rule): number | null => {
  for (const r of run.relics) for (const s of relicDef(game.content, r).passives.statics) if (s.mod === "mech" && s.id === WICK && s.of === of) return s.n;
  return null;
};

/** The lantern after a night at a cove: as it was, or with the lights a Warm Stone puts in it. */
export function litByRest(game: Game, run: RunState, r: Lantern): Lantern {
  const lights = heldRule(game, run, "stone");
  return lights === null ? r : { ...r, lit: Math.min(r.lit + lights, heldRule(game, run, "star") ?? Infinity), last: "lit" };
}

/** What the Bullseye Lantern puts on a card's hit now: your Flame, once more. */
const flameAgain = (es: EncSim): number => (holds(es, "bullseye") && countsAsOne(es) ? es.enc.player.statuses.grit : 0);
/** Whether a dark lantern costs anything in this run now. The Dark Lantern can be nothing else, and pays for its energy with every light. */
export const darkCosts = (game: Game, run: RunState): boolean => run.act > 1 && heldRule(game, run, "neverLit") === null;
/** The cards a turn brings by the relics of a run in the dark, as core counts them in a fight. */
const cardsATurn = (game: Game, run: RunState): number => {
  const holds: Readonly<Record<string, boolean>> = { moth_owl: true, moth_plimsoll: Object.values(run.deck).filter((c) => c.lifetime !== "encounter").length > 24 };
  return run.relics.reduce((n, id) => n + relicDef(game.content, id).passives.statics.reduce((m, x) => m + (x.mod === "drawPerTurn" && (x.when === undefined || holds[id] === true) ? x.delta : 0), 0), game.content.tuning.draw);
};
const wholeHand = (game: Game, chassis: number, waiting: readonly Waiting[]): boolean => tuned(game).dark > 0 && chassis + (everyCardBurns(game) ? MORE : 0) + drawBy(waiting) >= WHOLE_HAND;
const takesCard = (es: EncSim, s: Fight, chassis: number): boolean => s.lit === 0 && s.spent === undefined && s.dreads && wholeHand(es.game, chassis, s.waiting);
/** Whether a dark lantern takes a card of the next fight's first hand. */
export const shortHand = (game: Game, run: RunState, waiting: readonly Waiting[]): boolean => darkCosts(game, run) && wholeHand(game, cardsATurn(game, run), waiting);
/** A win reads the energy as it is: with Double Wick and Smoulder counted there too, 37 of 38 fights were won lit and nobody had to think about it (a test player, 2026-12-22). */
const winsLit = (energy: number): boolean => energy === 1;

const kindle = (es: EncSim, stacks: number): void => {
  applyStatus(es, PLAYER, "grit", stacks, { ...SELF, source: { src: "case" } });
  drive(es);
};

const snuffs = (es: EncSim): boolean => holds(es, "snuffer") || lightIsTaken(es.game);
/** Stolen Light and the Candle Snuffer: the Flame of those who fell is yours once the card that felled them is done, so each of its hits lands for the number on it. */
function takeLight(es: EncSim, s: Fight): void {
  const flame = s.taken ?? 0;
  delete s.taken;
  if (flame > 0) kindle(es, flame);
}

/** Keeps what happened for whoever answers it: after the words of the card being played, or at once where none is. */
function later(es: EncSim, s: Fight, happened: Omit<Event, "seen">, seen = es.enc.piles.habits.length): void {
  s.queue.push({ ...happened, seen });
  if (es.enc.piles.resolving === null) react(es, s);
}
function react(es: EncSim, s: Fight): void {
  if (s.reacting || s.queue.length === 0) return;
  s.reacting = true;
  pushEffect(es, [own("react")], SELF, null);
}
/** The next thing that happened is answered, relics first. What the answers set off waits behind the rest. */
function answer(es: EncSim, s: Fight): void {
  const next = s.queue.shift();
  s.now = next ?? null;
  if (next === undefined) {
    s.reacting = false;
    return;
  }
  pushEffect(es, [own("react")], SELF, null);
  const subject: Subject | undefined = next.foe !== undefined ? { subj: "enemy", uid: next.foe } : next.card !== undefined ? { subj: "card", uid: next.card } : undefined;
  const { habits } = es.enc.piles;
  fireHook(es, { on: "mech", id: WICK, ev: next.ev, ...(subject === undefined ? {} : { subject }) }, (by) => by.src !== "habit" || habits.indexOf(by.card) < next.seen);
}

function catches(es: EncSim, s: Fight, n: number, says: string): void {
  for (let k = 0; k < n; k++) {
    s.caught += 1;
    emitMech(es, WICK, "catch", s.caught, () => says);
    later(es, s, { ev: "catch", n: s.caught });
  }
}

/** The words of the cards just burned happen, in the order they burned. */
function burnedWords(es: EncSim, s: Fight): void {
  const cards = s.burning;
  s.burning = [];
  for (const card of [...cards].reverse()) {
    const words = sideOf(es, card).whenBurns;
    if (words !== undefined) pushEffect(es, words, { source: { src: "card", card, attack: true }, target: null, subject: null, paired: false }, null);
  }
}
function burn(es: EncSim, s: Fight, cards: readonly CardUid[]): void {
  s.play.burnt = cards.length;
  for (const uid of cards) toExhausted(es, uid);
  burnedWords(es, s);
}
const faceCost = (es: EncSim, uid: CardUid): number => {
  const def = defOf(es.game, es.run, uid);
  return def.type === "junk" ? 0 : (es.run.deck[uid]!.tier > 0 ? def.upgraded : def.base).cost;
};

function putOut(es: EncSim, s: Fight, n: number): void {
  const out = Math.min(n, s.lit);
  s.play.out = out;
  if (out === 0) return;
  s.lit -= out;
  // The Fee is asked for wherever the lantern would go out, and not only by a win (2026-12-24): the last light stays, and counts as put out.
  const fee = rules(es, "fee")[0];
  if (s.lit === 0 && fee !== undefined && es.run.gold >= fee) {
    s.lit = 1;
    gainGold(es, -fee);
    worked(es, "fee");
  }
  emitMech(es, WICK, "putOut", out, () => (s.lit === 0 ? "Your lantern goes dark." : `Your lantern has ${s.lit} ${s.lit === 1 ? "light" : "lights"} left.`));
}

/** The one press a beacon's fight has besides the cards (letter of 2026-12-28): every light the lantern holds, for one turn. */
const SPEND = "spend";
function spendNow(es: EncSim, s: Fight): Spend | null {
  if (tuned(es.game).spend === 0 || s.lit === 0 || s.spent !== undefined || !atBeacon(es)) return null;
  const gives = spendGives(s.lit);
  return { lights: s.lit, ...gives, waits: Math.max(0, gives.cards - handRoom(es)), last: endsRun(es) };
}
const handRoom = (es: EncSim): number => Math.max(0, es.game.content.economy.handCap - es.enc.piles.hand.length);
function spendLights(es: EncSim, s: Fight): void {
  const lights = s.lit, { energy, cards } = spendGives(lights);
  s.lit = 0;
  s.spent = lights;
  s.due = cards;
  emitMech(es, WICK, "spends", lights, () => `Pip spends ${lights === 1 ? "the light" : `all ${lights} lights`}: ${energy} energy and ${cards} ${cards === 1 ? "card" : "cards"}.`);
  changeEnergy(es, energy);
  pushEffect(es, [own("due")], SELF, null);
}
/** The cards of spent lights that the hand has room for now. */
function drawDue(es: EncSim, s: Fight): void {
  const n = Math.min(s.due ?? 0, handRoom(es));
  if (n <= 0) return;
  s.due = s.due! - n;
  pushEffect(es, [{ op: "draw", n }], SELF, null);
}

/** The lantern and every Flame go out. */
function goesOut(es: EncSim, s: Fight): void {
  putOut(es, s, s.lit);
  changeStacks(es, PLAYER, "grit", -es.enc.player.statuses.grit);
}

const marksOn = (es: EncSim, unit: UnitRef): (readonly [StatusId, number])[] => MARKS.flatMap((id) => (statusesOf(es, unit)[id] > 0 ? [[id, statusesOf(es, unit)[id]] as const] : []));
const foes = (es: EncSim): EnemyUid[] => es.enc.enemies.map((e) => e.uid);

const DOES: { readonly [K in Does]: (es: EncSim, s: Fight, n: number, ctx: EffectCtx) => void } = {
  catch: (es, s, n) => catches(es, s, n, "It counts as coming to 1 energy."),
  spend(es, s, n) {
    const spent = s.play.spent = Math.max(0, es.enc.player.energy - n);
    if (spent > 0) emitMech(es, WICK, "spent", spent, () => `Spent ${spent} energy.`);
    changeEnergy(es, -spent);
  },
  burn: (es, s, n) => choose(es, s, n, true),
  burnUpTo: (es, s, n) => choose(es, s, n, false),
  burned: (es, s) => burnedWords(es, s),
  burnHand: (es, s) => burn(es, s, es.enc.piles.hand.map((h) => h.uid)),
  burnTop: (es, s, n) => burn(es, s, [...es.enc.piles.window, ...es.enc.piles.unseen].slice(0, n)),
  firefly(es, _s, n) {
    for (let k = 0; k < n; k++) giveFirefly(es);
  },
  brighter: (_es, s, n) => void (s.brighter += n),
  shadow(es, _s, n) {
    for (let k = 0; k < n; k++) make(es, "shadow", (uid) => toDrawTop(es, uid));
  },
  cover: (_es, s, n) => void (s.cover = Math.max(s.cover, n)),
  putOut: (es, s, n) => putOut(es, s, n),
  drop: (es, s) => void (s.play.dropped = loseBlock(es, PLAYER, es.enc.player.block)),
  lose: (es, _s, n) => changeStacks(es, PLAYER, "grit", -n),
  raft: (_es, s, n) => void (s.raft = Math.max(s.raft, n)),
  wave: (_es, s, n) => void (s.wave += n),
  // Flame and Exposed were counted in the blow.
  rolls(es, _s, n, ctx) {
    // Whoever came as it fell has had what is left of the blow once, as of any other.
    const left = es.enc.turnState.over ?? 0, fed = fedOn(es), on = foes(es).flatMap((uid) => { const by = left * (fed.includes(uid) ? n - 1 : n); return by > 0 ? [{ uid, by }] : []; });
    if (on.length === 0) return;
    emitMech(es, WICK, "wave", on[0]!.by, () => `The wave rolls on: ${on[0]!.by} damage.`);
    for (const { uid, by } of on) dealHit(es, ctx.source, PLAYER, { unit: "enemy", uid }, by, false);
  },
  decoy: (_es, s) => void (s.decoy = true),
  sip: (_es, s) => void (s.sips = (s.sips ?? 0) + 1),
  // The turn's own start pays it (`afterDraw`), before whatever else was set for that turn, and so nothing that brings a turn's lines forward can take the energy just given.
  debt: () => {},
  eat: (es, _s, _n, ctx) => void (ctx.target !== null && eat(es, ctx.target, ctx)),
  eatAll: (es, _s, _n, ctx) => foes(es).forEach((uid) => eat(es, uid, ctx)),
  misses: (_es, s, n) => void (s.misses = [...(s.misses ?? []), ...Array<number>(n).fill(0)]),
  dazzles: (_es, s, n) => void (s.misses = [...(s.misses ?? []), ...Array<number>(n).fill(DAZZLED)]),
  calm(_es, s) {
    s.hold = true;
    s.raft = Math.max(s.raft, 1);
  },
  bleed: (es, _s, _n, ctx) => void (ctx.target !== null && bleed(es, { unit: "enemy", uid: ctx.target })),
  bleedAll: (es) => foes(es).forEach((uid) => bleed(es, { unit: "enemy", uid })),
  giveAll: (es, _s, n, ctx) => give(es, foes(es), n, ctx),
  spread(es, _s, _n, ctx) {
    if (ctx.target === null || enemyByUid(es, ctx.target) === null) return;
    const has = marksOn(es, { unit: "enemy", uid: ctx.target });
    for (const uid of foes(es)) if (uid !== ctx.target) for (const [id, n] of has) applyStatus(es, { unit: "enemy", uid }, id, n, ctx);
  },
  sting(es, s, _n, ctx) {
    for (const uid of foes(es)) applyStatus(es, { unit: "enemy", uid }, "bleeding", Math.floor((s.play.dealt[uid] ?? 0) / 2), ctx);
  },
  twice: (_es, s, n) => void (s.twice += n),
  spring: (es) => runLines(es, es.enc.delayed),
  back: (_es, s) => void (s.play.back = true),
  burnThis: (_es, s) => void (s.play.burns = true),
  unburn(es, _s, _n, ctx) {
    if (ctx.source.src === "card" && es.enc.piles.exhausted.includes(ctx.source.card)) toHandOrDiscard(es, ctx.source.card);
  },
  react: (es, s) => answer(es, s),
  again: (es, s, _n, ctx) => again(es, s, ctx),
  copy: (es, _s, _n, ctx) => ctx.source.src === "card" && copyPower(es, ctx.source.card),
  due: (es, s) => drawDue(es, s),
};

/** The Flame a hit gives as it misses, by an upgraded Blow Out the Lamp. */
const DAZZLED = 3;
/** A foe's Block changes sides, as a card's own Block. */
function eat(es: EncSim, uid: EnemyUid, { source }: EffectCtx): void {
  const e = enemyByUid(es, uid);
  if (e !== null && e.block > 0) addBlock(es, PLAYER, loseBlock(es, { unit: "enemy", uid }, e.block, PLAYER), source, { unit: "enemy", uid });
}
/** Whether the turn now starting, or the one `after` it, was paid for: Owe the Ferryman, set for it by any number of them. */
const owes = (es: EncSim, after = 0): boolean => es.enc.delayed.some((line) => line.turn === es.enc.turn + after && line.effect.some((op) => op.op === "mech" && op.id === WICK && op.ev === "debt"));

function choose(es: EncSim, s: Fight, n: number, must: boolean): void {
  s.play.burnt = 0;
  pushEffect(es, [own("burned")], SELF, null);
  beginModuleChoice(es, { id: WICK, ev: must ? "burn" : "burnUpTo" }, n, must);
}

function give(es: EncSim, to: readonly EnemyUid[], times: number, ctx: EffectCtx): void {
  const has = marksOn(es, PLAYER);
  if (to.length === 0) return;
  for (const [id, n] of has) changeStacks(es, PLAYER, id, -n);
  for (const uid of to) for (const [id, n] of has) applyStatus(es, { unit: "enemy", uid }, id, times * n, ctx);
}

/** The end of a card's words: where it happens twice, they begin again, on the same foe or the one with the most health. */
function again(es: EncSim, s: Fight, ctx: EffectCtx): void {
  const p = s.play;
  // What spends all but 1 has nothing left to spend a second time, so the candle waits for a card that has.
  // A Power doubled held for the whole fight, and two of them settled it by turn 2 (a guest, 2026-12-23).
  const power = ctx.source.src === "card" && defOf(es.game, es.run, ctx.source.card).type === "habit";
  const candle = p.landed && p.spent === 0 && !power && !p.third && !s.candled && holds(es, "candle"), free = p.third || candle;
  if (ctx.source.src !== "card" || p.again || !(free || p.twins)) return;
  // Twin Stars waits for a card that would not happen twice without it.
  if (!free) s.twice -= 1;
  // The candle burns what it lights: taken by three guests of three wherever it stood, it settled most of their late fights, and one card fewer a turn cost most on the first hand in the dark (2026-12-23).
  if (candle) s.candled = p.burns = true;
  const { card } = ctx.source;
  const def = defOf(es.game, es.run, card);
  s.marked = [];
  Object.assign(p, { again: true, dealt: {}, burnt: 0, flies: 0, out: 0, dropped: 0 });
  const lit = candle ? relicOf(es, "candle") : undefined;
  emitMech(es, WICK, "twice", 1, () => `${def.name} happens twice.`, { card, ...(lit === undefined ? {} : { relic: lit }) });
  const face = es.run.deck[card]!.tier > 0 && def.type !== "junk" ? def.upgraded : def.type === "junk" ? null : def.base;
  if (face === null) return;
  const words = lensed(es.run, def.id, face).effect, effect = p.beam ? beamed(words) : words;
  pushEffect(es, def.type === "habit" ? [...effect, own("copy")] : effect, { ...ctx, target: ctx.target === null ? null : standingOr(es, ctx.target) }, null);
}
function copyPower(es: EncSim, card: CardUid): void {
  const inst = es.run.deck[card]!;
  const uid = createCard(es.run, inst.card, inst.tier, "encounter", gainPlace(es.state));
  es.log.emit({ e: "cardGained", card: uid, def: inst.card, tier: inst.tier, lifetime: "encounter" });
  es.log.emit({ e: "cardMoved", card: uid, from: "deck", to: "habits", index: es.enc.piles.habits.push(uid) - 1 });
}


const COUNTS: { readonly [K in CountOf]: (es: EncSim, s: Fight, ctx: EffectCtx) => number } = {
  spark: (es) => (countsAsOne(es) ? 1 : 0),
  near: (es) => (countsAsOne(es) || es.enc.player.energy === 2 ? 1 : 0),
  wins: (es, s) => (winsLit(energyAtWin(es, s)) ? 1 : 0),
  caught: (_es, s) => s.caught,
  /** Which catch of the turn is being answered. */
  nth: (_es, s) => s.now?.n ?? 0,
  spent: (_es, s) => s.play.spent,
  sips: (_es, s) => s.sips ?? 0,
  sippable: (es, s) => (es.enc.player.statuses.grit >= 2 + (s.sips ?? 0) ? 1 : 0),
  bare: (es, _s, { target }) => (target !== null && (enemyByUid(es, target)?.block ?? 0) <= 0 ? 1 : 0),
  burnt: (_es, s) => s.play.burnt,
  burnedBy3: (es) => Math.floor(es.enc.piles.exhausted.length / 3),
  out: (_es, s) => s.play.out,
  dropped: (_es, s) => s.play.dropped,
  lights: (_es, s) => s.lit,
  keeper: (es, s) => 4 * s.lit + es.enc.player.statuses.grit,
  stayed: (_es, s, ctx) => stayedOf(s, ctx),
  // Doubled at most ten times: a card kept longer than that has done its work.
  doubled: (_es, s, ctx) => 2 ** Math.min(10, stayedOf(s, ctx)),
  lines: (es) => es.enc.delayed.length,
  ashes: (_es, s) => s.ashes ?? 0,
  kept: (es, s) => s.kept ?? keptBy(es),
  hand: (es, _s, ctx) => es.enc.piles.hand.filter((h) => ctx.source.src !== "card" || h.uid !== ctx.source.card).length,
  pile: (es) => es.enc.piles.window.length + es.enc.piles.unseen.length,
  pileEmpty: (es) => (es.enc.piles.window.length + es.enc.piles.unseen.length === 0 ? 1 : 0),
  deck: (_es, s) => s.deck,
  lacks: (es, _s, ctx) => Math.max(0, 6 - COUNTS.hand(es, _s, ctx)),
  allBleeding: (es) => es.enc.enemies.reduce((n, e) => n + e.statuses.bleeding, 0),
  halfBlock: (es) => Math.floor(es.enc.player.block / 2),
  came: (_es, s) => s.now?.n ?? 0,
  drew: (_es, s) => s.now?.n ?? 0,
  firefly: (es, s) => (s.now?.card !== undefined && isFirefly(es, s.now.card) ? 1 : 0),
  burntCards: (_es, s) => s.play.burnt - s.play.flies,
  brighter: (_es, s) => s.brighter,
  free: (_es, s) => s.free,
  lastPlays: (_es, s) => s.lastPlays,
  ended: (_es, s) => s.ended ?? 1,
  cocoon: (es, s) => (s.now?.card !== undefined && es.run.deck[s.now.card]?.card === key("fold") ? 1 : 0),
};
/** The Block the foes would leave you if your turn ended now. */
function keptBy(es: EncSim): number {
  let n = 0;
  if (es.enc.phase === "player" && es.enc.outcome === null) forecastTurn(es, { after: (copy) => void (n = (mechState(copy, wick) as unknown as Fight).kept ?? 0) });
  return n;
}
const stayedOf = (s: Fight, ctx: EffectCtx): number => (ctx.source.src === "card" ? (s.stayed[ctx.source.card] ?? 0) : 0);

/**
 * The energy a win now is read by. A foe can fall after the turn has ended, to Bleeding or to a blow set for next turn:
 * the unused energy is gone by then, or the next turn's has come, so until the next play it is what the turn ended on.
 */
function energyAtWin(es: EncSim, s: Fight): number {
  const { phase, player, turnState, piles } = es.enc;
  const playing = phase === "player" && (turnState.played > 0 || piles.resolving !== null);
  return playing ? player.energy + (es.enc.outcome === null ? 0 : s.play.owed) : s.ended ?? player.energy;
}

/** The energy a card has still to give, by the words it has not got to yet. */
function owed(es: EncSim): number {
  const sum = (ops: Effect, ctx: EffectCtx): number =>
    ops.reduce((n, op) => n + (op.op === "gainEnergy" ? Math.max(0, evalAmount(es, op.n, ctx)) : op.op === "if" ? sum(evalCondition(es, op.cond, ctx) ? op.then : op.else, ctx) : 0), 0);
  return es.stack.reduce((n, { effect, next, ctx, gate }) => (ctx.source.src === "card" && gate === undefined ? n + sum(effect.slice(next), ctx) : n), 0);
}

/** What the beacon you fight for gives for each light: the last one ends the run, and takes nothing. */
const beaconGives = (es: EncSim): number => (atBeacon(es) && es.run.act < es.game.content.acts.at(-1)!.act ? tuned(es.game).beacon : 0);

/**
 * The lantern after this fight, won on so much energy. A beacon takes the lights that a win would have kept, all but one:
 * with none left, every act began in the dark whatever its player had done (three first players, 2026-12-22).
 */
export function lightsAfter(es: EncSim, s: Fight, energy = energyAtWin(es, s)): Won {
  const kept = lightsKept(es, s, energy), each = beaconGives(es);
  // The fight after the first beacon is Act 2's.
  const costs = kept.lit === 0 && !endsRun(es) && (atBeacon(es) || darkCosts(es.game, es.run)) ? { costs: true as const } : {};
  if (kept.last === "out") return { ...kept, ...costs, gave: 0, heals: endsRun(es) ? 0 : Math.min(tuned(es.game).warm * s.lit, es.run.maxHp - es.run.hp), on: energy };
  return each === 0 || kept.lit === 0 ? { ...kept, ...costs, gave: 0, heals: 0, on: energy } : { ...kept, lit: 1, last: "given", gave: each * kept.lit, heals: 0, on: energy };
}

function lightsKept(es: EncSim, s: Fight, energy: number): Omit<Won, "gave" | "heals" | "on"> {
  const most = (n: number): number => Math.min(n, ...rules(es, "star"));
  const fee = rules(es, "fee")[0];
  // Its lights are spent, and nothing lights it again before the next fight.
  if (s.spent !== undefined) return { lit: 0, last: "dark", pays: 0 };
  if (holds(es, "neverLit") || tuned(es.game).carry === 0) return { lit: 0, last: s.lit > 0 ? "out" : "dark", pays: 0 };
  if (winsLit(energy) || s.cover === 2 || litByEveryWin(es.game) || energy >= leastHeld(es)) return { lit: most(s.lit + 1), last: "lit", pays: 0 };
  if (s.lit === 0) return { lit: 0, last: "dark", pays: 0 };
  if (s.cover === 1) return { lit: most(s.lit), last: "kept", pays: 0 };
  if (fee !== undefined && es.run.gold >= fee) return { lit: most(s.lit), last: "kept", pays: fee };
  return { lit: 0, last: "out", pays: 0 };
}

/** The least energy a win lights the lantern on, by what the hand holds (`Held`). */
const leastHeld = (es: EncSim): number => Math.min(Infinity, ...es.enc.piles.hand.flatMap((h) => sideOf(es, h.uid).held?.least ?? []));

/** Who draws the foes' blows: whoever has the most Flame, and you where that is as much as yours. */
function brightest(es: EncSim): EnemyUid | null {
  const [best] = es.enc.enemies.filter((e) => e.hp > 0).sort((a, b) => b.statuses.grit - a.statuses.grit);
  return best !== undefined && best.statuses.grit > es.enc.player.statuses.grit ? best.uid : null;
}
/**
 * The same of each blow, once your turn has ended as it stands now: a turn ended on 1 energy gives you Flame before they
 * strike, and between two blows a foe gains Flame or falls. Regression (a reader of the text, 2026-12-25): one was named for
 * them all, as the turn ended, and the gull that was named struck itself down before the next foe hit Pip for 12. Where no
 * blow is to come it is whom one would hit.
 */
function luredThen(es: EncSim): readonly (EnemyUid | "you")[] {
  let to: readonly number[] = [], one = brightest(es);
  // The list `between` is shown is the copy's own, and the foes' turn that follows writes on in it: a fight that ends there has no `after`.
  if (es.enc.phase === "player" && es.enc.outcome === null) forecastTurn(es, { between: (copy) => { to = (mechState(copy, wick) as unknown as Fight).lured ?? []; one = brightest(copy); } });
  return to.length === 0 ? [one ?? "you"] : to.map((uid) => (uid === 0 ? "you" : uid as EnemyUid));
}

/** Whose hits would miss, and how many, were the turn ended now. A turn that ends you is played twice, and each miss is counted once: by how many are left after it. */
function missing(es: EncSim, s: Fight): Readonly<Record<number, number>> {
  if (!s.misses?.length || es.enc.phase !== "player" || es.enc.outcome !== null) return {};
  const by = new Map<number, number>(), sum: Record<number, number> = {};
  forecastTurn(es, { listen: (e) => { if (e.e === "mech" && e.by === "wick" && e.ev === "missed" && e.about?.foe !== undefined) by.set(e.n, e.about.foe); } });
  for (const uid of by.values()) sum[uid] = (sum[uid] ?? 0) + 1;
  return sum;
}

function called(es: EncSim): Readonly<Record<number, string>> {
  const named = es.enc.enemies.map((e) => ({ uid: e.uid, name: enemyDef(es.game.content, e.enemy).name }));
  return Object.fromEntries(named.map(({ uid, name }) => [uid, named.some((x) => x.uid !== uid && x.name === name) ? `${name} ${uid}` : name]));
}

function takesOf(es: EncSim): WickView["takes"] {
  const by = takesTop(es);
  return by === null ? null : { who: called(es)[by.uid]!, n: by.n };
}

/** The card an Old Cork puts on top as the turn ends: the last one played, unless it stays in play, has burned or is gone. */
function corked(es: EncSim): CardUid | null {
  const uid = holds(es, "cork") ? lastPlayed(es) : null, { hand, discard, window, unseen } = es.enc.piles;
  return uid !== null && [...hand.map((h) => h.uid), ...discard, ...window, ...unseen].includes(uid) ? uid : null;
}
/** A Harbour Wall: the Block that went as the turn began, to the first foe. */
function wallBreaks(es: EncSim, s: Fight): void {
  const lost = (s.kept ?? 0) - es.enc.player.block, relic = relicOf(es, "harbour");
  const to = es.enc.enemies.find((e) => e.hp > 0);
  if (relic === undefined || lost <= 0 || to === undefined) return;
  worked(es, "harbour", to.uid);
  dealHit(es, { src: "relic", relic }, PLAYER, { unit: "enemy", uid: to.uid }, lost, false);
  drive(es);
}
/** What those two do if the turn ends as it stands, read off the turn's end played out: a foe may dig the card up again, and what is left of the Block is the foes' to say. */
function endsWith(es: EncSim): Pick<WickView, "cork" | "wall"> {
  const card = corked(es), relic = relicOf(es, "harbour");
  let cork: WickView["cork"] = null, struck: EnemyUid | undefined, wall = null as WickView["wall"];
  if ((card === null && relic === undefined) || es.enc.phase !== "player" || es.enc.outcome !== null) return { cork, wall };
  const { falls } = forecastTurn(es, {
    between: (copy) => { if (card !== null && copy.enc.piles.window.includes(card)) cork = kindSaid(es.game, es.run.deck[card]!.card, es.run.deck[card]!.tier); },
    ...(relic === undefined ? {} : {
      after: openPlayerTurn,
      listen: (e) => {
        if (e.e === "mech" && e.about?.relic === relic) struck = e.about.foe;
        else if (e.e === "hit" && e.target.unit === "enemy" && e.target.uid === struck) { wall = { foe: struck, n: e.amount, stopped: e.absorbed }; struck = undefined; }
      },
    }),
  });
  return { cork, wall: falls || wall?.n === 0 ? null : wall };
}

/** Between two fights: whether there is none to come. */
const isOver = (game: Game, run: RunState): boolean => run.hp <= 0 || (run.act === game.content.acts.at(-1)!.act && run.map?.stops.find((s) => s.id === run.map!.at)?.kind === LAST_STOP);
/** Whether this is the last fight of all, after which no lantern counts. */
const endsRun = (es: EncSim): boolean => atBeacon(es) && beaconGives(es) === 0 && es.run.act === es.game.content.acts.at(-1)!.act;

/** What the lantern's lights are worth, in health, to a player who could keep them: past Act 1 the first also takes the foes' Flame. */
const worth = (es: EncSim, lit: number): number => (lit === 0 ? 0 : (es.run.act === 1 ? 4 : 9) + flameOf(Math.min(9, lit))) + (tuned(es.game).spend > 0 ? spendGives(Math.min(9, lit)).energy : 0);

const cost = (es: EncSim, s: Fight, card: CardUid, face: CardFace): number => {
  if (holds(es, "boats")) return face.cost;
  const ctx: EffectCtx = { source: { src: "card", card, attack: false }, target: null, subject: null, paired: false };
  const less = sideOf(es, card).less;
  const mine = less === undefined ? 0 : "by" in less ? evalAmount(es, less.by, ctx) : evalCondition(es, less.free, ctx) ? face.cost : 0;
  return mine + (s.lit > 0 && es.enc.turnState.played === 0 ? rules(es, "porch").reduce((n, x) => n + x, 0) : 0);
};

const met = (es: EncSim, need: Need, card: CardUid): boolean => {
  const ctx: EffectCtx = { source: { src: "card", card, attack: false }, target: null, subject: null, paired: false };
  return evalCondition(es, need.is, ctx);
};

const GROUND = [key("beam"), key("wake")];
const LENS = relicId("moth_lens");
const wide = new WeakMap<CardFace, CardFace>();
/** First Light and Afterglow under the Ground Lens, which hit every foe. */
function lensed(run: Pick<RunState, "relics">, card: CardId, face: CardFace): CardFace {
  return ballasted(run, sweeping(run, card, face));
}
const BALLAST = relicId("moth_ballast");
const evened = new WeakMap<CardFace, CardFace>();
/** Every card under the Ballast Stone, with the cost it has from then on wherever it is shown. */
function ballasted(run: Pick<RunState, "relics">, face: CardFace): CardFace {
  if (face.cost !== 0 || !run.relics.includes(BALLAST)) return face;
  let out = evened.get(face);
  if (out === undefined) evened.set(face, (out = { ...face, cost: 1 }));
  return out;
}
function sweeping(run: Pick<RunState, "relics">, card: CardId, face: CardFace): CardFace {
  if (!GROUND.includes(card) || !run.relics.includes(LENS)) return face;
  let out = wide.get(face);
  if (out === undefined) wide.set(face, (out = { ...face, effect: face.effect.map((op) => (op.op === "damage" ? { ...op, target: { sel: "allEnemies" } } : op)) }));
  return out;
}

/** Cards that give something for each card they burn. */
const PAYS: ReadonlySet<string> = new Set(["kindling", "ashmoths", "tinder", "feed"].map((k) => `moth_${k}`));
/**
 * The card a test player burns next, or none: what cannot be played, what is better burned, then the starting cards its
 * energy will not reach this turn.
 */
function toBurn(es: EncSim, s: Fight, must: boolean): CardUid | null {
  const rank = (uid: CardUid): number => {
    const def = defOf(es.game, es.run, uid);
    if (def.type === "junk") return 0;
    if (sideOf(es, uid).whenBurns !== undefined) return 1;
    return def.rarity === "starter" ? 3 : def.rarity === "special" ? 4 : 5 + faceCost(es, uid);
  };
  const hand = [...es.enc.piles.hand].map((h) => h.uid).sort((a, b) => rank(a) - rank(b));
  const [best] = hand;
  if (best === undefined || must || rank(best) < 3) return best ?? null;
  if (rank(best) > 3) return null;
  const cost = hand.reduce((n, uid) => n + faceCost(es, uid), 0);
  const pays = s.play.card !== null && PAYS.has(es.run.deck[s.play.card]!.card);
  return pays || cost > es.enc.player.energy ? best : null;
}

const mechanic: Mechanic<Fight & Json, Lantern> = {
  id: WICK, role: "defining", secondWay: false, writes: ["statuses"], tuning: {},
  rules: [{ id: "wick.spark", text: wickRule }, { id: "wick.carry", text: carryRule }, { id: "wick.dark", text: darkRule }, { id: "wick.beacon", text: beaconRule }, { id: "wick.unarmed", text: unarmedRule }], check: () => [],
  init: (es, run) => ({
    lit: run?.lit ?? 0, waiting: waitingIn(es, run), cover: 0, deck: Object.values(es.run.deck).filter((c) => c.lifetime !== "encounter").length, brighter: 0, set: false, raft: 0, hold: false, candled: false, wave: 0, twice: 0,
    stayed: {}, plays: 0, lastPlays: 99, caught: 0, dreads: darkCosts(es.game, es.run), free: 0, struck: { hit: false, hurt: false }, play: noPlay(), burning: [], queue: [], reacting: false, now: null,
  }) as unknown as Fight & Json,
  hub, sees,
  // A guard takes the first card you aim, so that one can go to nobody else.
  aimable: (es, _s, enemy) => canAimAt(es, enemy),
  draw: (es, s, chassis) => Math.max(0, chassis + (everyCardBurns(es.game) ? MORE : 0) + (es.enc.turn === 1 ? drawBy(s.waiting) - (takesCard(es, s, chassis) ? tuned(es.game).dark : 0) : handStays(es.game) ? -FEWER : 0)),
  run: {
    init: () => ({ lit: 0, last: null, money: MONEY }),
    close(es, s, run) {
      if (s === null || es.enc.outcome !== "victory") return { ...run, lit: 0, last: run.lit > 0 ? "out" : "dark", road: closeFight(es, run, 0) };
      const { lit, last, pays, gave, heals, on = 0 } = lightsAfter(es, s);
      if (pays > 0) gainGold(es, -pays);
      if (gave > 0) raiseMostHealth(es, gave);
      if (heals > 0) healRun(es, heals);
      // What the light does was first told as the next fight began (2026-12-25).
      const says = endsRun(es) || holds(es, "neverLit") ? "" : last === "dark" ? "Your lantern stays dark." : last === "out" ? "Your lantern goes out." : last === "given" ? `The beacon takes your lights and gives you ${gave} max health. One stays lit.` : `Your lantern ${lit === 1 ? "is lit" : `has ${lit} lights`}: ${flameOf(lit, es.game)} Flame for you as the next fight starts.`;
      emitMech(es, WICK, "after", on, () => says);
      if (holds(es, "chart")) addCard(es, key("soot"), 0);
      // What the lantern keeps that no fight changes stays (a stranger's run lost its `money`, 2026-12-23); what the last fight's end gave does not.
      const { gave: _gave, healed: _healed, bag: _bag, ...stays } = run, hand = es.enc.piles.hand.map((h) => h.uid);
      return { ...stays, lit, last, ...(holds(es, "bag") && hand.length > 0 ? { bag: hand } : {}), ...(gave > 0 ? { gave } : {}), ...(heals > 0 ? { healed: heals } : {}), road: closeFight(es, run, last === "lit" ? lit : last === "given" ? gave / beaconGives(es) : 0, lightIsTaken(es.game) ? CARRIED : 0) };
    },
    carried(game, run, fight, all) {
      // Of a run that is over it said what the lantern gives in the next fight (2026-12-25).
      if (fight === undefined && all !== undefined && isOver(game, all)) return null;
      const lit = fight?.s?.lit ?? run.lit;
      const lantern = fight !== undefined ? `${lit} ${lit === 1 ? "light" : "lights"} in your lantern` : `lantern lit: ${flameOf(lit, game)} Flame for you in the next fight`;
      const ahead = carriedWords(run, fight === undefined ? null : atBeacon(fight.es) ? "beacon" : "before", game, all);
      return [...(lit === 0 || ahead.some((said) => /^next fight: .*\d+ Flame for you/.test(said)) ? [] : [lantern]), ...ahead].join("; ") || null;
    },
    settle(sim, run, after) {
      return after === "rest" ? litByRest(sim.game, sim.state.run, run) : run;
    },
  },
  offersCard: (game, run, card) =>
    (heldRule(game, run, "neverLit") === null || dataOf(game.content.cards[card]!)?.light !== true) && !(holdsOnce(game, card) && Object.values(run.deck).some((c) => c.card === card)),
  offersRelic: (game, run, relic) => (heldRule(game, run, "neverLit") === null || (relicDef(game.content, relic).mech as { readonly [WICK]?: { readonly light?: true } } | undefined)?.[WICK]?.light !== true),
  // The first card of a page leans to what the deck is becoming, so a kind's second and third piece come in time.
  offerWeight: (game, run, card, { place }) => {
    // One it has already comes as often as any other: Feeding Frenzy was shown four times more to whoever had bought it (a guest, 2026-12-23).
    if (place > 0 || Object.values(run.deck).some((c) => c.card === card)) return 1;
    const held = kindsIn(Object.values(run.deck));
    return 1 + Math.round(tuned(game).lean * Math.max(0, ...DECK_KINDS.map((k, i) => (k.cards.includes(card) ? held[i]! : 0))));
  },
  offerTier: (game, run, r, tier) => (r !== null && r.lit > 0 && heldRule(game, run, "reading") !== null ? Math.max(tier, 1) : tier),
  face: lensed,
  deckWorth, relicInDeck, turnsLeft,
  value: (es, s) => {
    const lights = tuned(es.game).carry > 0;
    if (es.enc.outcome === "victory") {
      const won = lightsAfter(es, s);
      return (lights ? worth(es, won.lit) + 1.1 * won.gave + won.heals : 0) + (holds(es, "bag") ? drawnFirst(es, es.enc.piles.hand.map((h) => h.uid)) : 0);
    }
    return leftStanding(es, s.raft > 0, holds(es, "boats") || everyCardBurns(es.game)) + thrown(es, s.kept ?? 0) + (holds(es, "harbour") && !(s.raft > 0 || holds(es, "chain")) ? broken(es, s.kept ?? 0) : 0) + (holds(es, "cork") ? drawnFirst(es, es.enc.piles.window.slice(0, 1)) : 0) + (lights ? worth(es, s.lit) / 2 : 0) + (1 + 2 * es.run.act) * Math.min(4, s.misses?.length ?? 0);
  },
  narrate: (view) => fightLines(view as unknown as WickView),
  observe: (es, s): WickView => ({
    lit: s.lit, next: flameOf(s.lit + 1, es.game), played: es.enc.turnState.played, caught: s.caught,
    ones: [...new Set([1, ...rules(es, "asOne")])].sort((a, b) => a - b), twice: s.twice, wave: s.wave, raft: s.raft, waves: waves(es), third: holds(es, "third") ? 3 - (s.plays % 3) : 0, spark: tuned(es.game).spark, one: holds(es, "star"), everyWin: litByEveryWin(es.game), beacon: beaconGives(es),
    spend: spendNow(es, s), spent: s.spent ?? 0, due: s.due ?? 0,
    ...(holds(es, "neverLit") || endsRun(es) ? { won: null, wins: null } : { won: lightsAfter(es, s, es.enc.player.energy), wins: { none: lightsAfter(es, s, 0), one: lightsAfter(es, s, 1), more: lightsAfter(es, s, 2) } }), called: called(es), takes: takesOf(es), top: es.enc.piles.window.map((uid) => kindSaid(es.game, es.run.deck[uid]!.card, es.run.deck[uid]!.tier)), lured: s.decoy ? luredThen(es) : null, beams: es.enc.phase === "player" ? es.enc.piles.hand.flatMap((h) => (wouldBeam(es, h.uid) ? [h.uid] : [])) : [], misses: s.misses?.length ?? 0, missing: missing(es, s), owes: owes(es, 1),
    dark: takesCard(es, s, cardsATurn(es.game, es.run)), snuffs: snuffs(es), stays: staticsOf(es, "statusesStay").length > 0, ...endsWith(es),
  }),
  acts: {
    play: true,
    menu: (es, s) => (spendNow(es, s) === null ? [] : [SPEND]),
    problem: (es, s, payload) => (payload !== SPEND || tuned(es.game).spend === 0 ? "There is no such thing to do." : s.spent !== undefined ? "Your lights are spent." : s.lit === 0 ? "Your lantern is dark." : atBeacon(es) ? null : "Only a beacon's fight takes your lights."),
    name: (es, s) => { const x = spendNow(es, s); return x === null ? "spend your lights" : `spend ${x.lights === 1 ? "your light" : `all ${x.lights} lights`}: ${spendRule(x)}`; },
    apply: (es, s) => spendLights(es, s),
  },
  canPlay: (es, _s, card) => {
    const need = sideOf(es, card).needs;
    return need === undefined || met(es, need, card) ? null : need.why;
  },
  costLess: (es, s, card, face) => cost(es, s, card, face),
  counter: (es, s, of, ctx) => COUNTS[of as CountOf](es, s, ctx),
  ownOp: { apply: (es, s, ev, n, ctx) => (DOES[ev as Does](es, s, n, ctx), true), text: (ev) => ev },
  lines: {
    set(es, s, line) {
      // What a Power sets as the turn ends is not yours to have now.
      if (s.set || es.enc.piles.resolving === null) return line;
      s.set = true;
      if (holds(es, "dial")) {
        worked(es, "dial");
        runLines(es, [line]);
      }
      return line;
    },
    times: (es) => waves(es),
    text: (es, line) => lineWords(es, line),
  },
  playing(es, s, card, paid, effect) {
    const third = everyCardTwice(es.game) || ((s.plays + 1) % 3 === 0 && holds(es, "third"));
    s.marked = [];
    s.play = { ...noPlay(), landed: s.play.landed, card, cost: paid, habits: es.enc.piles.habits.length, third, twins: s.twice > 0, beam: beams(es) };
    const wide = s.play.beam ? beamed(effect) : effect;
    if (wide !== effect && namesChosen(effect) && es.enc.enemies.length > 1) emitMech(es, WICK, "beam", es.enc.enemies.length, () => "The light goes round.", { card });
    return [...wide, own("again")];
  },
  playedTo: (es, s, card) => {
    if (defOf(es.game, es.run, card).type === "habit") return null;
    if (s.play.burns || holds(es, "boats") || everyCardBurns(es.game)) return "exhausted";
    return s.play.back ? "hand" : null;
  },
  hitBonus: (es, _s, foe, source) => {
    if (source.src !== "card") return 0;
    const per = rules(es, "red").reduce((n, x) => n + x, 0);
    return per * (enemyByUid(es, foe)?.statuses.bleeding ?? 0) + flameAgain(es);
  },
  afterFoeHit(es, s, hit) {
    if (hit.source.src === "card" && Object.keys(s.play.dealt).length === 0 && flameAgain(es) > 0) worked(es, "bullseye");
    if (es.enc.piles.resolving !== null && hit.source.src === "card") s.play.dealt[hit.foe] = (s.play.dealt[hit.foe] ?? 0) + hit.lost;
  },
  // One foe's blow, and each of its blows by itself: whom it hits is asked anew as the Flame changes. What it does to your cards still comes to you.
  beforeBlock: (es, s, hit) => {
    const to = s.decoy && hit.source.src === "enemy" ? brightest(es) : null;
    if (hit.source.src === "enemy" && s.lured !== undefined && s.lured.at(-1) !== (to ?? 0)) s.lured.push(to ?? 0);
    if (to !== null) return { pass: hit.amount, block: true, to };
    if (hit.source.src !== "enemy" || !(hit.attack || hit.flags.includes("blow")) || !s.misses?.length) return { pass: hit.amount, block: true };
    const [flame, ...rest] = s.misses, { enemy } = hit.source;
    s.misses = rest;
    emitMech(es, WICK, "missed", rest.length, () => `${enemyDef(es.game.content, enemyByUid(es, enemy)!.enemy).name} hits where the light was, and misses.`, { foe: enemy });
    if (flame! > 0) kindle(es, flame!);
    return { pass: 0, block: false, amount: 0 };
  },
  afterHit(es, s, hit) {
    if (s.kept !== undefined) s.kept = es.enc.player.block;
    // One that missed has struck nobody: Whalebone is for what your Block stops.
    if (hit.source.src !== "enemy" || ((hit.absorbed ?? 0) === 0 && (hit.lost ?? 0) === 0)) return;
    if (es.enc.phase === "enemy" && hit.attack) s.struck = { hit: true, hurt: s.struck.hurt || (hit.lost ?? 0) > 0 };
    const back = (hit.absorbed ?? 0) * s.wave;
    if (back > 0) dealHit(es, SELF.source, { unit: "player" }, { unit: "enemy", uid: hit.source.enemy }, back, false);
  },
  foeFell(es, s, foe) {
    s.play.owed = owed(es);
    if (snuffs(es) && foe.hp <= 0 && foe.statuses.grit > 0) {
      worked(es, "snuffer");
      s.taken = (s.taken ?? 0) + foe.statuses.grit;
      // One that falls as a turn starts gives it once all that was set for that turn is done: each of those blows has its number on a sign.
      if (es.enc.piles.resolving === null && !(es.enc.phase === "player" && s.kept !== undefined)) takeLight(es, s);
    }
    const [times] = rules(es, "gaff");
    const to = standingOr(es, foe.uid);
    // One that leaves with its health has not fallen.
    if (times === undefined || to === null || foe.hp > 0) return;
    if (MARKS.some((id) => foe.statuses[id] > 0)) worked(es, "gaff");
    for (const id of MARKS) if (foe.statuses[id] > 0) applyStatus(es, { unit: "enemy", uid: to }, id, times * foe.statuses[id], { ...SELF, source: { src: "relic", relic: relicId("moth_gaff") } });
  },
  keepsBlock: (es, s) => (s.raft > 0 || holds(es, "chain") ? es.enc.player.block : 0),
  keepsHand: (es, s) => (s.hold || handStays(es.game) ? es.enc.piles.hand.map((h) => h.uid) : []),
  handChoice: {
    take(es, s, _ev, card) {
      s.play.burnt += 1;
      if (isFirefly(es, card)) s.play.flies += 1;
      toExhausted(es, card);
    },
    words: (ev) => ({ pick: "burn", done: ev === "burn" ? "" : "burn no more" }),
    pick: (es, s, ev) => toBurn(es, s, ev === "burn"),
  },
  cardText: cardWords,
  // The wick lights before the end-turn Powers read its Flame, and a Black Candle burns after them.
  firesTurnEnd: true,
  hooks: {
    turnStart(es, s) {
      const { turn, piles } = es.enc;
      s.stayed = Object.fromEntries(piles.hand.map((h) => [h.uid, (s.stayed[h.uid] ?? 0) + 1]));
      if (!rules(es, "third").includes(1)) s.plays = 0;
      Object.assign(s, { ashes: 0, caught: 0, free: 0, wave: 0, twice: 0, hold: false, candled: false, set: false, raft: Math.max(0, s.raft - 1), play: noPlay() });
      delete s.decoy;
      delete s.due;
      delete s.lured;
      delete s.sips;
      if (turn > 1) wallBreaks(es, s);
      if (es.enc.outcome !== null) return;
      if (turn > 1 && holds(es, "glass") && es.enc.player.statuses.grit > 1) worked(es, "glass");
      if (turn > 1 && holds(es, "glass")) changeStacks(es, PLAYER, "grit", -Math.floor(es.enc.player.statuses.grit / 2));
      if (turn !== 1) return;
      const bagged = (holds(es, "bag") ? lanternOf(es.run).bag ?? [] : []).filter((uid) => piles.window.includes(uid) || piles.unseen.includes(uid));
      if (bagged.length > 0) worked(es, "bag");
      for (const uid of bagged.reverse()) toDrawTop(es, uid);
      openFight(es, s.waiting);
      if (everyCardBurns(es.game)) es.enc.bonusRewards.push({ grant: "more", of: "picks", n: PICKS - 1 });
      const flame = flameOf(s.lit, es.game);
      if (flame === 0) return;
      emitMech(es, WICK, "carried", flame, () => `Your lantern is still lit. ${flame} Flame.`);
      kindle(es, flame);
    },
    turnBegun(es, s) {
      delete s.kept;
      takeLight(es, s);
    },
    afterDraw(es, s) {
      if (es.enc.turn === 1) es.enc.player.energy += energyBy(s.waiting);
      if (unarmed(es)) make(es, "firefly", (uid) => toHandOrDiscard(es, uid));
      if (holds(es, "boats")) changeEnergy(es, -es.enc.player.energy);
      if (owes(es)) changeEnergy(es, -Math.max(0, es.enc.player.energy - 1));
    },
    cardDrawn(es, s, card) {
      delete s.stayed[card];
      later(es, s, { ev: "drew", card, n: es.enc.turnState.played > 0 || es.enc.piles.resolving !== null ? 1 : 0 });
      if (defOf(es.game, es.run, card).type !== "junk" || !holds(es, "ashpan")) return;
      worked(es, "ashpan");
      toExhausted(es, card);
      pushEffect(es, [{ op: "draw", n: 1 }], { ...SELF, source: { src: "relic", relic: relicId("moth_ashpan") } }, null);
      burnedWords(es, s);
    },
    energyChanged(es, s, _before, after) {
      if (es.enc.phase !== "player") return;
      if (after === 0) later(es, s, { ev: "empty" });
      if (!countsAsOne(es, after)) return;
      if (es.enc.piles.resolving !== null) s.play.landed = true;
      catches(es, s, 1, after === 1 ? "You come to 1 energy." : `You come to ${after} energy, and it counts as 1.`);
    },
    cardExhausted(es, s, card) {
      s.burning.push(card);
      s.ashes = (s.ashes ?? 0) + 1;
      later(es, s, { ev: "burned", card });
    },
    statusApplied(es, s, { unit, status, n, by }) {
      if (unit.unit === "player") {
        if (status === "grit" && n > 0) later(es, s, { ev: "flame", n });
        return;
      }
      if (by.src !== "card" || !MARKS.includes(status)) return;
      const mark = `${by.card}:${unit.uid}:${status}`;
      if (s.marked?.includes(mark) === true) return;
      (s.marked ??= []).push(mark);
      later(es, s, { ev: "marked", foe: unit.uid });
    },
    blockGained(es, s, n, by) {
      later(es, s, { ev: "block", n });
      if (by?.src === "card") later(es, s, { ev: "cardBlock", n });
    },
    cardDone(es, s, card) {
      const { cost: paid, habits, again: twice } = s.play;
      // Below all else the card sets off, so the hand is as its last word leaves it.
      if ((s.due ?? 0) > 0) pushEffect(es, [own("due")], SELF, null);
      // A card that happens twice burns once, and what it does as it burns happens twice.
      if (twice && s.burning.includes(card)) s.burning.push(card);
      s.plays += 1;
      delete s.stayed[card];
      s.play = noPlay();
      s.queue.push({ ev: "played", card, seen: habits });
      if (paid === 0) {
        s.free += 1;
        s.queue.push({ ev: "free", card, seen: habits });
      }
      react(es, s);
      burnedWords(es, s);
      takeLight(es, s);
    },
    turnEnd(es, s) {
      const spark = countsAsOne(es);
      s.ended = es.enc.player.energy;
      s.lastPlays = es.enc.turnState.played;
      // The wick lights before end-turn Powers read Flame and before the Jar carries energy.
      if (spark) kindle(es, tuned(es.game).spark);
      else if (litByEveryWin(es.game)) goesOut(es, s);
      fireHook(es, { on: "mech", id: WICK, ev: "dusk" satisfies Happened });
      drive(es);
      fireHook(es, { on: "turnEnd" });
      drive(es);
      const last = corked(es);
      if (last !== null) {
        worked(es, "cork");
        toDrawTop(es, last);
      }
      if (holds(es, "grate")) {
        const { thrown } = handAtEndOfTurn(es);
        if (thrown.length > 0) worked(es, "grate");
        for (const uid of thrown) toExhausted(es, uid);
        kindle(es, thrown.length);
        burnedWords(es, s);
        drive(es);
      }
      s.kept = es.enc.player.block;
      if (s.decoy) s.lured = [];
    },
    foesDone(es, s) {
      if (s.kept !== undefined) s.kept = es.enc.player.block;
    },
  },
  foes: {
    acted(es, s) {
      const [flame] = rules(es, "whale");
      const { hit, hurt } = s.struck;
      s.struck = { hit: false, hurt: false };
      if (flame === undefined || !hit || hurt) return;
      worked(es, "whale");
      kindle(es, flame);
    },
  },
  endTurn: {
    none: () => "", menu: options, cards: () => [], search: { seeds: options },
    problem: (_, payload) => (payload === "" ? null : "The wick lights automatically."),
    name: () => `end turn (keep exactly 1 energy for +${WICK_TUNING.spark} Flame)`,
  },
};

/** How many times each line of the list happens. */
const waves = (es: EncSim): number => rules(es, "waves").reduce((n, x) => n + x - 1, 1);
export const wick = mechanic as unknown as Mechanic;

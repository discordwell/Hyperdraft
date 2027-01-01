// What a spot can do and what its trick pays, for the rows of the table (spots1.ts, spots2.ts, spots3.ts): a row is data
// and a few lines that say when, and these are its verbs. The table itself, and where the line asks it, is spots.ts.

import type { ActionId, CardUid, EffectSource, EncSim, EnemyId, EnemyUid, FoeAttack, FoeTrait, RelicId, RewardGrant, SizedAttack } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, caseDef, dealHit, defeatEnemies, emitMech, enemyByUid, enemyDef, gainGold, hesitate, relicPool, resume, rngKeys, rollOffered, rollSuited } from "../../../../packages/core/src/index.ts";
import type { PartKey } from "../../content/keys.ts";
import type { FoeKey } from "../../content/keys.ts";
import { foe, part } from "../../content/keys.ts";
import { bailiffsOf, bailiffsStanding, debtsOwed } from "../state.ts";
import type { ActMark, ActMarks, BarRead, Kind, Landing, LineCard, LineState, SpotArrival, SpotDid, SpotFigure, SpotMark, SpotMoved, SpotNet, SpotNow, SpotPay, SpotSign } from "../types.ts";
import { LINE, LINE_EV, barSize } from "../types.ts";
import { loseHealth } from "./effects.ts";
import { lineSuits } from "./fit.ts";
import { justBlown } from "./ride.ts";
import { numberWord } from "./say.ts";

/** An end of her turn as a spot is asked about it, with the line still up: a landing on somebody, one on the thing in the row, or a ride. `comes`: what each of them still up hits her for once she has landed, by uid, where the row asks (`asksAfter`). */
export type SpotEnd = { readonly t: "land"; readonly foe: number; readonly landing: Landing; readonly comes?: ReadonlyMap<number, number> } | { readonly t: "thing"; readonly landing: Landing } | { readonly t: "ride" };

/** What else a trick may be done by: her turn starting on what theirs did to her, and her falling off. */
export type SpotMoment = { readonly t: "turn" } | { readonly t: "fall" };

/** Words that read the same at both difficulties, or by the one the run is at: the foes' health is two thirds on Regular, and so is a number set by it. */
export type Says = string | ((hard: boolean) => string);

/** What a row reads and moves: the fight, the line, and its own count. */
export type SpotAt = { readonly es: EncSim; readonly s: LineState; readonly now: SpotNow };

/** A line's event on the copy that prices a ride: what it was and in whose words, whom it was done to, the thing of the place that moved, and where in the turn it came (the turn's end, their turn, or her next turn's start). */
export type SpotHeard = { readonly ev: string; readonly n: number; readonly told: string; readonly at: "end" | "foes" | "start"; readonly foe?: number; readonly thing?: string; /** Of a trick done: what it paid. */ readonly pays?: readonly SpotPay[]; /** Of Decay: what it took. */ readonly off?: BarRead; /** Of a part of hers, or a card: which. */ readonly part?: string; readonly card?: number; /** Of tricks made better for good: which, by uid. */ readonly fixed?: readonly number[] };

/**
 * One fight's trick. Its words: `says`, the sentence on the board, which is the rule itself: after it a stranger can say
 * what happens in a turn and what to do (75 letters at the most; what doesn't fit is `more`), on the map's stop too; `rule`, exactly what it asks and does; `name`, on the button
 * that would do it. `thing` is what moves on the stage as it is done, by its name there (client/spot-play.ts), and is all
 * the answer there is: nobody says a word.
 *
 * `pays` is what it pays and what the board, the map and the wiki show for it. With `fewer` among it nobody else comes.
 *
 * It is open until the first of them falls, and the landing that fells him may still do it; with `allFight`, to the end.
 * With `again` it stays open once it is done. `place`: the place does it by itself, and there is nothing to have done.
 *
 * A boss's row names him (`boss`): the spot keeps its bonus by kind beside it, and when he is down it is over, whoever
 * stood with him goes home, and the landing that fells him says so. Where two of him stand there it is over with the last.
 */
/** The health of each time he still gets back up, the next one first, and of all of them in the fight together. `says`: how long he goes on getting up, for one whom no count but the place itself stops. `besides`: what else comes of it as he does, a sentence. */
export type Rises = { readonly yet: readonly number[]; readonly whole: number; readonly says?: string; readonly besides?: string };

/** What stands now, where it is no good to her: past what the trick asks for, or what the next step costs. */
export type BadNews = { readonly bad: string };
export const bad = (says: string): BadNews => ({ bad: says });

/** The same said under the pointer alone (`SpotMark.wordsOnly`). */
export const wordsOnly = (m: SpotMark): SpotMark => ({ ...m, wordsOnly: true });
/** Two marks many rows have: he does not hit her, which his own splash says, struck out; and the fight is over. */
export const SPARES: SpotMark = wordsOnly({ does: "spares" });
export const OVER: SpotMark = { does: "over" };
/** What it costs her, with its minus where that is anything; and what it hits them for. */
export const costs = (n: number): SpotMark => ({ does: "costs", n: n === 0 ? "0" : `\u2212${n}` });
/** What it hits her for, which her Block meets. */
export const hits = (n: number): SpotMark => ({ does: "hits", n: `${n}` });
/** Half of what her landing comes to. */
export const HALF = "1/2";
/** What is said after the number a place's own will be next turn (`SpotDoes` "grows"). */
export const LEFT_ALONE = "next turn, if you leave it";
export const strikes = (n: number): SpotMark => ({ does: "strikes", n: `${n}` });
/** Nobody else comes in. */
export const NOBODY: SpotMark = { does: "nobody" };
/** A place's sign: the number that counts, or null where its thing says it alone, and what it does. */
export const figure = (n: string | number | null, marks: readonly SpotMark[] = [], more: Omit<SpotFigure, "n" | "marks"> = {}): SpotFigure => ({ ...(n === null ? {} : { n: `${n}` }), marks, ...more });

/** What comes down on each of them out of a thing that holds so much, by how much the landing on it comes to: of each one that goes over, one after another. `rest`: what is over after the last, and whom alone that goes on into. */
export type Falls = { readonly pours: readonly number[]; readonly rest?: NonNullable<Landing["rest"]>; readonly words: string };

export type SpotRow = {
  /** The sentence said large as the fight starts, and again beside the sign while it is pointed at. */
  readonly says: Says;
  /** On the map in place of `says`, for one she builds towards from the first step: first what he asks of a deck, then how it plays. */
  readonly ahead?: Says;
  /** The whole of it, for the wiki. */
  readonly rule: Says;
  /** Under the pointer, beside the sentence: what that leaves out and she needs here, in two plain sentences at most; the rule itself, where it is as short. */
  readonly more?: Says;
  /** How whoever is next comes in, a sentence under the pointer on his sign, where it isn't as the room is cleared. */
  readonly comes?: string;
  /** On Hard whoever is next steps in as soon as only one of them is left, beside him (`payload.ts` `stepsInBeside`). */
  readonly beside?: true;
  /** What he then does goes by his place among them, so his sign says no hit of his. */
  readonly byPlace?: true;
  /** What the rule leaves alone of whoever stands here and is none of theirs (`theirs`: a debt's Bailiff), in one short sentence on his own sign. A row without it has a rule that holds for him too, or names whom it is about. */
  readonly passes?: string;
  readonly name: string;
  readonly thing: string;
  /**
   * What the place's small sign shows beside its thing: the number that counts and what the rule does, each number as it is
   * now, from the same state as the rule. `at` is null on the map and in the wiki, where nobody is in the fight yet: what it
   * opens with.
   */
  readonly sign: (hard: boolean, at: SpotAt | null) => SpotFigure;
  /** The number on it while a turn plays, by how far along its thing is then (`at`), where that is the thing's own: it turns as the thing does. */
  readonly signAt?: (far: number) => string;
  readonly pays: readonly SpotPay[];
  /** What it would pay her as the fight stands, where that hangs on what she owes: the board's; `pays` is the map's, where nobody knows yet. */
  readonly paysNow?: (at: SpotAt) => readonly SpotPay[];
  /** Nobody else comes once it is done. The sentence says so: it is what the trick does, never a pay beside it. */
  readonly alone?: true;
  /** It pays one of them and not all: which, `does` says. */
  readonly either?: true;
  readonly allFight?: true;
  readonly again?: true;
  readonly place?: true;
  /** What `does` says of a landing is what the place does by itself after it, and nothing to go for: no ring is chalked for it. */
  readonly byItself?: true;
  /** Everything it says is what those who stand here do, and each of them says it of himself: no sign hangs over them. */
  readonly foes?: true;
  readonly boss?: FoeKey;
  /** Every ride makes its boss's blow another than a landing's is: the one over him is what he hits for if she rides, on every turn, and all that a landing costs her stands on LAND, his blow and the place's price. */
  readonly wholeOnLand?: true;
  /** Of the two who are its boss one hits her a turn, and a landing says which: over them stands what comes as things stand, what a landing makes of it on that LAND, and over them only while she points at it. */
  readonly oneBlow?: true;
  /** What her count is of the one from which its boss stays down when he falls, `2/3`, and null from there on: it stands by the words over him as he gets back up. */
  readonly fallsShort?: (n: number) => string | null;
  /** A hard fight's: the spot keeps its bonus by kind beside it. */
  readonly hard?: true;
  /** The last fight's: the same, and its boss is on nobody's board yet as it begins. */
  readonly last?: true;
  /** A thing in the row she can land on, by its name: every one of them gets this share of the landing; or what it holds (`all`), where the landing is as big as that, and one that is smaller can't be made. `held`: whoever has hold of her doesn't keep her from it. */
  readonly target?: { readonly name: string; readonly held?: true } & ({ readonly share: number; readonly all?: never } | { readonly all: (at: SpotAt) => number; readonly falls: (at: SpotAt, comes: number) => Falls; readonly share?: never });
  /** Whether this end of the turn does it, and what comes of it. Asked with the line still up, before anything of the end has happened, of ends she may never choose: it changes nothing. */
  readonly does?: (at: SpotAt, end: SpotEnd) => SpotDid | null;
  /** What it says of a landing on its button is what comes back after it: asked once she has landed, on a copy, so that whatever a card does as she lands is in it (Disarm halves the blow). */
  readonly asksAfter?: true;
  /** What a landing that does it changes before its blow: who is still to come. */
  readonly before?: (at: SpotAt, did: SpotDid) => void;
  /** What it does, once the blow or the ride is over and before they act; what it pays follows. */
  readonly did?: (at: SpotAt, end: SpotEnd | SpotMoment, did: SpotDid) => void;
  /** What the foes' own moves on a ride bring on here, from what was heard on the copy that prices the ride: said on Ride on, and done by them; and what stands over each of them for it, in place of the hit he shows. */
  readonly hears?: (at: SpotAt, heard: readonly SpotHeard[], landing?: Landing) => SpotDid | null;
  /** And on every LAND too, of whoever that landing leaves standing. */
  readonly hearsLandings?: true;
  readonly signs?: (at: SpotAt, heard: readonly SpotHeard[]) => readonly SpotSign[];
  /** Whether her falling off does it, and what comes of it. Asked of a ride she would fall off as well: it changes nothing. */
  readonly falls?: (at: SpotAt) => SpotDid | null;
  /** What the place does at a moment of the fight: before her first turn, as each turn of hers starts, once a landing or a ride that didn't do the trick is over, as her turn ends, and as one of them goes. */
  readonly opens?: (at: SpotAt) => void;
  /** What it gives is a trick their turn has just done for her. */
  readonly turnStarts?: (at: SpotAt) => SpotDid | null | void;
  /** Who does nothing on a turn that the place's own sentence says he does nothing on: his sign says that sentence, for he has lost no turn. */
  readonly stills?: readonly FoeKey[];
  /** What his sign says then, where the place's sentence leaves it out. */
  readonly stillSays?: string;
  /** `wins`: the landing leaves nobody, a Bailiff counted who stands until the gods have let go the debt it pays. */
  readonly ended?: (at: SpotAt, end: SpotEnd, wins: boolean) => void;
  /** What it answers is done then: `does` said it on the button, as `later`. */
  readonly turnEnds?: (at: SpotAt) => SpotDid | null | void;
  /** One that does the trick by going, whatever felled him, answers what it does: the landing that does it says so on its button (`does`), and this is for any other end of him. `own`: the fight itself brought him, and no debt or move did. */
  readonly gone?: (at: SpotAt, uid: number, own: boolean) => SpotDid | null | void;
  /** It counts tricks: why this card of her hand, as it would lie in the line, would be none of those, in a sentence; null where it would. Its stamp says so before it is laid. */
  readonly skips?: (at: SpotAt, card: LineCard) => string | null;
  /** A trick has joined the line; `hers`: in her own turn, and not in theirs by what a card or a Style of hers does there. */
  readonly joined?: (at: SpotAt, hers: boolean) => void;
  /** The net the place holds over one kind of her tricks, as it hangs now: the card, her bar, the sign and the test player read it here. */
  readonly net?: (at: SpotAt) => SpotNet;
  /** On Hard every kind of trick but this one has its price here, all fight, whatever becomes of the row's own trick (`priced.ts`). */
  readonly priced?: Kind;
  /** How many times over a trick's points count in a landing here, on this foe or on nobody yet: 0 for not at all. */
  readonly counts?: (at: SpotAt, foe: number | null, card: LineCard) => number;
  /** Why a trick counts so here, in a sentence, for a card in her hand. */
  readonly countsSays?: (at: SpotAt, card: LineCard) => string;
  /** How many times over a whole landing counts here as the fight stands, and what for ("on step 3"): 1 for as it is. */
  readonly multiplies?: (at: SpotAt) => { readonly n: number; readonly words: string };
  /** What the place adds to the line's multiplier as the fight stands: a part of the sum like any other, in its own sign. */
  readonly adds?: (at: SpotAt, /** Before the last so many tricks joined. */ ago: number) => number;
  /** Nobody closes in on a ride from the line as it stands. */
  readonly quiet?: (at: SpotAt) => boolean;
  /** No landing can be named on him, nor run on to him. */
  readonly out?: (at: SpotAt, uid: number) => boolean;
  /** Why, where it is not that he is roped off for the turn. */
  readonly outSays?: (at: SpotAt, uid: number) => string;
  /** Others stand before him: she can't name him, but a landing on them runs on to him. */
  readonly behind?: (at: SpotAt, uid: number) => boolean;
  /** Whom the place has get back up when he falls, whatever felled him, and no landing keeps him down. Null for one it has no say in. `felled`: whom the landing being reckoned has gone through before him, who still stand on the board. */
  readonly rises?: (at: SpotAt, enemy: EnemyId, felled: readonly number[]) => Rises | null;
  /** One of them has made his move and still stands; `took`: the health it took off her. */
  readonly acted?: (at: SpotAt, uid: number, took: number) => void;
  /** The Block he puts up stays on him. */
  readonly keepsBlock?: (at: SpotAt, uid: number) => boolean;
  /** The cards that stay in her hand here as her turn ends, by uid. */
  readonly stays?: (at: SpotAt) => readonly CardUid[];
  /** As her hand is drawn; once a card she plays has done all it does; and as somebody comes in. */
  readonly drawn?: (at: SpotAt) => void;
  readonly played?: (at: SpotAt) => void;
  readonly came?: (at: SpotAt, uid: number) => void;
  /** What the place makes of one of them: what stands on him, as a trait of his; the move he shows for the turn to come, in place of the one his order has; and his attack. */
  readonly stands?: (at: SpotAt, uid: number) => readonly FoeTrait[];
  readonly shows?: (at: SpotAt, uid: number, picked: ActionId) => ActionId;
  readonly attack?: (at: SpotAt, uid: number, as: FoeAttack) => SizedAttack | null;
  /** The health a landing costs her at the place, once it is over and before they act, and why; null for nothing. No hit, unless it says so (`hit`): Block does not stop it, so there is always a landing or a trick of the place that does. Asked of landings she may never make, and when the trick is done or gone too. A landing that wins the fight costs nothing. */
  readonly landCosts?: (at: SpotAt, landing: Landing) => SpotBlow | null;
  /** What each of those who step into the cleared room does to her as he comes, in place of what the act has them do (content/act3.ts `swingsIn`): after this landing, or as the line stands where it is null. */
  readonly swings?: (at: SpotAt, landing: Landing | null) => SpotBlow | null;
  /** What each of them does besides, once the others have had their turn: to her hand, her line, her Block or her coin (`arrives.ts`). Asked like `swings`; null for one who only hits. */
  readonly arrives?: (at: SpotAt, landing: Landing | null) => SpotArrival | null;
  /** Whom what is left of a landing on `on` never goes on into here: it passes him by, and goes on into whoever is next. */
  readonly restSkips?: (at: SpotAt, uid: number, on: number) => boolean;
  /** The kind of trick whose next one scores nothing here, or null. */
  readonly stops?: (at: SpotAt) => Kind | null;
  /** Here riding on out of somebody's hands costs nothing: he comes along. */
  readonly drags?: true;
  /** Its sentence and its rule in the fight itself, where they name something only the fight knows (the kind of trick she does most); the map says the row's own, and so does the fight where it is null. */
  readonly now?: (at: SpotAt) => { readonly says: string; readonly rule?: string } | null;
  /** What of its sentence goes on once the trick can't be done any more: a price it still takes; null once it takes none. */
  readonly still?: (at: SpotAt) => string | null;
  /** How far along the thing on the stage is as the page rests, 0 to 1, and each other thing of the place that moves with it, by its name; what stands now in a few words; and how much of its pay the turns so far are worth (0 to 1, the test player's). */
  readonly at?: (at: SpotAt) => number;
  readonly things?: (at: SpotAt) => Readonly<Record<string, number>>;
  /** Where the thing is left once the trick is done, 0 to 1; all the way, where the row doesn't say. */
  readonly rests?: (at: SpotAt) => number;
  readonly note?: (at: SpotAt) => string | BadNews | null;
  /** Whether the place has turned the line to her good, for one that does it by its own count and not as the turn ends. */
  readonly good?: (at: SpotAt) => boolean;
  /** The rule's own numbers that stand chalked on the place, left to right (client/spot-board.tsx has where), null for one that is off it. */
  readonly chalked?: (at: SpotAt) => readonly (number | null)[];
  /** Whom the thing on the stage is at now. */
  readonly who?: (at: SpotAt) => readonly number[];
  readonly worth?: (at: SpotAt) => number;
  /** The health of those it has still to bring in, each as he comes. The test player owes it from the first turn, so that having one come costs it nothing. */
  readonly brings?: (at: SpotAt) => number;
};

/** What a place does to her, and the sentence that says it before: on the button, or on the sign of who is next in. */
/** `noHit`: it is health lost, and Block does not stop it. `hit`: what a landing costs is a hit, and Block does; `hook`: of somebody it fells, so that no hit stands over him and LAND alone has the number. `by`: the one of them who is seen to strike it, by uid. */
export type SpotBlow = { readonly n: number; readonly says: string; readonly noHit?: true; readonly hit?: true; readonly hook?: true; readonly by?: number };
/** What moves on the stage as one of them hits her out of his turn because she landed (`SpotBlow.by`): he does. */
export const HE_STRIKES = "he-strikes";

// ---- what it pays --------------------------------------------------------------------------------------------------------

type Paying = {
  /** What it is worth to a run in coin, as a shop would have it: the test player's. What stays in the fight is worth what it does there. */
  readonly worth: number;
  /** The pay in words, as a list of them reads. */
  readonly words: string;
  readonly gives?: (es: EncSim, s: LineState) => void;
};

/** What somebody pays who came for what she owes: so many of her oldest debts go with him, each with its Bailiff (`goes`), and `coin` for each she hasn't got. */
export function paysDebts(es: EncSim, n: number, coin: number): { readonly debts: number; readonly pays: readonly SpotPay[]; readonly goes: readonly number[] } {
  const oldest = debtsOwed(es).slice(0, n).map((d) => d.id), debts = oldest.length, goes = bailiffsOf(es, oldest);
  const gone: readonly SpotPay[] = debts === 0 ? [] : [{ pays: "here", says: debts === 1 ? "your oldest debt let go" : `your ${numberWord(debts)} oldest debts let go` }];
  return { debts, pays: n === debts ? gone : [...gone, { pays: "coin", n: (n - debts) * coin }], goes };
}

/** What the next hard fight has more of for a tip: parts to pick from. */
export const TIP_PARTS = 1;

const after = (grant: RewardGrant) => (es: EncSim): void => void es.enc.bonusRewards.push(grant);
const work = (does: "upgrade" | "remove" | "copy", of: readonly number[] | undefined) => after({ grant: "deck", does, n: 1, ...(of === undefined ? {} : { of: of as readonly CardUid[] }) });

/** Where on the prize's stream the part that suits her is drawn, clear of the others. */
const SUITED = 60;
/**
 * A part, on a page of its own that she can leave: the one the place has shown her all along, or a choice as after a hard
 * fight, as many to pick from and one of them for her deck. The owner, 2026-12-22: "it would be nice to be able to avoid taking them if we desire."
 * Regression (2026-12-24, somebody's whole evening): three rides for the bigger prize, and it was one part, take it or leave it.
 */
function offersPart(es: EncSim, k: PartKey | undefined): void {
  const { run, enc, game } = es;
  const key = rngKeys.bonus(enc.key, enc.bonusRewards.length + 1), pool = (): RelicId[] => relicPool(game, run, ["common", "uncommon", "rare"]), suits = lineSuits(game, run);
  const relics = k !== undefined ? [part(k)] : rollOffered(game, run, key, pool(), game.content.economy.eliteRelicOffer, 0);
  const own = k === undefined && !relics.some(suits) ? rollSuited(game, run, key, pool().filter((r) => !relics.slice(0, -1).includes(r)), suits, SUITED) : undefined;
  if (own !== undefined) relics.splice(-1, 1, own);
  if (relics.length > 0) enc.bonusRewards.push({ grant: "relicOf", relics });
}

/** What one thing a trick pays is: its words, its worth and how it is given. */
export function payOf(p: SpotPay): Paying {
  switch (p.pays) {
    case "coin":
      return { worth: p.n, words: `${p.n} coin${p.each === undefined ? "" : ` ${p.each}`}`, gives: (es) => gainGold(es, p.n) };
    case "card":
      return { worth: 25, words: "a second card", gives: after({ grant: "card", tier: "normal" }) };
    case "rare":
      return { worth: 60, words: "a rare card", gives: after({ grant: "card", tier: "rare" }) };
    case "fixed":
      return { worth: 25, words: "a card offered already Fixed", gives: after({ grant: "upgraded", n: 1 }) };
    case "fix":
      return { worth: 50, words: "a Fix", gives: work("upgrade", p.of) };
    case "throw":
      return { worth: 50, words: "a Throw", gives: work("remove", p.of) };
    case "double":
      return { worth: 80, words: "a Double", gives: work("copy", p.of) };
    case "part":
      return { worth: 100, words: p.part === undefined ? "a part" : partName(p.part), gives: (es) => offersPart(es, p.part) };
    case "most":
      return { worth: 6 * p.n, words: `${p.n} more health at the most`, gives: after({ grant: "maxHp", amount: p.n }) };
    case "tip":
      return { worth: 10, words: "one more part to pick from at the next hard fight", gives: (_, s) => mark(s, "tip") };
    case "better":
      return { worth: 5 * p.n, words: `${p.n} more points on that trick, for good`, gives: (es, s) => betters(es, s, p.of, p.n) };
    case "here":
      return { worth: 0, words: p.says };
  }
}

/** So many more points on one of her tricks for the rest of the run; a card that is hers for the fight alone keeps none. */
function betters(es: EncSim, s: LineState, uid: number, n: number): void {
  if (es.run.deck[uid as CardUid]?.lifetime === "run") s.notches = { ...s.notches, [uid]: (s.notches[uid] ?? 0) + n };
}

/** A part's name from its key ("velvet_rope" is the Velvet Rope). */
const partName = (k: PartKey): string => `the ${k.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}`;

/** What stands on a Privateer while she has a licence of theirs. */
export const LICENCE_TRAIT: FoeTrait = { id: "her_licence", name: "You have the licence", says: "He charges you nothing for riding." };

/** What each man she sent home (Pressed Men) takes off whoever waits at the act's gate, as that fight opens. */
const AT_THE_GATE = { hard: 50, regular: 80 } as const;
export const gateOf = (hard: boolean): number => (hard ? AT_THE_GATE.hard : AT_THE_GATE.regular);
/** On him, while she sees the fight for the first time. */
export const homeTrait = (men: number, hard: boolean): FoeTrait => ({ id: "sent_home", name: `\u2212${men * gateOf(hard)}`, says: `${men === 1 ? "The man you sent home" : `The ${numberWord(men)} men you sent home`} got to him first.`, n: men * gateOf(hard) });
/** Whoever a room is known by: the one with the most health when whole, the first of two alike. */
export const greatest = (es: EncSim): number | null => es.enc.enemies.reduce<EncSim["enc"]["enemies"][number] | null>((most, e) => (most === null || e.maxHp > most.maxHp ? e : most), null)?.uid ?? null;

/**
 * What an act's fights have of the marks the run keeps: all of its own places', and of an earlier act's the tips, which wait for a hard
 * fight in whatever act. Regression (somebody new, 2026-12-25): the pots of Act 2 with no hard fight left on the way, and the tip was gone.
 */
export const marksIn = (kept: ActMarks | undefined, act: number): ActMarks => (kept?.act === act ? kept : { act, of: kept?.of.tip === undefined ? {} : { tip: kept.of.tip } });
/** Keeps a mark for the rest of the act, and a tip for the next hard fight. */
export function mark(s: LineState, m: ActMark, n = 1): void {
  s.marks = { ...s.marks, of: { ...s.marks.of, [m]: (s.marks.of[m] ?? 0) + n } };
}
/** How much of a mark she has now, and one used up. */
export const holdsMark = (s: LineState, m: ActMark): number => s.marks.of[m] ?? 0;
export function useMark(s: LineState, m: ActMark): void {
  const { [m]: n = 0, ...of } = s.marks.of;
  s.marks = { ...s.marks, of: n > 1 ? { ...of, [m]: n - 1 } : of };
}

/** What the place does, as the source of its blows. */
export const PLACE: EffectSource = { src: "module", id: LINE };

/** The place hits one of them, or her. Block meets it as it meets any hit. */
export const placeHits = (es: EncSim, uid: number, n: number): void => {
  if (enemyByUid(es, uid as EnemyUid) !== null && es.enc.outcome === null) dealHit(es, PLACE, null, { unit: "enemy", uid: uid as EnemyUid }, n, false);
};
/** The same past his Block, which stays as it is. */
export const placeHitsPastBlock = (es: EncSim, uid: number, n: number): void => {
  const e = enemyByUid(es, uid as EnemyUid);
  if (e === null) return;
  const { block } = e;
  e.block = 0;
  placeHits(es, uid, n);
  e.block = block;
};
export const placeHitsHer = (es: EncSim, n: number): void => {
  if (es.enc.outcome === null) dealHit(es, PLACE, null, { unit: "player" }, n, false);
};

/** The place costs her health, and Block does not stop it: its own trick, or another landing, is the way round. */
export const placeCostsHer = ({ es, s }: Pick<SpotAt, "es" | "s">, n: number): void => {
  if (es.enc.outcome === null) loseHealth(es, s, n);
};

/** The health a trick with these symbols loses her under a net of the place's. */
export const netTakes = (net: SpotNet | null, put: BarRead): number => (net === null || net.over === null || put[net.over] <= 0 ? 0 : net.costs);

/** One of them hits her, now and not in their turn, for just the number the place says. */
export const heHitsHer = (es: EncSim, uid: number, n: number): void => {
  if (enemyByUid(es, uid as EnemyUid) !== null && es.enc.outcome === null) dealHit(es, { src: "enemy", enemy: uid as EnemyUid }, { unit: "enemy", uid: uid as EnemyUid }, { unit: "player" }, n, false);
};

/** The row's own thing on the stage moves, so far along, or `thing` does, whole; and the log says why. */
export const moved = (es: EncSim, n: number, at: number, says: () => string, foe?: number, thing?: string): void => {
  if (es.enc.outcome === null) emitMech(es, LINE, LINE_EV.spotMoved, n, says, { own: { at, ...(thing === undefined ? {} : { thing }) } satisfies SpotMoved, ...(foe === undefined ? {} : { foe: foe as EnemyUid }) });
};

/**
 * The trick can't be done here any more, and wasn't. Regression (2026-12-24, somebody new to it): three tricks landed as
 * the Hung Tram's sign asks, after one of the two had fallen, paid nothing, and nothing had said that they wouldn't.
 */
export const lost = (at: Pick<SpotAt, "es" | "now">): void => {
  if (at.now.state !== "open") return;
  at.now.state = "gone";
  saysLost(at);
};
export const saysLost = ({ es, now }: Pick<SpotAt, "es" | "now">): void => {
  if (es.enc.outcome === null) emitMech(es, LINE, LINE_EV.spotLost, now.n, () => "This place won't pay you any more.");
};

/** He does nothing this turn: the move he shows is lost; and it is his again, but for one the Provost's Whistle has taken. */
export const waits = (es: EncSim, uid: number): boolean => hesitate(es, uid as EnemyUid);
export const wakes = (es: EncSim, uid: number): boolean => !justBlown(es) && resume(es, uid as EnemyUid);
/** Whether he has a move to make this turn: he isn't just in, and hasn't lost it; and whether it is this one. */
export const acts = (es: EncSim, uid: number): boolean => {
  const e = enemyByUid(es, uid as EnemyUid);
  return e !== null && e.hp > 0 && !e.justIn && e.intent !== null && !e.intent.hesitate;
};
export const isDoing = (es: EncSim, uid: number, move: ActionId): boolean => acts(es, uid) && enemyByUid(es, uid as EnemyUid)!.intent!.action === move;

/** The name of the move he shows, or null where he has none. */
export function showing(es: EncSim, uid: number): string | null {
  const e = enemyByUid(es, uid as EnemyUid);
  return e === null || e.intent === null ? null : (enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action)?.name ?? null);
}

/**
 * The tricks of the line: the cards that put a symbol there. A plain card is none, nor one done so often that no symbol of it is
 * left, nor one that was refused. Regression (2026-12-25): that last was still one of the Plaza's six, with a 0 on it.
 */
export const tricksOf = (s: LineState): readonly LineCard[] => s.cards.filter((c) => barSize(c.put) > 0);
/** Why a card of her hand is none of the tricks a place counts, for a place that counts every trick alike (`SpotRow` `skips`). */
export function noTrick(_: SpotAt, card: LineCard): string | null {
  return barSize(card.put) > 0 ? null : card.plain ? "A plain card is no trick: it doesn't count here." : "Nothing is left of its symbols, so it's no trick: it doesn't count here.";
}

/** Whether the run is at Hard, whose numbers the design's are. */
export const isHard = (es: EncSim): boolean => es.run.difficulty === "hard";

/** Whether he is one of the case's own who has stepped into the room she cleared (core `arrivalOrigin`: `w0s0`), and not somebody a move called; and whether he is only just in. */
export const stepped = (es: EncSim, uid: number): boolean => /^w\d+s/.test(enemyByUid(es, uid as EnemyUid)?.origin ?? "");
export const justIn = (es: EncSim, uid: number): boolean => enemyByUid(es, uid as EnemyUid)?.justIn === true;

// ---- who is there -------------------------------------------------------------------------------------------------------

/** The spot's own people standing, by uid, left to right: a Bailiff who has come for a debt is none of theirs. */
export function theirs(es: EncSim): number[] {
  const debts = new Set(bailiffsStanding(es).map((b) => b.uid));
  return es.enc.enemies.filter((e) => e.hp > 0 && !debts.has(e.uid as number)).map((e) => e.uid as number);
}

/** What stands on one the place's rule passes over: the page has him stand clear of the others for it, with the place's thing struck out over him (client/table.tsx). */
export const NO_PART = "no_part";

/** Whether an end of the turn leaves one of them down: a landing fells him, and he does not get up again (everybody does once under Encore). */
export const leavesDown = (end: SpotEnd, uid: number): boolean => end.t !== "ride" && end.landing.fells.includes(uid) && !end.landing.up.includes(uid);
/** Those of them left standing by an end of the turn, left to right. */
export const leftUp = (es: EncSim, end: SpotEnd): number[] => theirs(es).filter((uid) => !leavesDown(end, uid));

/** Whether an end of the turn leaves nobody standing at all, a Bailiff no more than one of them. */
export const nobodyUp = (es: EncSim, end: SpotEnd): boolean => es.enc.enemies.every((e) => e.hp <= 0 || leavesDown(end, e.uid));

/** Those of them of one kind, left to right. */
export const kindOf = (es: EncSim, k: FoeKey): number[] => theirs(es).filter((uid) => enemyByUid(es, uid as EnemyUid)!.enemy === foe(k));

/** Only so many of each wave still to come do. */
export function onlyCome(es: EncSim, n: number): void {
  if (n <= 0) callOff(es);
  else for (const w of es.enc.waves) if (w.came === 0) w.brings = Array.from({ length: n }, (_, i) => i);
}

/** How many lots are still to come, and whether a landing leaves nobody up before them, a debt's Bailiff counted. */
export const lotsLeft = (es: EncSim): number => es.enc.waves.filter((w) => w.came === 0).length;
/**
 * Whether nobody is to come after these. Whoever a landing keeps out is called off before its blow, or the room it clears would let them in; to the
 * place they are still to come until it is over. Regression (dealt, 2026-12-28): at Same as his LAND said that it fells all three and ends the
 * fight, kept the next one out, and hit nobody, since the one in front was the last by then.
 */
export const isLastLot = (es: EncSim): boolean => lotsLeft(es) === 0 && !keepsOut;
let keepsOut = false;
export function keepingOut<T>({ door }: Landing, deals: () => T): T {
  const before = keepsOut;
  keepsOut = (door?.shuts ?? 0) > 0;
  try {
    return deals();
  } finally {
    keepsOut = before;
  }
}
export const empties = (es: EncSim, landing: Landing): boolean => landing.up.length === 0 && es.enc.enemies.every((e) => e.hp <= 0 || landing.fells.includes(e.uid as number));

/** How many there are in the next lot. */
export function comeNext(es: EncSim): number {
  const i = es.enc.waves.findIndex((w) => w.came === 0);
  return i < 0 ? 0 : (es.enc.waves[i]!.brings?.length ?? caseDef(es.game.content, es.enc.caseId).waves[i]!.enemies.length);
}

/** One more of theirs comes in before her next turn, at `at` in the row, and does nothing else this turn. */
export function stepsIn(es: EncSim, k: FoeKey, at?: number): number {
  const id = foe(k);
  return addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, ...(at === undefined ? {} : { at }) }) as number;
}

/** One of them walks off. */
export const goes = (es: EncSim, uid: number): void => void defeatEnemies(es, [uid as EnemyUid], "fled");

/** The next `n` lots don't come, all of them unless told: each counts as one that has. */
export function callOff(es: EncSim, n = Infinity): void {
  for (const w of es.enc.waves.filter((x) => x.came === 0).slice(0, n)) w.came = 1;
}

/** The fight as it is for whoever steps in after a landing that keeps the first of them out (`Landing.door`): to be read and not changed. */
export function pastShut(es: EncSim, landing: Landing | null): EncSim {
  const shuts = landing?.door?.shuts ?? 0;
  if (shuts === 0) return es;
  const past = { ...es, enc: { ...es.enc, waves: es.enc.waves.map((w) => ({ ...w })) } };
  callOff(past, shuts);
  return past;
}

/** The fight is over there and then: whoever was coming doesn't, and everybody left walks off. */
export function walkOff(es: EncSim): void {
  callOff(es);
  defeatEnemies(es, es.enc.enemies.map((e) => e.uid), "fled");
}

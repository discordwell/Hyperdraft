// The fight. Whoever he hands so much work that their week is full works for him, at once, with the very thing they were doing to
// him. Two rows of people, one set of rules: side 0 is his, side 1 the building's. A state is plain JSON, and `step` never
// changes the one it is given. What happened comes as events, in order, for the page to play (stage.tsx).
//
// Ported from the toy that was picked, to the number, and held to it by test/fight.test.ts.

import type { CardInDeck, Rules } from "../../../packages/run/src/index.ts";
import { words } from "../content/words.ts";
import type { FightVerb, Stands, Work } from "./cards.ts";
import { CARDS, LATE_NIGHT, NOTHING, dropOn, stays } from "./cards.ts";
import { FOLLOW, LETTER, MANY, atTheEnds, introduces, sitsApart } from "./act4.ts";
import { halfWeek } from "./act3.ts";
import { type Hands, JOBS } from "./jobs.ts";
import { bridged, larger } from "./act4b.ts";
import { type Asked, questionOf } from "./survey.ts";
import { TUNE, dayOff, hardBy, higherIn, joinRules, longAs, seatsOf, starters, whoOf } from "./joins.ts";
import type { Building, Does, Person } from "./people.ts";
import { AGAIN, ALONE_HANDS, BOSS_HANDS, BUILDINGS, DUE, EMAILS, GIVES, ME, OPENS, PEOPLE, SHRUGS, bearing, bossWeek, howMany, isOwner, isSeveral, numberOf, readWho, MONEY_LASTS, grown } from "./people.ts";
export { DUE, OPENS } from "./people.ts";

/** Desks in his row, places in the room, rounds in a night, the highest step, and the most jobs a turn does before it is over. */
export const DESKS = 10, PLACES = 6, NIGHT = 12, TOP = 5;
/** How many cards a hand holds that nothing is taken out of in the evening. */
const HELD = 10;
const MOST_WORKS = 3000;
/** What Doug's own work costs him for each step he is on. */
export const TIRED = 1;
/**
 * What it costs to relocate somebody: to any place in their own row, however far. The owner, 2026-12-29: "I'd like the option to spend
 * energy to relocate people." In the room too, for one order rules both rows; whoever sits at the top there stays where he is.
 */
export const MOVING = 1;
/** What a gift is made of. */
const GIFT = { energy: 3, cards: 2 } as const;
/**
 * From this day on everybody in the room goes up a step each morning, past the highest too, and whoever has only helped the others
 * hands him an hour a step besides. Taking one's time is never charged for (the owner); they grow. Without it a player's row and
 * a room that could only shrug stood there for good (day 2,910; 2026-12-27).
 */
export const LATE = 10;
export const isLate = (f: Pick<Fight, "day" | "rules">): boolean => f.day >= (f.rules["late"] ?? Infinity);
/** A fight that began with the bosses and the nights of 30 December 2026 has at least this much under `on`; one that was saved before goes on by the rules it began with. */
const BITES = 2, SEES = 3;
export const bites = (f: Pick<Fight, "rules">): boolean => (f.rules["on"] ?? 0) >= BITES;
/** How many weeks whoever fails has in all, and whom he starts again with. */
const WEEKS = 3, TEAM = ["intern", "banker", "lawyer", "poster", "hustles", "consultant", "growth"] as const;

export type Side = 0 | 1;
export type Man = {
  readonly id: number; readonly who: string;
  step: number;
  /** The hours still free in their week, and all of them. */
  free: number; week: number;
  cans: number; asleep: boolean;
  /** Who works whenever this one does. */
  rivals: number[];
  /** The day on which they sat down in his row; absent: they have been there from the first one on. */
  since?: number;
  /** How many of them stand on this place, or share this seat; absent: one. Their week is that of the first of them (act4.ts). */
  many?: number;
  /** The day on which they last did what they do once a day, what a Rocket Scientist counts, and whether the two Departments have found out about each other (act4.ts). */
  did?: number; count?: number; met?: true;
  /** How often he has come back (act4.ts). */
  returned?: number;
  /** They have worked a double shift today, and sleep all of tomorrow (act2.ts). */
  shift?: true;
  /** For how many days there is money left, today counted. */
  money?: number;
  /** What of today's hours they have taken upon themselves for him (act2.ts). */
  took?: number;
  /** On their way home: they give up no seat a second time. */
  going?: true;
  /** Whoever sits at the top of the building: how many weeks come after this one, and whether this one is full. */
  top?: true; more: number; full: boolean;
  /** The card they came by, where his people are cards (joins.ts). */
  readonly card?: string;
  /** For whoever grows by themselves (act3.ts): how often they have, and how many days of their week were full this morning. */
  grown?: number; marks?: number;
  /** What they hand over is so many times as much (act4b.ts, whoever is watered); and what they have handed over the last time they worked, where somebody agrees with it. */
  times?: number; gave?: number;
  /** What `times` was yesterday, on a morning on which it has grown: the page crosses the old number out. */
  before?: number;
  /** They have heard all about the bridge, from the one up there who can talk about nothing else (act4b.ts). */
  heard?: true;
  /** Since this day they talk about one bridge, besides what they do (act4b.ts). */
  talks?: number;
};
/**
 * Something that comes on a day of its own: so many hours by somebody, from his row (`side` 0) or to him. `on`: and every evening after that. `bare`: no shrug helps.
 * If whoever it comes from leaves, it is off, but for `keeps`.
 */
export type Due = { readonly day: number; readonly side: Side; readonly by: number; readonly n: number; readonly on?: true; readonly bare?: true; readonly keeps?: true };
export type Table = { emails: number; calls: number; push: number; shrug: number };
export type Fight = {
  rng: number;
  /** The building, by the name of its group. */
  readonly group: string;
  readonly rules: Rules;
  /** Every card of the deck; the piles below hold them by their `uid`. */
  readonly cards: readonly CardInDeck[];
  day: number;
  patience: number; readonly most: number;
  energy: number;
  over: "won" | "lost" | null;
  /** It was won a day early: whoever sat at the top saw tomorrow evening coming (`certain`). */
  early?: true;
  /** The last id given to somebody: he has the first, those who came along the next ones. */
  ids: number;
  /** How many came along. */
  readonly along: number;
  /** What each of them has cost him in patience as it began, by id; absent where they cost nothing. */
  readonly bore?: Readonly<Record<number, number>>;
  /** Jobs done on his side this turn. */
  works: number;
  /** The round of the night, while The Red-Eye is out and one is played. */
  round?: number;
  /** While a night lasts: who has paid for this round with a can. */
  paid?: number[];
  /** Somebody is at work because of a call, and whatever comes of it makes no new ones (`called`). */
  called?: true;
  /** The turn is ending: his row is at it, or theirs. */
  evening?: true;
  /** Who has joined in this round, or since the last thing he did, with FOMO out. */
  joined?: readonly number[];
  /** The last cards he has played today, while Same Time Tomorrow is out. */
  last?: readonly string[];
  /** How often he has relocated somebody by hand today; absent until he does. */
  moved?: number;
  /** Hours his side has handed over since the morning, or since he ended the turn, and the most there were in one go: what the button says, what a night counts, and what the last page tells. */
  handed?: number; biggest?: number;
  crew: Man[]; room: Man[];
  /** Upstairs, in the order they come down. */
  lift: Man[];
  /** Whom his row hands its hours to: the first of these. */
  aim: number[];
  desk: [Table, Table];
  hand: string[]; draw: string[]; used: string[];
  /** The cards that stay, and what they do together. */
  stays: string[]; stands: Stands;
  /** Until the evening is over: so many emails for each hour that is shrugged off, and so many hours that get past his shrugs for each email that goes. How many have signed since the morning; and by how much the long thread of the run has grown in this fight. Each absent until there is one. */
  answers?: number; screens?: number; signed?: number; thread?: number;
  /** While an URGENT is played: whose it is, and how many hours he has handed over by it. */
  urgent?: { by: number; hours: number };
  /** Nobody sleeps tomorrow. */
  alarm: boolean;
  /** Cards fewer tomorrow morning. */
  fewer: number;
  /** The cards of his people who came up as the fight began: today they are set down for nothing (joins.ts). */
  free?: readonly string[];
  /** So many more of his people he may still set down for nothing today: those who start (joins.ts `starters`). */
  gratis?: number;
  /** Who will have the day off after this fight, as far as they can be spared (joins.ts `dayOff`): whom he has set down so, and where whoever works rests (`allRest`) everybody he sets down. And who has it today. */
  started?: readonly string[]; resting?: readonly string[];
  /** The hours each of his people has handed over in this fight, by their card: whoever did the most is the first to have the day off after it (joins.ts `dayOff`). Absent until somebody has. */
  did?: Readonly<Record<string, number>>;
  /** Doug sits, and does not work. */
  sits: boolean;
  /** The day whoever sits at the top came down; 0, still upstairs. */
  came: number;
  /** Who signed today. */
  today: number[];
  /** Who is at the door again tomorrow morning, and on which side (act2.ts). */
  door?: readonly { readonly side: Side; readonly who: string; readonly step: number; readonly week: number; readonly card?: string }[];
  /** A Peer Reviewer has sent back the first card of today already (act2.ts). */
  sent?: true;
  /** Who left his row last, and who the room, by who they are. */
  left?: readonly [string | null, string | null];
  /** What is due, day by day, on both sides. */
  later?: readonly Due[];
  /** What he is asked this morning, and which questions there were in this fight. */
  asks?: readonly Asked[]; asked?: readonly string[];
  /** How many hours that come at his row today, and at the room, are put off until tomorrow. */
  off?: readonly [number, number];
  /** How often everything has grown in this fight, on both sides (act4b.ts `larger`). */
  grew?: number;
  /** The day on which The One-Thing Man has said no (act4.ts): of whoever hands over the most that day nothing counts. `heaps`: what each of his has handed over since he said it, by id. */
  no?: number; heaps?: Readonly<Record<number, number>>;
  /** What each of his has handed over since the morning, by id, and how often each has worked: kept only where somebody up there goes by it (jobs.ts `counts`). */
  tally?: Readonly<Record<number, readonly [hours: number, works: number]>>;
  /**
   * As this day began somebody up there was there to put off until tomorrow what any one person of his hands over past so many hours (jobs.ts `most`). It holds all day: in the great night of a second day a Press Secretary
   * was the first to sign, and had put off nothing (the three players of 31 December 2026, played again key by key).
   */
  mark?: number;
  /** How many hours a Head of No has said no to since the morning (act4.ts). */
  nos?: number;
  /** Who of his does nothing this evening, because a crowd up there follows them around (act4.ts). */
  shown?: number;
  /** The last morning on which his row was turned round (act3.ts). */
  turned?: number;
  /** What this evening has cost him that no shrug helps against, while his own row is at it: it stays paid where the evening wins. */
  bare?: number;
  /** The last day on which another week of whoever sits at the top has begun, or he has come back. */
  begun?: number;
  /** What everything was worth yesterday, on a morning on which it has grown. */
  before?: number;
  /** How often everybody works this evening, where somebody has decided it: not at all, or twice. */
  tonight?: 0 | 2;
  /** Who signed and found no seat, or was sent home: they may go onto his list all the same. */
  noDesk: string[];
  /** Who has gone home since the fight began, as long as The Man Who Came Back may still bring them back with him (`remembers`). Absent until somebody has. */
  gone?: readonly { readonly who: string; readonly step: number; readonly week: number; readonly many: number }[];
  /** The night bus is outside: whether she can still lean on the horn, and whether she did today. Null where she is not here. */
  horn: { left: boolean; now: boolean } | null;
  /** Only on a copy that looks at tomorrow evening (`certain`), and on whoever thinks ahead by himself (players/think.ts): whether something in it fell by lot. */
  peeks?: { lot: boolean };
};

export type Ev =
  | { readonly t: "morning"; readonly day: number }
  /** He has pressed one of the two buttons: his row is about to work. */
  | { readonly t: "evening" }
  | { readonly t: "draw"; readonly uid: string }
  | { readonly t: "card"; readonly uid: string; readonly a: number | null }
  | { readonly t: "stays"; readonly uid: string }
  /** Somebody works; `why`: who set them off, 0 where nobody did. */
  | { readonly t: "work"; readonly side: Side; readonly id: number; readonly why: number }
  /** `by` 0: a card. `at` 0: Doug's patience. `held`: what a shrug took. */
  | { readonly t: "strike"; readonly side: Side; readonly by: number; readonly at: number; readonly n: number; readonly held: number; readonly left: number; /** By the answer the gnome has given. */ readonly gnome?: true }
  | { readonly t: "make"; readonly side: Side; readonly by: number; readonly what: keyof Table; readonly n: number }
  /** So many of the hours that somebody hands over right after this come of what lies on their table: what a push adds, or what they make of the paper or of the shrugs. */
  | { readonly t: "plus"; readonly side: Side; readonly by: number; readonly what: "push" | "emails" | "shrug"; readonly n: number }
  /** So many phones are picked up, one at a time, each right before the job it is worth. `stays`: with Please Hold out they ring on. */
  | { readonly t: "picks"; readonly side: Side; readonly by: number; readonly n: number; readonly stays?: true }
  | { readonly t: "tired"; readonly n: number; readonly left: number }
  | { readonly t: "cans"; readonly side: Side; readonly by: number; readonly n: number }
  | { readonly t: "pay" | "sleep" | "signs" | "home"; readonly id: number }
  | { readonly t: "step"; readonly id: number; readonly step: number }
  | { readonly t: "pair"; readonly a: number; readonly b: number }
  | { readonly t: "sits"; readonly on: boolean }
  | { readonly t: "aim"; readonly id: number }
  /** Somebody takes another place in their row: the `to`th from the left, once they have got up. */
  | { readonly t: "seat"; readonly id: number; readonly to: number }
  /** His whole row sits the other way round: who sits where now, from the left. */
  | { readonly t: "turned"; readonly row: readonly number[] }
  /** Somebody of his does nothing this evening, because `by` keeps them: a crowd that follows them around, or whoever talks about a bridge. And whoever is up all night as a guest, and sleeps tomorrow. */
  | { readonly t: "kept" | "guest"; readonly id: number; readonly by: number }
  /** Somebody of his has worked once more than whoever is up there allows, and what it costs comes right after this. */
  | { readonly t: "fine"; readonly id: number; readonly by: number }
  /** A copy of whoever is highest in his row: the copy, and by whom. It stands in the room, or waits upstairs where there is no place. */
  | { readonly t: "copied"; readonly id: number; readonly by: number }
  | { readonly t: "horn" }
  /** So many hours of somebody, or of a card (`by` 0), do not count before tomorrow. */
  | { readonly t: "off"; readonly side: Side; readonly by: number; readonly n: number; /** It is what one person did past the mark (`mostOfOne`). */ readonly past?: true }
  /** He has answered a question, or the gnome has. */
  | { readonly t: "answer"; readonly id: number; readonly q: string; /** How far it goes: the numbers in its words. */ readonly k: number; readonly a: 0 | 1; readonly gnome?: true }
  /** His patience was gone, and somebody goes home in his place: what he is left with. */
  | { readonly t: "chute"; readonly id: number; readonly left: number }
  /** Somebody comes into the room, down from upstairs or, with `man`, from outside. */
  | { readonly t: "arrive"; readonly id: number; /** As they come down: whoever a Recruiter has found upstairs may have come and signed within one evening, and stands in neither row before or after it. */ readonly man: Man; readonly top?: true }
  /** Somebody sits down in his row: out of the room, or in from the street. */
  | { readonly t: "join"; readonly man: Man; readonly from: "room" | "street"; /** The place they take, where it is not the last. */ readonly to?: number; /** Who goes home for them, and has stood up already. */ readonly out?: readonly number[] }
  /** Whoever sits at the top: the week is full; he fails and begins the next; it is longer; it is half free again. `early`: it would be tomorrow evening, without a card and whatever came, and he signs tonight (`certain`). */
  | { readonly t: "full"; readonly id: number; readonly early?: true }
  /** They have done enough for today, and go home until the morning (jobs.ts `daily`). */
  | { readonly t: "done"; readonly id: number }
  | { readonly t: "anew"; readonly id: number; readonly more: number; readonly step: number; readonly free: number; readonly week: number }
  /** So many are on that place now. `signs`: one of them has signed, and the next has so many free hours. */
  | { readonly t: "many"; readonly side: Side; readonly id: number; readonly many: number; readonly signs?: true; readonly free?: number; /** Who came down from upstairs to stand with them. */ readonly from?: number }
  /** Whoever was let go is back: so many have signed for him. */
  | { readonly t: "letter"; readonly id: number; readonly names: number; readonly free: number; readonly step: number; readonly nth: number; /** Who has come back with him. */ readonly with?: readonly Man[] }
  /** His money is gone: he closes, and starts something new. */
  | { readonly t: "closes"; readonly id: number; readonly free: number; readonly step: number }
  /** A card comes back to his hand, or somebody's work to them, and has done nothing. */
  | { readonly t: "back"; readonly uid: string }
  | { readonly t: "returned"; readonly id: number }
  /** The One-Thing Man says no: of what has just been handed over so many hours do not count, for this one has handed over the most today. */
  | { readonly t: "no"; readonly id: number; readonly n: number }
  | { readonly t: "reopen"; readonly id: number; readonly free: number; readonly week: number; readonly step: number; readonly more: number }
  | { readonly t: "poach"; readonly man: Man }
  | { readonly t: "gift" | "night" | "theirs" }
  | { readonly t: "round"; readonly r: number };
export type Log = Ev[] | null;

// ---------------------------------------------------------------------------
// Small things.

export const personOf = (m: Pick<Man, "who">): Person => PEOPLE[m.who]!;
export const buildingOf = (f: Pick<Fight, "group">): Building => BUILDINGS[f.group]!;
export const cardOf = (f: Pick<Fight, "cards">, uid: string): CardInDeck => f.cards.find((c) => c.uid === uid)!;
const oddOf = (m: Pick<Man, "who">) => PEOPLE[m.who]!.odd;
const topId = (f: Pick<Fight, "group">): string => readWho(buildingOf(f).top[0])[0];

function rnd(f: Fight): number {
  f.rng = (f.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(f.rng ^ (f.rng >>> 15), 1 | f.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle<T>(f: Fight, of: T[]): T[] {
  for (let i = of.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(f) * (i + 1)), x = of[i]!;
    of[i] = of[j]!;
    of[j] = x;
  }
  return of;
}
const table = (): Table => ({ emails: 0, calls: 0, push: 0, shrug: 0 });
/** `weeks`: how many times as long their week is as usual. */
function man(f: Fight, who: string, step: number, weeks: number): Man {
  const week = Math.round(PEOPLE[who]!.week * weeks);
  return { id: ++f.ids, who, step, free: week, week, cans: 0, asleep: false, rivals: [], more: 0, full: false };
}
/** How many of them there are on somebody's place, and all the hours that are free there. */
export const manyOf = (m: Pick<Man, "many">): number => m.many ?? 1;
export const freeOf = (m: Pick<Man, "who" | "many" | "free" | "week" | "more">): number => m.free + (manyOf(m) - 1) * m.week + weeksAfter(m);
/** The hours of the weeks that come after this one: as long as this one each, or each twice as long as the one before (jobs.ts `doubles`). */
export const weeksAfter = (m: Pick<Man, "who" | "week" | "more">): number => m.week * (JOBS[PEOPLE[m.who]!.does]?.doubles === true ? 2 ** (m.more + 1) - 2 : m.more);
const copy = (m: Man): Man => ({ ...m, rivals: m.rivals.length > 0 ? m.rivals.slice() : [] });
/** What is changed in a step is copied, and what never is (the cards, the numbers) is shared. */
export const clone = (f: Fight): Fight => ({
  ...f, crew: f.crew.map(copy), room: f.room.map(copy), lift: f.lift.map(copy), aim: f.aim.slice(), desk: [{ ...f.desk[0] }, { ...f.desk[1] }],
  hand: f.hand.slice(), draw: f.draw.slice(), used: f.used.slice(), stays: f.stays.slice(), stands: { ...f.stands }, today: f.today.slice(), noDesk: [...(f.noDesk ?? [])], horn: f.horn === null ? null : { ...f.horn },
});

// ---------------------------------------------------------------------------
// Coming and going.

/** How many the room holds of the others: the places of whoever sits at the top are kept free until he is there. */
const places = (f: Fight): number => PLACES - (buildingOf(f).top[1] > 0 && f.came === 0 ? (PEOPLE[topId(f)]!.odd === "opens" ? 2 : 1) : 0);
const enter = (f: Fight, m: Man, ev: Log): void => {
  if (stands(f, f.room, m, 1, ev)) return;
  f.room.push(m);
  introduces(f.room);
  f.aim.push(m.id);
  ev?.push({ t: "arrive", id: m.id, man: { ...m } });
  lineUp(f);
  bars(f, ev);
};
/** So many more on somebody's place. */
function gains(f: Fight, m: Man, n: number, ev: Log): void {
  if (n <= 0 || manyOf(m) >= MANY) return;
  m.many = Math.min(MANY, manyOf(m) + n);
  ev?.push({ t: "many", side: f.crew.includes(m) ? 0 : 1, id: m.id, many: m.many });
}
/** Whoever comes in numbers stands with those of their kind who are there already, and takes no place of their own. */
function stands(f: Fight, row: readonly Man[], m: Man, side: Side, ev: Log): boolean {
  const q = isSeveral(m.who) ? row.find((x) => x.who === m.who && x.going !== true && x.top !== true) : undefined;
  if (q === undefined) return false;
  q.many = Math.min(MANY, manyOf(q) + manyOf(m));
  ev?.push({ t: "many", side, id: q.id, many: q.many, from: m.id });
  return true;
}
/** Those of a kind that comes in numbers who sit in his row. */
const theirKind = (f: Pick<Fight, "crew">, who: string): Man | undefined => (isSeveral(who) ? f.crew.find((q) => q.who === who && q.going !== true) : undefined);
/** Whether whoever works in this fight at all has the day off in the next one, and not only those who start it: on Hard from the third act on (joins.ts `hard`). */
export const allRest = (f: Pick<Fight, "rules" | "group">): boolean => hardBy(f.rules, buildingOf(f).act).rest;
/** The cans more that everybody has on the first day, with the Dish Gloves on: whoever sits down that day too. They came with the morning, before anybody but Doug sat there, and five players said that he alone had one (31 December 2026). */
export const firstCans = (f: Pick<Fight, "day" | "rules">): number => (f.day === 1 ? (f.rules["cans"] ?? 0) : 0);
/** Who has the day off and lies grey among those he chooses from: as long as they are in the pile. Folding Chairs had drawn two of them, and each lay in the hand twice (a run on the page, 2026-12-30). */
export const offToday = (f: Pick<Fight, "gratis" | "resting" | "draw">): readonly string[] => ((f.gratis ?? 0) > 0 ? (f.resting ?? []).filter((uid) => f.draw.includes(uid)) : []);
/**
 * Who started this fight, or on Hard from the third act on who has worked in it, in the order in which they have the day off where not all of them can be spared (joins.ts `dayOff`): whoever did the most hours first, and after all others those who
 * have it today. Else the best of three people never started a fight again: a real list built on one of them, played on from act 3 and from act 4, lost six times of six. Where all can be spared it changes nothing: a rule that nobody has it
 * twice in a row, for a crowd too, had whoever knows the game win 39 of 70 on Hard where it had been 31 (31 December 2026).
 */
export const mostFirst = (f: Pick<Fight, "started" | "did" | "resting">): readonly string[] => ((again, hours) => [...(f.started ?? [])].sort((a, b) => again(a) - again(b) || hours(b) - hours(a)))((uid: string) => Number(f.resting?.includes(uid) === true), (uid: string) => f.did?.[uid] ?? 0);
/** The last building of all: nobody comes along any more after it. */
export const theLast = (f: Pick<Fight, "group">): boolean => ((b) => b.act === ACTS && b.rank === "boss")(BUILDINGS[f.group]!);
const ACTS = Math.max(...Object.values(BUILDINGS).map((b) => b.act));
/** The first letter for The Man Who Came Back is signed by everybody, his own people too: whoever knows the game took the others first and never saw him come back, and a crowd in his row was only a gift. */
export const yoursSign = (f: Pick<Fight, "room" | "lift">): boolean => [...f.room, ...f.lift].some((m) => m.top === true && oddOf(m) === "returns" && m.returned === undefined);
/** How many names there would be under a letter: everybody up there but whoever sits at the top, and his own people where they sign. */
export const names = (f: Pick<Fight, "room" | "lift" | "crew">): number => [...f.room, ...f.lift, ...(yoursSign(f) ? f.crew.filter((m) => m.who !== ME) : [])].reduce((n, m) => n + (m.top === true ? 0 : manyOf(m)), 0);
export { LETTER } from "./act4.ts";
/** Whoever nobody gets past, if there is one in the room (act2.ts). */
/** What somebody's job does besides being done, now. */
const jobNow = (m: Pick<Man, "who">) => JOBS[PEOPLE[m.who]!.does];
export const gateOf = (f: Pick<Fight, "room">): Man | null => f.room.find((m) => jobNow(m)?.gate === true && !m.full) ?? null;
/** And they go first. */
function bars(f: Fight, ev: Log): void {
  const m = gateOf(f);
  if (m === null || f.aim.length === 0 || jobNow(f.room.find((q) => q.id === f.aim[0])!)?.gate === true) return;
  f.aim = inOrder(f, m.id);
  ev?.push({ t: "aim", id: m.id });
}
/** The next one comes down; `top`: whoever sits at the top, on his day, and else nobody of that kind while others are left. */
function arrive(f: Fight, ev: Log, top = false): void {
  if (f.lift.length === 0) return;
  const i = f.lift.findIndex((p) => (p.top === true) === top), [m] = f.lift.splice(i < 0 ? 0 : i, 1) as [Man];
  if (m.top !== true && stands(f, f.room, m, 1, ev)) return;
  f.room.push(m);
  introduces(f.room);
  f.aim.push(m.id);
  ev?.push({ t: "arrive", id: m.id, man: { ...m }, ...(m.top === true ? { top: true } : {}) });
  lineUp(f);
  bars(f, ev);
  if (m.top !== true || f.came > 0) return;
  f.came = f.day;
  if (oddOf(m) === "fails") m.money = MONEY_LASTS;
  if (oddOf(m) === "opens") open(f, m, ev);
}
/** Another one of himself, if there is a place in the room. */
function open(f: Fight, m: Man, ev: Log): void {
  if (f.room.length >= PLACES) return;
  const q = man(f, m.who, m.step, 1);
  q.free = q.week = m.week;
  q.top = true;
  enter(f, q, ev);
}
/** Who comes in with the next week of whoever sits at the top, where the building says it (people.ts `brings`): on Regular the first half of them. */
export function comeWith(f: Pick<Fight, "group" | "rules">, m: Pick<Man, "more">, /** So many weeks from now. */ on = 1): readonly string[] | undefined {
  const B = buildingOf(f), some = B.brings?.[(B.again ?? 0) - m.more + on - 1];
  return some === undefined || (f.rules["foeHits"] ?? 1) > 1 ? some : some.slice(0, Math.ceil(some.length / 2));
}
function crew(f: Fight, some: readonly string[], ev: Log): void {
  for (const who of some) if (f.room.length < PLACES) enter(f, man(f, ...readWho(who), buildingOf(f).weeks[1] ?? 1), ev);
}
/**
 * The evening on which a week of the Worried Builder is full the crew of the next one comes in, and begins at once. When they came in the morning whoever had a row by then had them all sign before one of them had worked, and
 * his growth was a wait of two days (counted 30 December 2026: from the third evening on he took nothing in half of the fights). What it will cost stands on the button, and he may leave the week open for a day.
 */
function crews(f: Fight, ev: Log): void {
  for (const m of f.room.slice()) if (wentHome(m)) crew(f, comeWith(f, m) ?? [], ev);
}
/** Whom somebody who failed starts again with. */
function team(f: Fight, m: Man, ev: Log): void {
  const some = comeWith(f, m, 0);
  // The crew of a builder is there since last evening (`crews`).
  if (some !== undefined) return JOBS[PEOPLE[m.who]!.does]?.daily === true ? undefined : crew(f, some, ev);
  if (f.peeks !== undefined) f.peeks.lot = true;
  for (let i = 0; i < 2 && f.room.length < PLACES; i++) enter(f, man(f, TEAM[Math.floor(rnd(f) * TEAM.length)]!, m.step, buildingOf(f).weeks[1] ?? 1), ev);
}
/** Whether anybody who sits at the top still has a free hour. */
const holdsOut = (f: Fight): boolean => f.room.some((p) => p.top === true && (!p.full || (oddOf(p) === "returns" && names(f) > 0))) || f.lift.some((p) => p.top === true);

/** `b` outdoes nobody any more. */
function alone(f: Fight, b: number): void {
  for (const q of [...f.crew, ...f.room]) {
    const i = q.rivals.indexOf(b);
    if (i >= 0) q.rivals.splice(i, 1);
  }
}
function leave(f: Fight, m: Man, ev: Log): void {
  const at = f.crew.indexOf(m);
  f.crew.splice(at, 1);
  introduces(f.crew);
  alone(f, m.id);
  hasLeft(f, 0, m, at, ev);
}
/** Somebody is gone from their row for good, and those who care about it do what they do about it. */
function hasLeft(f: Fight, side: Side, m: Man, at: number, ev: Log): void {
  f.left = side === 0 ? [m.who, f.left?.[1] ?? null] : [f.left?.[0] ?? null, m.who];
  if (f.later !== undefined) f.later = f.later.filter((d) => d.by !== m.id || d.keeps === true).map((d) => (d.by === m.id ? { ...d, by: 0 } : d));
  if (f.asks !== undefined) f.asks = f.asks.filter((x) => x.by !== m.id);
  if (side === 1) alone(f, m.id);
  for (const q of atWork(f, side)) if (f.over === null) jobNow(q)?.leaves?.(handsFor(f, side, q, ev), m, at);
}
/** Whether somebody is back the next morning, and then they are noted for it. */
function comesBack(f: Fight, side: Side, m: Man): boolean {
  if (JOBS[PEOPLE[m.who]!.does]?.back !== true) return false;
  f.door = [...(f.door ?? []), { side, who: m.who, step: m.step, week: m.week, ...(side === 0 && m.card !== undefined ? { card: m.card } : {}) }];
  return true;
}
/** The morning after they are at the door: in the room if there is a place, and in his row if there is a seat, and else their card is among the others again. */
function knock(f: Fight, ev: Log): void {
  const some = f.door ?? [];
  if (some.length === 0) return;
  f.door = [];
  for (const { side, who, step, week, card } of some) {
    const m: Man = { ...man(f, who, step, 1), free: week, week, ...(card === undefined ? {} : { card }) };
    if (side === 1) {
      if (f.room.length < places(f)) enter(f, m, ev);
    } else if (hasSeat(f, who)) {
      m.since = f.day;
      f.crew.push(m);
      ev?.push({ t: "join", man: { ...m, rivals: [] }, from: "street" });
    } else if (card !== undefined) f.used.push(card);
  }
}
/** Everybody of a side who is at it, as they are now: of those upstairs the boss may be. */
const atWork = (f: Fight, side: Side): readonly Man[] => (side === 0 ? f.crew.slice() : [...f.room, ...f.lift.filter((m) => isAtIt(f, m))]);
/** How many seats of his row are free, and whether there are enough for somebody (joins.ts `seatsOf`: elsewhere everybody takes one). */
export const freeSeats = (f: Row): number => f.crew.reduce((n, m) => n - seatsOf(f, m.who), (f.rules["seats"] ?? DESKS) + (f.stands.chairs ?? 0));
export const hasSeat = (f: Row, who: string): boolean => theirKind(f, who) !== undefined || (freeSeats(f) >= seatsOf(f, who) && !isCrowded(f, who));
/** So many stand in his row at the most, whoever needs no seat among them: more of them a page does not show. */
const CROWD = 12;
const isCrowded = (f: Row, who: string): boolean => seatsOf(f, who) === 0 && f.crew.length >= CROWD;
type Row = Pick<Fight, "crew" | "rules" | "stands">;
/** For how many a row is laid out on the page: in his the empty seats are places too, so that nobody goes aside when somebody sits down, and whoever stands there only for a moment has none. */
export const laidFor = (f: Row & Pick<Fight, "room">, side: Side): number => (side === 1 ? f.room.length : ((crew) => crew.length + (inTrial(f) ? Math.max(0, freeSeats({ ...f, crew })) : 0))(f.crew.filter((m) => m.going !== true)));
/** Whether his people are cards of his list, and the row has the seats of joins.ts. */
export const inTrial = (f: Pick<Fight, "rules">): boolean => f.rules["people"] !== undefined;
/**
 * Whoever signed in this fight and goes home, by themselves or sent by him, comes back with The Man Who Came Back the first time. He had come back alone, to a row that had just emptied the room, and the fight was won before
 * a card was played: "it ended just as the trick got interesting" (a player on Hard, 2026-12-30). Whoever came by a card of his goes back to his list.
 */
function remembers(f: Fight, m: Man): void {
  const many = manyOf(m) - (m.card === undefined ? 0 : (PEOPLE[m.who]!.several ?? 1)), of = f.gone ?? [], same = isSeveral(m.who) ? of.find((q) => q.who === m.who) : undefined;
  if (!yoursSign(f) || many < 1) return;
  f.gone = same === undefined ? [...of, { who: m.who, step: m.step, week: m.week, many }] : of.map((q) => (q === same ? { ...q, many: q.many + many } : q));
}
/** Whether whoever goes home works before that: Exit Interview is out. */
export const lastWords = (f: Pick<Fight, "stands">): boolean => (f.stands.exit ?? 0) > 0 || (f.stands.farewell ?? 0) > 0;
/**
 * How often somebody of his works before they go home: so many times for each evening they have been through with him, and not at all on the day they came. It was five times for anybody, and three of six players sent
 * their whole row home by day, for 1,000 to 10,000 hours, before anybody up there had done a thing (31 December 2026); a fight that was saved then goes on so (`exit`).
 */
export const lastJobs = (f: Pick<Fight, "stands" | "day">, m: Pick<Man, "since">): number => (f.stands.exit ?? 0) + (f.stands.farewell ?? 0) * (f.day - (m.since ?? 1));
/** One of his goes home; whoever came by a card may come again by it. */
function goesHome(f: Fight, m: Man, ev: Log): void {
  remembers(f, m);
  m.going = true;
  const last = lastJobs(f, m);
  // Also whoever was asleep.
  if (last > 0) m.asleep = false;
  for (let i = last; i > 0; i--) work(f, 0, m, ev);
  leave(f, m, ev);
  const back = comesBack(f, 0, m);
  if (m.card !== undefined) (back || f.used.push(m.card));
  // Whoever signed in this fight may go onto his list after it, wherever they are by then: two players looked for somebody they had sent home (2026-12-30).
  else if (!back && m.id > f.along + 1 && !isOwner(m.who)) f.noDesk.push(m.who);
  ev?.push({ t: "home", id: m.id });
  // With whoever goes home the last name may go that would have stood under his letter: "As things are nobody would sign", said his note, and he came back with no hour free and 23 who had gone home (a player on Hard, 30 December 2026).
  if (f.over === null && f.room.some((p) => p.top === true && p.full && oddOf(p) === "returns") && !holdsOut(f)) f.over = "won";
}
/** The Interns who go home for somebody where the free seats are too few, the weakest first; null where even that is not enough. `out`: whom he sends home for them himself, before any Intern. */
export function makesRoom(f: Row, who: string, out?: Man): readonly Man[] | null {
  if (out === undefined && theirKind(f, who) !== undefined) return [];
  const lacks = seatsOf(f, who) - freeSeats(f) - (out === undefined ? 0 : seatsOf(f, out.who));
  if (out !== undefined) return ((more) => (more === null ? null : [out, ...more]))(lacks <= 0 ? [] : makesRoom({ ...f, crew: f.crew.filter((q) => q !== out) }, who));
  if (isCrowded(f, who)) return null;
  if (lacks <= 0) return [];
  const weak = who === "intern" ? [] : f.crew.filter((q) => q.who === "intern" && q.going !== true).sort((a, b) => a.step - b.step || a.cans - b.cans).slice(0, lacks);
  return weak.length < lacks ? null : weak;
}
/** Somebody takes the next desk. If all are taken, the weakest Intern makes room, or as many of them as it takes. */
function sit(f: Fight, m: Man, ev: Log, from: "room" | "street"): boolean {
  if (from === "room" && (f.stands.nepotism ?? 0) > 0) m.step = Math.max(m.step, highestStep(f) - 1 + f.stands.nepotism!);
  m.step = Math.min(TOP, m.step);
  // Whoever comes in numbers sits down with those who are there.
  const with_ = theirKind(f, m.who);
  if (with_ !== undefined) {
    gains(f, with_, manyOf(m), ev);
    if (!f.today.includes(with_.id)) f.today.push(with_.id);
    if (from === "room") for (let i = 0; i < f.stands.party && f.over === null; i++) work(f, 0, foremost(f), ev);
    return true;
  }
  const weak = makesRoom(f, m.who);
  if (weak === null) {
    // Whoever finds no seat does one thing for him, standing, and goes home (main, 2026-12-30: "or the best moment gets quieter"); with Exit Interview out as many as that says.
    if ((f.stands.exit ?? 0) > 0 || (from === "room" && inTrial(f))) {
      m.since = f.day;
      m.free = m.week;
      m.going = true;
      f.crew.push(m);
      ev?.push({ t: "join", man: { ...m, rivals: [] }, from });
      if ((f.stands.exit ?? 0) === 0) work(f, 0, m, ev);
      if (f.crew.includes(m)) goesHome(f, m, ev);
    } else {
      if (from === "room") (f.noDesk.push(m.who), remembers(f, m));
      ev?.push({ t: "home", id: m.id });
      hasLeft(f, 0, m, f.crew.length, ev);
    }
    return false;
  }
  // They sit down before the Intern goes who makes room for them, and the seat is taken. While he went first, a Dean had a Run Club Captain work for it, who brought another Intern onto that seat, who went for them in turn:
  // 802 of them in one night (30 December 2026).
  for (const q of weak) q.going = true;
  m.since = f.day;
  m.free = m.week;
  m.asleep = false;
  m.cans = f.stands.firstday + firstCans(f) + (from === "room" && f.today.length === 0 ? (f.rules["welcome"] ?? 0) : 0);
  m.rivals = [];
  const to = sitsApart(f.crew, m);
  f.crew.splice(to ?? f.crew.length, 0, m);
  introduces(f.crew);
  f.today.push(m.id);
  ev?.push({ t: "join", man: { ...m, rivals: [] }, from, ...(to === null ? {} : { to }), ...(weak.length > 0 ? { out: weak.map((q) => q.id) } : {}) });
  for (const q of weak) if (f.crew.includes(q)) goesHome(f, q, ev);
  if (f.over !== null || !f.crew.includes(m)) return false;
  if (f.stands.openplan > 0) pair(f, before(f, m), m, ev);
  if (from === "room") for (let i = 0; i < f.stands.party && f.over === null; i++) work(f, 0, foremost(f), ev);
  return true;
}
/** Whoever sits at the top has a full week, and something is still to come before that counts (Surveygirl's last questions). */
const holdsBack = (f: Fight, m: Man): boolean => m.top === true && (JOBS[PEOPLE[m.who]!.does]?.holds?.(f, m) === true || wentHome(m));
/** The Worried Builder has done a week today, and begins the next one in the morning: what is handed over until then goes to whoever else is in the room. He works that evening all the same. */
export const wentHome = (m: Pick<Man, "who" | "top" | "free" | "more">): boolean => m.top === true && m.free <= 0 && m.more > 0 && JOBS[PEOPLE[m.who]!.does]?.daily === true;
/** Whether nobody in the room has a free hour for what he hands over. */
const nobodyTakes = (f: Pick<Fight, "aim" | "room">): boolean => !f.aim.some((id) => (f.room.find((p) => p.id === id)?.free ?? 0) > 0);
/** The next week of whoever has more than one, and two new people come in with it. */
function nextWeek(f: Fight, m: Man, ev: Log): void {
  const { doubles } = JOBS[PEOPLE[m.who]!.does] ?? {};
  m.more--;
  f.begun = f.day;
  // Twice as large, and from the ground again: with what had grown until then END TURN alone filled the last week of whoever had come so far.
  if (doubles === true) ((m.week *= 2), (m.before ??= m.times ?? 1), (m.times = (m.times ?? 1) * 2), delete f.grew);
  m.free += m.week;
  if (JOBS[PEOPLE[m.who]!.does]?.daily !== true) up(f, m, 1, null);
  if (oddOf(m) === "fails") m.money = MONEY_LASTS;
  ev?.push({ t: "anew", id: m.id, more: m.more, step: m.step, free: Math.max(0, m.free), week: m.week });
  team(f, m, ev);
  JOBS[PEOPLE[m.who]!.does]?.renews?.(handsFor(f, 1, m, ev));
}
/** Something has come over them, or been answered; and whoever only waited for that is full now. */
function landed(f: Fight, m: Man, ev: Log): void {
  if (f.over !== null || !f.room.includes(m)) return;
  JOBS[PEOPLE[m.who]!.does]?.landed?.(handsFor(f, 1, m, ev));
  if (m.top === true && m.free <= 0 && !m.full && !holdsBack(f, m)) filled(f, m, ev);
}
/** Somebody has no free hour left. */
function filled(f: Fight, m: Man, ev: Log): void {
  if (m.top === true) {
    // Whoever fails starts again at once: what was too much for this week counts for the next one, and two new people come in.
    if (wentHome(m)) {
      m.free = 0;
      ev?.push({ t: "done", id: m.id });
      if (nobodyTakes(f)) arrive(f, ev);
      return;
    }
    while (m.free <= 0 && m.more > 0) nextWeek(f, m, ev);
    if (m.free > 0) return;
    m.free = 0;
    if (holdsBack(f, m)) return;
    m.full = true;
    f.aim.splice(f.aim.indexOf(m.id), 1);
    ev?.push({ t: "full", id: m.id });
    if (!holdsOut(f)) f.over = "won";
    else if (f.aim.length === 0) arrive(f, ev);
    return;
  }
  const at = f.room.indexOf(m);
  // Of several one signs, and the next of them begins a week of their own.
  let one = m;
  if (manyOf(m) > 1) {
    one = { ...man(f, m.who, m.step, 1), free: m.week, week: m.week };
    if (manyOf(m) > 2) m.many = manyOf(m) - 1;
    else delete m.many;
    m.free = m.week;
    ev?.push({ t: "many", side: 1, id: m.id, many: manyOf(m), signs: true, free: m.free });
  } else {
    f.room.splice(at, 1);
    introduces(f.room);
    f.aim.splice(f.aim.indexOf(m.id), 1);
    ev?.push({ t: "signs", id: m.id });
  }
  comesBack(f, 1, one);
  bars(f, ev);
  hasLeft(f, 1, one, at, ev);
  f.signed = (f.signed ?? 0) + 1;
  if (nobodyTakes(f)) arrive(f, ev);
  sit(f, one, ev, "room");
  // Whoever was let go stays so as soon as nobody is left to sign for him.
  if (f.over === null && !holdsOut(f)) f.over = "won";
}

// ---------------------------------------------------------------------------
// Handing over, steps, rivals.

/** What is due, with more of it: the same of the same day are one. */
const addDue = (had: readonly Due[] | undefined, d: Due): readonly Due[] => ((same) => (same === undefined ? [...(had ?? []), d] : had!.map((x) => (x === same ? { ...x, n: x.n + d.n } : x))))((had ?? []).find((x) => x.day === d.day && x.by === d.by && x.side === d.side && x.on === d.on && x.bare === d.bare && x.keeps === d.keeps));
/** Whether anybody here agrees with what others hand over (act4b.ts), so that it has to be remembered. */
const agreed = (f: Pick<Fight, "crew" | "room" | "lift">): boolean => [f.crew, f.room, f.lift].some((row) => row.some((q) => PEOPLE[q.who]!.does === "agrees"));
/** Says of the hours that come next how many of them come of what lies there, as large as things are here. */
const plus = (f: Fight, side: Side, m: Man, what: "push" | "emails" | "shrug", n: number, ev: Log): void => void (n > 0 && ev?.push({ t: "plus", side, by: m.id, what, n: Math.round(n * (m.times ?? 1) * larger(f)) }));
/** `n` hours go over: to whom his row goes for, or to `at`; from their side to his patience. */
function strike(f: Fight, side: Side, n: number, by: number, ev: Log, at: Man | null = null, due = false, /** So many of them do it at once. */ heads = 1, /** As many hours as they are: nothing comes to them. */ same = false): void {
  if (f.over !== null) return;
  const push = same ? 0 : f.desk[side].push;
  n += push;
  if (side === 0 && !same) n += f.stands.threes * Math.floor(f.desk[0].emails / 3) + f.stands.twos * Math.floor(f.desk[0].emails / 2) + (f.stands.ones ?? 0) * f.desk[0].emails;
  if (side === 0 && !same && f.round !== undefined && f.round >= LATE_NIGHT) n *= 1 + (f.stands.redeye ?? 0);
  const doer = by > 0 ? [...f.crew, ...f.room, ...f.lift].find((q) => q.id === by) : undefined;
  // What has been put off or lent was as large as this when it was; what somebody hands over now is as large as things are here.
  if (!due && !same) n = Math.round(n * (doer?.times ?? 1) * larger(f));
  for (const q of atWork(f, side === 0 ? 1 : 0)) if (!q.asleep && !q.full) n -= jobNow(q)?.less?.(q, numberOf(q.who, side === 0 ? 1 : 0), side === 0 ? 1 : 0) ?? 0;
  // What one of them hands over stands above, and is multiplied only then.
  n *= heads;
  if (side === 0 && doer !== undefined && !due && n > 0) tallies(f, by, n, 0);
  if (side === 0 && doer?.card !== undefined && !due && n > 0) f.did = { ...f.did, [doer.card]: (f.did?.[doer.card] ?? 0) + n };
  if (doer !== undefined && !due && agreed(f)) doer.gave = (doer.gave ?? 0) + Math.max(0, n);
  if (side === 1) n -= takenBy(f, n, ev);
  if (n <= 0) return;
  if (side === 0 && doer !== undefined && !due) {
    const all = n, ahead = refused(f);
    n = pastNo(f, by, n);
    if (n < all) {
      ev?.push({ t: "no", id: by, n: all - n });
      // What counts now is what whoever was ahead until then had handed over: 981 hours of a week were told as those of the one he had just said no to (a player on Hard, 2026-12-30).
      by = ahead ?? by;
    }
    if (n <= 0) return;
  }
  // What one person has done past the mark today comes tomorrow evening, also where they have gone home by then.
  if (side === 0 && doer !== undefined && !due) {
    const past = Math.min(n, Math.max(0, (f.tally?.[doer.id]?.[0] ?? 0) - mostOfOne(f)));
    if (past > 0) {
      f.later = addDue(f.later, { day: f.day + 1, side, by: doer.id, n: past, keeps: true });
      ev?.push({ t: "off", side, by: doer.id, n: past, past: true });
      n -= past;
      if (n <= 0) return;
    }
  }
  // A Press Secretary on the other side gets back to them on that tomorrow; what was put off once is not put off again.
  const other = side === 0 ? 1 : 0, off = due ? 0 : Math.min(n, f.off?.[other] ?? 0);
  if (off > 0) {
    f.off = other === 1 ? [f.off![0], f.off![1] - off] : [f.off![0] - off, f.off![1]];
    f.later = addDue(f.later, { day: f.day + 1, side, by, n: off, ...(by === 0 ? { keeps: true as const } : {}) });
    ev?.push({ t: "off", side, by, n: off });
    n -= off;
    if (n <= 0) return;
  }
  if (doer !== undefined && !due && heads === 1) plus(f, side, doer, "push", push, ev);
  const from = f.desk[other], held = Math.min(from.shrug, n), hit = n - held;
  if (side === 1) {
    from.shrug -= held;
    const mail = Math.min(hit, f.desk[0].emails * (f.screens ?? 0));
    if (mail > 0) make(f, 0, "emails", -Math.ceil(mail / f.screens!), ev);
    f.patience = Math.max(0, f.patience - hit + mail);
    ev?.push({ t: "strike", side, by, at: 0, n: n - mail, held, left: f.patience });
    if (f.patience <= 0) givesIn(f, ev);
    if (held > 0) make(f, 0, "emails", held * (f.answers ?? 0), ev);
    if (held > 0) returns(f, held * (f.stands.returns ?? 0), ev);
    return;
  }
  const m = gateOf(f) ?? (at !== null && f.room.includes(at) ? at : f.room.find((p) => p.id === f.aim[0]));
  if (m === undefined) return;
  if (f.urgent !== undefined && f.urgent.by === by) f.urgent.hours += hit;
  from.shrug -= held;
  if (held > 0 && atWork(f, 1).some((q) => PEOPLE[q.who]!.does === "saysno" && !q.asleep && !q.full)) f.nos = (f.nos ?? 0) + held;
  lands(f, m, hit, n, held, by, ev);
}
/** Whether somebody up there puts off what one person of his does past a mark, and that from upstairs: on Hard. */
export const isAfar = (f: Pick<Fight, "lift" | "rules">, m: Man): boolean => bites(f) && (f.rules["foeHits"] ?? 1) > 1 && jobNow(m)?.most === true && f.lift.includes(m);
/** Who up there puts off what one person of his does past a mark. */
const putters = (f: Pick<Fight, "room" | "lift">): readonly Man[] => [...f.room, ...f.lift].filter((m) => jobNow(m)?.most === true);
/** So many hours of any one of his come over today: the mark of this morning (`mark`), also once whoever set it has signed, but not where they sleep or the horn has the day. */
export const mostOfOne = (f: Fight): number => ((f.mark ?? 0) === 0 || f.horn?.now === true || ((some) => some.length > 0 && some.every((m) => m.asleep))(putters(f)) ? Infinity : f.mark!);
/** Whether somebody up there goes by what each of his has done today. */
const counted = (f: Fight): boolean => atWork(f, 1).some((q) => jobNow(q)?.counts === true) || mostOfOne(f) < Infinity;
function tallies(f: Fight, id: number, hours: number, works: number): void {
  if (!counted(f)) return;
  const [h, w] = f.tally?.[id] ?? [0, 0];
  f.tally = { ...f.tally, [id]: [h + hours, w + works] };
}
/** Whoever of his has handed over the most today, and nobody where nobody has. */
export const busiest = (f: Pick<Fight, "crew" | "tally">): Man | null => f.crew.filter((m) => m.who !== ME && (f.tally?.[m.id]?.[0] ?? 0) > 0).reduce<Man | null>((a, m) => (a === null || f.tally![m.id]![0] > f.tally![a.id]![0] ? m : a), null);
/**
 * What counts of so many hours more by one of his while The One-Thing Man says no: of all that his row has handed over since he said it, everything but the heap of whoever has handed over the most. If somebody gets ahead with
 * these hours, their own heap does not count any more, and that of whoever was ahead does.
 */
function pastNo(f: Fight, by: number, n: number): number {
  if (f.no !== f.day) return n;
  const was = f.heaps ?? {}, now = { ...was, [by]: (was[by] ?? 0) + n };
  f.heaps = now;
  return n + mostIn(was) - mostIn(now);
}
const mostIn = (heaps: Readonly<Record<number, number>>): number => Math.max(0, ...Object.values(heaps));
/** What of the hours that are meant for him go to somebody of his row first, who writes an email about each. */
function takenBy(f: Fight, n: number, ev: Log): number {
  let all = 0;
  for (const m of f.crew) {
    const most = m.asleep ? 0 : (jobNow(m)?.takes?.(m) ?? 0), some = Math.min(n - all, most - (m.took ?? 0));
    if (some <= 0) continue;
    m.took = (m.took ?? 0) + some;
    all += some;
    make(f, m.id, "emails", some, ev);
  }
  return all;
}
/** His patience is gone: it is over, or with Golden Parachute out the highest of his people goes home in his place. Every hit that is too much costs him another one. */
function givesIn(f: Fight, ev: Log): void {
  const left = f.stands.parachute ?? 0, his = left > 0 ? f.crew.filter((m) => m.who !== ME && m.going !== true) : [];
  if (his.length === 0) return void (f.over = "lost");
  const m = foremost({ crew: his });
  f.patience = left;
  ev?.push({ t: "chute", id: m.id, left });
  goesHome(f, m, ev);
}
/** What he shrugged off goes back up, to whoever goes first: with Return to Sender out, while they are at it. */
function returns(f: Fight, n: number, ev: Log): void {
  const m = f.room.find((p) => p.id === f.aim[0]), from = f.desk[1];
  if (n <= 0 || m === undefined || f.over !== null) return;
  const held = Math.min(from.shrug, n);
  from.shrug -= held;
  lands(f, m, n - held, n, held, 0, ev);
}
/** So many hours come to somebody. What is too much for their week goes on to the next in the room (main, 2026-12-27: "work always finds somebody"). */
function lands(f: Fight, m: Man, hit: number, n: number, held: number, by: number, ev: Log): void {
  // Whoever has a full week and only waits for something takes nothing more: it goes on past them.
  const past = (): Man | undefined => f.aim.map((id) => f.room.find((p) => p.id === id)).find((p) => p !== undefined && p.free > 0);
  if (m.free <= 0 && holdsBack(f, m)) return ((q) => q !== undefined && lands(f, q, hit, n, held, by, ev))(past()) as void;
  m.free -= hit;
  // What is too much for one week counts for the next one, but for whoever goes home in between.
  const over = m.more > 0 && !wentHome(m) ? 0 : Math.max(0, -m.free);
  // What finds nobody any more was no work: counted all the same, a won turn had two sums on the page (two players by hand, 2026-12-29).
  f.handed = (f.handed ?? 0) + (f.rules["on"] === undefined ? hit : hit - over);
  f.biggest = Math.max(f.biggest ?? 0, f.handed);
  ev?.push({ t: "strike", side: 0, by, at: m.id, n: f.rules["on"] === undefined ? n : n - over, held, left: Math.max(0, m.free) });
  if (m.free > 0) return landed(f, m, ev);
  filled(f, m, ev);
  landed(f, m, ev);
  if (over === 0 || f.over !== null || f.rules["on"] === undefined) return;
  // Where several stand it is the next of them, and else the next in the room who has a free hour.
  const next = f.room.includes(m) && !m.full && m.free > 0 ? m : past();
  if (next !== undefined) lands(f, next, over, over, 0, by, ev);
}
// Every way has its ceiling: ten desks, twelve rounds, five steps, one rival each. So one way alone stops growing, and two or three go on.
function up(f: Fight, m: Man, n: number, ev: Log): void {
  const was = m.step;
  m.step = n > 0 ? Math.max(m.step, Math.min(TOP, m.step + n)) : Math.max(1, m.step + n);
  ev?.push({ t: "step", id: m.id, step: m.step });
  if (m.step > was && f.stands.options > 0 && f.crew.includes(m)) for (let i = 0; i < f.stands.options; i++) work(f, 0, m, ev);
}
/** From now on `b` outdoes `a`: he works whenever `a` does, and outdoes nobody else. Two with the same job only argue about who did it. */
function pair(f: Fight, a: Man | undefined, b: Man | undefined, ev: Log): void {
  if (a === undefined || b === undefined || a === b || a.who === b.who || a.rivals.includes(b.id)) return;
  alone(f, b.id);
  a.rivals.push(b.id);
  ev?.push({ t: "pair", a: a.id, b: b.id });
}
/** Whom somebody outdoes where a card has all of them at it: the next one before them who has another job. */
const before = (f: Fight, m: Man): Man | undefined => f.crew.slice(0, f.crew.indexOf(m)).findLast((q) => q.who !== m.who);
/** Whoever is highest in his row, the first from the left where several are, and Doug only when nobody else is there. `below`: of those who stand lower than that. */
const highestOf = (f: Pick<Fight, "crew">, below = Infinity): Man | null => f.crew.reduce<Man | null>((a, m) => (m.step < below && (a === null || a.who === ME || (m.who !== ME && m.step > a.step)) ? m : a), null);
/** Who goes up where whoever is highest does: they themselves, and the next one after them where they stand on the highest step there is. */
export const highest = (f: Pick<Fight, "crew">): Man | null => highestOf(f, TOP);
/** Whom The One-Thing Man says no to as things are: whoever has handed over the most since he said it. Whom the evening would make it is `no` in read.ts. */
export const refused = (f: Pick<Fight, "no" | "day" | "heaps">): number | null => (f.no !== f.day ? null : Object.entries(f.heaps ?? {}).reduce<readonly [number, number] | null>((a, [id, n]) => (a === null || n > a[1] ? [Number(id), n] : a), null)?.[0] ?? null);
/** Whoever is highest. */
export const foremost = (f: Pick<Fight, "crew">): Man => highestOf(f)!;
/** Whom somebody takes back: the last on the highest step. */
function wanted(f: Pick<Fight, "crew">): Man | null {
  let best: Man | null = null;
  for (const m of f.crew) if (m.who !== ME && (best === null || m.step >= best.step)) best = m;
  return best;
}
const highestStep = (f: Pick<Fight, "crew">): number => Math.max(...f.crew.map((m) => m.step));
/** Everybody who outdoes somebody or is outdone. */
export function rivals(f: Pick<Fight, "crew">): ReadonlySet<number> {
  const all = new Set<number>();
  for (const m of f.crew) for (const id of m.rivals) all.add(m.id).add(id);
  return all;
}
/** Everybody who outdoes somebody, in the order they sit. */
const outdoing = (f: Pick<Fight, "crew">): readonly Man[] => f.crew.filter((m) => f.crew.some((a) => a.rivals.includes(m.id)));
/** The hours it takes each of them this evening to read what he has written, with Read Receipts out. */
export const toRead = (f: Pick<Fight, "stands" | "desk" | "grew">): number => f.stands.receipts * f.desk[0].emails * larger(f);
/** Everybody in the room reads it, each for themselves; where nobody gets past somebody only that one does. */
function reads(f: Fight, ev: Log): void {
  const each = toRead(f), gate = gateOf(f);
  for (const m of gate === null ? f.room.slice() : [gate]) if (each > 0 && f.room.includes(m) && !m.full) strike(f, 0, each, 0, ev, m, false, manyOf(m), true);
}
/** What is wanted back at the end of the day `on` days from now. */
export const owed = (f: Pick<Fight, "day" | "rules">, n: number, on = 0): number => Math.max(0, f.day + on - (f.rules["due"] ?? 7) + 1) * n;

// ---------------------------------------------------------------------------
// Work.

const ownHours = (f: Pick<Fight, "group">): number => BOSS_HANDS[buildingOf(f).act - 1]!;
/** The jobs that hand over hours by themselves. */
const HANDS: ReadonlySet<Does> = new Set<Does>(["strike", "perEmail", "perCall", "perShrug", "perHead", "perDay", "emailsPerCall", "rent", "debt", "poach", "crunch"]);
/** So many cards at the most are taken off a morning's hand. */
const FEWER = 2;

const handsOver = (does: Does): boolean => HANDS.has(does) || JOBS[does]?.hands === true;
/** What the jobs of jobs.ts act with. `n`: the number of whose job it is, where a Temp does somebody else's. */
function handsFor(f: Fight, side: Side, m: Man, ev: Log, by: By = ALONE, n = PEOPLE[m.who]!.n): Hands {
  return {
    f, side, m, k: m.step, n, row: atWork(f, side), ev,
    // Whoever up there signs by what comes back to them hands him nothing more.
    hand: (hours) => void ((side === 0 || f.room.includes(m) || f.lift.includes(m)) && strike(f, side, hours, m.id, ev)),
    many: manyOf(m),
    handEach: (hours) => void ((side === 0 || f.room.includes(m) || f.lift.includes(m)) && strike(f, side, hours, m.id, ev, null, false, manyOf(m))),
    gains: (q, more) => gains(f, q, more, ev),
    brings(who, more) {
      const q = side === 0 ? theirKind(f, who) : [...f.room, ...f.lift].find((x) => x.who === who && x.top !== true);
      if (q !== undefined) return gains(f, q, more, ev);
      const some: Man = { ...man(f, who, 1, side === 0 ? 1 : (buildingOf(f).weeks[1] ?? 1)), ...(more > 1 ? { many: more } : {}) };
      if (side === 0) return void (hasSeat(f, who) && sit(f, some, ev, "street"));
      if (f.room.length < places(f)) enter(f, some, ev);
      else f.lift.unshift(some);
    },
    make(what, more) {
      f.desk[side][what] += more;
      ev?.push({ t: "make", side, by: m.id, what, n: more });
    },
    works: (q) => work(f, side, q, ev, by, m.id),
    up: (q, more) => up(f, q, more, ev),
    pair: (a, b) => pair(f, a, b, ev),
    books: (what) => void (f.later = addDue(f.later, { ...what, by: m.id })),
    full: () => (side === 1 ? f.room.length >= PLACES : freeSeats(f) <= 0),
    everyone(times) {
      if (by.crunch) return;
      for (let i = 0; i < times; i++) for (const q of atWork(f, side)) if (q !== m && !repeats(f, side, atWork(f, side), q) && f.over === null) work(f, side, q, ev, { ...by, crunch: true }, m.id);
    },
    same: (hours) => void ((side === 0 || f.room.includes(m) || f.lift.includes(m)) && hours > 0 && strike(f, side, hours, m.id, ev, null, false, 1, true)),
    putsOff: (at, more) => void (f.off = at === 0 ? [(f.off?.[0] ?? 0) + more, f.off?.[1] ?? 0] : [f.off?.[0] ?? 0, (f.off?.[1] ?? 0) + more]),
    highest: (at) => (at === 0 ? f.crew.filter((q) => q.who !== ME) : f.room.filter((q) => q.top !== true)).reduce<Man | null>((a, b) => (a === null || b.step > a.step ? b : a), null),
    sleeps(q) {
      q.asleep = true;
      ev?.push({ t: "sleep", id: q.id });
    },
    turns() {
      if (f.turned === f.day || f.crew.length < 2) return;
      f.turned = f.day;
      const row = f.crew.map((q) => q.id);
      f.crew.reverse();
      introduces(f.crew);
      ev?.push({ t: "turned", row: row.reverse() });
    },
    guest() {
      const q = f.alarm ? null : busiest(f);
      if (q === null || q.asleep) return;
      q.asleep = true;
      ev?.push({ t: "guest", id: q.id, by: m.id });
    },
    best: () => Math.max(0, ...Object.values(f.tally ?? {}).map(([n]) => n)),
    ask(what) {
      f.asks = [...(f.asks ?? []), what];
      f.asked = [...(f.asked ?? []), what.q];
    },
    chance(of) {
      if (f.peeks !== undefined) f.peeks.lot = true;
      return Math.floor(rnd(f) * of);
    },
    comes(who, step, copied = false) {
      const q = man(f, who, step, buildingOf(f).weeks[1] ?? 1);
      if (copied) ev?.push({ t: "copied", id: q.id, by: m.id });
      if (side === 0) return void sit(f, q, ev, "street");
      if (f.room.length < places(f)) enter(f, q, ev);
      else f.lift.unshift(q);
    },
    hurts: (less) => hurts(f, less, m.id, ev),
    fine(who) {
      ev?.push({ t: "fine", id: who.id, by: m.id });
      hurts(f, 1, m.id, ev);
    },
    cards: (more) => deal(f, more, ev),
    energy: (more) => void (f.energy += more),
    cans(more) {
      for (const q of f.crew) if (more === null) q.cans = 0; else if (!q.asleep) q.cans += more;
      if (more !== null) ev?.push({ t: "cans", side: 0, by: 0, n: more });
    },
    swaps: (his, theirs) => his !== null && theirs !== null && swaps(f, his, theirs, ev),
    home: (q) => goesHome(f, q, ev),
    everybody(each, him = true) {
      for (const q of f.room.slice()) if (f.over === null && f.room.includes(q) && !q.full) lands(f, q, each, each, 0, 0, ev);
      if (him) strike(f, 1, each, m.id, ev);
    },
  };
}

/** So much patience is gone at once, by somebody up there, and no shrug helps. */
function hurts(f: Fight, n: number, by: number, ev: Log): void {
  if (f.over !== null || n <= 0) return;
  if (f.bare !== undefined) f.bare += n;
  f.patience = Math.max(0, f.patience - n);
  ev?.push({ t: "strike", side: 1, by, at: 0, n, held: 0, left: f.patience });
  if (f.patience <= 0) givesIn(f, ev);
}
/** One of his goes up to them, where one of theirs stood, and that one sits down in his place: with a new week, and an empty one. */
function swaps(f: Fight, his: Man, theirs: Man, ev: Log): void {
  const to = f.crew.indexOf(his), at = f.room.indexOf(theirs);
  if (to < 0 || at < 0) return;
  for (const m of [his, theirs]) (alone(f, m.id), (m.rivals = []), (m.asleep = false));
  his.free = his.week = Math.round(PEOPLE[his.who]!.week * (buildingOf(f).weeks[1] ?? 1));
  theirs.free = theirs.week;
  theirs.since = f.day;
  f.crew[to] = theirs;
  f.room[at] = his;
  f.aim = f.aim.map((id) => (id === theirs.id ? his.id : id));
  f.today.push(theirs.id);
  ev?.push({ t: "poach", man: { ...his } });
  ev?.push({ t: "join", man: { ...theirs, rivals: [] }, from: "room", to });
  // Somebody higher up takes a seat more than whoever went: the lowest of the others gives theirs up (30 December 2026: nine sat on eight seats).
  while (freeSeats(f) < 0 && f.over === null) {
    const [q] = f.crew.filter((m) => m.who !== ME && m !== theirs).sort((x, y) => x.step - y.step);
    if (q === undefined) return;
    goesHome(f, q, ev);
  }
}
/** What was due today arrives, of one side, before anybody there works. */
function arrives(f: Fight, side: Side, ev: Log): void {
  if (f.later === undefined) return;
  const now = f.later.filter((d) => d.side === side && (d.day === f.day || (d.on === true && d.day < f.day)));
  f.later = f.later.filter((d) => d.on === true || d.side !== side || d.day > f.day);
  for (const d of now) if (d.bare === true) hurts(f, d.n, d.by, ev); else strike(f, side, d.n, d.by, ev, null, true);
}
/** One answer to what somebody asked happens (survey.ts). */
function answers(f: Fight, asked: Asked, a: 0 | 1, ev: Log, gnome = false): void {
  const m = [...f.crew, ...f.room, ...f.lift].find((q) => q.id === asked.by);
  f.asks = (f.asks ?? []).filter((x) => x !== asked);
  if (m === undefined) return;
  ev?.push({ t: "answer", id: m.id, q: asked.q, k: asked.k, a, ...(gnome ? { gnome: true as const } : {}) });
  const from = ev?.length ?? 0;
  questionOf(asked.q).answers[a].does(handsFor(f, f.crew.includes(m) ? 0 : 1, m, ev), asked.k);
  // What he pays for the gnome's answer is told apart from what whoever asked does to him.
  if (gnome && ev !== null) ev.forEach((e, i) => i >= from && e.t === "strike" && e.side === 1 && e.by === m.id && (ev[i] = { ...e, gnome: true }));
  if (f.room.includes(m)) landed(f, m, ev);
}

/** Those who have others work again, and what is said of them for it. */
const REPEATS: ReadonlySet<Does> = new Set<Does>(["again", "again2", "callsToWork", "fullboat"]);
/**
 * Whether somebody has others work again. Whoever does passes over everybody else who does: two of them add up, and do not multiply. While they set each other off a Chief of Staff, a Networker, a
 * Team Lead and an Accountability Partner, all as they come and without a card, made 2,089 jobs on the first day (30 December 2026). A Brand Coach is one of them, for whoever goes up a step works: she lifted a
 * Chief of Staff, who had her work five times more, and with three plain ones between them a night of the fourth day came to 27,000 hours.
 */
export const repeats = (f: Pick<Fight, "left" | "rules">, side: Side, row: readonly Man[], m: Man): boolean => ((does) => REPEATS.has(does) || (does === "lift" && higherIn(f).works))(PEOPLE[jobIn(row, m, lastOut(f, side)) ?? m.who]!.does);

/** What Doug's own work costs him each time. */
const tires = (f: Pick<Fight, "crew" | "rules">): number => Math.max(0, TIRED - (f.rules["comfy"] ?? 0)) * (f.crew.find((m) => m.who === ME)?.step ?? 1);
/** Whether Doug does nothing himself now: he sits, or his work would take the last of his patience. With one point left a card that had him work ended the run in the moment it was dropped, and nothing took it back (30 December 2026). */
export const rests = (f: Pick<Fight, "crew" | "rules" | "sits" | "patience" | "stands">): boolean => f.sits || ((f.stands.parachute ?? 0) === 0 && tires(f) >= f.patience);

/** The most cans of anybody who works tonight. */
export const mostCans = (f: Pick<Fight, "crew" | "rules" | "sits" | "patience" | "stands">): number => Math.max(0, ...f.crew.filter((m) => !m.asleep && !(m.who === ME && rests(f))).map((m) => m.cans));
/**
 * How many rounds a night has that begins now: as many as the most cans of anybody who works in it, and what is handed out in it is for the next one. Before that a Chief Efficiency Officer made twelve
 * rounds of the first day. Whoever sleeps does not count, nor does Doug while he sits: he kept his cans and held the night open for the others (a player on Hard, 30 December 2026).
 */
export const roundsOf = (f: Parameters<typeof mostCans>[0]): number => Math.min(NIGHT, mostCans(f));

/** What set somebody off: a rival, who sets off nobody else, or a Chief of Staff, whom no other one sets off, or whoever makes a whole room work again, which happens once. */
type By = { readonly rival: boolean; readonly chief: boolean; readonly crunch: boolean; /** They joined in (FOMO), and nobody joins in with them. */ readonly joined?: true };
const ALONE: By = { rival: false, chief: false, crunch: false };

/** With Please Hold out his calls stay where they are, whoever picks them up. */
const holds = (f: Fight, side: Side): boolean => side === 0 && (f.stands.hold ?? 0) > 0;
/** Whoever picks up takes all the calls there are. */
function take(f: Fight, side: Side): number {
  const T = f.desk[side], n = T.calls;
  if (!holds(f, side)) T.calls = 0;
  return n;
}
/** They pick up one of those they took (`take`), or so many. */
const picks = (f: Fight, side: Side, by: Man, ev: Log, n = 1): void => void (n > 0 && ev?.push({ t: "picks", side, by: by.id, n, ...(holds(f, side) ? { stays: true as const } : {}) }));
/**
 * What somebody does because of a call, and all that comes of it, rings no new phones. A Chief of Staff had had a Networker feed himself, a Quick Call did it with one, and then with whoever a Networker outdoes, or with a Team Lead behind him: one card
 * made 28 calls into 174, and a room of act 4 was over by day (two players on Hard, 31 December 2026).
 */
function called(f: Fight, job: () => void): void {
  const had = f.called;
  f.called = true;
  job();
  if (had !== true) delete f.called;
}
/** Their job once by itself, and once more for each call they took. */
function each(f: Fight, side: Side, m: Man, ev: Log, job: () => void): void {
  const taken = take(f, side);
  for (let i = 0; i <= taken && f.over === null; i++) {
    if (i > 0) picks(f, side, m, ev);
    job();
  }
}

/** Whoever comes after somebody in their row, past any Temp. */
const after = (row: readonly Man[], m: Man): string | null => row.slice(row.indexOf(m) + 1).find((q) => PEOPLE[q.who]!.does !== "next")?.who ?? null;
/**
 * Whose job somebody does: their own; a Temp's is that of whoever comes after, past any other Temp, and null where nobody does; and whoever is Retired at Forty
 * does that of whoever left their row last (`left`), and his own until somebody has.
 */
export function jobIn(row: readonly Man[], m: Man, left: string | null = null): string | null {
  const own = PEOPLE[m.who]!.does, stands = (who: string): string => (PEOPLE[who]!.does !== "stepsin" || left === null || ["stepsin", "next"].includes(PEOPLE[left]!.does) ? who : left);
  if (own === "next") return ((q) => (q === null ? null : stands(q)))(after(row, m));
  return own === "stepsin" && left !== null && PEOPLE[left]!.does === "next" ? (after(row, m) ?? m.who) : stands(m.who);
}
/** Whoever left a row last: his, or the room. */
export const lastOut = (f: Pick<Fight, "left">, side: Side): string | null => f.left?.[side] ?? null;

/** Somebody works: once, and as often again as the Corner Office says where they sit last in his row. */
function work(f: Fight, side: Side, m: Man, ev: Log, by: By = ALONE, why = 0): void {
  // On a day of the horn nobody up there does anything, whoever would have them: a Dean covered twice for somebody who signed, and it cost 16 (a player at a desk, 30 December 2026).
  if (side === 1 && f.horn?.now === true) return;
  const more = side === 0 && f.crew.at(-1) === m ? (f.stands.corner ?? 0) : 0;
  // Whoever comes in numbers does it all at once; of anybody else of whom there are more now each does it.
  for (let j = isSeveral(m.who) ? 1 : manyOf(m); j > 0; j--) {
    once(f, side, m, ev, by, why);
    for (let i = 0; i < more; i++) once(f, side, m, ev, by, m.id);
  }
  // FOMO: whoever sits after somebody who was set off cannot sit still either: each of them once a round, and never because of what they set off themselves. While neither held, two who have
  // others work again made 2,093 jobs of 15, and a whole act was won by it (a player on Hard, 30 December 2026).
  if (side === 1 || why === 0 || by.joined === true) return;
  const at = f.crew.indexOf(m);
  for (const q of at < 0 ? [] : f.crew.slice(at + 1, at + 1 + (f.stands.fomo ?? 0))) {
    if (q.id === why || f.joined?.includes(q.id) === true) continue;
    f.joined = [...(f.joined ?? []), q.id];
    work(f, 0, q, ev, { ...by, joined: true }, m.id);
  }
}
/** Whether somebody of his is asleep at the desk in this round of the night. One with ten cans who has others work had kept a whole row going for ten rounds, on the first day of a fight (a player on Hard, 30 December 2026). */
const outOfCans = (f: Fight, m: Man): boolean => f.paid !== undefined && m.cans < 1 && !f.paid.includes(m.id);
/** Somebody does their job once. */
function once(f: Fight, side: Side, m: Man, ev: Log, by: By, why: number): void {
  if (f.over !== null || m.asleep || m.full || (m.who === ME && rests(f)) || f.shown === m.id || f.works >= MOST_WORKS || (side === 0 && (!f.crew.includes(m) || outOfCans(f, m)))) return;
  const row = side === 0 ? f.crew : f.room.includes(m) ? f.room : [...f.room, m], T = f.desk[side], whose = jobIn(row, m, lastOut(f, side)) ?? m.who, { does } = PEOPLE[whose]!, n = numberOf(whose, side), k = m.step;
  const opens = side === 0 && f.works === 0 ? (f.rules["opens"] ?? 0) : 0;
  if (side === 0) f.works++;
  // What others have him do while an URGENT is played is not what he was asked for: with all of it 27 hours had been 636 emails (a player on Hard, 30 December 2026).
  const asked = f.urgent;
  if (why !== 0) delete f.urgent;
  if (m.gave !== undefined) m.gave = 0;
  ev?.push({ t: "work", side, id: m.id, why });
  if (side === 0 && m.who !== ME) {
    tallies(f, m.id, 0, 1);
    if (f.horn?.now !== true) for (const q of atWork(f, 1)) if (!q.asleep && !q.full && f.over === null) jobNow(q)?.fines?.(handsFor(f, 1, q, ev), m);
    if (f.over !== null) return;
  }
  // Whoever up there signs by what comes back to them hands him nothing more.
  const hand = (hours: number): void => void ((side === 0 || f.room.includes(m) || f.lift.includes(m)) && strike(f, side, hours, m.id, ev));
  const make = (what: keyof Table, more: number): void => {
    T[what] += more;
    ev?.push({ t: "make", side, by: m.id, what, n: more });
  };
  if (m.who === ME) {
    const tired = tires(f);
    if (tired > 0) {
      f.patience = Math.max(0, f.patience - tired);
      ev?.push({ t: "tired", n: tired, left: f.patience });
      if (f.patience <= 0) givesIn(f, ev);
      if (f.over !== null) return;
    }
  }
  if (side === 0 && f.stands.copier > 0) make("emails", f.stands.copier);
  if (side === 1 && besides(f, m) > 0) hand(besides(f, m));
  switch (does) {
    case "strike": hand((side === 0 && oddOf(m) === "rises" && higherIn(f).row > 0 ? higherIn(f).row : n) * k); break;
    case "emails": make("emails", n * k); break;
    case "calls": if (f.called !== true) make("calls", n * k); break;
    case "shrug": make("shrug", n * k); break;
    case "push": make("push", n * k); break;
    case "perEmail": {
      const more = Math.floor(T.emails / EMAILS.every);
      plus(f, side, m, "emails", more * k, ev);
      hand((n + more) * k);
      break;
    }
    case "perCall": each(f, side, m, ev, () => hand(n * k)); break;
    case "perShrug": {
      const more = Math.floor(T.shrug / (bites(f) ? SHRUGS.every : 1));
      plus(f, side, m, "shrug", more * k, ev);
      hand((n + more) * k);
      break;
    }
    // Before 30 December 2026 two hours for everybody.
    case "perHead": hand(bites(f) ? (n + row.length) * k : 2 * k * row.length); break;
    case "perDay": hand(n * k * f.day); break;
    case "emailsPerCall": each(f, side, m, ev, () => hand((n + T.emails) * k)); break;
    case "callsToEmails":
      for (let i = take(f, side), first = true; first || i > 0; i--, first = false) {
        if (i > 0) picks(f, side, m, ev);
        make("emails", n * k);
      }
      break;
    case "again": {
      const before = row.slice(0, row.indexOf(m)).findLast((q) => !repeats(f, side, row, q));
      if (before !== undefined) for (let i = 0; i < k; i++) work(f, side, before, ev, by, m.id);
      break;
    }
    case "again2": {
      const two = row.slice(0, row.indexOf(m)).filter((q) => !repeats(f, side, row, q)).slice(-higherIn(f).before);
      for (let i = 0; i < grown(higherIn(f), "again", k); i++) for (const q of two) work(f, side, q, ev, by, m.id);
      break;
    }
    case "callsToWork": {
      if (by.chief) break;
      // One of the row works once anyway, as whoever else picks up does their job without a call (main, 2026-12-28).
      const { calls: least } = higherIn(f), taken = take(f, side), can = (q: Man): boolean => !q.asleep && !(q.who === ME && rests(f)), rest = row.filter((q) => q !== m && can(q) && !repeats(f, side, row, q)), calls = least === "all" ? rest.length + taken : Math.max(least, taken);
      // Nobody is sent to work by calls who makes them: he made three more for each, and with both of them on step 2 a Networker worked 462 times in one night ("networker plus chief of staff seems kinda strong", 30 December 2026).
      const sent = higherIn(f).works ? rest.filter((q) => PEOPLE[jobIn(row, q, lastOut(f, side)) ?? q.who]!.does !== "calls") : rest;
      if (sent.length === 0) picks(f, side, m, ev, taken);
      // What they do without any call comes first.
      // By day only the first time, as with the cans of a Chief Efficiency Officer; in the evening, and in every round of a night, each time. While each card on him had the whole row work, Hot Desk alone was 54 jobs, and with him a list
      // won three of four rooms of act 3 before their first evening, and none with a Lawyer in his place (31 December 2026).
      const had = side === 0 && higherIn(f).works && f.evening !== true && m.did === f.day, uncalled = had ? 0 : (calls - taken) * k;
      if (side === 0 && higherIn(f).works && f.evening !== true) m.did = f.day;
      for (let i = 0; rest.length > 0 && i < uncalled && f.over === null; i++) work(f, side, rest[i % rest.length]!, ev, { ...by, chief: true }, m.id);
      for (let i = 0; sent.length > 0 && i < taken * k && f.over === null; i++) {
        if (i % k === 0) picks(f, side, m, ev);
        called(f, () => work(f, side, sent[i % sent.length]!, ev, { ...by, chief: true }, m.id));
      }
      break;
    }
    case "interns":
      for (let i = 0; i < k; i++) {
        const q = man(f, "intern", 1, 1);
        if (side === 0) {
          if (hasSeat(f, "intern")) sit(f, q, ev, "street");
        } else if (f.room.length < places(f)) enter(f, q, ev);
      }
      break;
    case "cans":
      if (side === 1 && f.rules["on"] !== undefined) {
        f.fewer = Math.min(FEWER, f.fewer + k);
        break;
      }
      // Once a day: whoever had him work again handed everybody the cans again, and a player on Hard filled the last boss of the run in eleven rounds of the first day, 60 patience before and 60 after (30 December 2026).
      if (higherIn(f).works && m.did === f.day) break;
      if (higherIn(f).works) m.did = f.day;
      for (const q of row) if (q !== m) q.cans += grown(higherIn(f), "cans", k);
      ev?.push({ t: "cans", side, by: m.id, n: grown(higherIn(f), "cans", k) });
      break;
    case "lift":
      for (let i = 0; i < grown(higherIn(f), "raises", k); i++) {
        let low: Man | null = null;
        for (const q of row) if (q !== m && q.top !== true && !(q.who === ME && rests(f)) && q.step < TOP && !(higherIn(f).works && repeats(f, side, row, q)) && (low === null || q.step < low.step)) low = q;
        if (low !== null) up(f, low, 1, ev);
        if (low !== null && higherIn(f).works) work(f, side, low, ev, by, m.id);
      }
      break;
    // In the room for everybody in his row, and in his row for everybody up there.
    case "rent": hand(n * k * (side === 1 ? f.crew : f.room).length); break;
    case "debt": {
      const back = side === 1 ? owed(f, n) * k : n * k;
      if (back > 0) hand(back);
      break;
    }
    case "poach": {
      hand(n * k);
      const q = side === 0 ? null : wanted(f);
      if (q !== null && f.over === null && f.room.length < places(f)) {
        leave(f, q, ev);
        q.rivals = [];
        q.asleep = false;
        q.free = q.week = Math.max(1, Math.round(q.week / 2));
        f.room.push(q);
        f.aim.push(q.id);
        ev?.push({ t: "poach", man: { ...q } });
        bars(f, ev);
      }
      break;
    }
    case "crunch":
      hand(n * k);
      if (!by.crunch) for (const q of row.slice()) if (q !== m && f.over === null) work(f, side, q, ev, { ...by, crunch: true }, m.id);
      break;
    // A Temp with nobody after him has nothing to do.
    case "next": break;
    default: JOBS[does]!.run(handsFor(f, side, m, ev, by, n));
  }
  if (m.talks !== undefined) hand(bridged(row, numberOf("bridge", side), k));
  if (asked !== undefined) f.urgent = asked;
  for (const q of row) if (q !== m && HEARS.has(q.who) && f.over === null) jobNow(q)!.worked!(handsFor(f, side, q, ev), m);
  // Before 30 December 2026 a boss whose job is to set others off did something himself only once nobody else was left.
  if (side === 1 && !bites(f) && m.top === true && f.rules["on"] !== undefined && !handsOver(does) && f.room.every((q) => q === m || q.full)) hand(ALONE_HANDS * k);
  else if (side === 1 && isLate(f) && !handsOver(does)) hand(k);
  if (!by.rival && m.rivals.length > 0 && f.over === null)
    for (const id of m.rivals.slice()) {
      const q = row.find((x) => x.id === id);
      if (q !== undefined && q.id !== why) work(f, side, q, ev, { ...by, rival: true }, m.id);
    }
  for (let i = 0; i < opens; i++) work(f, side, m, ev, by, why);
}

/** Those who do something whenever somebody else in their row has worked. */
const HEARS: ReadonlySet<string> = new Set(Object.keys(PEOPLE).filter((who) => JOBS[PEOPLE[who]!.does]?.worked !== undefined));

/** Something comes to lie on his table. */
function make(f: Fight, by: number, what: keyof Table, n: number, ev: Log): void {
  if (n === 0) return;
  f.desk[0][what] += n;
  ev?.push({ t: "make", side: 0, by, what, n });
}
/** Everybody in his row works once, from left to right; `paid`: for a can. Whoever signs meanwhile sits down at its end and works along, and an Intern may leave the row for it, so nobody is counted by their place. */
function round(f: Fight, ev: Log, paid: boolean): boolean {
  let any = false;
  delete f.joined;
  if (paid && TUNE.awake && f.rules["people"] !== undefined) f.paid = [];
  const had: number[] = [];
  for (let m = f.crew[0]; m !== undefined && f.over === null; m = f.crew.find((x) => !had.includes(x.id))) {
    had.push(m.id);
    if (m.asleep || (m.who === ME && rests(f))) continue;
    if (paid) {
      if (m.cans < 1) continue;
      ev?.push({ t: "pay", id: m.id });
      f.paid?.push(m.id);
      m.cans--;
    }
    any = true;
    work(f, 0, m, ev);
    // A Serial Founder of his has failed: he starts again, better, and in the same night.
    if (paid && m.cans < 1 && oddOf(m) === "fails" && f.over === null && f.crew.includes(m)) {
      up(f, m, 1, ev);
      m.cans = AGAIN;
      ev?.push({ t: "cans", side: 0, by: m.id, n: AGAIN });
    }
  }
  return any;
}

// ---------------------------------------------------------------------------
// The turn.

function deal(f: Fight, n: number, ev: Log): void {
  // Where his people come up by themselves they stay in the pile when cards are drawn.
  const apart = f.rules["people"] !== undefined && TUNE.apart > 0, last = (): number => (apart ? f.draw.findLastIndex((uid) => !isHis(f, uid)) : f.draw.length - 1);
  // Those he still chooses from are not held, for they go back: with six of them the coat took a card of the first day away (30 December 2026).
  const most = HELD + ((f.gratis ?? 0) > 0 ? f.hand.filter((uid) => isHis(f, uid)).length : 0);
  for (let i = 0; i < n && !(f.rules["keeps-cards"] !== undefined && f.hand.length >= most); i++) {
    let at = last();
    if (at < 0) {
      f.draw = [...f.draw, ...shuffle(f, f.used)];
      f.used = [];
      at = last();
      if (at < 0) return;
    }
    const [uid] = f.draw.splice(at, 1) as [string];
    f.hand.push(uid);
    ev?.push({ t: "draw", uid });
  }
}
/** Whether a card is one of his people. */
const isHis = (f: Fight, uid: string): boolean => whoOf(cardOf(f, uid).id) !== null;
/** So many of his people come up, besides the cards of the day. */
function comes(f: Fight, n: number, ev: Log): void {
  for (let i = 0; i < n; i++) {
    const pile = [f.draw, f.used].find((of) => of.some((uid) => isHis(f, uid)));
    if (pile === undefined) return;
    const [uid] = pile.splice(pile.findLastIndex((x) => isHis(f, x)), 1) as [string];
    f.hand.push(uid);
    ev?.push({ t: "draw", uid });
  }
}

/** What of the cards that stay is done every morning, and once as the card is played. */
const DAILY: ReadonlySet<keyof Stands> = new Set<keyof Stands>(["halves", "doubles", "noclocks", "month", "trophy"]);
function daily(f: Fight, what: keyof Stands, n: number, ev: Log): void {
  if (n <= 0) return;
  const { emails } = f.desk[0];
  switch (what) {
    case "halves": for (let i = n; i > 0; i--) make(f, 0, "emails", Math.ceil(f.desk[0].emails / 2), ev); break;
    case "doubles": make(f, 0, "emails", emails * (2 ** n - 1), ev); break;
    case "noclocks":
      for (const m of f.crew) if (!m.asleep) m.cans += n;
      break;
    case "month": for (let i = n; i > 0; i--) ((m) => m !== null && up(f, m, 1, ev))(highest(f)); break;
    case "trophy": for (const m of outdoing(f)) if (f.crew.includes(m) && f.over === null) up(f, m, n, ev);
  }
}

function morning(f: Fight, ev: Log): void {
  f.day++;
  delete f.evening;
  f.energy = f.rules["energy"]! + (f.rules["keeps-energy"] === undefined ? 0 : f.energy) + (f.stands.referral ?? 0) * (f.signed ?? 0);
  delete f.signed;
  f.works = f.handed = 0;
  if (f.moved !== undefined) f.moved = 0;
  f.today = [];
  f.alarm = false;
  if (f.horn !== null) f.horn.now = false;
  // Doug answers no mail: his emails and calls stay. Theirs are done every evening.
  const [mine] = f.desk, B = buildingOf(f), late = B.top[1] > 0;
  mine.push = 0;
  if (f.off !== undefined) f.off = [0, f.off[1]];
  mine.shrug = f.day === 1 ? (f.rules["ready"] ?? 0) : f.rules["keeps-shrugs"] === undefined ? 0 : mine.shrug;
  daily(f, "halves", f.stands.halves, null);
  daily(f, "doubles", f.stands.doubles, null);
  ev?.push({ t: "morning", day: f.day });
  for (const m of f.crew) delete m.took;
  delete f.sent;
  delete f.heaps;
  delete f.tally;
  delete f.nos;
  knock(f, ev);
  for (const m of f.crew) if (!m.asleep) m.cans += 1 + firstCans(f);
  for (const what of ["noclocks", "month", "trophy"] as const) daily(f, what, f.stands[what], ev);
  if (f.day > 1) for (const m of [...f.crew, ...f.room]) if (oddOf(m) === "rises") for (const q of higherIn(f).row > 0 && f.crew.includes(m) ? f.crew : [m]) up(f, q, 1, ev);
  if (f.day > 1) for (const m of [...f.room, ...f.lift]) if (climbs(f, m)) up(f, m, 1, ev);
  for (const m of [...f.crew, ...f.room, ...f.lift]) if (m.before !== undefined) delete m.before;
  for (const m of f.room.slice()) if (wentHome(m)) nextWeek(f, m, ev);
  if (f.before !== undefined) delete f.before;
  if (f.day > 1) for (const side of [0, 1] as const) for (const m of atWork(f, side)) if (f.over === null) jobNow(m)?.morning?.(handsFor(f, side, m, ev));
  if (f.day > 1) for (const m of f.crew.slice()) if (f.crew.includes(m)) hiredDoes(f, m, ev);
  if (isLate(f))
    for (const m of f.room) {
      m.step++;
      ev?.push({ t: "step", id: m.id, step: m.step });
    }
  for (const m of f.room.slice()) {
    if (m.top === true && oddOf(m) === "fails" && f.day > f.came && !m.full) {
      m.money = (m.money ?? MONEY_LASTS + 1) - 1;
      if (m.money < 1) {
        m.money = MONEY_LASTS;
        m.free = Math.min(m.week, m.free + Math.round(m.week / 2));
        up(f, m, 1, null);
        ev?.push({ t: "closes", id: m.id, free: m.free, step: m.step });
        team(f, m, ev);
      }
    }
    if (m.full) {
      m.full = false;
      m.free = Math.round(m.week / 2);
      f.aim.push(m.id);
      ev?.push({ t: "reopen", id: m.id, free: m.free, week: m.week, step: m.step, more: m.more });
      bars(f, ev);
    }
  }
  const opens = f.room.find((p) => p.top === true && oddOf(p) === "opens");
  if (opens !== undefined && f.day > f.came && (f.day - f.came) % OPENS === 0) open(f, opens, ev);
  if (f.day > 1 && f.day === B.top[1] && f.came === 0) arrive(f, ev, true);
  /** Whether somebody comes down of himself: whoever has a day of his own waits for it. */
  const waits = (): boolean => f.lift.some((p) => p.top !== true || !late);
  if (f.day > 1 && f.room.length < places(f) && waits()) arrive(f, ev);
  // With whoever makes the whole room more there are no more of them on Hard: a fourth one on the first morning made its evening 113 where three made it 17. Nor with the last boss of a run, who has enough of his own,
  // nor in the room the last act begins with: its first evening took 62 of 60 at the worst, and the act was hardest where it begins (three players on Hard: 34, 21 and 1 in the first rooms, 7, 0 and 0 at the end).
  const more = !theLast(f) && !(B.act === ACTS && B.soft === true) && [...f.room, ...f.lift].some((m) => m.top === true && !CLOCKS.has(PEOPLE[m.who]!.does)) ? hardBy(f.rules, B.act).first : 0, least = Math.min(B.least + more, B.first + more + f.day - 1);
  while (f.room.length < Math.min(least, places(f)) && waits()) arrive(f, ev);
  // A boss who is at it himself from the first day stands behind whoever is there.
  if (f.day === 1 && B.top[1] === 1) arrive(f, ev, true);
  if (f.aim.length === 0) arrive(f, ev);
  if (f.rules["keeps-cards"] === undefined && f.day > 1) {
    f.used.push(...f.hand);
    f.hand = [];
  }
  if (f.free !== undefined && f.day > 1) f.free = [];
  if (f.day > 1 && f.gratis !== undefined) f.gratis = 0;
  if (f.day > 1 && f.rules["people"] !== undefined) comes(f, TUNE.apart, ev);
  const back = f.last ?? [];
  if (back.length > 0) {
    [f.used, f.draw] = [f.used, f.draw].map((pile) => pile.filter((uid) => !back.includes(uid))) as [string[], string[]];
    f.hand.push(...back.filter((uid) => !f.hand.includes(uid)));
    f.free = [...(f.free ?? []), ...back];
    f.last = [];
    for (const uid of back) ev?.push({ t: "draw", uid });
  }
  deal(f, f.rules["cards"]! - f.fewer + (f.day === 1 ? (f.rules["early"] ?? 0) : 0), ev);
  f.fewer = 0;
  if (putters(f).some((m) => (f.room.includes(m) && !m.asleep) || isAfar(f, m))) f.mark = halfWeek(f);
  else delete f.mark;
  for (const side of [0, 1] as const) for (const m of atWork(f, side)) jobNow(m)?.dawn?.(handsFor(f, side, m, ev));
  if (f.day === 1 && PEOPLE[topId(f)]!.odd === "lends") {
    f.energy += GIFT.energy;
    deal(f, GIFT.cards, ev);
    ev?.push({ t: "gift" });
  }
}

/** What two of the owners do for him every morning: a King of the Car Washes opens another one of himself, the first of them does it, and a Philanthropist has somebody sign who is nearly full. */
function hiredDoes(f: Fight, m: Man, ev: Log): void {
  if (oddOf(m) === "opens" && f.crew.find((q) => q.who === m.who) === m && hasSeat(f, m.who)) sit(f, man(f, m.who, m.step, 1), ev, "street");
  if (PEOPLE[m.who]!.does !== "poach") return;
  const [q] = f.room.filter((x) => x.top !== true && !isOwner(x.who) && x.free <= GIVES * m.step).sort((a, b) => a.free - b.free);
  if (q !== undefined) filled(f, q, ev);
}

/** Whether somebody upstairs is at it from there: whoever sits at the top is, from the first day on, so that one meets what he does before he is full (next.md, 2026-12-29). */
export const isAtIt = (f: Pick<Fight, "lift" | "rules">, m: Man): boolean => bites(f) && (m.top === true || jobNow(m)?.home === true) && f.lift.includes(m);
/** Whether whoever sits at the top goes up a step every morning: from the second act on all of them do as the first one did, but for those who have a clock of their own. */
export const climbs = (f: Pick<Fight, "group" | "rules">, m: Pick<Man, "who" | "top">): boolean => bites(f) && m.top === true && buildingOf(f).act > 1 && (oddOf(m) === undefined || oddOf(m) === "returns") && !CLOCKS.has(PEOPLE[m.who]!.does) && jobNow(m)?.clock !== true;
/** Those who take from his row what it has grown by, day after day, or who make the whole room more: with a step more every morning a single day took 80 to 107 (30 December 2026). */
const CLOCKS: ReadonlySet<Does> = new Set<Does>(["poach", "rent", "lift", "callsToWork", "again2"]);
/** What a boss hands over himself for each step where his job only helps the others; 0 for one whose job hands over hours, and in a fight that began before. Nor for Retired at Forty: whoever signs a harmless one last has found the answer to him, and felt cheated of it by these hours (a player by hand, 2026-12-30). */
export const besides = (f: Pick<Fight, "group" | "rules" | "left">, m: Man): number => (bites(f) && m.top === true && !handsOver(doesAsBoss(f, m)) && PEOPLE[m.who]!.does !== "stepsin" ? ownHours(f) * (m.step + (climbs(f, m) ? 0 : hardBy(f.rules, buildingOf(f).act).boss)) : 0);
/** The job of whoever sits at the top, as the last in the room: his own, or that of whoever signed last. */
const doesAsBoss = (f: Pick<Fight, "left">, m: Man): Does => PEOPLE[jobIn([m], m, lastOut(f, 1)) ?? m.who]!.does;
/** From up there he counts as the last in the room, and as the first where what he does is for whoever comes after him. */
export const worksFirst = (f: Pick<Fight, "left">, m: Man): boolean => doesAsBoss(f, m) === "push" || JOBS[doesAsBoss(f, m)]?.first === true;
const isWon = (f: Pick<Fight, "over">): boolean => f.over === "won";
/** Whether a crowd up there follows somebody of his around, and whether somebody up there has to tell them about a bridge (act4b.ts). */
const crowds = (f: Pick<Fight, "room">): boolean => f.room.some((m) => PEOPLE[m.who]!.does === "assists" && !m.full && !m.asleep && manyOf(m) >= FOLLOW);
const listens = (f: Pick<Fight, "room">): boolean => !crowds(f) && f.room.some((m) => PEOPLE[m.who]!.does === "bridge" && !m.full && !m.asleep);
/** Who of his does nothing this evening, as things are, because somebody up there keeps them: whoever is highest, and with the bridge whoever is highest of those who have not heard about it. Null where nobody does. */
export const followed = (f: Pick<Fight, "crew" | "room">): Man | null => (crowds(f) || listens(f) ? highestOf({ crew: f.crew.filter((m) => m.who !== ME && !m.asleep && (crowds(f) || m.heard !== true)) }) : null);
/** So many Assistants come back with him at the most: they double in his row too, and 124 of them had gone home there (30 December 2026). */
const BACK_WITH_HIM = 12;
/**
 * The evening on which he was let go everybody who is still there signs, and he is back at once and works, with whoever has gone home in this fight. When it was the morning after, he "never cost me a point of patience" (a
 * player on Hard, 30 December 2026). On Hard those who come with him work that evening too; on Regular whoever plays for the first time would lose there 5 times of 9, and had lost none.
 */
function comesAgain(f: Fight, ev: Log): void {
  const m = f.room.find((p) => p.top === true && p.full && oddOf(p) === "returns");
  if (m === undefined) return;
  const some = names(f), late = (f.rules["foeHits"] ?? 1) <= 1, back = (f.gone ?? []).map((q) => ({ ...man(f, q.who, q.step, 1), free: q.week, week: q.week, asleep: late, ...(q.many > 1 ? { many: Math.min(BACK_WITH_HIM, q.many) } : {}) }));
  m.full = false;
  m.free = m.week = LETTER * some;
  m.returned = (m.returned ?? 0) + 1;
  f.begun = f.day;
  f.aim.push(m.id);
  delete f.gone;
  f.lift.unshift(...back);
  ev?.push({ t: "letter", id: m.id, names: some, free: m.free, step: m.step, nth: m.returned, ...(back.length > 0 ? { with: back.map(copy) } : {}) });
  for (const _ of back) if (f.room.length < places(f)) arrive(f, ev);
  bars(f, ev);
}
/** Whatever stands open while a turn ends the gnome answers, one after the other, until nothing is asked any more. */
function gnomes(f: Fight, ev: Log): void {
  const open = (): Asked | undefined => f.asks?.find((q) => (q.gnome ?? q.silent) !== undefined);
  for (let x = open(); x !== undefined && f.over === null; x = open()) answers(f, x, (x.gnome ?? x.silent)!, ev, x.gnome !== undefined);
}
function finish(f: Fight, late: boolean, ev: Log): void {
  // From here on the hours of the evening are counted, and those the cards handed over before are not among them: the button had said 376 and the night counted to 392 (a player by hand, 2026-12-30).
  f.handed = 0;
  f.evening = true;
  ev?.push({ t: "evening" });
  // What he was asked and has not answered, the gnome does; what was only offered is gone.
  gnomes(f, ev);
  if (f.asks !== undefined) f.asks = [];
  if (f.over !== null) return;
  const night = late && f.tonight !== 0, had = f.patience, led = f.horn?.now === true ? null : followed(f);
  // Only in the evening. Held all day it was nothing to whoever could clear the crowd with cards, and the end of whoever could not (31 December 2026, lists of real players: 0 to 3 for the strongest, two others lost in 11 of 20 rooms).
  if (led !== null) {
    f.shown = led.id;
    if (listens(f)) led.heard = true;
    ev?.push({ t: "kept", id: led.id, by: f.room.find((m) => PEOPLE[m.who]!.does === (crowds(f) ? "assists" : "bridge"))!.id });
  }
  f.bare = 0;
  const long = bites(f) ? roundsOf(f) : NIGHT;
  arrives(f, 0, ev);
  gnomes(f, ev);
  reads(f, ev);
  for (let i = f.tonight ?? 1; i > 0 && f.over === null; i--) (round(f, ev, false), gnomes(f, ev));
  if (night && f.over === null) {
    ev?.push({ t: "night" });
    for (let r = 1; r <= long && f.over === null; r++) {
      ev?.push({ t: "round", r });
      if ((f.stands.redeye ?? 0) > 0) f.round = r;
      const goes = round(f, ev, true);
      gnomes(f, ev);
      if (!goes) break;
    }
    delete f.round;
    delete f.paid;
  }
  delete f.shown;
  // What his own work took this evening is his again once it is won. Before that he was seated first, by one press more and for nothing: "no reason ever to let him work in a winning overtime" (a player at a desk, 30 December 2026).
  const all = Math.max(1, had - f.bare);
  delete f.bare;
  if (isWon(f) && f.patience < all) {
    ev?.push({ t: "tired", n: f.patience - all, left: all });
    f.patience = all;
  }
  if (f.over !== null) return;
  const slept = f.crew.filter((p) => p.asleep);
  f.desk[1] = table();
  ev?.push({ t: "theirs" });
  comesAgain(f, ev);
  crews(f, ev);
  if (f.off !== undefined) f.off = [f.off[0], 0];
  const up = f.lift.find((m) => m.top === true && isAtIt(f, m)), first = up !== undefined && worksFirst(f, up);
  // Each Peer Reviewer of his has one of them do it for nothing, from the first on. Nobody reviews the boss: once he stood there alone he had been sent back every evening, and the last boss of a run cost a player 1 (on Hard,
  // 30 December 2026).
  let sends = f.crew.filter((m) => sendsBack(m)).length;
  const doTheirs = (m: Man): void => {
    if (f.over !== null || m.asleep || m.full) return;
    if (sends < 1 || m.top === true) return work(f, 1, m, ev);
    sends--;
    // And a Yes-Man has nothing of it to agree with: he had handed over again what the one who was sent back did the day before (a player on Hard, 30 December 2026).
    if (m.gave !== undefined) m.gave = 0;
    ev?.push({ t: "returned", id: m.id });
  };
  if (f.horn?.now !== true) {
    arrives(f, 1, ev);
    for (let i = f.tonight ?? 1; i > 0; i--) {
      if (up !== undefined && first) doTheirs(up);
      for (const m of [...f.room.filter(goesFirst), ...f.room.filter((q) => !goesFirst(q))]) if (f.room.includes(m)) doTheirs(m);
      for (const m of f.lift.filter((q) => q !== up && isAtIt(f, q))) doTheirs(m);
      if (up !== undefined && !first) doTheirs(up);
    }
  } else if (f.later !== undefined) f.later = f.later.filter((d) => d.side === 0 || d.on === true || d.day > f.day);
  delete f.tonight;
  delete f.answers;
  delete f.screens;
  if (f.over !== null) return;
  // Whoever slept today is awake again before anybody is put to sleep for tomorrow.
  for (const m of [...f.room, ...slept]) m.asleep = false;
  for (const side of f.horn?.now === true ? ([0] as const) : ([0, 1] as const)) for (const m of atWork(f, side)) if (f.over === null) jobNow(m)?.evening?.(handsFor(f, side, m, ev));
  if (f.over !== null) return;
  const [, theirs] = f.desk;
  theirs.emails = theirs.calls = theirs.push = 0;
  if (night && !f.alarm && f.stands.bar < 1)
    for (const m of f.crew)
      if (m.cans < 1 && m.who !== ME && !slept.includes(m) && !m.asleep) {
        m.asleep = true;
        ev?.push({ t: "sleep", id: m.id });
      }
  if (certain(f)) {
    // Whoever has not come down yet does it for this.
    while (f.lift.some((m) => m.top === true)) arrive(f, ev, true);
    for (const m of f.room) if (m.top === true && !m.full) ((m.full = true), (m.free = 0), ev?.push({ t: "full", id: m.id, early: true }));
    f.over = "won";
    f.early = true;
    return;
  }
  morning(f, ev);
}
/**
 * Whether END TURN wins tomorrow whatever comes until then, without a card: nothing of it falls by lot, and whoever sits at the top has no week after this one, and has not begun this one, or come back, only today: then he has not
 * said his piece yet. "His whole trick ran past in one log line", and "it felt like being let off, not like finishing him" (two players on Hard, the same day). The day after the great turn was played for nothing in 11 of 13
 * fights: "The button already said 'wins', and half my hand did not matter" (three players on Hard, 30 December 2026). So he signs on the evening that decided it. What that evening costs is paid.
 */
function certain(f: Fight): boolean {
  if ((f.rules["on"] ?? 0) < SEES || f.peeks !== undefined || f.begun === f.day || [...f.room, ...f.lift].some((m) => m.top === true && m.more > 0)) return false;
  const x: Fight = { ...clone(f), peeks: { lot: false } };
  morning(x, null);
  if (x.over === null) finish(x, false, null);
  // Nor does it cost him anything on the way there, as an answer of the gnome's does.
  return isWon(x) && x.peeks!.lot === false && x.patience >= f.patience;
}

/** Somebody takes the `to`th place in their row, and the others close up. */
export function seat(f: Pick<Fight, "crew" | "room">, id: number, to: number): void {
  const row = f.crew.some((m) => m.id === id) ? f.crew : f.room, i = row.findIndex((m) => m.id === id);
  if (i >= 0) row.splice(to, 0, ...row.splice(i, 1));
}
/** What it costs to have somebody go there: home for nothing. */
export const feeTo = (f: Pick<Fight, "moved" | "rules" | "stands">, to: number | typeof HOME | null): number => (to === HOME ? 0 : fee(f));
/** What it costs him now: with the Work Gloves on the first one of a day is for nothing, and with Relocation Package out all of them. */
export const fee = (f: Pick<Fight, "moved" | "rules" | "stands">): number => ((f.moved ?? 0) < (f.rules["carries"] ?? 0) || (f.stands.moves ?? 0) > 0 ? 0 : (f.rules["moving"] ?? MOVING));
/** One of his has been relocated: with Relocation Package out they outdo whoever sits before them there. Nobody works for it: what costs nothing would go round for ever. */
const settles = (f: Fight, m: Man, ev: Log): void => void ((f.stands.moves ?? 0) > 0 && pair(f, before(f, m), m, ev));
/** After whoever goes first it is from left to right. */
const inOrder = (f: Pick<Fight, "aim" | "room">, first: number | undefined): number[] => [...(first === undefined ? [] : [first]), ...f.room.toSorted((a, b) => Number(waitsLast(a)) - Number(waitsLast(b))).map((m) => m.id).filter((n) => n !== first && f.aim.includes(n))];
/**
 * The Man Who Came Back is the last in line wherever he stands, if he is not pressed: a great night empties the room first, and what is left over is his. While it went from left to right all of it was his as soon
 * as the first one had signed, and nobody could clear the names (played by hand, 30 December 2026).
 */
const waitsLast = (m: Man): boolean => m.top === true && oddOf(m) === "returns";
/** Somebody has come into the room: they stand in line before him. */
function lineUp(f: Fight): void {
  const he = f.room.find((m) => waitsLast(m) && f.aim.includes(m.id));
  if (he !== undefined) f.aim = [...f.aim.filter((id) => id !== he.id), he.id];
}

/** The hours a Job Offer takes somebody with: so many for each in his row. */
export const offerLimit = (f: Pick<Fight, "crew">, each: number): number => each * f.crew.length;
/** The numbers of a card's first verb, for what is asked before it is played. */
const useOf = (f: Fight, uid: string) => ((c) => words.face(c.id, c.level).does[0]!)(cardOf(f, uid));

/** The hands a card acts with: `a` is whom it was let go on, `b` whom he is to outdo. */
function handsOf(f: Fight, uid: string, a: number | null, b: number | null, ev: Log): Work {
  const mine = (id: number | null): Man => f.crew.find((p) => p.id === id)!, foe = f.room.find((p) => p.id === a) ?? null, louder = f.rules["louder"] ?? 0;
  const shrug = (n: number): void => {
    const all = n + (f.rules["thicker"] ?? 0);
    f.desk[0].shrug += all;
    ev?.push({ t: "make", side: 0, by: 0, what: "shrug", n: all });
  };
  /** An Intern who works for somebody new to sign may be the one who makes room for them, and is not there the second time. */
  const again = (m: Man, times: number): void => {
    for (let i = 0; i < times && f.crew.includes(m); i++) work(f, 0, m, ev);
  };
  const brings = (n: number): void => {
    const had = f.hand.length;
    comes(f, n, ev);
    if (f.hand.length > had) f.free = [...(f.free ?? []), ...f.hand.slice(had)];
  };
  return {
    hand: (n) => strike(f, 0, n + louder, 0, ev, foe),
    handEmails: (n, each) => strike(f, 0, n + louder + each * f.desk[0].emails, 0, ev, foe),
    allHand(n) {
      for (let i = f.crew.length; i > 0 && f.over === null; i--) strike(f, 0, n + louder, 0, ev);
    },
    shrug, answers: (each) => void (f.answers = (f.answers ?? 0) + each),
    draw: (n) => deal(f, n, ev),
    brings,
    energy: (n) => void (f.energy += n),
    works: (times) => again(mine(a), times),
    urgent(times) {
      const m = mine(a), asked = { by: m.id, hours: 0 };
      for (let i = 0; i < times && f.crew.includes(m); i++) ((f.urgent = asked), work(f, 0, m, ev));
      delete f.urgent;
      make(f, m.id, "emails", asked.hours, ev);
    },
    step: (n) => up(f, mine(a), n, ev),
    same: () => ((m) => up(f, m, Math.max(...f.crew.map((p) => p.step)) - m.step, ev))(mine(a)),
    intern(n) {
      for (let i = 0; i < n && f.over === null; i++) {
        const m = man(f, "intern", 1, 1);
        if (sit(f, m, ev, "street")) work(f, 0, m, ev);
      }
    },
    sign: () => foe !== null && filled(f, foe, ev),
    calls: (n) => make(f, 0, "calls", n, ev),
    cans(n, who) {
      const some = who === "rivals" ? rivals(f) : null;
      for (const m of f.crew) if (who === "all" ? !m.asleep : who === "new" ? f.today.includes(m.id) : some!.has(m.id)) m.cans += n;
      if (who === "all") ev?.push({ t: "cans", side: 0, by: 0, n });
    },
    last(times) {
      const m = mine(a), to = f.crew.length - 1;
      seat(f, m.id, to);
      ev?.push({ t: "seat", id: m.id, to });
      settles(f, m, ev);
      again(m, times);
    },
    swap(times) {
      const two = [mine(a), mine(b)] as const, at = two.map((m) => f.crew.indexOf(m));
      two.forEach((m, i) => {
        seat(f, m.id, at[1 - i]!);
        ev?.push({ t: "seat", id: m.id, to: at[1 - i]! });
      });
      for (const m of two) {
        settles(f, m, ev);
        again(m, times);
      }
    },
    sip(times) {
      const m = mine(a);
      m.cans--;
      again(m, times);
    },
    wake() {
      f.alarm = true;
      for (const m of f.crew) m.asleep = false;
    },
    everybody: () => void round(f, ev, false),
    highest(times) {
      const m = highest(f);
      if (m === null) return;
      up(f, m, 1, ev);
      again(m, times);
    },
    titles() {
      for (const m of f.crew.slice()) if (m.step === 1) up(f, m, 1, ev);
    },
    rival: () => pair(f, mine(b), mine(a), ev),
    mutual(works) {
      const two = [mine(a), mine(b)] as const;
      pair(f, two[1], two[0], ev);
      pair(f, two[0], two[1], ev);
      for (const m of two) again(m, works);
    },
    standup(n) {
      const some = new Set([...[highest(f) ?? foremost(f)], ...outdoing(f)]);
      for (const m of f.crew.slice()) if (some.has(m) && f.crew.includes(m) && f.over === null) up(f, m, n, ev);
    },
    drawRivals: (more) => deal(f, Math.max(1, f.crew.reduce((n, p) => n + p.rivals.length, 0) + more), ev),
    call(n) {
      const m = mine(a);
      f.desk[0].calls += n;
      ev?.push({ t: "make", side: 0, by: 0, what: "calls", n });
      // As with a Chief of Staff: calls send nobody to work who makes them, and go on ringing for whoever comes after. On a Networker one such card rang 90 phones and the next 102, and three of four rooms of act 2 were over on their first day (a player on Hard, 31 December 2026).
      if (PEOPLE[jobIn(f.crew, m, lastOut(f, 0)) ?? m.who]!.does === "calls") return work(f, 0, m, ev);
      let first = true;
      each(f, 0, m, ev, () => {
        if (first) work(f, 0, m, ev); else called(f, () => work(f, 0, m, ev));
        first = false;
      });
    },
    joins(who, step) {
      const m: Man = { ...man(f, who, step, 1), cans: (TUNE.cans === "days" ? f.day : TUNE.cans) + firstCans(f), card: uid, since: f.day, ...((PEOPLE[who]!.several ?? 1) > 1 ? { many: PEOPLE[who]!.several! } : {}) }, drawn = f.free?.includes(uid) !== true, starts = drawn && (f.gratis ?? 0) > 0;
      if (allRest(f) && !starts) f.started = [...(f.started ?? []), uid];
      if (starts) {
        f.gratis!--;
        f.started = [...(f.started ?? []), uid];
        const others = f.gratis === 0 ? f.hand.filter((x) => x !== uid && isHis(f, x) && f.free?.includes(x) !== true) : [];
        if (others.length > 0) {
          f.hand = f.hand.filter((x) => !others.includes(x));
          f.draw = shuffle(f, [...f.draw, ...others]);
        }
      }
      // Whoever comes in numbers sits down with those who are there, and the card can be played again.
      const with_ = theirKind(f, who);
      if (with_ !== undefined) {
        gains(f, with_, manyOf(m), ev);
        if (step > with_.step) up(f, with_, step - with_.step, ev);
        f.used.push(uid);
        if (drawn || TUNE.atOnce) for (let i = 0; i < TUNE.works; i++) work(f, 0, with_, ev);
        return;
      }
      // They sit down before anybody goes: with Exit Interview out whoever goes may have somebody sign first, who took the seat (30 December 2026).
      const weak = makesRoom(f, who, b === null ? undefined : mine(b)) ?? [];
      for (const q of weak) q.going = true;
      f.crew.splice(a!, 0, m);
      ev?.push({ t: "join", man: { ...m, rivals: [] }, from: "street", to: a!, ...(weak.length > 0 ? { out: weak.map((q) => q.id) } : {}) });
      for (const q of weak) goesHome(f, q, ev);
      if (f.over !== null || !f.crew.includes(m)) return;
      if (f.stands.openplan > 0 || (starts && (f.rules["tees"] ?? 0) > 0)) pair(f, before(f, m), m, ev);
      if (!drawn && !TUNE.atOnce) return;
      for (let i = 0; i < TUNE.works; i++) work(f, 0, m, ev);
      if (f.over === null) deal(f, TUNE.draws, ev);
    },
    // A fight that was begun before there was such a card knows nothing of it.
    stand(what, n) {
      f.stands[what] = (f.stands[what] ?? 0) + n;
      if (DAILY.has(what)) daily(f, what, n, ev);
    },
    perPeople(what, every) {
      const n = Math.floor(f.crew.length / every);
      if (what === "energy") f.energy += n;
      else deal(f, Math.max(1, n), ev);
    },
    screens: (hours) => void (f.screens = (f.screens ?? 0) + hours),
    friends() {
      for (let i = f.today.length; i > 0 && hasSeat(f, "intern"); i--) sit(f, man(f, "intern", 1, 1), ev, "street");
    },
    letGo(n) {
      goesHome(f, mine(a), ev);
      brings(n);
    },
    handBy: (what, each) => strike(f, 0, louder + each * (what === "cans" ? f.crew.reduce((n, m) => n + m.cans, 0) : highestStep(f)), 0, ev, foe),
    shrugRivals: (n, each) => shrug(n + each * outdoing(f).length),
    shrugBy: (what, each, least) => shrug(Math.max(least, each * (what === "highest" ? highestStep(f) : f.crew.filter((m) => m.asleep).length))),
    sleepwalk(times) {
      for (const m of f.crew.filter((x) => x.asleep)) {
        if (f.over !== null || !f.crew.includes(m)) continue;
        m.asleep = false;
        again(m, times);
        m.asleep = true;
      }
    },
    dayOff(n) {
      const m = mine(a);
      up(f, m, n, ev);
      m.asleep = true;
      ev?.push({ t: "sleep", id: m.id });
    },
    emails: (n, by) => make(f, 0, "emails", n * (by === "steps" ? f.crew.reduce((k, m) => k + m.step, 0) : 1), ev),
    worksBySteps: () => ((m) => again(m, m.step))(mine(a)),
    cake(every) {
      const m = f.crew.reduce((x, y) => (y.cans > x.cans ? y : x)), n = Math.floor(m.cans / every);
      m.cans = 0;
      up(f, m, n, ev);
    },
    podium(above) {
      const [m, q] = [mine(a), mine(b)];
      pair(f, q, m, ev);
      if (q.step + above > m.step) up(f, m, q.step + above - m.step, ev);
    },
    seating() {
      for (const m of f.crew) pair(f, before(f, m), m, ev);
    },
    inboxZero(every) {
      const n = Math.floor(f.desk[0].emails / every);
      make(f, 0, "emails", -f.desk[0].emails, ev);
      f.energy += n;
      deal(f, 1, ev);
    },
    thread(n, more) {
      const long = n + longer(f) + louder;
      strike(f, 0, long, 0, ev, foe);
      make(f, 0, "emails", long, ev);
      f.thread = (f.thread ?? 0) + more;
    },
    unsubscribe(more) {
      const some = fridge(f);
      f.hand = f.hand.filter((x) => !some.includes(x));
      deal(f, some.length + more, ev);
    },
    demote: () => foe !== null && up(f, foe, 1 - foe.step, ev),
    sleepIn() {
      if (foe !== null) foe.asleep = true;
    },
  };
}

/** By how much the long thread of the run is longer than it began. */
export const longer = (f: Pick<Fight, "rules" | "thread">): number => (f.rules["thread"] ?? 0) + (f.thread ?? 0);
/** What he holds of the list that hung on his fridge. */
const fridge = (f: Pick<Fight, "hand" | "cards">): readonly string[] => f.hand.filter((uid) => CARDS[cardOf(f, uid).id]?.rarity === "starter");
const goesFirst = (m: Man): boolean => JOBS[PEOPLE[m.who]!.does]?.first === true;
const sendsBack = (m: Man): boolean => PEOPLE[m.who]!.does === "sends" && !m.asleep && !m.full;
/** Whoever sends back the card he plays next, or null (act2.ts). */
export const reviewerOf = (f: Pick<Fight, "room" | "sent">): Man | null => (f.sent === true ? null : (f.room.find(sendsBack) ?? null));
/** What a card costs now; null for one that cannot be played. */
export const costOf = (f: Fight, uid: string): number | null => (forNothing(f, uid) ? 0 : ((c, who) => (who === null ? words.face(c.id, c.level).cost : TUNE.costs[PEOPLE[who]!.rung]))(cardOf(f, uid), whoOf(cardOf(f, uid).id)));
/** Whom Doug stands over: whoever sits after him. */
export const afterDoug = (f: Pick<Fight, "crew">): Man | null => f.crew[f.crew.findIndex((m) => m.who === ME) + 1] ?? null;
/** With Micromanager out: energy was paid for a card, and whoever he stands over works. */
export function stoodOver(f: Fight, times = f.stands.micro ?? 0, ev: Log = null): void {
  const m = afterDoug(f);
  if (m !== null) for (let i = 0; i < times; i++) work(f, 0, m, ev, ALONE, f.crew.find((q) => q.who === ME)!.id);
}
function play(f: Fight, uid: string, a: number | null, b: number | null, ev: Log): void {
  const { id, level } = cardOf(f, uid), { does } = words.face(id, level), cost = costOf(f, uid)!;
  f.energy -= cost;
  if (reviewerOf(f) !== null) {
    f.sent = true;
    ev?.push({ t: "back", uid });
    return;
  }
  f.hand.splice(f.hand.indexOf(uid), 1);
  ev?.push({ t: "card", uid, a });
  words.run(handsOf(f, uid, a, b, ev) as Parameters<typeof words.run>[0], does);
  if (stays(id)) {
    f.stays.push(uid);
    ev?.push({ t: "stays", uid });
  } else if (whoOf(id) === null) {
    f.used.push(uid);
    if ((f.stands.tomorrow ?? 0) > 0) f.last = [...(f.last ?? []).filter((x) => x !== uid), uid].slice(-f.stands.tomorrow!);
  }
  // Micromanager itself was paid for too.
  if (cost > 0) stoodOver(f, f.stands.micro ?? 0, ev);
  if (f.hand.length === 0 && f.over === null) deal(f, f.rules["empty"] ?? 0, ev);
}

// ---------------------------------------------------------------------------
// A fight from outside.

export type Begins = {
  readonly seed: number; readonly group: string; readonly deck: readonly CardInDeck[]; readonly rules: Rules;
  readonly patience: number; readonly most: number;
  /** Who comes along, in their order; on the first step, all of them. */
  readonly along?: readonly string[];
  /** Whether they cost him patience as the fight begins. */
  readonly bears?: boolean;
  /** Whether his people are cards of the deck (joins.ts). */
  readonly people?: boolean;
  /** The cards of those who started the last fight. */
  readonly started?: readonly string[];
  readonly horn?: boolean;
};

export function start({ seed, group, deck, patience, most, along = [], bears = false, people = false, started = [], horn = false, ...begins }: Begins): Fight {
  const B = BUILDINGS[group]!, rules = people ? joinRules(begins.rules, B.act) : begins.rules;
  let f: Fight = {
    rng: (seed * 7919 + 13) | 0, group, rules, cards: deck, day: 0, patience, most, energy: 0, over: null, ids: 0, along: along.length, works: 0, crew: [], room: [], lift: [], aim: [], desk: [table(), table()],
    hand: [], draw: [], used: [], stays: [], stands: { ...NOTHING }, alarm: false, fewer: 0, sits: false, came: 0, today: [], noDesk: [], horn: horn ? { left: true, now: false } : null,
  };
  f.crew.push(man(f, ME, 1, 0));
  f.desk[0].emails = rules["mail"] ?? 0;
  for (const who of along) f.crew.push(man(f, who, 1, 1));
  // Nobody gives in at the door.
  if (bears && along.length > 0) f = { ...f, bore: Object.fromEntries(f.crew.slice(1).map((m) => [m.id, bearing(m.who)])), patience: Math.max(1, patience - along.reduce((n, who) => n + bearing(who), 0)) };
  const size = (rules["size"] ?? 1) * (people ? longAs(B, (rules["foeHits"] ?? 1) > 1) : 1);
  B.who.forEach((group, i) => {
    for (const who of atTheEnds(shuffle(f, group.slice()))) f.lift.push({ ...man(f, ...readWho(who), (B.weeks[i] ?? 1) * size), ...(howMany(who) > 1 ? { many: howMany(who) } : {}) });
  });
  // Of two who work double shifts one sleeps while the other works.
  f.lift.filter((m) => PEOPLE[m.who]!.does === "double").forEach((m, i) => (m.asleep = i % 2 === 1));
  const [who] = B.top, top = man(f, ...readWho(who), 1);
  top.free = top.week = Math.round(bossWeek(B, (rules["foeHits"] ?? 1) > 1 && people) * size);
  top.top = true;
  // On Hard he stands higher from the first day on. Whoever makes the whole room more does not, for a step of his is many hours of theirs; he hands over more himself (`besides`).
  if (climbs(f, top)) top.step = Math.min(TOP, top.step + hardBy(rules, B.act).boss);
  top.more = oddOf(top) === "fails" ? WEEKS - 1 : (B.again ?? 0);
  f.lift.push(top);
  f.draw = shuffle(f, deck.map((c) => c.uid));
  // Those he chooses from lie in his hand before the day's cards do: all who did not start the last fight, or everybody where there is nobody else.
  if (people) {
    const his = f.draw.filter((uid) => whoOf(cardOf(f, uid).id) !== null), resting = dayOff(his, started), n = starters(his.length), some = his.filter((uid) => !resting.includes(uid));
    const up = some.slice(0, Math.max(n, TUNE.most));
    f.resting = resting;
    f.gratis = Math.min(n, up.length);
    f.draw = f.draw.filter((uid) => !up.includes(uid));
    f.hand = [...up];
  }
  morning(f, null);
  return f;
}

/** Whether a card costs nothing today whatever it costs else. */
export const forNothing = (f: Fight, uid: string): boolean => f.free?.includes(uid) === true || ((f.gratis ?? 0) > 0 && isHis(f, uid));

/** Whether a card can be let go on this one of his. */
export function fits(f: Fight, uid: string, m: Man): boolean {
  const { v, n } = useOf(f, uid) as { readonly v: string; readonly n?: number };
  if (v === "letGo") return m.who !== ME;
  if (v === "dayOff" || v === "last") return m.who !== ME && !m.asleep;
  if ((v === "works" || v === "urgent" || v === "call" || v === "sip" || v === "bySteps") && (m.asleep || (m.who === ME && rests(f)))) return false;
  if (v === "sip") return m.cans > 0;
  if (v === "step") return n! > 0 ? m.step < TOP : m.step > 1;
  if (v === "same") return m.step < Math.max(...f.crew.map((q) => q.step));
  return true;
}
/** With how many free hours at the most somebody signs for this card as the row is now; null for a card that is no offer. */
export const offerNow = (f: Fight, uid: string): number | null => ((use) => (use.v === "offer" ? offerLimit(f, use.each!) : null))(useOf(f, uid) as { readonly v: string; readonly each?: number });
/** Whether a card can be let go on this one of theirs. */
export function takes(f: Fight, uid: string, m: Man): boolean {
  const use = useOf(f, uid) as { readonly v: string; readonly each?: number }, gate = gateOf(f);
  if ((use.v === "sleepIn" && m.asleep) || (use.v === "demote" && m.step < 2) || (gate !== null && gate !== m)) return false;
  return !m.full && (use.v !== "offer" || (!isOwner(m.who) && m.top !== true && m.free <= offerLimit(f, use.each!)));
}
/** Whether `a` can be made to outdo `b`. */
const outdoes = (a: Man, b: Man): boolean => a.who !== b.who && !b.rivals.includes(a.id);
/** Whether a card for two of his can be let go on `a` and then on `b`. Of two who are linked already one may still have steps to go up by it. */
function pairs(f: Fight, uid: string, a: Man, b: Man): boolean {
  const { v, above = 0 } = useOf(f, uid) as { readonly v: string; readonly above?: number };
  if (v === "swap") return a !== b && [a, b].some((m) => !m.asleep && !(m.who === ME && rests(f)));
  if (v === "mutual") return a.who !== b.who && (outdoes(a, b) || outdoes(b, a));
  return outdoes(a, b) || (v === "olympics" && a.who !== b.who && a.step < Math.min(TOP, b.step + above));
}

export type Do =
  | { readonly key: string; readonly kind: "end" | "overtime" | "sit" | "horn" }
  | { readonly key: string; readonly kind: "aim"; readonly at: number }
  | { readonly key: string; readonly kind: "answer"; readonly at: number; readonly a: 0 | 1 }
  | { readonly key: string; readonly kind: "seat"; readonly at: number; readonly to: number | typeof HOME }
  | { readonly key: string; readonly kind: "play"; readonly uid: string; readonly a: number | null; readonly b: number | null };

/** Whether a card for the open table would do anything now: emails can only go where there are some. */
const does = (f: Fight, uid: string): boolean => idle(f, uid) === null;
/** What is missing for a card to do anything. */
export type Missing = "emails" | "desks" | "rivals" | "signed" | "sleepers" | "awake" | "steps" | "cans" | "row" | "fridge";
type Asks = { readonly n?: number; readonly every?: number; readonly more?: number };
const NEEDS: Readonly<Partial<Record<FightVerb, (f: Fight, p: Asks) => Missing | null>>> = {
  intern: (f) => (hasSeat(f, "intern") ? null : "desks"),
  friends: (f) => (f.today.length === 0 ? "signed" : hasSeat(f, "intern") ? null : "desks"),
  newcans: (f) => (f.today.length === 0 ? "signed" : null),
  rivalcans: (f) => (rivals(f).size === 0 ? "rivals" : null),
  ...(Object.fromEntries((["everybody", "cans"] as const).map((v) => [v, (f: Fight) => (f.crew.some((m) => !m.asleep && !(m.who === ME && rests(f))) ? null : "awake")])) as object),
  sleepwalk: (f) => (f.crew.some((m) => m.asleep) ? null : "sleepers"),
  titles: (f) => (f.crew.some((m) => m.step === 1) ? null : "steps"),
  unsubscribe: (f, p) => (p.more! < 1 && fridge(f).length === 0 ? "fridge" : null),
  cake: (f, p) => (Math.max(...f.crew.map((m) => m.cans)) < p.every! ? "cans" : null),
  headcount: (f, p) => (f.crew.length < p.every! ? "row" : null),
  seating: (f) => (f.crew.length < 2 ? "row" : null),
};
/** Why a card for the open table would do nothing now, or null: it is not taken for nothing (three players by hand, 2026-12-27). */
export function idle(f: Fight, uid: string): Missing | null {
  const does = ((c) => words.face(c.id, c.level).does)(cardOf(f, uid)) as readonly (Asks & { readonly v: FightVerb })[], [first] = does;
  if (first === undefined) return null;
  if (f.rules["on"] === undefined) return first.v === "intern" ? NEEDS.intern!(f, first) : null;
  const missing = does.map((u) => NEEDS[u.v]?.(f, u) ?? null);
  return missing.includes(null) ? null : missing[0]!;
}

/** Out of the row: whoever is relocated there goes home, and with Exit Interview out works first. */
export const HOME = "home";
export const canGoHome = (f: Pick<Fight, "rules" | "stands">, m: Pick<Man, "who">): boolean => (inTrial(f) || lastWords(f)) && m.who !== ME;
/** The key of having somebody take the `to`th place in their row, or go home. */
export const seatKey = (id: number, to: number | typeof HOME): string => `seat:${id}:${to}`;
/** Everything that can be done now. */
export function legal(f: Fight): readonly Do[] {
  if (f.over !== null) return [];
  const out: Do[] = [{ key: "end", kind: "end" }, { key: "ot", kind: "overtime" }];
  for (const uid of f.hand) {
    const { id } = cardOf(f, uid), cost = costOf(f, uid);
    if (cost === null || cost > f.energy) continue;
    const put = (a: number | null, b: number | null): void => void out.push({ key: `play:${uid}${a === null ? "" : `:${a}`}${b === null ? "" : `:${b}`}`, kind: "play", uid, a, b });
    switch (dropOn(id)) {
      case "none": if (does(f, uid)) put(null, null); break;
      case "foe": for (const m of f.room) if (takes(f, uid, m)) put(m.id, null); break;
      case "mine": for (const m of f.crew) if (fits(f, uid, m)) put(m.id, null); break;
      // In a full row they are set down on somebody, who goes home for them (a player by hand, 2026-12-29: his own Captain could not sit, and nobody could be sent home).
      case "seat":
        if (hasSeat(f, whoOf(id)!)) for (let to = 0; to <= f.crew.length; to++) put(to, null);
        else f.crew.forEach((m, to) => m.who !== ME && makesRoom(f, whoOf(id)!, m) !== null && put(to, m.id));
        break;
      case "two": for (const a of f.crew) for (const b of f.crew) if (pairs(f, uid, a, b)) put(a.id, b.id);
    }
  }
  for (const x of f.asks ?? []) for (const a of [0, 1] as const) out.push({ key: `answer:${x.by}:${a}`, kind: "answer", at: x.by, a });
  out.push({ key: "sit", kind: "sit" });
  if (f.room.length > 1 && gateOf(f) === null) for (const m of f.room) if (!m.full && m.id !== f.aim[0]) out.push({ key: `aim:${m.id}`, kind: "aim", at: m.id });
  if (f.horn?.left === true) out.push({ key: "horn", kind: "horn" });
  if (f.energy >= fee(f)) for (const row of [f.crew, f.room]) row.forEach((m, i) => m.top !== true && row.forEach((_, to) => to !== i && out.push({ key: seatKey(m.id, to), kind: "seat", at: m.id, to })));
  for (const m of f.crew) if (canGoHome(f, m)) out.push({ key: seatKey(m.id, HOME), kind: "seat", at: m.id, to: HOME });
  return out;
}

/** Does it to this very state: for whoever looks ahead on copies of his own. */
export function apply(f: Fight, key: string, ev: Log = null): Fight {
  if (f.over !== null) return f;
  delete f.joined;
  if (key === "end" || key === "ot") {
    finish(f, key === "ot", ev);
    return f;
  }
  const [verb, x, a, b] = key.split(":");
  const id = (n: string | undefined): number | null => (n === undefined ? null : Number(n));
  switch (verb) {
    case "sit":
      f.sits = !f.sits;
      ev?.push({ t: "sits", on: f.sits });
      break;
    case "answer": ((x_) => x_ !== undefined && answers(f, x_, Number(a) as 0 | 1, ev))((f.asks ?? []).find((q) => q.by === Number(x))); break;
    case "horn":
      f.horn = { left: false, now: true };
      ev?.push({ t: "horn" });
      break;
    case "aim": {
      // After whoever goes first it is from left to right again. Whom he had pressed before stood second, which nothing
      // showed: the same picture gave two very different nights (two players by hand, six times, 2026-12-28).
      const at = Number(x);
      f.aim = inOrder(f, at);
      ev?.push({ t: "aim", id: at });
      break;
    }
    case "seat": {
      const m = f.crew.find((p) => p.id === Number(x));
      if (a === HOME) {
        goesHome(f, m!, ev);
        break;
      }
      f.energy -= fee(f);
      f.moved = (f.moved ?? 0) + 1;
      seat(f, Number(x), Number(a));
      f.aim = inOrder(f, f.aim[0]);
      ev?.push({ t: "seat", id: Number(x), to: Number(a) });
      if (m !== undefined) settles(f, m, ev);
      break;
    }
    case "play": play(f, x!, id(a), id(b), ev);
  }
  introduces(f.crew, f.room);
  return f;
}
export function step(was: Fight, key: string): { readonly state: Fight; readonly events: readonly Ev[] } {
  const events: Ev[] = [];
  return { state: apply(clone(was), key, events), events };
}

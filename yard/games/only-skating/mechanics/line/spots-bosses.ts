// The bosses' own places (spots.ts, spot-verbs.ts): one idea each, on the stage before her first card, that grows and
// answers a huge landing with something to see (docs/yard/only-skating/bosses.md, which has the why and the counts). The
// foes, their health and their moves are content/act1.ts's; numbers here are Hard's with Regular's beside them.

import type { EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { andList, blowsOf, capitalize, enemyByUid, enemyDef, enemyMaxHp } from "../../../../packages/core/src/index.ts";
import { foe } from "../../content/keys.ts";
import { REGULAR } from "../../content/level.ts";
import type { Kind, Landing, SpotDid, SpotMark } from "../types.ts";
import { KINDS, LINE_EV } from "../types.ts";
import { DEEP_POOL } from "./deep-pool.ts";
import { landingOf } from "./landing.ts";
import { landsFree } from "./payload.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import { LINE_TUNING } from "./tuning.ts";
import type { Falls, SpotAt, SpotEnd, SpotHeard, SpotRow } from "./spot-verbs.ts";
import { acts, costs, figure, goes, heHitsHer, isHard, kindOf, moved, noTrick, placeCostsHer, placeHits, placeHitsPastBlock, showing, stepsIn, strikes, wordsOnly } from "./spot-verbs.ts";

/** The health a man she stops tears off the Pay Wagon, whatever Block it has: so what he is worth is one number on every turn. A new player has little Block, so on Regular a man is worth more. */
export const PLATE = { hard: 40, regular: 70 } as const;
export const plateOf = (hard: boolean): number => (hard ? PLATE.hard : PLATE.regular);
/** What stands on each man for it (content/act1.ts). */
export const backPay = (hard: boolean): string => `He hits once and goes home. If your Block stops all of his hit, he tears a plate off the Pay Wagon first: it loses ${plateOf(hard)} health, whatever Block it has.`;

/**
 * What each plate that is off adds to the Pay Wagon's shot (content/act1.ts has what it hits for with all of them on), since
 * there was a gun behind it. The number to turn for a harder or a kinder fight.
 */
export const GUN = { hard: 3, regular: 1 } as const;
const gunOf = (hard: boolean): number => (hard ? GUN.hard : GUN.regular);
/** What stands on the Wagon for it (content/act1.ts). */
export const gunsSay = (hard: boolean): string => `From turn 2 it fires every turn. There is a gun behind each plate, so every plate that is off makes it hit ${gunOf(hard)} harder.`;
/** Its guns that lie open and fire with its next shot, and those the men have torn free since, which fire from the one after. */
const guns = ({ now }: Pick<SpotAt, "now">): { readonly fire: number; readonly free: number } => ({ fire: now.on[0] ?? 0, free: now.on[1] ?? 0 });
/** The most guns its side has room for on the stage (client/skin/cast.ts). */
export const GUNS_SHOWN = 10;

/** The plate one of them tears off, by its name on the stage. */
const TORN = "plate";
const wagonOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "pay_wagon")[0] ?? null;
const plates = (heard: readonly SpotHeard[]): readonly SpotHeard[] => heard.filter((h) => h.ev === LINE_EV.spotMoved && h.thing === TORN && h.at === "foes");

/** He takes what he is owed out of the Wagon, and goes; the gun behind it lies open. */
function tears(at: SpotAt, uid: number): void {
  const { es, now } = at, { fire, free } = guns(at);
  const [wagon, n] = [wagonOf(at), plateOf(isHard(es))];
  if (wagon !== null) {
    now.on = [fire, free + 1];
    moved(es, n, 1, () => `He tears a plate off the Pay Wagon: ${n} health.`, uid, TORN);
    placeHitsPastBlock(es, wagon, n);
  }
  goes(es, uid);
}

// ---- Lord Alabaster ------------------------------------------------------------------------------------------------------

/**
 * Lord Alabaster's numbers, all of them, Hard's with Regular's beside them (his Attendants are content/act3.ts's). `her`,
 * what a mark costs her on each floor, first to last, is the one to turn for a harder or a kinder fight: it is what he
 * asks of a deck that is far too strong as well. `floor`, his health on each, makes him longer and asks such a deck little.
 *
 * The owner, 2026-12-23, of a boss that fell too soon: "help figure out how to keep the fun but give it some challenge."
 * So no landing is too big for him and none is made smaller: it is worth one floor, and each floor wants marks of its own.
 */
export const LORD = {
  /** His health on each floor on Hard; Regular's share of it is the act's (content/level.ts). */
  floor: [600, 900, 1300],
  /** The marks a floor wants before he sets foot on it and she can land on him. */
  wants: { hard: 4, regular: 3 },
  /** What a mark costs him as her turn ends, and what it costs her on each floor. */
  him: { hard: 80, regular: 52 },
  her: { hard: [1, 1, 2], regular: [1, 1, 2] },
  /** The marks each Attendant rubs out as her turn ends, if he still stands. */
  rubs: { hard: 1, regular: 1 },
  /** What he hits for as he calls his Attendants and as he comes for her himself, turn about, before the act's level. */
  hits: { calls: 3, comes: 4 },
} as const;
/** How often he has it filled in: once for every floor but the last. */
const FILLS = LORD.floor.length - 1;
const lordOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "lord")[0] ?? null;
/** One of his numbers at this difficulty. */
const lords = <T>(n: { readonly hard: T; readonly regular: T }, hard: boolean): T => (hard ? n.hard : n.regular);
const floorsOf = (hard: boolean): readonly number[] => LORD.floor.map((hp) => (hard ? hp : Math.round(hp * REGULAR.hp)));
/** How many times he has had the floor filled in. */
const filled = ({ now }: SpotAt): number => now.on[0] ?? 0;
/** What a mark costs her on the floor he has now. */
const offHer = (at: SpotAt): number => lords<readonly number[]>(LORD.her, isHard(at.es))[filled(at)]!;
/** The marks it still wants before he comes out on it. */
const wanting = ({ es, now }: SpotAt): number => Math.max(0, lords(LORD.wants, isHard(es)) - now.n);
/** The marks that count as her turn ends: what is on the floor less what the Attendants still standing rub out first. */
const marksLeft = ({ es, now }: SpotAt, felled: readonly number[] = []): number => Math.max(0, now.n - lords(LORD.rubs, isHard(es)) * kindOf(es, "deep_attendant").filter((uid) => !felled.includes(uid)).length);
/** What the marks do as her turn ends, or as he falls before that: how many count, what they cost her and take off him, and where that leaves him. `fallen`: her landing fells him, and they are paid for then. */
type MarksDo = { readonly n: number; readonly her: number; readonly him: number; readonly he: "fallen" | "stands" | "falls" | "beaten" };
/**
 * The one reckoning of it: the button's, of a landing not yet made (`end`), and the turn's end's own, once whatever she
 * did is done.
 */
function marksDo(at: SpotAt, end?: Extract<SpotEnd, { readonly landing: Landing }>): MarksDo {
  const [uid, l] = [lordOf(at), end?.landing];
  const lord = uid === null ? null : enemyByUid(at.es, uid as EnemyUid);
  // Where it fells him the marks are paid for as he falls: an Attendant the landing carries on to after him has rubbed his out by then,
  // and so has one it felled before him who is up again (Encore: LAND said 11 health, and the two rubbed two out).
  const falls = lord === null ? -1 : (l?.fells.indexOf(lord.uid) ?? -1), before = falls < 0 ? l?.fells : l!.fells.slice(0, falls);
  const n = marksLeft(at, before?.filter((uid) => !l!.up.includes(uid)));
  const her = n * offHer(at);
  if (lord === null || falls >= 0) return { n, her, him: 0, he: "fallen" };
  const him = n * lords(LORD.him, isHard(at.es));
  if (him < lord.hp + lord.block - (l?.hurts[lord.uid] ?? 0)) return { n, her, him, he: "stands" };
  // The fight is over with him on his last floor, and a fight that is won costs her nothing.
  return filled(at) < FILLS ? { n, her, him, he: "falls" } : { n, her: 0, him, he: "beaten" };
}
const SAND_COMES = "The sand comes down over his floor.";
/** The same in words, on the button and in the telling of the turn. */
function marksSay({ n, her, him, he }: MarksDo): string {
  const [marks, sand] = [`${n} ${n === 1 ? "mark" : "marks"} on his floor`, "Then he has them filled in."];
  if (n === 0) return SAND_COMES;
  if (he === "beaten") return `${marks}, and he goes down for good.`;
  return `${marks}: you lose ${her} health${he === "fallen" ? `. ${sand}` : he === "stands" ? `, and he loses ${him}.` : `, and he goes down. ${sand}`}`;
}
/**
 * He has fallen, whatever felled him: the marks he fell among are paid for, the sand goes over all of them, and he is up
 * beside the next floor in the same moment, clean. No time lies between two floors: what she does from here on is on the new one.
 */
function fillsIn(at: SpotAt): void {
  const { es, now } = at;
  const n = marksLeft(at), her = n * offHer(at);
  if (n > 0) {
    moved(es, n, covers(n), () => marksSay({ n, her, him: 0, he: "fallen" }), lordOf(at) ?? undefined);
    placeCostsHer(at, her);
  }
  now.on = [filled(at) + 1];
  now.n = 0;
  moved(es, FILLS - filled(at), 1, () => SAND_COMES, undefined, `sand${filled(at)}`);
}
/** How many marks the floor has on the stage at the most (client/skin/spots/pool.ts). */
const FLOOR_HOLDS = 24;
const covers = (n: number): number => Math.min(1, n / FLOOR_HOLDS);
/** His fight in a sentence, with what a mark costs on the floor he has now. */
const floorSays = (hard: boolean, her: number): string => `Each trick marks his floor. Each turn a mark costs him ${lords(LORD.him, hard)} health and you ${her}.`;

// ---- The Town Clock ------------------------------------------------------------------------------------------------------

/** The Town Clock's numbers: where its hand stands as the fight begins, the turn it strikes from, and what an hour costs her. */
export const CLOCK = { opens: 1, from: 2, per: { hard: 1, regular: 0.5 } } as const;
/** The hour after this one: past twelve it is one again. */
export const nextHour = (h: number): number => (h % 12) + 1;
/** The hour it was so many tricks before this one. */
const hourAgo = (h: number, tricks: number): number => ((((h - 1 - tricks) % 12) + 12) % 12) + 1;
/** What it costs her as her turn ends at this hour. */
const strikeAt = (h: number, hard: boolean): number => Math.ceil(h * (hard ? CLOCK.per.hard : CLOCK.per.regular));
const strikeOf = ({ es, now }: SpotAt): number => (es.enc.turn < CLOCK.from ? 0 : strikeAt(now.n, isHard(es)));

// ---- the Giant at the Gate -----------------------------------------------------------------------------------------------

/**
 * The Giant's two hammers, on Regular and on Hard: what each weighs as the fight opens, which is the least it ever does;
 * and by how much the one that has hit her is heavier from then on and the other lighter. If they only grew, a small deck
 * would always be dead: it can't outlast them.
 */
export const HAMMERS = { least: [4, 8], by: [4, 8] } as const;
/** The hammer for a landing, which is the left one as she sees him, and the one for a ride: their places in `now.on`. */
export const [LANDS, RIDES] = [0, 1] as const;
type Hammer = typeof LANDS | typeof RIDES;
const giantOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "giant")[0] ?? null;
/** The hammer in his hand: the one her turn has ended on (`now.n`, 0 while it is hers), and till then the ride's, since a landing asks for its own (`does`). */
const inHand = ({ now }: SpotAt): Hammer => (now.n === 0 ? RIDES : ((now.n - 1) as Hammer));
const weighs = ({ es, now }: SpotAt, h: Hammer): number => now.on[h] ?? HAMMERS.least[+isHard(es)]!;
/** What a hammer would take as things stand, with whatever halves his blow: the number that stands on it. 0 while he does nothing. */
function hammerHits(at: SpotAt, h: Hammer): number {
  const uid = giantOf(at), he = uid === null ? null : enemyByUid(at.es, uid as EnemyUid);
  if (he === null) return 0;
  const was = at.now.n;
  at.now.n = h + 1;
  try {
    return blowsOf(at.es, he)[0] ?? 0;
  } finally {
    at.now.n = was;
  }
}
/** What a landing says of the blow that comes back after it, on LAND: the number its whole fight is about. */
const hitsBack = (who: string, n: number): SpotDid => ({ n, later: true, name: "Hits back", then: `${who} hits you for ${n}`, says: `Then ${who} hits you for ${n}.`, mark: { does: "harder", n: `${n}`, most: true } });

/** What is written on a hammer, for the stage: 0 with nothing on it, nearer 1 the more it is and never there; and the number that stands for (client/skin/giant.ts). */
export const writtenAt = (n: number): number => n / (n + 1);
export const writtenFrom = (at: number): number => Math.round(at / (1 - at));

// ---- the Prizefighter ----------------------------------------------------------------------------------------------------

/**
 * His one blow a turn, on Regular and on Hard: what it is while he is whole, and how much health is 1 more in it: what she
 * has taken off him and what her line would take if she landed it on him now. So gathering hides nothing from him: before
 * that half the strong decks rode on until one landing had him down, and his blow had never grown (docs/yard/only-skating/bosses.md).
 */
export const PUNCH = { whole: [4, 8], each: [80, 70] } as const;
/** His rule as it stands on him, by its trait's name. */
export const HITS_BACK = "hits_back";
const fighterOf = ({ es }: Pick<SpotAt, "es">): EnemyInFight | null => {
  const uid = kindOf(es, "prizefighter")[0];
  return uid === undefined ? null : enemyByUid(es, uid as EnemyUid);
};
type EnemyInFight = NonNullable<ReturnType<typeof enemyByUid>>;
const lost = (he: EnemyInFight): number => he.maxHp - he.hp;
/** What a landing takes off him: all of him where he falls to it. */
const takes = (he: EnemyInFight, landing: Landing): number => (landing.fells.includes(he.uid) ? he.hp : Math.max(0, (landing.hurts[he.uid] ?? 0) - he.block));
/** What waits for him in her line. */
const waits = ({ es, s }: SpotAt, he: EnemyInFight): number => (s.cards.length === 0 ? 0 : takes(he, landingOf(es, s, he.uid)));
/** The points his blow is made of as things stand, or once `landing` is over and nothing waits; and the blow. */
const counted = (at: SpotAt, he: EnemyInFight, landing?: Landing): number => lost(he) + (landing === undefined ? waits(at, he) : takes(he, landing));
const punch = (at: SpotAt, he: EnemyInFight, landing?: Landing): number => PUNCH.whole[+isHard(at.es)]! + Math.floor(counted(at, he, landing) / PUNCH.each[+isHard(at.es)]!);
/** The number over his head: his blow with whatever halves it. */
const blow = (at: SpotAt, he: EnemyInFight): number => blowsOf(at.es, he)[0] ?? punch(at, he);

// ---- the Two Brothers ----------------------------------------------------------------------------------------------------

/**
 * Two of one size on the two ends of a plank over a barrel, and one blow a turn between them, on Regular and on Hard: who
 * has more health left stands on the ground, and he is the one who hits; for `level` while they are level, and 1 more for
 * each so many health he has more than the other. A landing stops at the one it is on, so the great one that fells the first of
 * them leaves the other whole, and he hits for 42 on Hard. `each` is the one to turn for a harder or a kinder fight.
 */
export const PLANK = { level: [6, 12], each: [50, 40] } as const;
type Swing = { readonly uid: number; readonly n: number };
/** What each of them has left, left to right, as things stand or once `landing` is over; one who is down has none and is not among them. */
const brothersLeft = ({ es }: Pick<SpotAt, "es">, landing?: Landing): readonly { readonly uid: number; readonly hp: number }[] =>
  kindOf(es, "brother").map((uid) => enemyByUid(es, uid as EnemyUid)!).map((e) => ({ uid: e.uid, hp: e.hp - (landing === undefined ? 0 : takes(e, landing)) })).filter((b) => b.hp > 0);
/** Who of them hits her and for how much; the left one while they are level. Once her turn is over it is settled who (`now.n`, 0 while it is hers), and what they lose in their own turn doesn't have the other hit her too. */
const swing = (at: SpotAt, landing?: Landing): Swing | null => {
  const up = brothersLeft(at, landing), settled = at.now.n;
  const he = settled === 0 ? up.reduce<(typeof up)[number] | undefined>((most, b) => (most === undefined || b.hp > most.hp ? b : most), undefined) : up.find((b) => b.uid === settled);
  if (he === undefined) return null;
  const h = +isHard(at.es), other = up.find((b) => b.uid !== he.uid)?.hp ?? 0;
  return { uid: he.uid, n: PLANK.level[h]! + Math.floor(Math.max(0, he.hp - other) / PLANK.each[h]!) };
};
/** How the plank lies with so much health on its left end and on its right: 0 with the left end on the ground, a half level, 1 with the right one. A small lead shows already; all the way down is only where the other end is empty. */
export const tilts = (left: number, right: number, whole: number): number => (left <= 0 ? 1 : right <= 0 ? 0 : 0.5 + (Math.sign(right - left) * Math.sqrt(Math.min(1, Math.abs(right - left) / whole))) / 2);
const plankLies = ({ es, now }: SpotAt): number => {
  const [left, right] = [0, 1].map((i) => enemyByUid(es, (now.on[i] ?? 0) as EnemyUid));
  return tilts(left?.hp ?? 0, right?.hp ?? 0, (left ?? right)?.maxHp ?? 1);
};

/**
 * Lord Alabaster's other way (`a3-collection`): four pieces of the park he took hang over the pool, one for each kind of
 * trick. `piece` is what one costs her as it comes down, once in the fight; `past` of it is health, whatever her Block, and
 * the rest his hit; `counts` is how many times over its kind scores from then on. He hits her himself from her second turn
 * on (`own`; content/act3.ts), so on the first nothing comes but what she drops. `past` is what a deck with Block for
 * everything pays, once for each kind it wants. `hp` is his health each time he stands there: when he falls he has what stands in the pool hung up again and is
 * up once more, so no one landing ends it, however large. What she had brought loose by then comes down on her all the same.
 * The second is the larger: the first a good line fells on her second turn, and after it she needs his pieces again.
 */
export const COLLECTION = { hp: [3000, 4200], own: { hard: 12, regular: 8 }, piece: { hard: 20, regular: 10 }, past: { hard: 5, regular: 2 }, counts: 2 } as const;
/** What a piece costs her in all, and what of that no Block stops. */
export const pieceHits = (hard: boolean): number => COLLECTION.piece[hard ? "hard" : "regular"];
export const piecePast = (hard: boolean): number => COLLECTION.past[hard ? "hard" : "regular"];
/** What of the pieces has got past her Block, as his blow has landed: its name on the stage. */
export const PAST = "past";
/** Each kind's piece (`on`, in the order of `KINDS`): it hangs; it has come loose over her; he lets it go as he makes his move; it stands in the pool. */
export const [UP, LOOSE, DOWN, FALLS] = [0, 1, 2, 3] as const;
/** What moves as he has what stood in the pool hauled back up (client/skin/spots/hung.ts). */
export const HAULS = "hauls";
const HAULED = "What stood in the pool goes back up.";
const pieceOf = ({ now }: { readonly now: Pick<SpotAt["now"], "on"> }, k: Kind): number => now.on[KINDS.indexOf(k)] ?? UP;
const piecesAt = (at: Parameters<typeof pieceOf>[0], where: number): readonly Kind[] => KINDS.filter((k) => pieceOf(at, k) === where);
/** The kinds whose pieces a card with these symbols on it would bring down, as the pool stands (`SpotTrickView.on`). */
export const bringsDown = (on: readonly number[], puts: Readonly<Partial<Record<Kind, number>>>): readonly Kind[] => piecesAt({ now: { on: [...on] } }, UP).filter((k) => (puts[k] ?? 0) > 0);
/** What a piece that is down does for her: said wherever it is, in the words a trick's points have everywhere. With no kind named it is the one spoken of. */
export const doubles = (...kinds: readonly Kind[]): string => `${kinds.length === 0 ? "that kind's points" : `the points of ${andList(kinds.map((k) => KIND_WORD[k].many))}`} count double`;
/** The same of what she carries: a line she rides on with has its tricks doubled as well, which is the reason to. */
export const doublesAll = (...kinds: readonly Kind[]): string => `${doubles(...kinds)}, in your line too`;
/**
 * When a piece she has brought loose hits her, for how much, and what comes of it and when: one way for the sign, the piece
 * itself, the card and what is said under each. Regression (2026-12-24, a first-time player): "hits you for 20. Then that
 * kind's points double" was read as at once and from the next card on, and nothing said that the line she carries doubles.
 */
export const falls = (n: number, past: number, ...kinds: readonly Kind[]): string => `as your turn ends: ${n}, and ${past} of it gets past your Block. ${after(...kinds)}`;
const after = (...kinds: readonly Kind[]): string => `From your next turn ${doublesAll(...kinds)}.`;
/** His fight in two sentences. */
const pieceSays = (hard: boolean): string => `The first trick of a kind hits you for ${pieceHits(hard)} as your turn ends. ${after()}`;
const collectorOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "lord_collection")[0] ?? null;
/** His health each time he gets back up, the next first (`n`: how often he has). */
const standsYet = ({ es, now }: SpotAt): readonly number[] => COLLECTION.hp.slice(now.n + 1).map((hp) => (isHard(es) ? hp : Math.round(hp * REGULAR.hp)));
/** Each piece by its name: what of the park it is. */
export const PIECE: Readonly<Record<Kind, string>> = { spin: "bowl", grind: "rail", hands: "stairs", flip: "ramp" };
/** One of them and what it does: "The rail comes loose", "The stairs come loose". */
const itsPiece = (k: Kind, one: string, many: string): string => `The ${PIECE[k]} ${PIECE[k].endsWith("s") ? many : one}`;

/** What the Cook does with her, as long as a pot hangs. */
const COOKS = "Land a pot's heat to tip it. Ride on under one, and he dips you in it.";

export const BOSS_SPOTS: Readonly<Record<string, SpotRow>> = {
  // She carries their back pay, says the Colonel at the gate. A man who can't get it out of her takes it out of the box it
  // was promised from, and whoever has been paid goes home, because pay is all he stayed for.
  "a1-boss": {
    says: (hard) => `Block a man's whole hit: the Wagon loses ${plateOf(hard)} health but hits ${gunOf(hard)} harder.`,
    rule: (hard) => `Each man hits you once and goes home. If your Block stops all of his hit, he tears a plate off the Wagon first, and it loses ${plateOf(hard)} health, whatever Block it has. There is a gun behind each plate: from turn 2 the Wagon fires every turn, and hits ${gunOf(hard)} harder for each plate that is off. You can't land on the Wagon while a man stands before it, but a landing on the men goes on through them into it. When the Wagon is down it's over.`,
    more: "Each man hits you once and goes home. A landing on the men goes on through them into the Wagon.",
    name: "Plates off",
    thing: "doors",
    sign: (h, at) => figure(at === null ? 2 : null, [{ does: "plate", n: `\u2212${plateOf(h)}` }, { does: "harder", n: `+${gunOf(h)}` }]),
    pays: [],
    place: true,
    allFight: true,
    boss: "pay_wagon",
    behind: (at, uid) => uid === wagonOf(at) && kindOf(at.es, "unpaid").length > 0,
    turnStarts: (at) => void (at.now.on = [guns(at).fire + guns(at).free, 0]),
    // The number over it is the shot it is about to fire: what the men tear free in the same turn fires from the next.
    attack: (at, uid, as) => (uid === wagonOf(at) ? { ...as, amount: as.amount + guns(at).fire * gunOf(isHard(at.es)) } : null),
    keepsBlock: (at, uid) => uid === wagonOf(at),
    acted: (at, uid, took) => {
      const { es, s, now } = at;
      if (uid !== wagonOf(at)) {
        if (!kindOf(es, "unpaid").includes(uid)) return;
        if (took > 0) goes(es, uid);
        else tears(at, uid);
        return;
      }
      if (es.enc.turn === 1) {
        now.n = enemyByUid(es, uid as EnemyUid)!.block;
        moved(es, now.n, 1, () => "The doors of the Pay Wagon slam shut.", uid);
      }
    },
    hears: (at, heard, landing) => {
      const off = plates(heard);
      const n = off.reduce((sum, h) => sum + h.n, 0);
      if (off.length === 0) return null;
      const box = enemyByUid(at.es, wagonOf(at)! as EnemyUid)!;
      const down = n >= box.hp - Math.max(0, (landing?.hurts[box.uid] ?? 0) - box.block);
      const says = `${off.length === 1 ? "A plate comes off" : `${numberWord(off.length).replace(/^./, (c) => c.toUpperCase())} plates come off`}: the Pay Wagon loses ${n} health${down ? ", and down it goes" : `, and hits ${off.length * gunOf(isHard(at.es))} harder from your next turn`}.`;
      return { n, later: true, name: down ? "Down it goes" : off.length === 1 ? "A plate off" : `${off.length} plates off`, says, mark: { does: "plate", n: `\u2212${n}` } };
    },
    hearsLandings: true,
    signs: (_, heard) => plates(heard).flatMap((h) => (h.foe === undefined ? [] : [{ foe: h.foe, does: "plate" as const, n: h.n, says: `Your Block stops all of his hit, so he tears ${h.n} health off the Pay Wagon.` }])),
    at: ({ es }) => (es.enc.turn > 1 ? 1 : 0),
    // How much is left of what the shut doors put up (`n`), and the guns that are run out: as the number over it goes up.
    things: (at) => ({ plates: platesLeft(at), guns: Math.min(1, guns(at).fire / GUNS_SHOWN) }),
  },
  // A tower at the gate with nobody in it but the iron man who strikes the bell. Its hand goes on with whatever she does. The
  // hour is what she loses and what she lands with, and a landing uses it up: so at each turn's end it is land or ride on.
  "a1-clock": {
    // What the hour brings and what it costs, both: with only the cost said, somebody new played few tricks and landed small (2026-12-24).
    says: "Each trick is an hour. A later one lands bigger but costs more health.",
    ahead: "Each trick is an hour: a late one lands bigger but costs more health a turn, past Block. After twelve comes one.",
    rule: `The hand starts at ${numberWord(CLOCK.opens)}. Each trick moves it one hour on, and after twelve comes one; a card that is no trick, like an Ollie, leaves it where it is. The hour is added to your multiplier. From turn ${CLOCK.from} it strikes as your turn ends, whether you land or ride on: on Hard you lose as much health as the hour, on Regular half of that, rounded up, and Block doesn't stop it. Then, if you landed, the hand drops back to ${numberWord(CLOCK.opens)}; if you rode on, it stays where it is. A landing that fells the clock comes before it strikes.`,
    more: `From turn ${CLOCK.from} it strikes as your turn ends, land or ride, past Block. If you landed, the hand then drops to ${numberWord(CLOCK.opens)}: a second landing that turn still has the hour.`,
    name: "The Hour",
    thing: "hour",
    // The hour alone: what it costs stands over the clock and on both buttons.
    sign: (_, at) => figure(at === null ? CLOCK.opens : at.now.n),
    skips: noTrick,
    pays: [],
    place: true,
    allFight: true,
    again: true,
    boss: "town_clock",
    opens: ({ now }) => void (now.n = CLOCK.opens),
    joined: ({ now }) => void (now.n = nextHour(now.n)),
    adds: ({ now }, ago) => hourAgo(now.n, ago),
    // A landing uses the hour up, one in the middle of her turn too: once it has struck, the hand drops.
    ended: ({ now }, end) => {
      if (end.t !== "ride") now.on = [1];
    },
    // What either end of her turn costs, and where that leaves the hand, is heard from the strike and the drop themselves, on the copy that prices it.
    hears: ({ now }, heard) => {
      const [struck, drops] = (["bell", "falls"] as const).map((thing) => heard.find((h) => h.ev === LINE_EV.spotMoved && h.thing === thing && h.at === "end"));
      if (struck === undefined && drops === undefined) return null;
      const after = drops?.n ?? now.n, hand = `the hand ${drops === undefined ? "stays at" : "drops back to"} ${numberWord(after)}.`;
      return { n: struck?.n ?? after, later: true, says: struck === undefined ? capitalize(hand) : `The clock strikes: you lose ${struck.n} health, and ${hand}`, mark: { does: "costs", n: `${after}`, most: true } };
    },
    hearsLandings: true,
    turnEnds: (at) => {
      const n = strikeOf(at), tower = kindOf(at.es, "town_clock")[0];
      if (n > 0) {
        moved(at.es, n, 1, () => `The clock strikes: you lose ${n} health.`, tower, "bell");
        placeCostsHer(at, n);
      }
      const landed = at.now.on.length > 0;
      at.now.on = [];
      if (!landed || at.now.n === CLOCK.opens) return;
      at.now.n = CLOCK.opens;
      moved(at.es, CLOCK.opens, CLOCK.opens / 12, () => `The hand drops back to ${numberWord(CLOCK.opens)}.`, tower, "falls");
    },
    at: ({ now }) => now.n / 12,
    // Over it, and in its own words: the hour as it stands, what that brings and what it costs, and on her first turn what it would cost on her next.
    stands: (at, uid) => {
      if (!kindOf(at.es, "town_clock").includes(uid)) return [];
      const hour = at.now.n, n = strikeAt(hour, isHard(at.es)), adds = `${capitalize(numberWord(hour))} o'clock adds ${hour} to your multiplier`;
      return at.es.enc.turn < CLOCK.from
        ? [{ id: "strikes_next", name: "Each trick is an hour", says: `${adds}, and from turn ${CLOCK.from} would cost you ${n} health as your turn ends, past Block.`, n }]
        : [{ id: "strikes_hour", name: "Each trick is an hour", says: `${adds}, and as your turn ends you lose ${n} health, past Block.`, n }];
    },
  },
  // The only way out of the city goes between his feet. He has a hammer for whoever stops and one for whoever doesn't.
  "a1-giant": {
    // Which hammer is for which end, and both halves of what a hit does: somebody new found either only by pointing (2026-12-24).
    says: (hard) => `Left hits if you land, right if you ride. It gains ${HAMMERS.by[+hard]}, the other loses ${HAMMERS.by[+hard]}.`,
    rule: (hard) => `As your turn ends he hits you once: with the left hammer if you landed, with the right one if you rode on. Each starts at ${HAMMERS.least[+hard]}. The one that hit is ${HAMMERS.by[+hard]} heavier from then on and the other ${HAMMERS.by[+hard]} lighter, but never less than ${HAMMERS.least[+hard]}. Only how your turn ends counts, not a landing in the middle of it. Block stops the hammer. He doesn't close in before turn ${LINE_TUNING.closing.enough}; from then on he does every turn, landed or not, and Block doesn't stop that.`,
    more: (hard) => `Neither goes below ${HAMMERS.least[+hard]}, and Block stops them. He doesn't close in before turn ${LINE_TUNING.closing.enough}; from then on he does every turn, and Block doesn't stop that.`,
    name: "Two Hammers",
    thing: "hammers",
    // What each takes now stands on the hammer itself, and on the button it is for: here is only how it goes on.
    sign: (h) => figure(null, [{ does: "heavier", n: `+${HAMMERS.by[+h]}` }, { does: "lighter", n: `\u2212${HAMMERS.by[+h]}` }]),
    pays: [],
    place: true,
    allFight: true,
    again: true,
    boss: "giant",
    opens: ({ es, now }) => void (now.on = [HAMMERS.least[+isHard(es)]!, HAMMERS.least[+isHard(es)]!]),
    quiet: () => true,
    // The one move he shows is one of the two: this says both, and the page has their numbers on the hammers (client/table.tsx `intentOf`).
    stands: (at, uid) => (uid !== giantOf(at) || !acts(at.es, uid) ? [] : [{ id: "two_hammers", name: "Two Hammers", says: `The left one hits you for ${hammerHits(at, LANDS)} if you land, the right one for ${hammerHits(at, RIDES)} if you ride on.` }]),
    attack: (at, uid, as) => (uid === giantOf(at) ? { ...as, amount: weighs(at, inHand(at)), times: 1 } : null),
    // The blow that comes back after it, on LAND.
    asksAfter: true,
    does: (at, end) => {
      const he = giantOf(at);
      if (he === null || end.t === "ride" || end.landing.fells.includes(he)) return null;
      const n = end.t === "land" && end.comes !== undefined ? end.comes.get(he) : hammerHits(at, LANDS);
      return (n ?? 0) === 0 ? null : hitsBack("the left hammer", n!);
    },
    turnEnds: (at) => {
      const he = giantOf(at);
      if (he === null) return;
      at.now.n = (at.s.rode ? RIDES : LANDS) + 1;
      if (acts(at.es, he)) moved(at.es, hammerHits(at, inHand(at)), 1, () => `He swings the ${at.s.rode ? "right" : "left"} hammer.`, he, at.s.rode ? "hammer_rides" : "hammer_lands");
    },
    acted: (at, uid) => {
      if (uid !== giantOf(at) || at.now.n === 0) return;
      const h = +isHard(at.es), hit = inHand(at);
      at.now.on = [LANDS, RIDES].map((x) => (x === hit ? weighs(at, x) + HAMMERS.by[h]! : Math.max(HAMMERS.least[h]!, weighs(at, x) - HAMMERS.by[h]!)));
    },
    turnStarts: ({ now }) => void (now.n = 0),
    things: (at) => ({ weighs_lands: writtenAt(hammerHits(at, LANDS)), weighs_rides: writtenAt(hammerHits(at, RIDES)) }),
  },
  // Nobody eats before it's hot, and he cooks for everybody: a pot over the road, him behind it, and the next one on its
  // way as soon as she has had that one over. A landing goes on from pot to pot as long as it has the heat for the next, and
  // what is over after the last goes on into him. Whoever rides on instead has stood under a pot too long: he dips her in it.
  "a2-boss": {
    says: COOKS,
    rule: (hard) => `Land on the pot for its heat or more and it goes over: that much on each of them, and 1 on you for each 100 of it, which Block doesn't stop. A landing with the heat for the next pot too goes on into that one, and so on. What isn't enough for the next is lost, and what is over after the last one goes into Suet. You can't land on him while a pot hangs. As your turn ends a Greedygut brings the next one, hotter than the last, and hits you for ${POT.swing[+hard]!} as he comes. Each turn a pot hangs it is ${POT.grows[+hard]!} hotter. Ride on under one and he dips you in it: you lose ${POT.dip[+hard]!} health for each 100 of its heat, and Block doesn't stop that either. When one goes over you're out of anybody's hands. After ${numberWord(potsOf(hard))} pots there are no more, and he swings his cleaver twice every turn, harder each time.`,
    more: (hard) => `What is over tips the next pot too or is lost, and after the last it goes into him. A dip costs ${POT.dip[+hard]!} health for each 100 of heat and a splash 1, past your Block.`,
    now: ({ es, now }) => (now.on[0]! >= potsOf(isHard(es)) ? { says: "Nothing stands before him now. Land on him.", rule: "The pots are gone. He swings his cleaver twice every turn, harder each time." } : { says: COOKS }),
    name: "Over it goes",
    thing: "pot",
    sign: (h, at) => {
      const heat = at === null ? heatOf(0, h) : at.now.n;
      return heat === 0 ? figure(null, [], { rests: true }) : figure(`${heat}+`, [strikes(heat), ...(splash(heat) === 0 ? [] : [costs(splash(heat))]), { does: "grows", n: `${heat + POT.grows[+h]!}` }]);
    },
    pays: [],
    allFight: true,
    again: true,
    boss: "cook",
    target: { name: "the pot", held: true, all: ({ now }) => now.n, falls: (at, comes) => tipped(at, comes) },
    opens: ({ es, now }) => {
      now.n = heatOf(0, isHard(es));
      now.on = [0, HANGS, 0];
    },
    turnStarts: ({ es, now }) => {
      if (es.enc.turn === 1) return;
      if (now.on[1] === HANGS && now.n > 0) now.n += POT.grows[+isHard(es)]!;
      now.on[1] = HANGS;
    },
    does: (at, end) => {
      if (end.t !== "thing") return null;
      const pots = tips(at, end.landing.deals).length, left = potsOf(isHard(at.es)) - at.now.on[0]! - pots;
      const over = pots === 1 ? "Over it goes" : `${numberWord(pots).replace(/^./, (c) => c.toUpperCase())} go over`, { rest } = end.landing;
      return { n: end.landing.deals, ...(pots === 1 ? {} : { thing: `pot${pots}` }), says: `${over}${rest === undefined ? "" : `, and ${rest.n} goes on into him`}.${end.landing.endsFight ? "" : left === 0 ? " Now he swings his cleaver twice every turn, harder each time." : ` ${numberWord(left).replace(/^./, (c) => c.toUpperCase())} more to come.`}` };
    },
    // Nobody stands that near a pot as big as a lane and stays dry: what no line is too good for.
    landCosts: (_, landing) => (landing.items.some((i) => i.what === "thing") && splash(landing.deals) > 0 ? { n: splash(landing.deals), says: `It splashes: you lose ${splash(landing.deals)} health.` } : null),
    did: (at, _, did) => {
      const { s, now } = at;
      now.on = [now.on[0]! + tips(at, did.n).length, TIPPED, now.on[2]!];
      now.n = 0;
      s.grabbedBy = null;
    },
    out: (at, uid) => uid === cookOf(at) && at.now.n > 0,
    turnEnds: (at) => {
      const { es, now } = at;
      const [cook, hard] = [cookOf(at), isHard(es)], dip = dips(at);
      if (dip > 0) {
        moved(es, dip, 1, () => `He dips you in the pot: you lose ${dip} health.`, cook!, DIPPED);
        placeCostsHer(at, dip);
      }
      if (now.on[1] !== TIPPED || cook === null || now.on[0]! >= potsOf(hard)) return;
      const by = stepsIn(es, "brute", placeOf(es, cook));
      now.n = heatOf(now.on[0]!, hard);
      now.on[1] = BROUGHT;
      moved(es, now.n, 0, () => `A Greedygut brings the next pot: ${now.n}.`, by);
      heHitsHer(es, by, POT.swing[+hard]!);
    },
    // What riding on under the pot costs her is heard from the dip itself, on the copy that prices the ride.
    hears: (_, heard) => {
      const dip = heard.find((h) => h.ev === LINE_EV.spotMoved && h.thing === DIPPED && h.at === "end");
      return dip === undefined ? null : { n: dip.n, later: true, says: dip.told, where: "in his pot", mark: costs(dip.n) };
    },
    attack: (at, uid, as) => (uid === cookOf(at) && noPots(at) && showing(at.es, uid) === CLEAVER ? { ...as, times: 2 } : null),
    acted: ({ es, now }, uid) => {
      if (showing(es, uid) === CLEAVER) now.on[2] = (now.on[2] ?? 0) + 1;
    },
    // With nothing left to cook he comes for her: each swing the next one up, as he had gone on.
    shows: (at, uid, picked) => {
      if (uid !== cookOf(at) || !noPots(at)) return picked;
      const swings = enemyDef(at.es.game.content, foe("cook")).pattern.actions.filter((a) => a.name === CLEAVER);
      return swings[Math.min(swings.length - 1, at.now.on[2] ?? 0)]?.id ?? picked;
    },
    at: ({ now }) => (now.n > 0 ? 0 : 1),
    things: ({ now }) => ({ heat: Math.min(1, now.n / 800) }),
    chalked: ({ now }) => [now.n > 0 ? now.n : null],
    note: (at) => {
      const heats = toCome(at);
      return at.now.n === 0 ? null : heats.length === 0 ? `${at.now.n}, the last one` : `${at.now.n}, then ${heats.join(", ")}`;
    },
    brings: (at) => potsLeft(at) * enemyMaxHp(at.es.game, at.es.run, enemyDef(at.es.game.content, foe("brute"))),
  },
  // He has never gone down, and he wakes up as he is hit. The Levy's front line puts up the purse, and the hole they fight
  // in was a street until somebody bought it: it hangs by four chains, and the chains are his ropes.
  "a2-ring": {
    says: "The more you've landed on him, or have waiting to land, the harder he hits.",
    rule: (hard) => `As your turn ends he hits you once: for ${PUNCH.whole[+hard]}, and 1 more for each ${PUNCH.each[+hard]} health he has lost or would lose if you landed now. Block stops it.`,
    more: (hard) => `${PUNCH.whole[+hard]}, and 1 more for each ${PUNCH.each[+hard]} health he has lost or would lose if you landed now. Block stops it.`,
    name: "He hits back",
    thing: "fists",
    // What he hits her for stands over him.
    sign: (h, at) => figure(at === null ? PUNCH.whole[+h]! : null),
    pays: [],
    place: true,
    allFight: true,
    again: true,
    boss: "prizefighter",
    attack: (at, uid, as) => {
      const he = fighterOf(at);
      return he === null || uid !== he.uid ? null : { ...as, amount: punch(at, he) };
    },
    // The blow that comes back after it, on every LAND that leaves him standing.
    asksAfter: true,
    does: (at, end) => {
      const he = fighterOf(at);
      if (he === null || end.t === "ride" || end.landing.fells.includes(he.uid)) return null;
      const n = end.t === "land" && end.comes !== undefined ? end.comes.get(he.uid) : punch(at, he, end.landing);
      return n === undefined ? null : hitsBack("he", n);
    },
    // He stands as the number over his head is, from the least to the most it can be, and how hurt he is shows on him beside that.
    at: (at) => {
      const he = fighterOf(at);
      return he === null ? 1 : Math.min(1, Math.max(0, (blow(at, he) - PUNCH.whole[+isHard(at.es)]!) / Math.floor(he.maxHp / PUNCH.each[+isHard(at.es)]!)));
    },
    things: (at) => {
      const he = fighterOf(at);
      return { hurt: he === null ? 1 : lost(he) / he.maxHp };
    },
    stands: (at, uid) => {
      const he = fighterOf(at);
      if (he === null || he.uid !== uid) return [];
      const hard = +isHard(at.es), n = counted(at, he);
      return [{ id: HITS_BACK, name: "He hits back", says: `${PUNCH.whole[hard]}, and 1 more for each ${PUNCH.each[hard]} you have landed on him or have waiting to land${n === 0 ? "" : `, ${n} so far`}.` }];
    },
  },
  // One of them is always up in the air and can't get down, and whoever is on the ground sees to her. The road to the dome
  // goes under their plank. Their two places are the fight's own first two, so it is known which end is empty.
  "a2-plank": {
    says: (hard) => `Whoever has more health left hits you: ${PLANK.level[+hard]}, plus 1 for each ${PLANK.each[+hard]} he has more.`,
    rule: (hard) => `As your turn ends one of the two hits you: whoever has more health left, for ${PLANK.level[+hard]}, and 1 more for each ${PLANK.each[+hard]} health he has more than his brother. The other does nothing. While they are level it is the left one, for ${PLANK.level[+hard]}. What is left of a landing never goes on into a brother, only into whoever else is there. When one is down, the other hits you for ${PLANK.level[+hard]}, and 1 more for each ${PLANK.each[+hard]} health he has left. Block stops it. It is over when both are down.`,
    // The number for when one is down is in a sentence of its own: "with one of them down all the other has left is more" had to be read twice (2026-12-24, somebody new).
    more: (hard) => `When one is down, the other hits you for ${PLANK.level[+hard]}, plus 1 for each ${PLANK.each[+hard]} health he has left. Block stops it, and what's left of a landing never goes on into a brother.`,
    name: "Level them",
    thing: "plank",
    // The blow stands over whoever strikes it.
    sign: (h, at) => figure(at === null ? PLANK.level[+h]! : null),
    pays: [],
    place: true,
    // Never from the one into the other, nor from a Bailiff into either: only into whoever is no brother.
    restSkips: (at, uid) => kindOf(at.es, "brother").includes(uid),
    allFight: true,
    again: true,
    boss: "brother",
    // The two of them, left to right, for as long as the fight goes on: whose end is empty is known when one is down.
    opens: ({ es, now }) => void (now.on = kindOf(es, "brother")),
    attack: (at, uid, as) => {
      if (!kindOf(at.es, "brother").includes(uid)) return null;
      const s = swing(at);
      return s?.uid === uid ? { ...as, amount: s.n, times: 1 } : { ...as, amount: 0, times: 0 };
    },
    turnEnds: (at) => void (at.now.n = swing(at)?.uid ?? 0),
    turnStarts: ({ now }) => void (now.n = 0),
    // The blow that comes back after it, on LAND on each of them: that is what she chooses by.
    asksAfter: true,
    oneBlow: true,
    does: (at, end) => {
      const s = end.t === "ride" ? null : swing(at, end.landing);
      if (s === null || end.t === "ride") return null;
      const n = end.t === "land" && end.comes !== undefined ? end.comes.get(s.uid) : s.n;
      const he = end.t === "land" && end.foe === s.uid ? "he" : end.t === "land" && kindOf(at.es, "brother").includes(end.foe) ? "his brother" : s.uid === at.now.on[0] ? "the left brother" : "the right brother";
      return n === undefined ? null : hitsBack(he, n);
    },
    stands: (at, uid) => {
      const s = swing(at);
      return s === null || s.uid === uid || !kindOf(at.es, "brother").includes(uid) ? [] : [{ id: "up_in_the_air", name: "Up in the Air", says: uid === at.now.on[0] ? "He does nothing while his brother has more health left." : "He does nothing unless he has more health left than his brother." }];
    },
    at: plankLies,
    // The plank is at both of them, and is drawn from the feet of the one to the feet of the other.
    who: ({ now }) => now.on,
    things: (at) => ({ plank2: plankLies(at) }),
    // What the one has more than the other, on the barrel.
    chalked: (at) => {
      const [a, b] = brothersLeft(at);
      return [a === undefined || b === undefined || a.hp === b.hp ? null : Math.abs(a.hp - b.hp)];
    },
  },
  // He took the place out of the world so that nobody would leave a mark on it, and he can't look at one. He won't set foot
  // on it clean, in case the first is his. The sand in his carts was to fill it in; there are two loads.
  "a3-boss": {
    says: (hard) => floorSays(hard, lords<readonly number[]>(LORD.her, hard)[0]!),
    ahead: (hard) => `You can't land on him before ${lords(LORD.wants, hard)} marks. Each trick makes a mark, and each turn it costs him ${lords(LORD.him, hard)} health and you ${lords<readonly number[]>(LORD.her, hard)[0]}.`,
    rule: (hard) => `Every trick you do leaves a mark. He won't set foot on a clean floor: you can't land on him until there are ${lords(LORD.wants, hard)}. As your turn ends each Attendant still standing rubs out ${lords(LORD.rubs, hard)}, and then every mark left costs him ${lords(LORD.him, hard)} health and you ${lords<readonly number[]>(LORD.her, hard)[0]}, and Block doesn't stop it. They stay for the next turn. When he falls, his marks cost you health at once, he has them filled in, and he gets up beside a clean floor with more health. He has sand for ${numberWord(FILLS)}; on the last floor a mark costs you ${lords<readonly number[]>(LORD.her, hard)[FILLS]}.`,
    more: (hard) => `You can't land on him until it has ${numberWord(lords(LORD.wants, hard))}. As your turn ends each Attendant still up rubs out ${numberWord(lords(LORD.rubs, hard))}, and then the marks cost you both; Block doesn't stop that.`,
    name: "The floor",
    thing: "marks",
    sign: (h, at) => {
      const [wants, on] = [lords(LORD.wants, h), at?.now.n ?? 0];
      const n = at === null ? 1 : marksLeft(at);
      // Marks that are all rubbed out first cost her nothing, and it says so: there are marks there, and a mark costs her.
      return figure(on < wants ? `${on}/${wants}` : on, n === 0 ? (on === 0 ? [] : [costs(0)]) : [strikes(n * lords(LORD.him, h)), costs(n * (at === null ? lords<readonly number[]>(LORD.her, h)[0]! : offHer(at)))]);
    },
    skips: noTrick,
    pays: [],
    place: true,
    allFight: true,
    again: true,
    boss: "lord",
    joined: ({ now }) => void (now.n += 1),
    // What a landing leaves the marks to do. A ride's is heard from the turn's end itself, on the copy that prices it.
    does: (at, end) => {
      if (end.t === "ride" || end.landing.endsFight) return null;
      const marks = marksDo(at, end);
      if (marks.n === 0 && marks.he !== "fallen") return null;
      return { n: marks.n, later: marks.he === "fallen" ? "falls" : true, says: marksSay(marks), ...(marks.him === 0 ? {} : { takes: { foe: lordOf(at)!, n: marks.him } }) };
    },
    hears: (_, heard) => {
      const marks = heard.find((h) => h.ev === LINE_EV.spotMoved && h.at === "end" && h.thing === undefined);
      return marks === undefined ? null : { n: marks.n, later: true, says: marks.told };
    },
    turnEnds: (at) => {
      const { es, now } = at;
      const [marks, lord] = [marksDo(at), lordOf(at)];
      now.n = marks.n;
      if (marks.n === 0) return;
      moved(es, marks.n, covers(marks.n), () => marksSay(marks), lord ?? undefined);
      placeCostsHer(at, marks.her);
      // Those he falls to have been paid for.
      if (marks.he === "falls") now.n = 0;
      if (lord !== null) placeHits(es, lord, marks.him);
    },
    gone: (at, uid) => {
      if (uid === lordOf(at)) fillsIn(at);
    },
    out: (at, uid) => uid === lordOf(at) && wanting(at) > 0,
    outSays: (at) => `He won't set foot on a clean floor: ${wanting(at)} more ${wanting(at) === 1 ? "mark" : "marks"} and you can land on him.`,
    rises: (at, enemy) => {
      if (enemy !== foe("lord")) return null;
      const floors = floorsOf(isHard(at.es));
      return { yet: floors.slice(filled(at) + 1), whole: floors.slice(1).reduce((n, hp) => n + hp, 0) };
    },
    now: (at) => ({ says: floorSays(isHard(at.es), offHer(at)) }),
    at: ({ now }) => covers(now.n),
    things: (at) => ({ sand1: filled(at) > 0 ? 1 : 0, sand2: filled(at) > 1 ? 1 : 0 }),
    chalked: ({ now }) => [now.n],
    note: (at) => {
      const rubbed = at.now.n - marksLeft(at), says = [...(wanting(at) > 0 ? [`${wanting(at)} more and you can land on him`] : []), ...(rubbed === 0 ? [] : [`his Attendants rub ${rubbed} out first`])];
      return says.length === 0 ? null : says.join("; ");
    },
    stands: (at, uid) => {
      const left = FILLS - filled(at);
      if (uid !== lordOf(at)) return kindOf(at.es, "deep_attendant").includes(uid) ? [{ id: "cloth", name: "His Cloth", says: `As your turn ends he rubs ${numberWord(lords(LORD.rubs, isHard(at.es)))} ${lords(LORD.rubs, isHard(at.es)) === 1 ? "mark" : "marks"} out, if he still stands.` }] : [];
      return [
        ...(wanting(at) > 0 ? [{ id: "clean_floor", name: "Not on a Clean Floor", says: `You can't land on him until there are ${lords(LORD.wants, isHard(at.es))} marks on his floor. The marks still cost him.`, n: wanting(at) }] : []),
        { id: "fill_it_in", name: "Fill It In", says: left === 0 ? "He has no sand left. When he falls it is over." : `When he falls his marks cost you health at once, and he gets up beside a clean floor. He has sand for ${left === 1 ? "one more" : numberWord(left)}.` },
      ];
    },
  },
  // He has all of it now and she has none: the bowl, the rail, the stairs and the ramp hang where nobody can skate them. He
  // never thought anybody would want them down. The first time she does what one of them is for, it comes off its chain.
  "a3-collection": {
    says: pieceSays,
    ahead: (hard) => `Your first trick of each kind hits you for ${pieceHits(hard)}, ${piecePast(hard)} of it past your Block. From the next turn that kind's points double.`,
    rule: (hard) => `Four pieces of the park hang over the pool, one for each kind of trick. The first time you do a trick of a kind its piece comes loose, and as your turn ends it falls on you for ${pieceHits(hard)}. Block stops ${pieceHits(hard) - piecePast(hard)} of it, and ${piecePast(hard)} get past. Then it stands in the pool: from your next turn ${doublesAll()}. A card with two kinds on it brings two pieces down, and a card with no symbol brings none. Lord Alabaster himself does nothing on your first turn, and hits you every turn after it. When he falls he gets up once more, hangs up again what stands in the pool, and hits you that same turn. What you brought loose in it still falls on you.`,
    more: (hard) => `${piecePast(hard)} of each piece gets past your Block. When he falls he gets up once and hangs up what stands in the pool.`,
    name: "The collection",
    thing: "hung",
    sign: (h, at) => {
      // Which of them still hang, what each hits her for and which kinds count double is on the pieces.
      const up = at === null ? KINDS.length : piecesAt(at, UP).length, twice: SpotMark = { does: "points", n: `×${COLLECTION.counts}` };
      return figure(at === null ? up : null, [...(up === 0 ? [] : [wordsOnly({ does: "harder", n: `+${pieceHits(h) - piecePast(h)}` }), wordsOnly(costs(piecePast(h)))]), at === null ? twice : wordsOnly(twice)]);
    },
    pays: [],
    place: true,
    allFight: true,
    again: true,
    boss: "lord_collection",
    opens: ({ now }) => void (now.on = KINDS.map(() => UP)),
    joined: (at) => {
      for (const k of bringsDown(at.now.on, at.s.cards.at(-1)?.put ?? {})) {
        at.now.on[KINDS.indexOf(k)] = LOOSE;
        moved(at.es, pieceHits(isHard(at.es)), 1, () => `${itsPiece(k, "comes", "come")} loose.`, undefined, `loose-${k}`);
      }
    },
    counts: (at, _, card) => (piecesAt(at, DOWN).some((k) => card.put[k] > 0) ? COLLECTION.counts : 1),
    countsSays: (at, card) => {
      const kind = piecesAt(at, DOWN).find((k) => card.put[k] > 0)!;
      return `${itsPiece(kind, "is", "are")} down, so ${doubles(kind)}.`;
    },
    // One number over his head: what Block can stop of all he drops on her, and his own hit with it.
    attack: (at, uid, as) => {
      if (uid !== collectorOf(at)) return null;
      const amount = (at.es.enc.turn === 1 ? 0 : as.amount) + (piecesAt(at, LOOSE).length + piecesAt(at, FALLS).length) * (pieceHits(isHard(at.es)) - piecePast(isHard(at.es)));
      return { ...as, amount, times: amount === 0 ? 0 : 1 };
    },
    // Where her turn goes on after the landing that fells him (Double Set) he is up again in it, and LAND says what he hits her for at the end of it.
    does: (at, end) => {
      const he = collectorOf(at);
      if (he === null || end.t === "ride" || !end.landing.up.includes(he) || !landsFree(at.es, at.s)) return null;
      const n = blowsOf(at.es, enemyByUid(at.es, he as EnemyUid)!).reduce((all, x) => all + x, 0), past = piecesAt(at, LOOSE).length * piecePast(isHard(at.es));
      const then = `he hits you for ${n}${past === 0 ? "" : `, and ${past} more get past your Block`}`;
      return n === 0 ? null : { ...hitsBack("he", n), later: "falls", then, says: `At the end of this turn ${then}.` };
    },
    hears: (at, heard, landing) => {
      // Of a landing that fells him it stands with his getting up (`rises`), whether or not her turn ends with it.
      const lord = collectorOf(at), up = lord !== null && landing?.up.includes(lord as EnemyUid) === true;
      const n = heard.filter((h) => h.thing?.startsWith("fall-") === true).length, hauls = up ? undefined : heard.find((h) => h.thing === HAULS), past = heard.find((h) => h.thing === PAST);
      const says = [...(hauls === undefined ? [] : [hauls.told]), ...(n === 0 ? [] : [`${n === 1 ? "A piece falls" : `${numberWord(n).replace(/^./, (c) => c.toUpperCase())} pieces fall`} on you${past === undefined ? "." : `: ${past.told}`}`])];
      return says.length === 0 ? null : { n, later: true, says: says.join(" ") };
    },
    hearsLandings: true,
    // It is he who lets them go, as he makes his move, and what gets past her Block does with his blow (`acted`). Felled for good he drops nothing, and one who loses his turn has them over her still.
    turnEnds: (at) => {
      const lord = collectorOf(at);
      if (lord === null || enemyByUid(at.es, lord as EnemyUid)?.intent?.hesitate === true) return;
      for (const k of piecesAt(at, LOOSE)) {
        at.now.on[KINDS.indexOf(k)] = FALLS;
        moved(at.es, pieceHits(isHard(at.es)), 1, () => `${itsPiece(k, "comes", "come")} down on you.`, lord, `fall-${k}`);
      }
    },
    acted: (at, uid) => {
      const n = piecesAt(at, FALLS).length * piecePast(isHard(at.es));
      if (uid !== collectorOf(at) || n === 0) return;
      moved(at.es, n, 1, () => `${n} health of it goes past your Block.`, uid, PAST);
      placeCostsHer(at, n);
    },
    turnStarts: ({ now }) => void (now.on = now.on.map((x) => (x === FALLS ? DOWN : x))),
    rises: (at, enemy) => (enemy === foe("lord_collection") ? { ...(standsYet(at).length > 0 && piecesAt(at, DOWN).length > 0 ? { besides: HAULED } : {}), yet: standsYet(at), whole: standsYet({ ...at, now: { ...at.now, n: 0 } }).reduce((n, hp) => n + hp, 0) } : null),
    // What stands in the pool goes up again. What she has brought loose is over her still: he is up in time to let it go.
    gone: (at, uid) => {
      if (uid !== collectorOf(at) || standsYet(at).length === 0) return;
      const down = piecesAt(at, DOWN).length;
      at.now.n += 1;
      at.now.on = at.now.on.map((x) => (x === DOWN ? UP : x));
      if (down > 0) moved(at.es, down, 1, () => HAULED, uid, HAULS);
    },
    stands: (at, uid) => (uid !== collectorOf(at) || standsYet(at).length === 0 ? [] : [{ id: "hang_it_again", name: "Hang It Up Again", says: `When he falls he gets up once more with ${standsYet(at)[0]!.toLocaleString("en-US")} health and hits you that same turn. What you brought loose this turn still falls on you, and what stands in the pool goes back up.` }]),
    at: (at) => piecesAt(at, DOWN).length / KINDS.length,
    now: (at) => ({ says: pieceSays(isHard(at.es)), ...(at.now.n === 0 ? {} : { rule: `${piecePast(isHard(at.es))} of each piece gets past your Block, and he hits you himself as well. He won't get up again.` }) }),
    things: (at) => ({ [HAULS]: 0, ...Object.fromEntries(KINDS.flatMap((k) => [[`loose-${k}`, pieceOf(at, k) === UP ? 0 : 1], [`fall-${k}`, pieceOf(at, k) === DOWN || pieceOf(at, k) === FALLS ? 1 : 0]])) }),
    note: (at) => {
      const down = piecesAt(at, DOWN);
      return down.length === 0 ? null : doublesAll(...down);
    },
  },
  "a3-deep": DEEP_POOL,
};

/** The Cook's pots, on Regular and on Hard: how many there are, how hot the first is as it is hung and how much hotter each next one, what one more turn over the fire adds, the health a dip costs whoever rides on under one for each 100 of it, and what whoever brings one hits her for as he comes. */
export const POT = { pots: [3, 4], heat: [90, 150], more: [90, 70], grows: [30, 25], dip: [2, 5], swing: [5, 5] } as const;
const potsOf = (hard: boolean): number => POT.pots[+hard]!;
const heatOf = (gone: number, hard: boolean): number => POT.heat[+hard]! + gone * POT.more[+hard]!;
const splash = (heat: number): number => Math.floor(heat / 100);
/** What he does to whoever rides on under a pot: its name and what stands on him for it (content/act2.ts), and the name it goes by on the stage. */
export const DIP = "Into the Pot";
export const dipSays = (hard: boolean): string => `Ride on while a pot hangs, and he dips you in it: ${POT.dip[+hard]!} health for each 100 of its heat, past your Block. Even held, you can land on the pot.`;
export const DIPPED = "dips";
/** The move he hits her with. */
export const CLEAVER = "Cleaver";
/** The pot (`on`: how many are over, and this): it hangs; it went over this turn; the next was brought before her turn began. */
const [HANGS, TIPPED, BROUGHT] = [0, 1, 2];
/** The pots still to be brought, each by a Greedygut. */
const potsLeft = ({ es, now }: SpotAt): number => potsOf(isHard(es)) - now.on[0]! - (now.n > 0 ? 1 : 0);
/** How hot each of those will be, the next one first. */
const toCome = (at: SpotAt): readonly number[] => Array.from({ length: potsLeft(at) }, (_, i) => heatOf(potsOf(isHard(at.es)) - potsLeft(at) + i, isHard(at.es)));
const noPots = (at: SpotAt): boolean => at.now.n === 0 && potsLeft(at) === 0;
/** The heat of each pot a landing that comes to so much tips, one after another: the one that hangs, and each next it has the heat for too. */
function tips(at: SpotAt, comes: number): readonly number[] {
  const over = [at.now.n];
  let sum = at.now.n;
  for (const heat of toCome(at)) {
    sum += heat;
    if (comes < sum) break;
    over.push(heat);
  }
  return over;
}
/** What the end of her turn costs her under the pot: nothing on a landing, nor where one has gone over, nor of him who has lost his turn. */
function dips(at: SpotAt): number {
  const { es, s, now } = at, cook = cookOf(at);
  return s.rode && now.on[1] !== TIPPED && cook !== null && acts(es, cook) ? Math.floor((now.n * POT.dip[+isHard(es)]!) / 100) : 0;
}
function tipped(at: SpotAt, comes: number): Falls {
  const pours = tips(at, comes), each = pours.reduce((n, x) => n + x, 0), him = cookOf(at), all = pours.length > toCome(at).length;
  return { pours, ...(all && him !== null && comes > each ? { rest: { foe: him, n: comes - each } } : {}), words: pours.length === 1 ? `the pot's ${each} on each` : `${numberWord(pours.length)} pots' ${each} on each` };
}
const cookOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "cook")[0] ?? null;
const placeOf = (es: EncSim, uid: number): number => es.enc.enemies.findIndex((e) => (e.uid as number) === uid);

function platesLeft(at: SpotAt): number {
  const uid = wagonOf(at);
  const e = uid === null ? null : enemyByUid(at.es, uid as EnemyUid);
  return e === null || at.now.n === 0 ? 0 : Math.min(1, e.block / at.now.n);
}

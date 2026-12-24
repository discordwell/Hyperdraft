// The bosses' own places (spots.ts, spot-verbs.ts): one idea each, on the stage before her first card, that grows and
// answers a huge landing with something to see (docs/yard/only-skating/bosses.md, which has the why and the counts). The
// foes, their health and their moves are content/act1.ts's; numbers here are Hard's with Regular's beside them.

import type { EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { andList, blowsOf, capitalize, enemyByUid, enemyDef, enemyMaxHp } from "../../../../packages/core/src/index.ts";
import { foe } from "../../content/keys.ts";
import { REGULAR } from "../../content/level.ts";
import type { Kind, Landing, SpotDid, SpotMark } from "../types.ts";
import { KINDS, LINE_EV } from "../types.ts";
import { ask, askN } from "./asks-lasts.ts";
import { DEEP_POOL } from "./deep-pool.ts";
import { landingOf, landingUntold } from "./landing.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import type { Falls, SpotAt, SpotEnd, SpotHeard, SpotRow } from "./spot-verbs.ts";
import { acts, costs, figure, goes, heHitsHer, isHard, kindOf, moved, placeCostsHer, placeHits, placeHitsPastBlock, showing, stepsIn, strikes, waits as sitsOut, wordsOnly } from "./spot-verbs.ts";

/** The health a man she stops tears off the Pay Wagon, whatever Block it has: so what he is worth is one number on every turn. A new player has little Block, so on Regular a man is worth more. */
export const PLATE = { hard: 40, regular: 70 } as const;
export const plateOf = (hard: boolean): number => (hard ? PLATE.hard : PLATE.regular);
/** What stands on each man for it (content/act1.ts). */
export const backPay = (hard: boolean): string => `He hits once and goes home. If your Block stops all of his hit, he tears a plate off the Pay Wagon first: it loses ${plateOf(hard)} health, whatever Block it has.`;

/**
 * What each plate that is off adds to the Pay Wagon's shot (content/act1.ts has what it hits for with all of them on), since
 * there was a gun behind it. The number to turn for a harder or a kinder fight.
 */
export const GUN = { hard: 4, regular: 1 } as const;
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
  her: { hard: [askN("lord.1", 1), askN("lord.2", 1), askN("lord.3", 2)], regular: [1, 1, 2] },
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
  // Where it fells him the marks are paid for as he falls: an Attendant the landing carries on to after him has rubbed his out by then.
  const falls = lord === null ? -1 : (l?.fells.indexOf(lord.uid) ?? -1), n = marksLeft(at, falls < 0 ? l?.fells : l!.fells.slice(0, falls));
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
/** What is written on a hammer, for the stage: 0 with nothing on it, nearer 1 the more it is and never there; and the number that stands for (client/skin/giant.ts). */
export const writtenAt = (n: number): number => n / (n + 1);
export const writtenFrom = (at: number): number => Math.round(at / (1 - at));

// ---- the Prizefighter ----------------------------------------------------------------------------------------------------

/**
 * His one blow a turn, on Regular and on Hard: what it is while he is whole, and how much health is 1 more in it: what she
 * has taken off him and what her line would take if she landed it on him now. So gathering hides nothing from him: before
 * that half the strong decks rode on until one landing had him down, and his blow had never grown (docs/yard/only-skating/bosses.md).
 */
export const PUNCH = { whole: [4, askN("count.whole", 8)], each: [80, ask("count") ? askN("count.each", 40) : askN("punch.each", 70)] } as const;
/** His rule as it stands on him, by its trait's name. */
export const HITS_BACK = "hits_back";
const fighterOf = ({ es }: Pick<SpotAt, "es">): EnemyInFight | null => {
  const uid = kindOf(es, "prizefighter")[0];
  return uid === undefined ? null : enemyByUid(es, uid as EnemyUid);
};
type EnemyInFight = NonNullable<ReturnType<typeof enemyByUid>>;
const lost = (he: EnemyInFight): number => he.maxHp - he.hp;
/** Which part of his health he is in, of three: past each he goes down for the count, and hits nobody that turn. */
const COUNTS = askN("count.parts", 3);
const partOf = (he: EnemyInFight, off = 0): number => Math.min(COUNTS - 1, Math.floor(((lost(he) + off) * COUNTS) / he.maxHp));
/** What a landing takes off him: all of him where he falls to it. */
const takes = (he: EnemyInFight, landing: Landing): number => (landing.fells.includes(he.uid) ? he.hp : Math.max(0, (landing.hurts[he.uid] ?? 0) - he.block));
/** What waits for him in her line. */
const waits = ({ es, s }: SpotAt, he: EnemyInFight): number => (s.cards.length === 0 ? 0 : takes(he, landingOf(es, s, he.uid)));
/** The points his blow is made of as things stand, or once `landing` is over and nothing waits; and the blow. */
const counted = (at: SpotAt, he: EnemyInFight, landing?: Landing): number => lost(he) + (landing === undefined ? waits(at, he) : takes(he, landing));
/** ASK=combo: his blow is a plain one, harder each turn; and a trick of the kind of the one before it he catches: `n` health, past her Block. */
const COMBO = { n: askN("combo.n", 2), whole: askN("combo.whole", 12), more: askN("combo.more", 4) };
/** The kinds on a card, as one word; "" for a card with no symbol on it. */
const symbolsOn = (c: { readonly put: Readonly<Record<Kind, number>> } | undefined): string => (c === undefined ? "" : KINDS.filter((k) => c.put[k] > 0).join("+"));
const sameAsLast = ({ s }: Pick<SpotAt, "s">): boolean => symbolsOn(s.cards.at(-1)) !== "" && s.cards.length > 1 && symbolsOn(s.cards.at(-2)) === symbolsOn(s.cards.at(-1));
/** ASK=rhythm: `free` tricks a turn he can't follow; from the next on he has her rhythm, and each one costs `n` health, past her Block. His blow is a plain one, harder each turn. */
const RHYTHM = { free: askN("rhythm.free", 5), n: askN("rhythm.n", 2) };
const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"];
const punch = (at: SpotAt, he: EnemyInFight, landing?: Landing): number => ask("combo") || ask("rhythm") ? COMBO.whole + COMBO.more * (at.es.enc.turn - 1) : PUNCH.whole[+isHard(at.es)]! + Math.floor(counted(at, he, landing) / PUNCH.each[+isHard(at.es)]!);
/** ASK=through: one in so many of his blow gets past her Block, the rest she can stop: whoever has no Block pays what they paid. */
const THROUGH = askN("through.one", 4);
const past = (blow: number): number => (ask("through") ? Math.floor(blow / THROUGH) : 0);
const stopped = (blow: number): number => blow - past(blow);
/** The same for a blow that comes whatever she does: none of it on turn 1. */
const pastOn = ({ es }: Pick<SpotAt, "es">, blow: number): number => (es.enc.turn === 1 ? 0 : past(blow));
/** ASK=ko: he has less health, and gets up once with `up` of it, unless the landing that fells him is `times` over what he had left (`now.on[0]`: his health as it last stood; `now.n`: how often he got up). */
const KO = { hp: askN("ko.hp", 2_600), up: askN("ko.up", 1_000), times: askN("ko.times", 2) };
let asking = false;
const knocksOut = (at: SpotAt): boolean => {
  const he = at.es.enc.enemies.find((e) => e.enemy === foe("prizefighter"));
  if (he === undefined || asking || at.s.cards.length === 0) return false;
  asking = true;
  try {
    return landingUntold(at.es, at.s, he.uid).deals >= KO.times * (at.now.on[0] ?? he.maxHp);
  } finally {
    asking = false;
  }
};
const keepsHp = (at: SpotAt): void => {
  const he = fighterOf(at);
  if (he !== null) at.now.on = [he.hp, at.now.on[1] ?? 0];
};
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
  const h = +isHard(at.es), other = up.find((b) => b.uid !== he.uid)?.hp ?? (ask("seesaw") ? he.hp : 0);
  return { uid: he.uid, n: PLANK.level[h]! + Math.floor(Math.max(0, he.hp - other) / PLANK.each[h]!) };
};
/** ASK=seesaw: as one of them falls his end of the plank comes up under her, by what his brother has left on the other: past her Block, once. */
const SEESAW = askN("seesaw.each", 50);
const comesUp = (at: SpotAt, landing: Landing): number => {
  const up = brothersLeft(at, landing);
  return up.length === 1 && brothersLeft(at).length === 2 ? Math.floor(up[0]!.hp / SEESAW) : 0;
};
/** How the plank lies with so much health on its left end and on its right: 0 with the left end on the ground, a half level, 1 with the right one. A small lead shows already; all the way down is only where the other end is empty. */
export const tilts = (left: number, right: number, whole: number): number => (left <= 0 ? 1 : right <= 0 ? 0 : 0.5 + (Math.sign(right - left) * Math.sqrt(Math.min(1, Math.abs(right - left) / whole))) / 2);
const plankLies = ({ es, now }: SpotAt): number => {
  const [left, right] = [0, 1].map((i) => enemyByUid(es, (now.on[i] ?? 0) as EnemyUid));
  return tilts(left?.hp ?? 0, right?.hp ?? 0, (left ?? right)?.maxHp ?? 1);
};

/**
 * Lord Alabaster's other way (`a3-collection`): four pieces of the park he took hang over the pool, one for each kind of
 * trick. `piece` is what one hits her for as it comes down, once in the fight, and `counts` how many times over its kind
 * scores from then on. He hits her himself from her second turn on (content/act3.ts), so on the first nothing comes but
 * what she drops. `piece` is the one to turn for a harder or a kinder fight: it is asked of every deck, once for each kind
 * it wants. `hp` is his health each time he stands there: when he falls he has what stands in the pool hung up again and is
 * up once more, so no one landing ends it, however large. What she had brought loose by then comes down on her all the same.
 * The second is the larger: the first a good line fells on her second turn, and after it she needs his pieces again.
 */
export const COLLECTION = { hp: [3000, 4200], own: 16, piece: { hard: askN("piece.hit", 25), regular: 10 }, counts: 2 } as const;
export const pieceHits = (hard: boolean): number => (hard ? COLLECTION.piece.hard : COLLECTION.piece.regular);
/** Each kind's piece (`on`, in the order of `KINDS`): it hangs; it has come loose over her; he lets it go as he makes his move; it stands in the pool. */
export const [UP, LOOSE, DOWN, FALLS] = [0, 1, 2, 3] as const;
/** ASK=keeps: the piece he has kept for himself when he fell; the points of a trick of that kind alone count for nothing. */
const KEPT = 4;
/** The kind he would keep if he fell now: what her bar has most of, the first of them where two are level. */
const keepsKind = ({ s }: Pick<SpotAt, "s">): Kind | null => {
  const most = Math.max(...KINDS.map((k) => s.bar[k]));
  return most <= 0 ? null : KINDS.find((k) => s.bar[k] === most)!;
};
const onlyKept = (at: SpotAt, card: { readonly put: Readonly<Record<Kind, number>> }): boolean => {
  const has = KINDS.filter((k) => card.put[k] > 0);
  return has.length > 0 && has.every((k) => pieceOf(at, k) === KEPT);
};
/** What moves as he has what stood in the pool hauled back up (client/skin/spots/hung.ts). */
export const HAULS = "hauls";
const pieceOf = ({ now }: { readonly now: Pick<SpotAt["now"], "on"> }, k: Kind): number => now.on[KINDS.indexOf(k)] ?? UP;
const piecesAt = (at: Parameters<typeof pieceOf>[0], where: number): readonly Kind[] => KINDS.filter((k) => pieceOf(at, k) === where);
/** The kinds whose pieces a card with these symbols on it would bring down, as the pool stands (`SpotTrickView.on`). */
export const bringsDown = (on: readonly number[], puts: Readonly<Partial<Record<Kind, number>>>): readonly Kind[] => piecesAt({ now: { on: [...on] } }, UP).filter((k) => (puts[k] ?? 0) > 0);
/** What a piece that is down does for her: said wherever it is, in the words a trick's points have everywhere. */
export const doubles = (...kinds: readonly Kind[]): string => `the points of ${andList(kinds.map((k) => KIND_WORD[k].many))} count double`;
/** His fight in two sentences. */
const pieceSays = (hard: boolean): string => `The first trick of a kind hits you for ${pieceHits(hard)}. Then that kind's points double.`;
const collectorOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "lord_collection")[0] ?? null;
/** His health each time he gets back up, the next first (`n`: how often he has). */
const standsYet = ({ es, now }: SpotAt): readonly number[] => COLLECTION.hp.slice(now.n + 1).map((hp) => (isHard(es) ? hp : Math.round(hp * REGULAR.hp)));
/** Each piece by its name: what of the park it is. */
export const PIECE: Readonly<Record<Kind, string>> = { spin: "bowl", grind: "rail", hands: "stairs", flip: "ramp" };

export const BOSS_SPOTS: Readonly<Record<string, SpotRow>> = {
  // She carries their back pay, says the Colonel at the gate. A man who can't get it out of her takes it out of the box it
  // was promised from, and whoever has been paid goes home, because pay is all he stayed for.
  "a1-boss": {
    says: (hard) => `Block a man's whole hit: the Wagon loses ${plateOf(hard)} health but hits ${gunOf(hard)} harder.`,
    rule: (hard) => `Each man hits you once and goes home. If your Block stops all of his hit, he tears a plate off the Wagon first, and it loses ${plateOf(hard)} health, whatever Block it has. There is a gun behind each plate: from turn 2 the Wagon fires every turn, and hits ${gunOf(hard)} harder for each plate that is off. You can't land on the Wagon while a man stands before it, but a landing on the men goes on through them into it. When the Wagon is down it's over.`,
    more: "Each man hits you once and goes home. A landing on the men goes on through them into the Wagon.",
    name: "Plates off",
    thing: "doors",
    sign: (h, at) => figure(at === null ? 2 : null, [{ does: "plate", n: `${plateOf(h)}` }, { does: "harder", n: `+${gunOf(h)}` }]),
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
      return { n, later: true, name: down ? "Down it goes" : off.length === 1 ? "A plate off" : `${off.length} plates off`, says, mark: { does: "plate", n: `${n}` } };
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
    says: "Each trick is an hour. Hours cost you health each turn until you land them.",
    ahead: "Each trick is an hour: a late one lands bigger but costs more health a turn, past Block. After twelve comes one.",
    rule: `The hand starts at ${numberWord(CLOCK.opens)}. Each trick moves it one hour on, and after twelve comes one; a card that is no trick, like an Ollie, leaves it where it is. The hour is added to your multiplier. From turn ${CLOCK.from} it strikes as your turn ends, whether you land or ride on: on Hard you lose as much health as the hour, on Regular half of that, rounded up, and Block doesn't stop it. Then, if you landed, the hand drops back to ${numberWord(CLOCK.opens)}; if you rode on, it stays where it is. A landing that fells the clock comes before it strikes.`,
    more: "Land, and the hour is added to your multiplier; then the hand drops to one, as after twelve. An Ollie doesn't move it, and Block doesn't stop the strike.",
    name: "The Hour",
    thing: "hour",
    // The hour alone: what it costs stands over the clock and on both buttons.
    sign: (_, at) => figure(at === null ? CLOCK.opens : at.now.n),
    pays: [],
    place: true,
    allFight: true,
    again: true,
    boss: "town_clock",
    opens: ({ now }) => void (now.n = CLOCK.opens),
    joined: ({ now }) => void (now.n = nextHour(now.n)),
    adds: ({ now }) => now.n,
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
    // What a foe's sign says of his hit: the hour as it stands, and on her first turn what it would cost on her next.
    stands: (at, uid) => {
      if (!kindOf(at.es, "town_clock").includes(uid)) return [];
      const n = strikeAt(at.now.n, isHard(at.es));
      return at.es.enc.turn < CLOCK.from
        ? [{ id: "strikes_next", name: "Strikes the Hour", says: `From turn ${CLOCK.from} it strikes as your turn ends. If the hand stays here, you lose ${n} health then.`, n }]
        : [{ id: "strikes_hour", name: "Strikes the Hour", says: `As your turn ends you lose ${n} health, and Block doesn't stop it.`, n }];
    },
  },
  // The only way out of the city goes between his feet. He has a hammer for whoever stops and one for whoever doesn't.
  "a1-giant": {
    says: "One hammer if you land, one if you ride on. The one that hits gets heavier.",
    rule: (hard) => `As your turn ends he hits you once: with the left hammer if you landed, with the right one if you rode on. Each starts at ${HAMMERS.least[+hard]}. The one that hit is ${HAMMERS.by[+hard]} heavier from then on and the other ${HAMMERS.by[+hard]} lighter, but never less than ${HAMMERS.least[+hard]}. Block stops it. He doesn't close in.`,
    more: (hard) => `The one that hits gets ${HAMMERS.by[+hard]} heavier and the other ${HAMMERS.by[+hard]} lighter, but never less than ${HAMMERS.least[+hard]}. Block stops it, and he doesn't close in.`,
    name: "Two Hammers",
    thing: "hammers",
    // What each takes now stands on the hammer itself, and on the button it is for: here is only how it goes on.
    sign: (h) => figure(null, [{ does: "harder", n: `+${HAMMERS.by[+h]}` }]),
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
      return (n ?? 0) === 0 ? null : { n: n!, later: true, says: `Then the left hammer hits you for ${n}.`, mark: { does: "harder", n: `${n}`, most: true } };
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
  // what is over after the last is lost: he always stands alone for a turn.
  "a2-boss": {
    says: (hard) => cooks(hard),
    rule: (hard) => `Land on the pot for its heat or more and it goes over: that much on each of them, and 1 on you for each 100 of it, which Block doesn't stop. A landing with the heat for the next pot too goes on into that one, and so on; what is over after that is lost. You can't land on him while a pot hangs. As your turn ends a Greedygut brings the next one, hotter than the last, and hits you for ${POT.swing[+hard]!} as he comes. Each turn a pot hangs it is ${POT.grows[+hard]!} hotter, and every third turn he dips you in it, for ${POT.dip[+hard]!} for each 100 of heat. When one goes over you're out of anybody's hands. After ${numberWord(potsOf(hard))} pots there are no more, and he swings his cleaver twice every turn, harder each time.`,
    more: "What is over after the last pot it tips is lost. Each 100 of heat splashes you for 1, past your Block.",
    now: ({ es, now }) => ({ says: now.on[0]! >= potsOf(isHard(es)) ? "Nothing stands before him now. Land on him." : cooks(isHard(es)) }),
    name: "Over it goes",
    thing: "pot",
    sign: (h, at) => {
      const heat = at === null ? heatOf(0, h) : at.now.n;
      return heat === 0 ? figure(null, [], { rests: true }) : figure(`${heat}+`, [wordsOnly(strikes(heat)), ...(splash(heat) === 0 ? [] : [costs(splash(heat))])]);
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
      if (OVER()) {
        const rest = restOf(at, end.landing), more = potsOf(isHard(at.es)) - at.now.on[0]! - 1;
        return { n: end.landing.deals, rest, says: `Over it goes.${end.landing.endsFight ? "" : more === 0 ? " Now he swings his cleaver twice every turn, harder each time." : ` The next pot comes at ${heatOf(at.now.on[0]! + 1, isHard(at.es), at.s) + rest}.`}` } as SpotDid;
      }
      const pots = tips(at, end.landing.deals).length, left = potsOf(isHard(at.es)) - at.now.on[0]! - pots;
      const over = pots === 1 ? "Over it goes" : `${numberWord(pots).replace(/^./, (c) => c.toUpperCase())} go over`;
      return { n: end.landing.deals, ...(pots === 1 ? {} : { thing: `pot${pots}` }), says: `${over}.${end.landing.endsFight ? "" : left === 0 ? " Now he swings his cleaver twice every turn, harder each time." : ` ${numberWord(left).replace(/^./, (c) => c.toUpperCase())} more to come.`}` };
    },
    // Nobody stands that near a pot as big as a lane and stays dry: what no line is too good for.
    landCosts: (at, landing) => {
      if (ask("row") && landing.items.some((i) => i.what === "thing")) {
        const n = scalds(tips(at, landing.deals));
        return n === 0 ? null : { n, says: `It splashes: you lose ${n} health.` };
      }
      const heat = OVER() ? Math.min(landing.deals, at.now.n) : landing.deals;
      return landing.items.some((i) => i.what === "thing") && splash(heat) > 0 ? { n: splash(heat), says: `It splashes: you lose ${splash(heat)} health.` } : null;
    },
    did: (at, _, did) => {
      const { s, now } = at;
      now.on = OVER() ? [now.on[0]! + 1, TIPPED, now.on[2]!, (did as { rest?: number }).rest ?? 0] : [now.on[0]! + tips(at, did.n).length, TIPPED, now.on[2]!];
      now.n = 0;
      s.grabbedBy = null;
    },
    out: (at, uid) => uid === cookOf(at) && at.now.n > 0,
    turnEnds: (at) => {
      const { es, now } = at;
      const [cook, hard] = [cookOf(at), isHard(es)];
      // ASK=row (choose:hardasks): whoever rides on while a pot hangs is dipped in it, `row.ride` for each 100 of its heat, past her Block.
      const dips = ask("row") && at.s.rode && cook !== null && now.n > 0 && now.on[1] !== TIPPED && acts(es, cook) ? Math.floor((now.n * askN("row.ride", 0)) / 100) : 0;
      if (dips > 0) {
        moved(es, dips, 1, () => `He dips you in the pot: you lose ${dips} health.`, cook!);
        placeCostsHer(at, dips);
      }
      if (now.on[1] !== TIPPED || cook === null || now.on[0]! >= potsOf(hard)) return;
      const by = stepsIn(es, "brute", placeOf(es, cook));
      now.n = heatOf(now.on[0]!, hard, at.s) + (OVER() ? (now.on[3] ?? 0) : 0);
      now.on[1] = BROUGHT;
      moved(es, now.n, 0, () => `A Greedygut brings the next pot: ${now.n}.`, by);
      heHitsHer(es, by, POT.swing[+hard]!);
    },
    attack: (at, uid, as) => {
      const does = uid === cookOf(at) ? showing(at.es, uid) : null;
      return does === DIP ? { ...as, amount: Math.round((at.now.n / 100) * POT.dip[+isHard(at.es)]!) } : does === CLEAVER && noPots(at) ? { ...as, times: 2 } : null;
    },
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
      return at.now.n === 0 ? (heats.length > 0 ? null : "The last one is over") : heats.length === 0 ? "The last one" : `then ${heats.join(", ")}`;
    },
    brings: (at) => potsLeft(at) * enemyMaxHp(at.es.game, at.es.run, enemyDef(at.es.game.content, foe("brute"))),
  },
  // He has never gone down, and he wakes up as he is hit. The Levy's front line puts up the purse, and the hole they fight
  // in was a street until somebody bought it: it hangs by four chains, and the chains are his ropes.
  "a2-ring": {
    ...(ask("through")
      ? {
          turnEnds: (at: SpotAt): void => {
            const he = fighterOf(at);
            if (he === null || at.es.enc.outcome !== null || !acts(at.es, he.uid)) return;
            const n = pastOn(at, punch(at, he));
            if (n === 0) return;
            moved(at.es, n, 1, () => `He gets one past your Block for ${n}.`, he.uid);
            placeCostsHer(at, n);
          },
          note: (at: SpotAt): string | null => {
            const he = fighterOf(at);
            return he === null || pastOn(at, punch(at, he)) === 0 ? null : `${pastOn(at, punch(at, he))} more of it past your Block`;
          },
        }
      : {}),
    ...(ask("ko")
      ? {
          opens: (at: SpotAt): void => {
            const he = fighterOf(at);
            if (he !== null) he.hp = he.maxHp = KO.hp;
            keepsHp(at);
          },
          turnStarts: keepsHp,
          joined: keepsHp,
          rises: (at: SpotAt, enemy: string) => (enemy !== foe("prizefighter") ? null : { yet: (at.now.on[1] ?? 0) > 0 || knocksOut(at) ? [] : [KO.up], whole: KO.up, says: `He gets up once with ${KO.up} health, unless the landing that fells him is twice what he had left.` }),
          gone: (at: SpotAt, uid: number): void => {
            const he = at.es.enc.enemies.find((e) => e.uid === uid);
            if (he !== undefined && he.enemy === foe("prizefighter")) at.now.on = [he.hp, 1];
          },
          note: (at: SpotAt): string | null => {
            const he = fighterOf(at);
            return he === null || (at.now.on[1] ?? 0) > 0 ? null : `He stays down for ${KO.times * he.hp}`;
          },
        }
      : {}),
    ...(ask("rhythm")
      ? {
          turnStarts: (at: SpotAt): void => void (at.now.n = 0),
          joined: (at: SpotAt): void => {
            const he = fighterOf(at);
            if (he === null) return;
            at.now.n += 1;
            if (at.now.n <= RHYTHM.free) return;
            moved(at.es, RHYTHM.n, 1, () => "He has your rhythm: he catches you.", he.uid);
            placeCostsHer(at, RHYTHM.n);
          },
          note: (at: SpotAt): string | null => (at.now.n < RHYTHM.free ? `${RHYTHM.free - at.now.n} more this turn for nothing` : `Each trick now costs you ${RHYTHM.n}`),
        }
      : {}),
    ...(ask("combo")
      ? {
          joined: (at: SpotAt): void => {
            const he = fighterOf(at);
            if (he === null || !sameAsLast(at)) return;
            at.now.n += 1;
            moved(at.es, COMBO.n, 1, () => "He has just seen that one: he catches you.", he.uid);
            placeCostsHer(at, COMBO.n);
          },
          note: (at: SpotAt): string | null => {
            const on = KINDS.filter((k) => (at.s.cards.at(-1)?.put[k] ?? 0) > 0);
            return on.length === 0 ? null : `Not ${on.map((k) => KIND_WORD[k].one).join(" and ")} again next, or you lose ${COMBO.n}`;
          },
        }
      : {}),
    says: ask("ko") ? "He gets up once, unless you land twice what he has left." : ask("rhythm") ? `From your ${NTH[RHYTHM.free + 1]} trick in a turn on, each one costs you ${RHYTHM.n} health.` : ask("combo") ? `Do the same kind twice running and he catches you: you lose ${COMBO.n} health.` : ask("count") ? "He hits harder the more you land. Each third you take off floors him a turn." : "The more you've landed on him, or have waiting to land, the harder he hits.",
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
      return he === null || uid !== he.uid ? null : { ...as, amount: punch(at, he) - pastOn(at, punch(at, he)) };
    },
    // The blow that comes back after it, on every LAND that leaves him standing.
    asksAfter: true,
    does: (at, end) => {
      const he = fighterOf(at);
      if (he === null || end.t === "ride" || end.landing.fells.includes(he.uid)) return null;
      if (ask("count") && partOf(he, takes(he, end.landing)) > at.now.n) return { n: 0, later: true, says: "He goes down for the count: he doesn't hit you this turn.", mark: { does: "spares" } };
      const n = end.t === "land" && end.comes !== undefined ? end.comes.get(he.uid) : punch(at, he, end.landing);
      return n === undefined ? null : { n, later: true, says: `Then he hits you for ${n}.`, mark: { does: "harder", n: `${n}`, most: true } };
    },
    ...(ask("count")
      ? {
          turnStarts: (at: SpotAt): void => {
            const he = fighterOf(at);
            if (he !== null) at.now.n = partOf(he);
          },
          turnEnds: (at: SpotAt): void => {
            const he = fighterOf(at);
            if (he === null || partOf(he) <= at.now.n) return;
            sitsOut(at.es, he.uid);
            moved(at.es, partOf(he), 1, () => "He goes down for the count.", he.uid);
          },
          note: (at: SpotAt): string | null => {
            const he = fighterOf(at);
            if (he === null) return null;
            const p = partOf(he);
            return p >= COUNTS - 1 ? null : `${Math.ceil(((p + 1) * he.maxHp) / COUNTS) - lost(he)} more off him and he goes down for the count`;
          },
        }
      : {}),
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
    says: (hard) => (ask("seesaw") ? `When one falls, you lose 1 health for each ${SEESAW} his brother has left.` : `Whoever has more health left hits you: ${PLANK.level[+hard]}, plus 1 for each ${PLANK.each[+hard]} he has more.`),
    rule: (hard) => `As your turn ends one of the two hits you: whoever has more health left, for ${PLANK.level[+hard]}, and 1 more for each ${PLANK.each[+hard]} health he has more than his brother. The other does nothing. While they are level it is the left one, for ${PLANK.level[+hard]}. What is left of a landing never goes on into a brother, only into whoever else is there. With one of them down, the other has all he has left more. Block stops it. It is over when both are down.`,
    more: "The other does nothing, and what's left of a landing never goes on into him. Block stops the blow, and with one of them down all the other has left is more.",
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
      return s?.uid === uid ? { ...as, amount: s.n - pastOn(at, s.n), times: 1 } : { ...as, amount: 0, times: 0 };
    },
    turnEnds: (at) => {
      const hits = swing(at);
      at.now.n = hits?.uid ?? 0;
      if (hits !== null && pastOn(at, hits.n) > 0 && at.es.enc.outcome === null && acts(at.es, hits.uid)) {
        moved(at.es, pastOn(at, hits.n), 1, () => `${pastOn(at, hits.n)} of it gets past your Block.`, hits.uid);
        placeCostsHer(at, pastOn(at, hits.n));
      }
      if (!ask("lift")) return;
      const [, , fell, side] = at.now.on, up = brothersLeft(at)[0];
      if (fell === undefined || up === undefined || at.es.enc.turn <= fell || !acts(at.es, up.uid)) return;
      sitsOut(at.es, up.uid);
      const back = stepsIn(at.es, "brother", side === 0 ? placeOf(at.es, up.uid) : placeOf(at.es, up.uid) + 1), he = enemyByUid(at.es, back as EnemyUid)!;
      he.hp = Math.min(he.maxHp, askN("lift.hp", 600));
      at.now.on = [side === 0 ? back : up.uid, side === 0 ? up.uid : back];
      moved(at.es, he.hp, 1, () => `He picks his brother up again, with ${he.hp} health.`, up.uid);
    },
    ...(ask("lift")
      ? {
          gone: (at: SpotAt, uid: number): void => {
            const side = at.now.on.slice(0, 2).indexOf(uid);
            if (side >= 0 && brothersLeft(at).some((b) => b.uid !== uid)) at.now.on = [at.now.on[0]!, at.now.on[1]!, at.es.enc.turn, side];
          },
          note: (at: SpotAt): string | null => (at.now.on.length < 4 || brothersLeft(at).length !== 1 ? null : at.es.enc.turn > at.now.on[2]! ? "Fell him this turn, or he picks his brother up" : "Fell him next turn, or he picks his brother up"),
        }
      : {}),
    turnStarts: ({ now }) => void (now.n = 0),
    ...(ask("seesaw") ? { landCosts: (at: SpotAt, landing: Landing) => (comesUp(at, landing) === 0 ? null : { n: comesUp(at, landing), says: `The plank comes up under you: you lose ${comesUp(at, landing)} health.` }) } : {}),
    // The blow that comes back after it, on LAND on each of them: that is what she chooses by.
    asksAfter: true,
    does: (at, end) => {
      const s = end.t === "ride" ? null : swing(at, end.landing);
      if (s === null || end.t === "ride") return null;
      const n = end.t === "land" && end.comes !== undefined ? end.comes.get(s.uid) : s.n;
      const he = end.t === "land" && end.foe === s.uid ? "he" : end.t === "land" && kindOf(at.es, "brother").includes(end.foe) ? "his brother" : s.uid === at.now.on[0] ? "the left brother" : "the right brother";
      return n === undefined ? null : { n, later: true, says: `Then ${he} hits you for ${n}.`, mark: { does: "harder", n: `${n}`, most: true } };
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
    ahead: (hard) => `Your first trick of each kind hits you for ${pieceHits(hard)} unless you Block it. From the next turn that kind's points double.`,
    rule: (hard) => `Four pieces of the park hang over the pool, one for each kind of trick. The first time you do a trick of a kind its piece comes loose, and as your turn ends it falls on you for ${pieceHits(hard)}. Block stops it like any other hit. From your next turn on it stands in the pool, and the points of every trick of that kind count double, of those in your line already as well. A card with two kinds on it brings two pieces down, and a card with no symbol brings none. Lord Alabaster himself does nothing on your first turn, and hits you every turn after it. When he falls he gets up once more, hangs up again what stands in the pool, and hits you that same turn with what has come loose.`,
    more: ask("keeps") ? "Block stops a piece. When he falls he gets up once, and keeps the piece of the kind your line has most of: that kind's points count for nothing after." : "Block stops a piece, and from turn 2 he hits you himself as well. When he falls he gets up once, hits you all the same, and hangs up what stands in the pool.",
    name: "The collection",
    thing: "hung",
    sign: (h, at) => {
      // Which of them still hang is on the stage; what a piece does is on the sign once one stands in the pool to do it.
      const up = at === null ? KINDS.length : piecesAt(at, UP).length, twice: SpotMark = { does: "points", n: `×${COLLECTION.counts}` };
      return figure(at === null ? up : null, [...(up === 0 ? [] : [{ does: "harder" as const, n: `+${pieceHits(h)}` }]), at !== null && piecesAt(at, DOWN).length === 0 ? wordsOnly(twice) : twice]);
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
        moved(at.es, pieceHits(isHard(at.es)), 1, () => `The ${PIECE[k]} comes loose.`, undefined, `loose-${k}`);
      }
    },
    counts: (at, _, card) => (onlyKept(at, card) ? 0 : piecesAt(at, DOWN).some((k) => card.put[k] > 0) ? COLLECTION.counts : 1),
    countsSays: (at, card) => {
      if (onlyKept(at, card)) return "He has kept that piece for himself, so its points count for nothing.";
      const kind = piecesAt(at, DOWN).find((k) => card.put[k] > 0)!;
      return `The ${PIECE[kind]} is down, so ${doubles(kind)}.`;
    },
    // One number over his head: what he drops on her, and his own hit with it.
    attack: (at, uid, as) => {
      if (uid !== collectorOf(at)) return null;
      const amount = (at.es.enc.turn === 1 ? 0 : as.amount) + (piecesAt(at, LOOSE).length + piecesAt(at, FALLS).length) * pieceHits(isHard(at.es));
      return { ...as, amount: stopped(amount), times: amount === 0 ? 0 : 1 };
    },
    hears: (_, heard) => {
      const n = heard.filter((h) => h.thing?.startsWith("fall-") === true).length, hauls = heard.find((h) => h.thing === HAULS);
      const says = [...(hauls === undefined ? [] : [hauls.told]), ...(n === 0 ? [] : [`${n === 1 ? "A piece falls" : `${numberWord(n).replace(/^./, (c) => c.toUpperCase())} pieces fall`} on you.`])];
      return says.length === 0 ? null : { n, later: true, says: says.join(" ") };
    },
    hearsLandings: true,
    // It is he who lets them go, as he makes his move. Felled for good he drops nothing, and one who loses his turn has them over her still.
    turnEnds: (at) => {
      const lord = collectorOf(at);
      if (lord === null || enemyByUid(at.es, lord as EnemyUid)?.intent?.hesitate === true) return;
      // through.only (break:hardasks): 0 while he stands the first time only, 1 the second time only.
      if (ask("through") && [-1, at.now.n].includes(askN("through.only", -1))) {
        const whole = piecesAt(at, LOOSE).length * pieceHits(isHard(at.es)), n = past(whole);
        if (n > 0 && at.es.enc.outcome === null) {
          moved(at.es, n, 1, () => `${n} of it gets past your Block.`, lord, HAULS);
          placeCostsHer(at, n);
        }
      }
      for (const k of piecesAt(at, LOOSE)) {
        at.now.on[KINDS.indexOf(k)] = FALLS;
        moved(at.es, pieceHits(isHard(at.es)), 1, () => `The ${PIECE[k]} comes down on you.`, lord, `fall-${k}`);
      }
    },
    turnStarts: ({ now }) => void (now.on = now.on.map((x) => (x === FALLS ? DOWN : x))),
    rises: (at, enemy) => (enemy === foe("lord_collection") ? { yet: standsYet(at), whole: standsYet({ ...at, now: { ...at.now, n: 0 } }).reduce((n, hp) => n + hp, 0) } : null),
    // What stands in the pool goes up again. What she has brought loose is over her still: he is up in time to let it go.
    gone: (at, uid) => {
      if (uid !== collectorOf(at) || standsYet(at).length === 0) return;
      if (ask("keeps")) {
        const kept = keepsKind(at);
        at.now.n += 1;
        if (kept === null) return;
        at.now.on = at.now.on.map((x, i) => (KINDS[i] === kept ? KEPT : x === DOWN && askN("keeps.hang", 0) === 1 ? UP : x));
        moved(at.es, 1, 1, () => `He keeps the ${PIECE[kept]}: from now on the points of ${KIND_WORD[kept].many} count for nothing.`, uid, HAULS);
        return;
      }
      const down = piecesAt(at, DOWN).length;
      at.now.n += 1;
      at.now.on = at.now.on.map((x) => (x === DOWN ? UP : x));
      if (down > 0) moved(at.es, down, 1, () => "What stood in the pool goes back up.", uid, HAULS);
    },
    stands: (at, uid) => (uid !== collectorOf(at) || standsYet(at).length === 0 ? [] : [{ id: "hang_it_again", name: "Hang It Up Again", says: `When he falls he gets up once more with ${standsYet(at)[0]!.toLocaleString("en-US")} health and hits you that same turn, with what has come loose. What stands in the pool goes back up.` }]),
    at: (at) => piecesAt(at, DOWN).length / KINDS.length,
    now: (at) => ({ says: pieceSays(isHard(at.es)), ...(at.now.n === 0 ? {} : { rule: "Block stops a piece, and he hits you himself as well. He won't get up again." }) }),
    things: (at) => ({ [HAULS]: 0, ...Object.fromEntries(KINDS.flatMap((k) => [[`loose-${k}`, pieceOf(at, k) === UP ? 0 : 1], [`fall-${k}`, pieceOf(at, k) === DOWN || pieceOf(at, k) === FALLS ? 1 : 0]])) }),
    note: (at) => {
      const down = piecesAt(at, DOWN);
      if (ask("keeps")) {
        const kept = piecesAt(at, KEPT)[0], would = keepsKind(at);
        const says = [...(down.length === 0 ? [] : [doubles(...down)]), ...(kept !== undefined ? [`he has kept the ${PIECE[kept]}: ${KIND_WORD[kept].many} count for nothing`] : would === null ? [] : [`if he falls to this line he keeps the ${PIECE[would]}`])];
        return says.length === 0 ? null : says.join("; ");
      }
      return down.length === 0 ? null : doubles(...down);
    },
  },
  "a3-deep": DEEP_POOL,
};

/** The Cook's pots, on Regular and on Hard: how many there are, how hot the first is as it is hung and how much hotter each next one, what one more turn over the fire adds, what he dips her for by each 100, and what whoever brings one hits her for as he comes. */
export const POT = { pots: [3, askN("hot.pots", ask("hot") ? 3 : 4)], heat: [90, 150], more: [90, 70], grows: [30, 25], dip: [3, 3], swing: [5, 5] } as const;
const potsOf = (hard: boolean): number => POT.pots[+hard]!;
/** ASK=record: the last pot is as hot as her biggest landing at an ordinary fight of the run (`record.best` for a board that kept none). */
const recordOf = (s?: { readonly record?: { readonly best: number } }): number => (ask("record") && s !== undefined ? Math.round((s.record?.best ?? askN("record.best", 500)) * askN("record.share", 1)) : 0);
const heatOf = (gone: number, hard: boolean, s?: { readonly record?: { readonly best: number } }): number => {
  const own = POT.heat[+hard]! + gone * POT.more[+hard]!;
  return gone === potsOf(hard) - 1 ? Math.max(own, recordOf(s)) : own;
};
const cooks = (hard: boolean): string => ask("record") ? "Land a pot's heat to tip it. The last is as hot as your biggest landing yet." : OVER() ? (ask("hot") ? "Land a pot's heat to tip it. The next pot is as hot as that landing was." : "Land a pot's heat to tip it. What you land over that heats the next one.") : `He's behind ${numberWord(potsOf(hard))} pots. Land a pot's heat to tip it, or enough for several.`;
const splash = (heat: number): number => Math.floor(heat / 100);
/** ASK=row: each pot after the first of the same landing scalds her `row.step` times its own once more. */
const scalds = (heats: readonly number[]): number => heats.reduce((n, h, i) => n + splash(h) * (1 + askN("row.step", 1) * i), 0);
/** The moves he dips her and hits her with (content/act2.ts). */
export const DIP = "Into the Pot";
export const CLEAVER = "Cleaver";
function OVER(): boolean {
  return ask("over") || ask("hot") || (ask("record") && askN("record.one", 1) === 1);
}
/** The pot (`on`: how many are over, and this): it hangs; it went over this turn; the next was brought before her turn began. */
const [HANGS, TIPPED, BROUGHT] = [0, 1, 2];
/** The pots still to be brought, each by a Greedygut. */
const potsLeft = ({ es, now }: SpotAt): number => potsOf(isHard(es)) - now.on[0]! - (now.n > 0 ? 1 : 0);
/** How hot each of those will be, the next one first. */
const toCome = (at: SpotAt): readonly number[] => Array.from({ length: potsLeft(at) }, (_, i) => heatOf(potsOf(isHard(at.es)) - potsLeft(at) + i, isHard(at.es), at.s));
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
/** What a landing has over the pot's heat, which heats the next one; the last pot takes all of it. ASK=hot: the next one is as hot as the landing, and never cooler than its own heat. */
const HOT = ask("hot");
const restOf = (at: SpotAt, l: Landing): number => {
  if (ask("record")) return 0;
  const comes = (l as { comes?: number }).comes ?? l.deals;
  return toCome(at).length === 0 ? 0 : Math.max(0, (HOT ? Math.floor(comes * askN("hot.share", 1)) : comes) - (HOT ? heatOf(at.now.on[0]! + 1, isHard(at.es)) : at.now.n));
};
function tipped(at: SpotAt, comes: number): Falls {
  if (OVER()) {
    const n = toCome(at).length === 0 && askN("over.last", ask("over") ? 1 : 0) === 1 ? Math.max(comes, at.now.n) : at.now.n;
    return { pours: [n], words: `the pot's ${n} on each` };
  }
  const pours = tips(at, comes), each = pours.reduce((n, x) => n + x, 0);
  // ASK=row (choose:hardasks): what is over after the last pot goes on into him.
  if (ask("row") && pours.length > toCome(at).length && comes > each) return { pours: [...pours, comes - each], words: `${pours.length === 1 ? "the pot's" : `${numberWord(pours.length)} pots'`} ${each}, and the rest on him` };
  return { pours, words: pours.length === 1 ? `the pot's ${each} on each` : `${numberWord(pours.length)} pots' ${each} on each` };
}
const cookOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "cook")[0] ?? null;
const placeOf = (es: EncSim, uid: number): number => es.enc.enemies.findIndex((e) => (e.uid as number) === uid);

function platesLeft(at: SpotAt): number {
  const uid = wagonOf(at);
  const e = uid === null ? null : enemyByUid(at.es, uid as EnemyUid);
  return e === null || at.now.n === 0 ? 0 : Math.min(1, e.block / at.now.n);
}

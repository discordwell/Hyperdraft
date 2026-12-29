// `course`, delve's defining module (docs/yard/delve/mechanic/synthesis.md 6.1), behind the mechanic contract
// (packages/core/src/mechanic.ts; docs/yard/harness/X4-contract.md). A row of blocks; a card's width is its only cost;
// one Work fires the row left to right (work.ts); built things keep their block; walls take the foes' hits first; the
// last block is the seam's face; each place's dark does one thing and a light answers it. Beside its fight it gives the
// contract's X4b members: its worth at the search's leaf (value.ts), the forge between fights (forge.ts), its cards'
// words and its events' words (words.ts), and rime as an enemy's word. Owned by the T4 unit "course"; where the
// document's words leave a case open it follows docs/yard/delve/mechanic/synthesis/sim.ts.

import type { CardUid, EncSim, EnemyState, EnemyUid, FoeRules, Game, HitAnswer, IncomingHit, Json, LandedOnYou, Mechanic, MechRule, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { cardOnScreen, changeStacks, emitMech, gainedOnTheWay, hesitate, runEffect, runStatics, statusTableOf, toDiscard } from "../../../../packages/core/src/index.ts";
import type { Built, CourseCardData, CourseRun, CourseState, CourseTuning, Place, Tier, WallStruck } from "../types.ts";
import { turnedTimes } from "../noise/index.ts";
import { NOISE_TUNING } from "../noise/tuning.ts";
import { COURSE, FROM_HAND, placeIndex } from "../types.ts";
import { RAVENOUS, SNAP, cardData, caseData, courseFaults, courseOf, dataFn, firstInLine, frontOf, handOf, inLamplight, isNight, laidCards, placeOf, rowView, rowWords, snapsOf, workRules } from "./data.ts";
import { drawnTo, handTopple, handWaits, layFelled, layLent, lookBeforeWork, markLent, returnLent, sendBack } from "./deals.ts";
import { joinsView } from "./joins.ts";
import { BEHIND, behindRule, behindView, behindWords, fromBehind, partBehind } from "./behind.ts";
import { fires } from "./forecast.ts";
import { countWork, dayDug, fightDug, foeFelled } from "./dug.ts";
import { courseHub } from "./events.ts";
import { SWING_NOISE } from "../../content/digs.ts";
import { KIT } from "../../content/kit.ts";
import { forgePrice, freeOf, oreOf, plainPay, plainPayWords, plainPays, withFree } from "./forge.ts";
import { atPoint, faceTiers, hitsMore, keepsakeId, keptRow, startReads, withHeld } from "./keepsakes.ts";
import { KINDS } from "./kinds.ts";
import { flawsShow } from "./lies.ts";
import { keepsakeSuits, likelier, offersCard, offersKeepsake } from "./offers.ts";
import { countsAs, heapOn, isLight, isLit, isWall, lightsLit, lightsOf, onCourse } from "./ops/counts.ts";
import { flawsLeft, thawGives } from "./ops/blocks.ts";
import { canDig, digsOf } from "./ops/dig.ts";
import { edgeBarWords } from "./ops/edges.ts";
import { revealed } from "./ops/lights.ts";
import { gapsOf } from "./ops/marks.ts";
import { alongHand, behindWalls, foesTurnStarts, guardKept, guardLeft, handStays, rowTurnStart, stay, stayFirst } from "./ops/row.ts";
import { courseCounts } from "./counts.ts";
import { FOE_RULES, asItStrikes, askOf, countsRow, foeLit, foesCount, foesEnter, foesReady, hasOf, hearsCracks, keptOff, losesOf, moveIdOf, movesNow, putsOf, questionOf, saysNow, seenInDark, shutBy, snapsPast, wallsUnmet } from "./foes/index.ts";
import { blocksRun, shockWords } from "./foes/eel.ts";
import { closeGaps } from "./foes/gaps.ts";
import { blocksBack, drawLength, heldCards } from "./foes/holds.ts";
import { trodden } from "./foes/steps.ts";
import { passesOn, takesAdrift } from "./passon.ts";
import { byKeepsake, cardName, coursePort, emitAbout, foeNow, strikeFromBehind } from "./port.ts";
import { grown, grownInto, payloadOf, rowName, rowOf, rowProblem, rowRead, standPairs, swapped } from "./row.ts";
import { courseScales } from "./scales.ts";
import { goesBeside, temperMore, temperStep, temperTiers } from "./standing.ts";
import { strikeWall, strikeWalls, tellGap, tellWalls } from "./struck.ts";
import { reachesSeam, ridesDigs, sizeAt, standingTier } from "./tiers.ts";
import { actNext, handClause } from "./road.ts";
import { handText, keptLevels, tellsOf } from "./tells.ts";
import { COURSE_TUNING, courseTuning } from "./tuning.ts";
import { courseValue, courseWonValue } from "./value.ts";
import type { BlockView, CourseView } from "./words.ts";
import { cardText, courseLines, digNeeds, fixedNumbers, levelName, levels, numberWord, oreRaises, oreText, tell, tierName, timesWord } from "./words.ts";
import { faceOf, freeBlocks, lit, tierAt, work } from "./work.ts";

const st = (s: Json): CourseState => s as unknown as CourseState;

/**
 * 2026-12-12, B12 (the pool's synthesis 3, the distinct-reward draw; LN77, the owner's row: "the game holds a means that
 * lessens what a larger deck costs"): the pack's `drawPerFound`, one card more each turn for every this many different
 * found cards in the deck (content/index.ts sets it; the rule course.draw says it). A draft number (P8: moves on
 * evidence, with its cause in the run's changes.tsv).
 */
export const DRAW_PER_FOUND = 4;

/** A deck as the found cards are counted off it: each card's kind, by its uid. */
type Deck = Readonly<Record<string, { readonly card: string; readonly lifetime?: string }>>;

/**
 * A found card: one the run took on its way, a reward's kind (common, uncommon or rare), the first morning's and the
 * bench's Cairn among them. The starter's kinds (rarity starter, a second wall or Lampstone from the bench included) and
 * junk (Hard's Rubble, Heavy Pack's) are none.
 */
const isFound = (game: Game, card: string): boolean => {
  const r = game.content.cards[card as never]?.rarity;
  return r === "common" || r === "uncommon" || r === "rare";
};

/**
 * B12, the distinct-reward draw: the cards more a turn the deck's different found cards give, one for every
 * `drawPerFound` of them (0: off). Read off the run's deck, which no fight changes, so it is the deck as the fight
 * opened. Two copies of one card are one; a found card's tier is no matter.
 */
function foundDraw(game: Game, deck: Deck, t: CourseTuning): number {
  return t.drawPerFound <= 0 ? 0 : Math.floor(foundCount(game, deck) / t.drawPerFound);
}

/** The deck's different found cards (B12): a card made for one fight (a keepsake's Cairn, lifetime `encounter`) was not found on the way (P-keepsakes). */
function foundCount(game: Game, deck: Deck): number {
  return new Set(Object.values(deck).filter((d) => d.lifetime !== "encounter").map((d) => d.card).filter((card) => isFound(game, card))).size;
}

/** A3 r2 (bold R12): the blocks the found cards add to the course as a fight opens, one for every `widthPerFound` (0: none). */
export function foundWidth(game: Game, deck: Deck, t: CourseTuning): number {
  return t.widthPerFound <= 0 ? 0 : Math.floor(foundCount(game, deck) / t.widthPerFound);
}

/** The course's length a fight opens with: the place's, at most the cap where there is one (cap 1, bold B8: 0 is no top). */
const openLength = (t: CourseTuning, pi: number): number => (t.cap > 0 ? Math.min(t.cap, t.lengths[pi]!) : t.lengths[pi]!);

/** What a turn draws before the keepsakes' points (rule course.draw), on a course `len` blocks long; `more`: what the chassis and the found cards add. */
const turnDraw = (t: CourseTuning, len: number, more: number): number => (t.draw === "over" ? len + t.drawOver : t.drawFixed) + more;

/**
 * The found cards' draw as it stands between fights (2026-12-23): how many different ones the deck holds, for how many of
 * them she draws a card more (`per`; 0: for none), and the cards each turn draws in the next fight, in act `act`, counted
 * as the module's `draw` counts them there.
 */
export function handAhead(game: Game, run: Pick<RunState, "relics"> & { readonly act: number; readonly deck: Deck }): { readonly found: number; readonly per: number; readonly hand: number } {
  const t = courseTuning(game);
  const len = atPoint("fightStart", { held: run.relics, c: null, n: openLength(t, run.act - 1) + foundWidth(game, run.deck, t) });
  const worn = runStatics(game, run, "drawPerTurn").reduce((n, s) => n + (s.when === undefined ? s.delta : 0), 0);
  return { found: foundCount(game, run.deck), per: t.drawPerFound, hand: turnDraw(t, len, worn + foundDraw(game, run.deck, t)) };
}

/**
 * Rule course.forge's sentence (4.2; forge.ts `forgeMenu`, `forgePrice`): raises while the ore lasts (LN43), at each
 * metal's price from the tuning, each as high as its ore goes.
 */
function forgeRule(t: CourseTuning): string {
  const prices = t.seamMetal.map((m) => `${forgePrice(t, m)} ${tierName(m)}`);
  return `After each fight won, the forge raises cards one level at a time while the ore lasts: ${prices.slice(0, -1).join(", ")} or ${prices.at(-1)} ore a level. ${upFirst(oreRaises(t))}.`;
}

/**
 * A light is lit (a Lampstone, Light the Room, a lit fight's own light): not Wren's own lamp. A4 r2 (2026-12-18, LN444:
 * one count for light): the meadow's shy reads the one count (ops/counts.ts `isLit`), so a fight lit from its start
 * (Sun-Stone) shies each night thing behind the front as its light first falls on it, as a standing light does to a foe
 * that comes in.
 */
function lightStands(es: EncSim, c: CourseState): boolean {
  return isLit(c, dataFn(es.game));
}

/**
 * The meadow's light (2.11, sim.ts `shy`): a set-down light falls on each foe once. A night thing behind the front then
 * shies and loses its next move; the front foe and the King's people do not, and none shies again. So a second light shies
 * nothing, and a foe that comes in to a standing light shies as it comes. `shied` holds every foe the light has fallen
 * on.
 */
function shy(es: EncSim, c: CourseState, t: CourseTuning): void {
  if (c.place !== "fell" || !t.fellShy || !lightStands(es, c)) return;
  const front = frontOf(es);
  for (const e of es.enc.enemies) {
    if (c.shied.includes(e.uid)) continue;
    c.shied.push(e.uid);
    if (e.uid !== front && isNight(es.game, e.enemy) && hesitate(es, e.uid)) emitAbout(es, "shied", 1, { foe: e.uid });
  }
}

/** The foes fallen so far, by the fight's own list (types.ts `fallen`): the Work adds the ones it fells, and Cracks fell others in the foes' turn. */
function countFallen(es: EncSim, c: CourseState): void {
  const n = es.enc.defeated.length;
  if (n > 0) c.fallen = n;
}

/** The caves' dark (2.11): each unlit night thing is Ravenous with the tuning's stacks; a lit one settles and is not. */
function ravenous(es: EncSim, c: CourseState, t: CourseTuning): void {
  if (c.place !== "salt" || !statusTableOf(es.game).some((d) => d.id === RAVENOUS)) return;
  const all = lit(c, dataFn(es.game));
  for (const e of es.enc.enemies) {
    const want = !all && isNight(es.game, e.enemy) ? t.ravenous : 0;
    const have = (e.statuses as Readonly<Record<string, number>>)[RAVENOUS] ?? 0;
    if (want !== have) changeStacks(es, { unit: "enemy", uid: e.uid }, RAVENOUS, want - have);
  }
}

/** A foe's attack as it lands now: as its own rule sizes it (course/foes `blow`), then as keepsake point `foeSize` leaves each hit (Hard Hat, Leather Apron). */
const foeAttack: NonNullable<FoeRules["attack"]> = (es, s, foe, as) => {
  const c = st(s);
  const own = FOE_RULES.attack!(es, s, foe, as);
  if (own?.landed === true) return own;
  const { amount } = own ?? as;
  const left = keptOff(es, asItStrikes(es, c, foe), foe, amount, as.flags);
  return left === amount ? own : { ...(own ?? as), amount: left };
};

/** The words of an enemy's hit words (types.ts HitFlag), shown with its intent: what each does to the course (rule course.guard-first, 2.8). */
function hitWords(game: Game, flag: string, at?: { readonly es: EncSim; readonly enemy: number }): string | null {
  if (flag === "stretch") {
    if (at === undefined) return "for each block of your longest unbroken stretch";
    const c = courseOf(at.es);
    return blocksRun(c, c.foes?.[at.enemy]?.n) > 0 ? null : shockWords(at.es);
  }
  if (flag === "reach") return "reaches past your walls";
  if (flag === BEHIND) return at === undefined ? null : behindWords(partBehind(at.es));
  if (flag === "batter") {
    const n = courseTuning(game).batter;
    return `batters your walls ${n === 2 ? "twice" : `${n} times`} as hard`;
  }
  return null;
}

/**
 * Ask 1 (2.11): Guard takes the hit before the walls, unless `wallsFirst` is on, whoever strikes and wherever he stands
 * (2026-12-24, as asked: until then a hit out of the meadow's dark passed it, against what
 * the word Guard is explained with). A snap passes every wall (rule course.snaps). Of a blow with the word `behind` a part comes from
 * behind her (behind.ts): Guard meets that part first, since no wall does. Before all of these, whatever hits her and
 * wherever it comes from: a block she has burnt this turn (Burn That Bridge) stops it whole, and it is no hit any more.
 * And before that: one she has thrown a bone (2026-12-24, Throw It a Bone) tries nothing against her. His hit goes to the
 * front foe of the others, a snap in her Work too, and that one loses of it what he loses of any hit that is not hers.
 */
function beforeBlock(es: EncSim, s: Json, hit: IncomingHit): HitAnswer {
  const c = st(s);
  delete c.due;
  const times = hit.source.src === "enemy" ? turnedTimes(es, hit.source.enemy) : 0;
  if (hit.source.src === "enemy" && times > 0) {
    const other = (e: EnemyState): boolean => e.hp > 0 && turnedTimes(es, e.uid) === 0;
    const onto = firstInLine(es, other) ?? es.enc.enemies.find(other)?.uid;
    if (onto === undefined) return { pass: 0, block: false, amount: 0 };
    const amount = losesOf(es, onto, hit.amount * times);
    emitAbout(es, "turnsOn", amount, { foe: hit.source.enemy });
    return { pass: amount, block: true, to: onto };
  }
  if (gapsOf(c).length > 0) {
    c.due = { walls: [], fell: true };
    return { pass: 0, block: false, amount: 0 };
  }
  if (hit.flags.includes(SNAP)) return { pass: hit.amount, block: true };
  if (c.below === true) return { pass: hit.amount, block: false };
  const t = courseTuning(es.game);
  const owe = (walls: readonly WallStruck[]): void => {
    if (walls.length > 0) c.due = { walls };
  };
  const by = hit.source.src === "enemy" ? hit.source.enemy : null;
  // A blow that comes down on one wall (course/foes `strikeWall`) meets neither Guard nor another wall.
  const onto = c.onto === undefined ? undefined : c.built.find((b) => b.uid === c.onto);
  if (by !== null && onto !== undefined) {
    owe([strikeWall(es, c, onto, hit.amount, 1, by)]);
    return { pass: 0, block: false };
  }
  if (by === null) return { pass: hit.amount, block: true };
  // Get Behind the Wall holds this turn (ops/row.ts `behindWalls`): walls before Guard, for a hit that reaches past them too.
  const behind = behindWalls(c);
  const rear = behind || !hit.flags.includes(BEHIND) ? 0 : fromBehind(hit.amount, partBehind(es)), front = hit.amount - rear;
  // Said before the hit, which is one: the page plays the part from the front on this line, and the part from behind on the hit.
  if (rear > 0) emitAbout(es, "behind", rear, { foe: by });
  // Guard first (F2's other way): it takes its share before the walls see the rest.
  const guarded = t.wallsFirst || behind ? 0 : Math.min(Math.max(0, es.enc.player.block - rear), front);
  const { pass, struck } = strikeWalls(es, c, front - guarded, hit.flags.includes("batter") ? t.batter : 1, hit.flags.includes("reach") && !behind, by, behind ? [] : wallsUnmet(es, c, by));
  owe(struck);
  return { pass: rear + guarded + pass, block: true };
}

/**
 * After a foe's hit has landed (core's `afterHit`): the walls it struck, told now. ADDENDUM-13 item 2 (2026-12-20,
 * LN523): told in `beforeBlock`, "Drystone Wall takes 6." came before the wolf's hit that caused it, and so did a bitten
 * foe's status and a wall gone to the discard pile.
 */
function afterHit(es: EncSim, s: Json, hit: LandedOnYou): void {
  const c = st(s);
  const struck = c.due?.walls ?? [], fell = c.due?.fell === true;
  delete c.due;
  if (fell) {
    tellGap(es, c, hit);
    return;
  }
  tellWalls(es, c, struck);
  guardLeft(c, es.enc.player.block);
  sendBack(es, c, hit, struck);
}

/** The tiers above its metal a thing that adds to every dig stands at, for the view (tiers.ts `liftAfter`). */
const standsAt = (d: CourseCardData, b: Built): { readonly lift?: number } => (b.lift === undefined || !ridesDigs(d) ? {} : { lift: b.lift });

/** The course as a fight opens (6.1's `init`, after the first shuffle). */
function init(es: EncSim): Json {
  const t = courseTuning(es.game);
  const place: Place = placeOf(es.game, es.enc.caseId, es.run.act);
  const pi = placeIndex(place);
  const data = caseData(es.game, es.enc.caseId);
  // Keepsake point `seam` (Bottomless Sack): what the fight's seam holds.
  const ore = atPoint("seam", { es, c: null, n: data?.seam?.ore ?? t.seamOre[pi]! });
  // The first hand (2.12; round 6, promise 20): up to `firstHand` of the cards that stand go to the top of the pile, in the
  // shuffle's order. The window is empty after the first shuffle, and they are all drawn at turn 1, so the pile below keeps
  // its order. No light that has nothing to light comes so (T5 r9 looker-first-timer F3; LN88): the Lampstone held a place in
  // every one-foe meadow fight, where the front foe stands in Wren's lamp.
  // 2026-12-23, as asked: Temper, and Ring Wall with a wall, no longer come first in every fight. A stranger "opened every fight
  // with nearly the same four cards". The Fold stands as any wall does; the other spikes are dealt as any card (LN98: dealt first, Light
  // the Room and Struck Lode took the starter's built things' place, 14.5 and 18.0 points of Hard runs won).
  const pile = es.enc.piles.unseen;
  const lightsNothing = (d: CourseCardData): boolean => {
    if (!isLight(d)) return false;
    if (data?.litWhen !== undefined && es.run.flags.includes(data.litWhen as never)) return true;
    const foes = es.enc.enemies;
    return place === "fell" ? foes.length < 2 : place === "salt" ? !foes.some((e) => isNight(es.game, e.enemy)) : false;
  };
  // 2026-12-22 (the maintainer's "try and draft this kind of deck", docs/yard/BRIEF.md 5.95): the run's first fight deals
  // the first morning's pair before any built thing, so a player lays what she has just chosen. Four of the six scalers
  // were missing from about 60% of those hands, and both cards of a pair stood together in 10 to 26% of them. Before that
  // fight the run has gained nothing else, so a morning declined deals as any fight does.
  const morning = es.run.lastEncounter === null ? pile.filter((u) => es.run.deck[u]!.lifetime === "run" && gainedOnTheWay(es.run.deck[u]!)).sort((a, b) => a - b) : [];
  const stood = pile.filter((u) => {
    const d = cardData(es.game, es.run.deck[u]!.card);
    return d !== null && (d.kind === "stands" || (d.kind === "spike" && d.wall !== undefined)) && !lightsNothing(d) && !morning.includes(u);
  });
  // As asked, 2026-12-24: Favour beside those, in every fight. Drawn late, it had a won fight go on until it came.
  const always = pile.filter((u) => cardData(es.game, es.run.deck[u]!.card)?.firstHand === true && !morning.includes(u));
  const first = [...[...morning, ...stood].slice(0, Math.max(morning.length, t.firstHand)), ...always];
  es.enc.piles.unseen = [...first, ...pile.filter((u) => !first.includes(u))];
  const c: CourseState = {
    place,
    len: openLength(t, pi) + foundWidth(es.game, es.run.deck, t),
    built: [],
    rime: { n: 0, until: 0 },
    seam: { metal: data?.seam?.metal ?? t.seamMetal[pi]!, ore, start: ore },
    dug: 0,
    loose: 0,
    litAlways: data?.litWhen !== undefined && es.run.flags.includes(data.litWhen as never),
    shied: [],
  };
  // Keepsake point `fightStart` (Stone Annex's longer course; the things that stand with no card, S24): the course's
  // length, with the keepsakes writing what stands to the state.
  c.len = atPoint("fightStart", { es, c, n: c.len });
  foesEnter(es, c);
  layFelled(es, c);
  return c as unknown as Json;
}

/**
 * The ore the pack is paid as a fight is won (2.9, F4): every ore, or under "whole" the seam's only when dug out; loose
 * ore always; and the ore put in the pack beside what was dug (A3 r1 S28, S45: Ore Cart's, Lucky Find's `extra`).
 */
function paid(c: CourseState, t: CourseTuning): number {
  const seam = t.seamPays === "by-ore" || (c.seam.ore === 0 && c.seam.start > 0) ? c.dug : 0;
  return Math.max(0, seam + c.loose + (c.extra ?? 0) - (c.burnt ?? 0) - (c.putBack ?? 0));
}

/**
 * A row of this hand as the text game types it, up to two cards, each named as the action list names it: the first
 * legal one-card row and the first card that can follow it. Null when no card can be laid.
 */
function example(es: EncSim, c: CourseState): string | null {
  const v = rowView(es, c);
  const one = grown(v, [])[0];
  if (one === undefined) return null;
  const row = grown(v, one)[0] ?? one;
  const named = (uid: number) => {
    const inst = es.run.deck[uid as CardUid]!;
    // Core's card name as the action list says it, with the raises of its own.
    return cardOnScreen(es.game, es.game.content.cards[inst.card]!, inst.tier, uid as CardUid);
  };
  return rowName(row, named);
}

/** Whether the dark hides a foe's moves now, but for those its own rule shows all the same (`seenInDark`). */
function darkHides(es: EncSim, c: CourseState, enemy: EnemyUid): boolean {
  // A3 r1 S39: once Night Eyes has fired, no foe's move is hidden for the rest of the fight.
  if (lit(c, dataFn(es.game)) || revealed(c)) return false;
  const hidden = c.place === "hall" || (c.place === "fell" && courseTuning(es.game).fellDark !== "none" && !inLamplight(es, enemy));
  // Keepsake point `reveal` (Pocket Mirror): a hidden move, `block` the foe's uid, shows when the point gives back 1.
  return hidden && atPoint("reveal", { es, c, n: 0, block: enemy }) === 0;
}

/** What the module shows of its state (6.1's `observe`): never a foe's intent, which the chassis shows or hides. */
function observe(es: EncSim, s: Json): Json {
  const c = st(s);
  const r = workRules(es.game, c.place);
  const free = freeBlocks(c, es.enc.turn, r);
  // The Geode's ore is dug from any block (2026-12-24): no block is its face, and a digger may end on each free one.
  const face = c.seam.all === true ? null : faceOf(c);
  const ends = c.seam.all !== true ? (face !== null && free[face] === true ? [face] : []) : c.seam.ore === 0 ? [] : free.flatMap((f, i) => (f ? [i] : [])).reverse();
  const at: (Built | null)[] = Array.from({ length: c.len }, () => null);
  for (const b of c.built) for (let i = b.at; i >= 0 && i < b.at + b.width && i < c.len; i++) at[i] = b;
  const grows = (b: Built) => r.data(b.card).spike?.grows ?? 0;
  // The hand's diggers against the face (T5 r6, findings F1 and F2): a digger fits where the blocks from its first to the
  // face are free, and digs where the tier it would fire at there reaches the seam, with what stands to its left or
  // beside the course raising it as the Work does (`tierAt`). One that does not fit is said to need its blocks, never to
  // be too low a tier.
  // The integrator (2026-12-12; P-lode's join 5): a hand card digs as the Work's dig reads it, with the keepsakes held
  // (Stamp's Picks dig nothing) and a deep digger's any metal (the Deep Drill).
  const diggers = handOf(es, r.t).filter((h) => digsOf(h.card, r.data(h.card), es.run.relics) > 0);
  const firstOf = (h: { readonly width: number }, end: number) => end - h.width + 1;
  const fits = (h: { readonly width: number }, end: number) => firstOf(h, end) >= 0 && free.slice(firstOf(h, end), end + 1).every((f) => f);
  // T5 r8 F3 (player-model-d: "no digging card in your hand is a high enough tier", and the next Work a Pick laid right
  // of a Cairn from the same hand dug): a digger also digs with a card of the hand that lifts a tier laid to its left in
  // the same Work, one or two of them in the free blocks before it. `liftFor` is the cards it needs there, by uid: none
  // when it digs alone; undefined when no such row makes it dig.
  const lifters = handOf(es, r.t).filter((h) => r.data(h.card).ops.some((o) => o.op === "tier" || o.op === "edgeTier"));
  // Under the keepsakes held (2026-12-22): Night's Bargain's Pick digs a metal it is too soft for by itself, and the
  // hint said no card in the hand could.
  const worked = withHeld(r, es.run.relics);
  const reads = startReads(es, c);
  const digsWith = (h: (typeof diggers)[number], end: number, before: readonly { readonly uid: number; readonly at: number }[]): boolean => {
    const [laid, ...rest] = laidCards(es, [{ uid: h.uid, at: firstOf(h, end) }, ...before], r.t);
    return canDig(laid!.data, tierAt(c, laid!, worked, keptRow(es.run.relics, rest), reads) ?? h.tier, r.t, c.seam.metal, digsOf(h.card, laid!.data, es.run.relics));
  };
  /** Each way to lay these lifters, in this order, in the free blocks left of `end`: every start for one, the first that fits for the next. */
  const placings = (cards: readonly (typeof lifters)[number][], end: number): { uid: number; at: number }[][] => {
    const fitsAt = (w: number, at: number) => at >= 0 && at + w <= end && free.slice(at, at + w).every((f) => f);
    const out: { uid: number; at: number }[][] = [];
    const [first, second] = cards;
    for (let a = 0; first !== undefined && a < end; a++) {
      if (!fitsAt(first.width, a)) continue;
      if (second === undefined) out.push([{ uid: first.uid, at: a }]);
      else {
        let b = a + first.width;
        while (b < end && !fitsAt(second.width, b)) b++;
        if (b < end) out.push([{ uid: first.uid, at: a }, { uid: second.uid, at: b }]);
      }
    }
    return out;
  };
  const liftFor = (h: (typeof diggers)[number], end: number): readonly number[] | undefined => {
    if (digsWith(h, end, [])) return [];
    const others = lifters.filter((l) => l.uid !== h.uid);
    const sets = [...others.map((l) => [l]), ...others.flatMap((a) => others.filter((b) => b.uid !== a.uid).map((b) => [a, b]))];
    for (const set of sets) for (const p of placings(set, firstOf(h, end))) if (digsWith(h, end, p)) return set.map((l) => l.uid);
    return undefined;
  };
  const nameOf = (uid: number) => cardName(es, uid);
  // A block a foe holds is shut and not frozen (2026-12-22, the King's Miner: the page drew frost under his pick).
  const holder = (i: number): string | null => {
    const by = shutBy(c, i);
    return by === null ? null : foeNow(es, by);
  };
  const thaws = thawGives(c, r.data, r.t), shine = flawsLeft(c, r.data)[0]?.hits;
  const blocks: BlockView[] = at.map((b, i) => ({
    at: i,
    stands: b === null ? null : { uid: b.uid, name: cardName(es, b.uid), tier: b.tier, health: b.health, flat: b.flat, n: b.n, wall: r.data(b.card).wall !== undefined, spike: r.data(b.card).kind === "spike", grows: grows(b), ...(c.pieces?.[b.uid] === undefined ? {} : { piece: c.pieces[b.uid]! }), ...(heapOn(r.data(b.card), b) === 0 ? {} : { cairns: countsAs(c, worked.data, "cairn", b) }), ...(b.lamp === true ? { lamp: true as const } : {}), ...(b.dark === true ? { dark: true as const } : {}), ...(b.under === true ? { under: trodden(c, b.at, b.width) ? "man" as const : "shield" as const } : {}), ...standsAt(r.data(b.card), b) },
    free: free[i] ?? false,
    ...(b !== null || free[i] === true ? { rime: false } : holder(i) === null ? { rime: true, ...(thaws === 0 ? {} : { thaws }) } : { rime: false, shut: holder(i)! }),
    face: face === i,
    ...(c.sand?.[String(i)] === undefined ? {} : { sand: c.sand[String(i)]! }),
    ...(c.stones?.[i] === undefined ? {} : { stone: true as const }),
    ...(c.marks?.[i] === undefined ? {} : { marks: c.marks[i]! }),
    ...(c.holes?.[i] === undefined ? {} : { hole: c.holes[i]! }),
    ...(shine === undefined || c.shines?.includes(i) !== true ? {} : { shines: shine }),
  }));
  const view: CourseView = {
    place: c.place,
    len: c.len,
    blocks,
    // What stands beside the course (standing.ts `goesBeside`), in the course's order (T4 round 4; LN87).
    beside: c.built.filter((b) => b.at < 0).map((b) => {
      const d = r.data(b.card);
      return { uid: b.uid, name: cardName(es, b.uid), n: b.n, grows: grows(b), ...(d.ops.some((op) => op.op === "light" && op.fallen === true) ? { lights: lightsOf(c, d, b.tier) } : {}), ...(b.capped === true ? { cairns: countsAs(c, worked.data, "cairn", b) } : {}), ...standsAt(d, b) };
    }),
    seam: { ...c.seam },
    dug: c.dug,
    loose: c.loose,
    extra: c.extra ?? 0,
    burnt: c.burnt ?? 0,
    ...(c.putBack === undefined ? {} : { putBack: c.putBack }),
    lost: c.lost ?? 0,
    wallsLost: c.wallsLost ?? 0,
    // A3 r1 (LN167 R5): the ore beyond the seam's own, Burst the Vein's count.
    beyond: c.beyond ?? 0,
    ...(c.again === undefined ? {} : { again: c.again }),
    // Only while there is a face a card may be laid on: a thing built on the last block covers it (rule
    // course.face-covered), and rime on it leaves no card a way there this turn (T5 r2 looker-screen S8). Each card by
    // name, at the block it is laid on to end on the face, and only where its blocks are free (T5 r4 looker-rules R5).
    reach: diggers.flatMap((h) => {
      for (const end of ends) {
        const lift = fits(h, end) ? liftFor(h, end) : undefined;
        if (lift !== undefined) return [{ uid: h.uid, name: cardName(es, h.uid), at: firstOf(h, end), ...(lift.length > 0 ? { after: lift.map(nameOf) } : {}) }];
      }
      return [];
    }),
    blocked: ends.length === 0 ? [] : diggers.filter((h) => !ends.some((end) => fits(h, end))).map((h) => ({ name: cardName(es, h.uid), from: Math.max(0, firstOf(h, ends[0]!)), to: ends[0]! })),
    // The hand's cards, then what stands on the course, each named once.
    fixed: [...new Set([...handOf(es, r.t).map((h) => h.card), ...c.built.filter((b) => b.at >= 0).map((b) => b.card)].filter((k) => fixedNumbers(r.data(k), r.t)).map((k) => es.game.content.cards[k as never]?.name ?? k))],
    diggers: diggers.length,
    lit: lit(c, r.data),
    // A4 r2 (LN444): the one count of light, as the cards read it.
    lights: lightsLit(c, r.data),
    // A4 r2 fixer (2026-12-19; LN449, LN450): the tiers a card keeps for the fight, so its face in the hand shows them.
    kept: Object.fromEntries(
      Object.values(es.run.deck)
        .map((d) => [d.uid, keptLevels(es, c, d.uid, d.card)] as const)
        .filter(([, n]) => n > 0),
    ),
    lifts: Object.fromEntries(
      Object.values(es.run.deck).flatMap((d) => {
        const data = cardData(es.game, d.card);
        const n = data === null ? 0 : faceTiers(es.run.relics, d.card, data, { es, c });
        return n > 0 ? [[d.uid, n] as const] : [];
      }),
    ),
    ...((more) => (more > 0 ? { hitsMore: more } : {}))(hitsMore(es.run.relics, { game: es.game, c })),
    honed: { ...c.honed },
    raised: { ...c.raised },
    foes: es.enc.enemies.map((e) => ({
      uid: e.uid,
      name: es.game.content.enemies[e.enemy]?.name ?? e.enemy,
      front: e.uid === frontOf(es),
      lit: foeLit(es, c, e.uid),
      night: isNight(es.game, e.enemy),
      snaps: atPoint("snap", { es, c, n: snapsOf(es.game, e.enemy) }),
      ...(snapsPast(questionOf(c, e)) ? { snapsPast: true } : {}),
      // 2026-12-22: what a foe that asks a question of its own holds and marks (course/foes).
      ...askOf(es, c, e.uid),
      ...saysNow(es, c, e),
      ...((has) => (has === null ? {} : { has }))(hasOf(es, c, e.uid)),
      // How hard it hits is what the dark hides (rule light.order), so an unlit foe's are left out.
      ...(es.game.content.movesShown !== true || darkHides(es, c, e.uid) ? {} : { moves: movesNow(es, e) }),
      ...(countsRow(questionOf(c, e)) ? { counts: true } : {}),
    })),
    ...((hole) => (hole === undefined ? {} : { behind: hole }))(behindView(es)),
    ...((joins) => (joins.length === 0 ? {} : { joins }))(joinsView(es)),
    example: example(es, c),
  };
  const tells = tellsOf(es, c, view);
  return (tells === null ? view : { ...view, tells }) as unknown as Json;
}

// ---- the rules' words from the cards and the tuning (A3 r1) ------------------------------------------------------------
// The pool changes which things leave their block, which spikes grow and which count, Temper's place and whether copies
// of a scaler add (B1, B3, caps 3 to 5). Each sentence below is read off the kinds' data and the tuning's switches, so
// the rule says what the Work does whichever arm a part builds (L52: what the text says is what the game does).

/** "A, B and C". */
const listOf = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * A card's name as a rule names one of it: "a Lampstone", "an Ore Cart", but "Light the Room", whose name is a phrase.
 * ADDENDUM-12 (2026-12-19; LN494): the rule said "a Ore Cart".
 */
const aName = (name: string): string => (/ the /.test(name) ? name : /^[AEIOU]/.test(name) ? `an ${name}` : `a ${name}`);

const upFirst = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** The kinds' course data, in the pack's order. */
const KIND_DATA: readonly { readonly name: string; readonly d: CourseCardData }[] = Object.values(KINDS).map((k) => ({ name: k.name, d: k.course }));

/** Whether Temper leaves its block after its Work (T4 round 4) or stands on it for the fight (B1). */
const TEMPER_BESIDE = KIND_DATA.some((k) => k.d.ops.some((o) => o.op === "edgeTier") && goesBeside(k.d, COURSE_TUNING));

/** Rule course.stands: what keeps its block, and what leaves it after its Work, by the kinds that do (`goesBeside`). */
function standsRule(t: CourseTuning): string {
  const beside = KIND_DATA.filter((k) => goesBeside(k.d, t)).map((k) => k.name);
  const first = "A card that stands is built when the Work reaches it, keeps its block for the fight and activates every turn.";
  if (beside.length === 0) return first;
  const one = beside.length === 1;
  // ADDENDUM-12 (2026-12-19): with the trader's Prospector's Lamp the list grew past text.rule-sentence's count, so what
  // they do beside the course is a sentence of its own.
  return `${first} ${upFirst(listOf(beside.map(aName)))} ${one ? "keeps its block only for the Work it is laid. Then it stands beside the blocks: it holds no block, it activates there" : "keep their block only for the Work they are laid. Then they stand beside the blocks: they hold no block, they activate there"} as each later Work starts, and a light there still lights.`;
}

/** Rule course.spike: the spikes that grow and those that read a count, by their data, in the order of their names. */
function spikeRule(): string {
  const spikes = KIND_DATA.filter((k) => k.d.kind === "spike");
  const named = (grows: boolean) => spikes.filter((k) => ((k.d.spike?.grows ?? 0) > 0) === grows).map((k) => k.name).sort();
  const as = (names: readonly string[]) => (names.length === 0 ? "" : `, as ${listOf(names)} ${names.length === 1 ? "does" : "do"}`);
  return `A spike stands and activates every turn with no further act. It adds to its own number each time it activates${as(named(true))}, or reads a count${as(named(false))}; neither has a top. It rings, and its noise goes on to the act's count.`;
}

/** Temper's two-copies sentence (cap 4, `temperCopies`). */
const temperCopiesWords = (t: CourseTuning): string => (t.temperCopies === "add" ? "Every Temper standing lifts, and their lifts add up." : "Two Tempers do not add up.");

/** The starter's tier as the content states it (content/index.ts `starterTier`: stone), for the rules' words. */
const STARTER_TIER = 1;

/** Rule course.temper-row, by where Temper stands (B1), what it lifts in the Work it is set (`temperSet`) and its copies. */
function temperRule(t: CourseTuning): string {
  const lifts = (k: number, set = false): number => temperTiers(t, k, set, 0, STARTER_TIER);
  const steps = `${levels(lifts(1))} with one tool, ${lifts(2)} with two, ${lifts(3)} with three${temperMore(t, 1, STARTER_TIER) === 0 ? "" : `, and ${temperMore(t, 1, STARTER_TIER)} more for each Work it has stood`}`;
  // A4 r2 (2026-12-18; LN445, LN449, LN456): Temper counts the edges themselves; no card marks one, so the rule names no
  // mark. Under a bar other than "every" it says which levels count (ops/edges.ts `edgeBarWords`).
  const bar = edgeBarWords(t, STARTER_TIER);
  const counted = `${bar === null ? "" : `${bar}. `}One laid on the last block to dig counts.`;
  const end = `${temperCopiesWords(t)} ${t.temperRings ? "It rings only in a Work it lifts a tool." : "It rings as it is laid."}`;
  if (TEMPER_BESIDE) {
    const set = t.temperSet === "fewer" ? `In the Work it is laid it lifts only the tools to its right, one step fewer: ${lifts(2, true)} for two, ${lifts(3, true)} for three.` : t.temperSet === "waits" ? "In the Work it is laid it lifts nothing." : "In the Work it is laid it lifts only the tools to its right, as much as later.";
    return `Temper keeps its block for the Work it is laid, then stands beside the blocks. As each later Work starts, every tool laid gains levels by the tools laid: ${steps}. ${counted} ${set} ${end}`;
  }
  const set = t.temperSet === "fewer" ? ` In the Work it is laid it lifts them one step fewer: ${lifts(2, true)} for two, ${lifts(3, true)} for three.` : t.temperSet === "waits" ? " In the Work it is laid it lifts nothing." : "";
  // 2026-12-23 (`temperShape` "same", `temperGrows`): one step by its own level in the Work it is laid, and what each Work after adds, by its level too.
  if (t.temperShape === "same") {
    const metals = (at: (own: Tier) => number): string => [STARTER_TIER, 2, 3, 4].map((own) => `${at(own)} at ${levelName(own)}`).join(", ");
    const more = (own: Tier): number => temperMore(t, 1, own);
    const later = more(STARTER_TIER) === 0 ? "" : ` Each Work it has stood adds more: ${metals(more)}. So at ${levelName(2)} it gives ${[0, 1, 2].map((stood) => temperTiers(t, 1, false, stood, 2)).join(", then ")}.`;
    return `Temper stands on its block for the fight. Every tool to its right gains levels by Temper's own level: ${metals((own) => temperStep(t, 1, own))}.${later} One laid on the last block to dig is lifted too.${set} ${end}`;
  }
  // A4 r2 (LN456): flat steps say the one number for each tool, then the steps.
  const by = t.temperShape === "flat" ? `${levels(temperStep(t, 1, STARTER_TIER))} for each tool there` : "levels by the tools there";
  return `Temper stands on its block for the fight. Each turn, every tool to its right gains ${by}: ${steps}. ${counted}${set} ${end}`;
}

/** The Fold's two-copies sentence (cap 5, `foldCopies`). */
const foldCopiesWords = (t: CourseTuning): string => (t.foldCopies === "add" ? "With two Ring Walls standing, what each gives adds up, and each rings." : "Two Ring Walls do not add up: the larger counts, and the other is a wall that rings no noise.");

/** What a seam holds, act by act, in rule course.face; a fight's own seam (its `seam`) may hold another count, and its page says so. */
const seamsRule = (t: CourseTuning): string => `Most seams hold ${t.seamOre[0]} ${tierName(t.seamMetal[0]!)} ore on the meadow, ${t.seamOre[1]} ${tierName(t.seamMetal[1]!)} in the caves and ${t.seamOre[2]} ${tierName(t.seamMetal[2]!)} in the King's Country.`;

/** Rule course.count: what each road counts; Temper's edges by where it stands (B1), or its Works (2026-12-23). */
// A3 r2 (the true-text W6): written for six roads, where it was three; each scaler's card says its own numbers, and the
// lights count beside the course too.
const countRule = (): string =>
  `A card that counts things says what it counts and by how much. Drive Home counts the Cairns standing, Ring Wall your other walls, and Temper ${COURSE_TUNING.temperShape === "same" ? "the Works it has stood" : `the tools ${TEMPER_BESIDE ? "laid in the Work" : "to its right"}`}. A tool counts as one, or as many as its card says. A card that counts what stands reads the blocks as it activates: a thing built to its left this Work counts, one laid to its right does not yet, and a wall that is down or gone counts for nothing. Lights count beside the blocks too, and so does a Cairn under a Capstone. Walls count only on a block. Drive Home's hits are separate: a hit that fells the front foe passes the next one on.`;

/**
 * Rule course.found-draw (B12): the found cards' draw, read off the pack's `DRAW_PER_FOUND` (the content sets the
 * tuning's `drawPerFound` to it).
 */
const foundDrawRule = (): string =>
  `Each turn Wren also draws one card more for every ${numberWord(DRAW_PER_FOUND)} different cards she has found, counted as the fight opens: a card taken on the way counts, the first morning's too, and a card she started with does not. Two of one card count once.`;

/** 6.1's rules, one entry each, with its text. */
const RULES: readonly MechRule[] = [
  { id: "course.work-order", text: "Work activates the cards on the blocks once, from left to right: each laid card once in its block, and every built thing, the one built this turn included." },
  { id: "course.width", text: "A card takes as many touching free blocks as its width. Width is its only cost: there is no energy, and no card is played alone." },
  { id: "course.next", text: "\"Next\" is the block just right of a card's last block; with nothing there the effect does nothing. \"To the right\" is every block right of it. No card changes a card to its left unless its words say so." },
  { id: "course.tier", text: "A card activates at its level, raised by every level it gained to its left this Work. A gained level lasts this Work, stacks, and has no top. It raises the card's hits, its Guard, its walls, its Cracks and the ore it digs or counts. The levels, the lights and the cards a card gives go by its own level, never by one it was given. Past level 4 each level adds as much as the step from 3 to 4 did. What stands keeps the level it last activated at until it activates again, and a card that adds to every dig keeps the highest it has activated at. A card that gains a level each time it activates keeps it for the rest of the fight." },
  // The rules' words follow the forks T5 r1 closed (bible/forks.json `settled`): fell-turn's flat-wall-leaves, walls'
  // guard-first, fell-light's lamp-free, which T3 round 3 made every place's (LN53). T4 round 4: Temper (round 5) stands
  // beside the course as a Lampstone does, and fires there (2.5, 6.1). Light the Room kept its block (LN99) until T5 r8 retuned it
  // to leave it as Temper does (LN88, LN102; the run's results/T5/r8/p1/fixer.md).
  // A3 r1 (B1, B3): Temper and Light the Room keep their block for the fight; the sentence names what leaves it, by data.
  { id: "course.stands", text: standsRule(COURSE_TUNING) },
  // T5 r3 (LN32 (2), looker-screen S1): built things and rime filled the course, and only an empty Work was left.
  { id: "course.full", text: "When no block is free, a card may be laid over a thing that stands. The thing goes to the discard pile as the Work starts, and the card takes its block." },
  // A3 r1 S16 (Turf Wall's `fall`): a wall whose card says it lies flat does so as a spike that is a wall does.
  { id: "course.wall-flat", text: "A wall at no health breaks: it goes to the discard pile, and its block is free. Ring Wall, and a wall whose card says it stands up again, keep their block instead. Each takes no hit while it is down, and stands up again when it next activates." },
  // Round 5 (16.0 item 7): a spike grows or counts, never both, never neither (`check` holds it).
  // A3 r1 (B3): Light the Room reads a count; the spikes are named by their data.
  { id: "course.spike", text: spikeRule() },
  // Round 5 (2.4, "What a card counts" and "The rise"; 16.0 item 7): what a road counts, and the rise. A `stacks` rule.
  { id: "course.count", text: countRule() },
  // Section 3, promise 28 (2026-12-23: a card mended the walls on both its sides and both hit for it, so its place asked
  // nothing). The Fold counts every other wall (standing.ts `foldCounted`). An `exact` rule.
  { id: "course.fold-strike", text: `While Ring Wall stands and is not down, each card laid just left of a wall adds to its health each time it activates, and each card laid just right of a wall has that wall hit the front foe. A card between two walls does both, one for each, and Ring Wall is a wall in this too. It gives the number on its card, 3 times that with two other walls standing, 6 times with three, 10 times with four, and more after. It never counts itself. A second Ring Wall is another wall to it. A wall hits for none of the health it gains. ${foldCopiesWords(COURSE_TUNING)}` },
  // Round 5 (section 3, promise 29), with LN92 (4) (2026-12-11, the maintainer): in the Work it is set Temper lifts the
  // edges to its right one step fewer, as decided (`temperSet` "fewer"; fork temper-step), and no rule forbids a
  // first-Work kill (LN74). An `exact` rule.
  // T5 r8 closed fork temper-step on two-a-step: its steps are read off the tuning as decided (`temperPer`).
  // A3 r1 (B1, LN167 R1): where Temper stands, its wait and its copies are read off its data and the tuning.
  { id: "course.temper-row", text: temperRule(COURSE_TUNING) },
  // A1 r1 verifier finding 16: the numbers in these sentences are read off the tuning (`batter`, `digReach`, `drawOver`),
  // as the cards' words are, never written by hand.
  { id: "course.guard-first", text: `A hit on Wren meets her Guard first, then her walls, the standing wall nearest the foes first, then her. Batter strikes walls ${timesWord(COURSE_TUNING.batter)} as hard; reach passes them. Two cards change that, and say how: Get Behind the Wall and Gatepost.` },
  // 2026-12-23 (behind.ts), read off the tuning (`behindFrom`, `behindPart`).
  { id: "course.behind", text: behindRule(COURSE_TUNING) },
  { id: "course.face", text: `${seamsRule(COURSE_TUNING)} While the seam holds ore, a card that digs, laid on the last block, digs in place of the rest if its level is high enough: ${digNeeds(COURSE_TUNING)}. Ore goes to the pack as the fight is won.` },
  { id: "course.face-covered", text: "While a thing stands on the last block, nothing digs the seam from there." },
  // 2026-12-23: what a plain fight chosen on the map pays, read off the tuning (`plainOre`).
  { id: "course.plain-pay", text: `A Fight chosen on the map, when it is won, pays ore beyond what was dug there, in its place's metal: ${COURSE_TUNING.plainOre[0]} on the meadow, ${COURSE_TUNING.plainOre[1]} in the caves, ${COURSE_TUNING.plainOre[2]} in the King's Country, about one raise at the forge.` },
  // 2026-12-22 (digon.ts), read off the tuning (`digOnOre`, `digOnMost`, `digOnHealth`).
  { id: "course.dig-on", text: `After a fight won, but not the act's boss's, Wren may dig on, at most ${timesWord(COURSE_TUNING.digOnMost)} there. Each dig gives ore of the place's metal: ${COURSE_TUNING.digOnOre[0]} on the meadow, ${COURSE_TUNING.digOnOre[1]} in the caves, ${COURSE_TUNING.digOnOre[2]} in the King's Country. It gives who waits with the act's boss more health for each noise of that fight, the ore of her digs there counted: ${COURSE_TUNING.digOnHealth[0]} on the meadow, ${COURSE_TUNING.digOnHealth[1]} in the caves and ${COURSE_TUNING.digOnHealth[2]} in the King's Country. Where nobody waits yet, it wakes one of what that fight's noise sends to wait there, with that health or his own, whichever is more. Each of his hits is one harder for every ${NOISE_TUNING.moreAHit} health he has gained so.` },
  // 2026-12-22 (digsite.ts), read off content/digs.ts (`SWING_NOISE`).
  { id: "course.dig-event", text: `At some Events Wren digs. Each swing breaks one block that touches open space, gives her what the block holds, and makes ${SWING_NOISE} noise on the act's count. Something in the rock may wake, once it has heard the swings its page shows: then it stands in her next fight, or bites as she climbs out. A loose stone falls on her once the block under it is gone. She may stop after any swing, and climbing out of a hole makes noise too.` },
  // Raises while the ore lasts (LN43; forge.ts `forgeMenu`), read off the tuning's prices (`forgeOre`) and its seams'
  // metals (`seamMetal`).
  { id: "course.forge", text: forgeRule(COURSE_TUNING) },
  // A3 r1 S45: Heirloom's step and Favour's raises for nothing (forge.ts `raiseOf`).
  { id: "course.forge-more", text: "An Heirloom rises two levels a raise, both for one raise's price, past the level that ore stops at. A raise the forge owes costs no ore, and raises a card no higher than the ore of the act's own seams does." },
  { id: "course.draw", text: COURSE_TUNING.draw === "over" ? `There are ${COURSE_TUNING.lengths[0]} blocks on the meadow, ${COURSE_TUNING.lengths[1]} in the caves and ${COURSE_TUNING.lengths[2]} in the King's Country. Each turn Wren draws ${numberWord(COURSE_TUNING.drawOver)} more cards than there are blocks.` : `Each turn Wren draws ${numberWord(COURSE_TUNING.drawFixed)} cards.` },
  // A3 r1 (B12): the distinct-reward draw.
  { id: "course.found-draw", text: foundDrawRule() },
  // Round 6 (2.12, promise 20). T5 r9 (looker-first-timer F3): no light that lights nothing. 2026-12-23: and no spike first.
  // A1 (text.rule-sentence): its middle sentence, 62 words, said as five.
  { id: "course.first-hand", text: "A fight's first hand holds up to two of Wren's cards that stand, the first two in the shuffle's order, Ring Wall among them as a wall. Temper, Light the Room and Struck Lode come as any other card. No light comes where it would light nothing: on the meadow with one foe, in the caves with no night thing, or in a fight already lit. In the run's first fight the two cards the first morning gave come first instead. A card that says In your first hand is always there as well." },
  { id: "course.used-up", text: "A card that says Once a fight leaves the fight when it activates." },
  // The cards round (2026-12-22): what the cards left in the hand and the blocks left empty do.
  { id: "course.hand-stays", text: "A card left in the hand goes to the discard pile as the turn ends, unless something says it stays. A card that stays is there next turn beside the turn's whole draw. Rubble never stays." },
  { id: "course.hand-fires", text: "A card that activates from the hand holds no block: nothing is next to it or to its right, and no foe snaps at its hits. It counts as activated and not as laid, and goes to the discard pile as the turn ends." },
  { id: "course.sand", text: "Sand lies on a block until next turn's Work is done. The card laid there gains the sand's levels, and a wide card over two sanded blocks gains once, the more of the two." },
  { id: "course.on-thing", text: "Some cards are laid on a thing that stands. One Last Job goes on any thing, a Capstone on a Cairn. A wall that is also a Cairn takes one too, and beside the blocks it is no wall any more. A Heaped Cairn takes any card, and the Anvil a tool: that card does nothing itself. A thing holds one card a turn." },
  { id: "course.on-block", text: "The marks of tools (Smith's Mark), a drilled hole and the flaw of Look for Flaws lie on a block, for the card laid there. A wide card over several gains by the best of each, once. A foe who takes a block takes what lies on it, and one who pushes the row leaves it where it lies." },
  { id: "course.stone", text: "A stone a foe leaves lies on its block until a card is laid there, or the Mason who left it treads it. A card that digs breaks it and activates. Any other card breaks it and does not activate. A wide card breaks every stone under it, and nothing that stands can be under one." },
  { id: "course.frozen", text: "A frozen block takes no card in Wren's next turn, and thaws as that Work ends. A block where something stands does not freeze, and the last free block never does." },
  // The rules' ids keep the old places' words (6.1); their text takes this world's (T3 round 3).
  { id: "light.fell", text: "On the meadow the front foe stands in the light of Wren's lamp, and stays in it for that turn if another steps in front of it. Every unlit foe behind it hides its intent. A light lights every foe." },
  // T5 r2 (LN27): the meadow's first foes ask for an order.
  // A1 (text.rule-sentence): its first sentence split in two.
  { id: "course.snaps", text: "A foe that snaps, struck by a card laid this Work while no wall stands on the blocks, snaps back at Wren at once for its number. The snap is a hit of its own: it meets her Guard, and Rise adds nothing to it. A wall laid to the left of the hits stands before they land. A foe the hit fells or stops still does not snap, nor does one struck by what stood before this Work. The Den Mother snaps past any wall, and only Guard meets it." },
  { id: "light.fell-shy", text: "On the meadow a night thing in the dark shies once, when a light Wren set first falls on it or as it comes in while one stands: it loses its next move." },
  // A light settles a thing: it is not Ravenous, and nothing more (2.11; the text half of ask T7-sleep-words).
  { id: "light.salt", text: `In the caves every unlit night thing is Ravenous: each of its hits deals ${COURSE_TUNING.ravenous} more. A light settles it, and it is no longer Ravenous.` },
  { id: "light.hall", text: "In the King's Country the starlight is too dim to read a move by: no foe's intent shows until a light stands. What a foe does on the blocks, or to a light, shows all the same, and so does a move that is none of those it repeats." },
  // T3 round 3 (LN53; 2.11, promise 27): the dark's answer a player can see. The order is the foe's own pattern in the
  // content, which `observe` never hides; the content's `movesShown` has the text game list it (LN67), and the plate
  // that lists it on the fight screen is ask T3-moves-order.
  { id: "light.order", text: "The dark hides the move a foe will make next, never the order of the moves it repeats. Such a foe begins with the first of them, unless its page says it can open on another. A foe that picks its moves at random says so. Of some foes who come in together, the second opens a move further on. A foe that opens on a move outside its order starts the order after it. A move it loses, or makes another in place of, is skipped." },
];

/** The King's part of a move that mends him (content/act3/foes.ts `mends`). */
const MENDS = "mends";
/** What he gets back by it now: what he has lost, up to `n`, and nothing while she has the menders' bucket (content/kit.ts). */
function mended(es: EncSim, n: number, by: EnemyUid): number {
  const e = es.enc.enemies.find((x) => x.uid === by);
  return e === undefined || es.run.flags.includes(KIT.dew) ? 0 : Math.min(n, e.maxHp - e.hp);
}

/** What a foe's own rule does in its move's place, as the move it shows says it; the rule itself does it (course/foes). */
const ASIDE_TEXT: Readonly<Record<string, string>> = { eats: "eats your newest light", fells: "brings down what has stood longest on your blocks" };

export const course: Mechanic = {
  id: COURSE,
  role: "defining",
  secondWay: false,
  writes: [COURSE, "hand", "piles", "block", "enemies", "statuses", "intents"],
  tuning: COURSE_TUNING,
  rules: RULES,
  check: (game) => courseFaults(game),
  // A3 r2 (the buildable critic's B4; LN226): the counts the fight's screen shows.
  counts: courseCounts(),
  init: (es) => init(es),
  run: {
    init: () => ({ ore: {} }) satisfies CourseRun,
    // The ore paid goes to the pack as the seam's metal, loose ore with it (4.2: ore keeps its metal).
    // The run state's other fields (the forge's free raises, forge.ts `freeOf`) are carried through as they stand, with one
    // raise more owed where Favour fired in the fight (`freeRaise`).
    close: (es, s, was): CourseRun => {
      const r = fightDug(es, s === null ? null : st(s), was);
      const ore = oreOf(r);
      const owed = s !== null && st(s).freeRaise === true ? withFree(r, 1) : ((r ?? {}) as object);
      const keep = (o: CourseRun["ore"]): CourseRun => ({ ...owed, ore: o });
      if (s === null) return keep(ore);
      const c = st(s);
      if (es.enc.outcome === "victory") layFelled(es, c);
      const back = es.enc.outcome === "victory" ? returnLent(es, c) : 0;
      if (back > 0) emitAbout(es, "returned", back);
      // ADDENDUM-16 item 1 (2026-12-20): the cards a Work did not fire because Wren went down in it, after "You go down".
      if ((c.unfired ?? 0) > 0) emitMech(es, COURSE, "unfired", c.unfired!);
      // Keepsake point `close` (Ore Sack): the ore a fight won pays.
      const n = es.enc.outcome === "victory" ? atPoint("close", { es, c, n: paid(c, courseTuning(es.game)) }) : paid(c, courseTuning(es.game));
      const dug = n === 0 ? ore : { ...ore, [c.seam.metal]: (ore[c.seam.metal] ?? 0) + n };
      // A plain fight chosen on the map pays ore beyond what was dug (forge.ts `plainPay`), and says so.
      const more = plainPay(es.game, es.enc.caseId);
      if (more === null) return keep(dug);
      emitMech(es, COURSE, "paid", more.n, () => `The fight pays ${plainPayWords(more)}.`);
      return keep({ ...dug, [more.metal]: (dug[more.metal] ?? 0) + more.n });
    },
    settle: (sim, r, after) => (after === "day" ? dayDug(sim.state.run, r) : r),
    // In a fight the hand is seen.
    carried: (game, r, fight, run) => {
      const act = run === undefined || run.hp <= 0 ? null : actNext(run);
      const hand = act === null || fight !== undefined || act > game.content.acts.length ? null : handClause(handAhead(game, { ...run!, act }));
      const says = [oreText(oreOf(r), (m) => forgePrice(courseTuning(game), m)), hand].filter((x) => x !== null);
      return says.length === 0 ? null : says.join(", ");
    },
  },
  // What the close above pays beyond the ore dug, said as data for the harness's reading of a fight's pay (LN118,
  // 2026-12-11, the maintainer; ask T7-pay-module): read off the same `plainPay`.
  pays: plainPays,
  // A Standing Stone keeps half of Wren's Guard as her turn starts (2026-12-22; ask A3-guard-stays): core reads it before
  // the modules' turn start.
  keepsBlock: (es, s) => guardKept(st(s), dataFn(es.game), es.enc.player.block, es.run.relics),
  // 2026-12-22 (Set Aside, Deep Pocket): a card that stays for next turn never leaves the hand.
  keepsHand: (_es, s) => handStays(st(s)) as readonly CardUid[],
  hooks: {
    turnStart: (es, s) => {
      const c = st(s);
      const t = courseTuning(es.game);
      // Core has kept what stays of last turn's Guard by now (`keepsBlock`), and nothing has given any yet.
      const kept = es.enc.turn === 1 ? 0 : atPoint("guardStays", { es, c, n: es.enc.player.block });
      if (kept > 0) emitAbout(es, "guardKept", kept, byKeepsake("tortoise"));
      for (const g of closeGaps(c)) emitAbout(es, "gone", 1, g);
      countFallen(es, c);
      layFelled(es, c);
      handTopple(es);
      if (c.rime.n > 0 && es.enc.turn > c.rime.until) c.rime = { n: 0, until: 0 };
      foesEnter(es, c);
      takesAdrift(es, c);
      strikeFromBehind(es, c);
      blocksBack(es, c);
      // The row's marks (Salt the Ice, Get Behind the Wall) hold until Wren's next turn starts, and what the foes' turn
      // took of Wren's health and her walls' is counted for Crust of Bread.
      rowTurnStart(c, es.run.hp);
      flawsShow(es, c);
      shy(es, c, t);
      ravenous(es, c, t);
      // Keepsake point `turnStart` (Splitting Wedges): the keepsake acts on the fight as Wren's turn starts.
      atPoint("turnStart", { es, c, n: 0 });
      countFallen(es, c);
      foesReady(es, c);
    },
    turnEnd: (es, s, end) => {
      const c = st(s);
      const row = rowOf(end.payload);
      if (row === null) throw new Error(`course: "${end.payload}" is not a row`);
      // A3 r1 P-keepsakes: the Work reads the keepsakes held through its rules and each card's data.
      const r = withHeld(workRules(es.game, c.place), es.run.relics);
      // A light set down falls on the foes as it is built, before the cards to its right fire (rule light.fell-shy): a
      // night thing in the dark then shies, though the front foe falls later in the same Work (T5 r1 finding F4).
      for (const uid of layLent(es, c, row, r.t.seamMetal[placeIndex(c.place)]!)) emitAbout(es, "raised", 1, { card: uid });
      const { port, cracked } = hearsCracks(es, coursePort(es));
      const built = (card: number) => {
        port.built(card);
        shy(es, c, r.t);
      };
      const laid = keptRow(es.run.relics, laidCards(es, row, r.t));
      lookBeforeWork(es, c);
      const fired = (at: number, uid: number, tier: number, times: number): void => {
        if (at === FROM_HAND) markLent(es, c, uid);
        port.fired(at, uid, tier, times);
      };
      c.atWork = true;
      work(c, laid, { ...port, built, fired }, r);
      delete c.atWork;
      countWork(c, port.foesAsk?.tally ?? [], cracked, es.enc.enemies);
      layFelled(es, c);
      // Keepsake point `workEnd`: the rings the keepsakes make once the Work is done (Ever-Lit Stone, Stone Annex, ...).
      atPoint("workEnd", { es, c, n: 0, row: laid });
      if (es.enc.outcome !== null) return;
      shy(es, c, r.t);
      ravenous(es, c, r.t);
      // Keepsake point `stay` (Deep Pocket), then what the foes' turn is measured from (Crust of Bread).
      stayFirst(c, port, new Set(laid.map((l) => l.uid)), atPoint("stay", { es, c, n: 0 }), keepsakeId("saltpouch") as RelicId);
      stay(c, port, handWaits(es, c, laid));
      foesTurnStarts(c, es.run.hp, es.enc.player.block);
      foesCount(es, c, laid, end.heard, port.foesAsk?.tally ?? [], cracked);
    },
  },
  // Said once on the hand's line (protocol text.ts); plain words, no rule id (LN34).
  canPlay: () => "each card is laid on a block, and activates when you Work",
  // Rubble is laid as every card is (data.ts `RUBBLE`), so the text game says of it what it says of them.
  junkFace: () => ({ cost: 1, keywords: [], effect: [] }),
  endTurn: {
    none: () => "",
    menu: (es) => ["", ...grown(rowView(es, courseOf(es)), []).map(payloadOf)],
    problem: (es, payload) => {
      const row = rowOf(payload);
      if (row === null) return `"${payload}" is not a row: card@block pairs, left to right, blocks from 0 (for example 12@0,15@1)`;
      const c = courseOf(es);
      return rowProblem(rowView(es, c), row, rowWords(es, c));
    },
    name: (payload, card) => rowName(rowOf(payload) ?? [], (uid) => card(uid as CardUid)),
    read: (typed, card) => {
      const row = rowRead(typed, card);
      return row === null || "refused" in row ? row : payloadOf(row);
    },
    cards: (payload) => (rowOf(payload) ?? []).map((l) => l.uid as CardUid),
    // Which card stays, and which activate from the hand, goes by the hand as it is laid (BRIEF 5.182, 2026-12-26).
    readsHand: (es, payload) => es.run.relics.includes(keepsakeId("saltpouch") as RelicId) || (rowOf(payload) ?? []).some((l) => alongHand(dataFn(es.game)(es.run.deck[l.uid as CardUid]!.card))),
    // What the row would fire, from the Work itself (forecast.ts `fires`; LN38, harness HG-B): core's `payloadForecast`
    // runs it on a public copy of the fight, and every screen reads it there.
    forecast: fires,
    search: {
      // A3 r2 fixer (F1; LN90): and every two things that stay on the course side by side (row.ts `standPairs`).
      seeds: (es) => {
        const v = rowView(es, courseOf(es));
        return ["", ...grown(v, []).map(payloadOf), ...standPairs(v).map(payloadOf)];
      },
      // By insertion (LN100), and any two cards of one width swapped (T5 r9 looker-rules R1; LN90; A2, row.ts `swapped`).
      grow: (es, payload) => {
        const row = rowOf(payload);
        if (row === null || row.length === 0) return [];
        const v = rowView(es, courseOf(es));
        return [...grownInto(v, row), ...swapped(v, row)].map(payloadOf);
      },
    },
  },
  beforeBlock,
  afterHit,
  // The turn's draw (rule course.draw): the course's length (`drawLength`) and `drawOver`, the chassis's own change, and the found cards'
  // (B12, `foundDraw`); then the keepsakes' points, `firstHand` on a fight's first turn (Rooster) and `draw`.
  draw: (es, s, chassis) => {
    const c = st(s);
    const t = courseTuning(es.game);
    const n = turnDraw(t, drawLength(c), chassis - es.game.content.tuning.draw + foundDraw(es.game, es.run.deck, t));
    return drawnTo(es, atPoint("draw", { es, c, n: es.enc.turn === 1 ? atPoint("firstHand", { es, c, n }) : n }));
  },
  intentHidden: (es, s, enemy) => {
    const c = st(s);
    return !seenInDark(es, c, enemy) && darkHides(es, c, enemy);
  },
  progress: (_es, s) => {
    const c = st(s);
    return c.seam.start === 0 ? 0 : Math.min(1, c.dug / c.seam.start);
  },
  // LN112 (2026-12-11, the maintainer): the run's price of ore (the game's `Tuning.runWorth`) multiplies only the ore the
  // fight carries into the run, as every harness player prices it.
  value: (es, s, runWorth) => courseValue(es, st(s), runWorth ?? 1),
  // A3 r2 fixer (the referee's F3; LN291): what a won leaf now would hold of it, the ore the run carries out (value.ts).
  wonValue: (es, s, runWorth) => courseWonValue(es, st(s), runWorth ?? 1),
  // A wall comes likelier than another card of its rarity (types.ts `wallOffers`), the same in every run whatever the deck.
  offerWeight: (game, _run, card) => {
    const data = cardData(game, card);
    return data !== null && isWall(data) ? courseTuning(game).wallOffers : 1;
  },
  // What stands on the course and beside it waits in the exhausted pile while it stands, and is not spent (LN40; harness
  // HH): the screen counts it apart from the cards used up. So does what a foe holds (2026-12-22, course/foes/holds.ts).
  standing: (_es, s) => [...new Set([...st(s).built.map((b) => b.uid), ...heldCards(st(s))])] as CardUid[],
  // A card in the hand of a fight says what it does there now; any other, what it does as it is.
  cardText: (game, card, tier, held, now) => (now?.fight == null || now.inHand === null ? cardText(game, card, tier, held) : handText(now.fight, now.inHand, card, tier)),
  // What each card it fires grows with, for the routes measure and the gate's mechanic.scales (LN57; scales.ts).
  scales: courseScales,
  // No `tierWord`: a card reads by its name and a + for each raise, "Pick++" (as asked, 2026-12-24: "cards should show if they
  // have an upgrade or not. Little + next to the card title!"). "level 2" stays the word in sentences (words.ts `levelName`).
  // A4 r3 (2026-12-19; LN469, LN480): the event the run stands at, else the forge (events.ts).
  hub: courseHub,
  foePuts: (game, enemy) => {
    const put = putsOf(enemy);
    return put == null ? null : { move: moveIdOf(game, enemy, put.move), says: put.says };
  },
  foes: {
    ...FOE_RULES,
    attack: foeAttack,
    came: (es, s, foe) => {
      FOE_RULES.came!(es, s, foe);
      takesAdrift(es, st(s), foe);
    },
    gone: (es, s, foe, was) => {
      FOE_RULES.gone!(es, s, foe, was);
      foeFelled(es, st(s), was);
      passesOn(es, st(s), was);
    },
  },
  // 2026-12-22, from play: no keepsake is offered that can do nothing from here on (offers.ts).
  offersRelic: offersKeepsake,
  relicSuits: keepsakeSuits,
  likelier,
  offersCard,
  // Words alone, but for the King's mend: the rest is done by the foe's own rule (course/foes). 2026-12-22, as asked:
  // the bucket that stops it is said once, in his rule, where each of his moves said it and his page had it 18 times.
  enemyOp: {
    apply: (es, _s, ev, n, by) => {
      if (ev === MENDS && by !== null) runEffect(es, [{ op: "mend", amount: mended(es, n, by), target: { sel: "self" } }], { source: { src: "enemy", enemy: by }, target: null, subject: null, paired: false }, null);
    },
    text: (ev, n) => (ev === MENDS ? `heals ${n}` : (ASIDE_TEXT[ev] ?? ev)),
    now: (es, _s, ev, n, by) => (ev === MENDS ? mended(es, n, by) : n),
  },
  hitWords,
  observe,
  narrate: (view) => courseLines(view),
  tell,
};

/** The course's state and run state as the module reads them (plain JSON in the save). */
export type { CourseRun, CourseState };

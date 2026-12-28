// The hard fights' own places (spots.ts, spot-verbs.ts). By Act 3 her energy stops being a limit, and nothing else takes
// its place: a turn has as many cards as she likes, and two of them can be a line far too big for whoever stands there. So
// the place of a hard fight has a price on the line itself, on the thing from before her first card, and it ticks as she
// plays: what stands on her bar, how many a landing fells at once, how many tricks a turn has. A turn of twenty is allowed; it
// is paid for. A line of a few tricks hardly meets it.
//
// What makes each harder is its one number: `NET`, `FIST`, `HEAD`. The road's price is on the size of a landing: it reaches
// one end of the beam, however big it is.

import type { EnemyUid } from "../../../../packages/core/src/index.ts";
import { callWave, capitalize, caseDef, enemyByUid, enemyDef, enemyMaxHp, moveEnemy } from "../../../../packages/core/src/index.ts";
import type { FoeKey } from "../../content/keys.ts";
import { foe } from "../../content/keys.ts";
import type { Bar, Kind, Landing, SpotMark, SpotNet, SpotTag } from "../types.ts";
import { KINDS, barSize } from "../types.ts";
import { bailiffsStanding } from "../state.ts";
import { cantPay, cuts, mostKind, takesBlock } from "./arrives.ts";
import { mostOn } from "./bar.ts";
import { deckTricks } from "./crowd.ts";
import { paysFor } from "./foes.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import { landsNow } from "./landing.ts";
import type { SpotAt, SpotRow } from "./spot-verbs.ts";
import { bad, comeNext, costs, empties, figure, isHard, kindOf, leavesDown, lotsLeft, moved, netTakes, noTrick, placeCostsHer, placeHitsHer, stepped, stepsIn, theirs, waits, wordsOnly } from "./spot-verbs.ts";

/** The stone hand has five fingers. */
const FINGERS = 5;
/** What each fist hits her for as it comes down. Block meets every one but the `THROUGH`th of a turn, which a bar of ten makes: a deck behind a wall pays for a long bar as well, and no more for one of a hundred. */
export const FIST = { hard: 4, regular: 3 } as const;
export const THROUGH = 2;
const fist = (hard: boolean): number => (hard ? FIST.hard : FIST.regular);
/** How many fists so many tricks make. */
const fists = (tricks: number): number => Math.floor(tricks / FINGERS);
/** The hand has as many fingers shut as her bar has tricks. Kept as she plays: a landing clears the bar before the fists come down. */
const shuts = ({ s, now }: SpotAt): void => void (now.n = barSize(s.bar));
/** The thing of the place that moves as the fists come down, whole. */
const COMES_DOWN = "fist";
/**
 * The knights who step in, one after another, each with something of his own (content/act3.ts has the first's swing): the
 * second hits her as he comes, the third keeps behind his sword until he has struck, so she has one turn she can't land
 * on, and the last takes the Block she has left.
 */
const SHUTS_IN = 1, TAKES = 2;
/** Which of those who are still to come is next, or -1. */
const nextUp = (es: SpotAt["es"]): number => es.enc.waves.findIndex((w) => w.came === 0);
/** Behind his sword: who, and since which turn. */
const behindSword = ({ now }: SpotAt, uid: number): boolean => now.on[0] === uid;

/**
 * What whoever clears a room of the Private View pays for each one that landing fells: health, or by the kind her bar has
 * most of coin, or a card. Coin as far as it goes, and the health for each one she can't pay in full: `health` is that much
 * coin in health (foes.ts `inHealth`).
 */
const HEAD = { hard: { health: 8, coin: 25 }, regular: { health: 5, coin: 15 } } as const;
const head = (hard: boolean): { readonly health: number; readonly coin: number } => (hard ? HEAD.hard : HEAD.regular);
/** Who stands there, and how many of them are paid for by a landing: all it fells, where it leaves nobody and somebody is still to come. */
const heads = (es: SpotAt["es"]): number => es.enc.enemies.filter((e) => e.hp > 0).length;
const paidFor = (es: SpotAt["es"], landing: Landing | null): number => (landing === null || lotsLeft(es) === 0 || !empties(es, landing) ? 0 : heads(es));
/** What `n` of them come to with the bar and the purse as they are: what the landing takes, and what LAND, the row of who is next and the words all say. */
type Price = { readonly health: number; readonly coin: number; readonly cards: number; /** Of those paid for in coin, how many she has none for. */ readonly short: number };
function priceOf({ es, s }: Pick<SpotAt, "es" | "s">, n: number): Price {
  const kind = mostKind(s), { health, coin } = head(isHard(es));
  if (kind === "flip") return { health: 0, coin: 0, cards: n, short: 0 };
  return kind === "hands" ? { ...paysFor(es, coin, n), cards: 0 } : { health: n * health, coin: 0, cards: 0, short: 0 };
}
/** The same as the pictures on the button and beside who is next. */
const inMarks = ({ health, coin, cards }: Price): readonly SpotMark[] => [...(coin > 0 ? [{ does: "coin", n: `${coin}` } as const] : []), ...(cards > 0 ? [{ does: "short", n: `${cards}` } as const] : []), ...(health > 0 ? [costs(health)] : [])];
/** The sentence as it is true for her now: by the kind her bar has most of, and what her purse can pay of it. */
function clearingCosts(at: SpotAt): string {
  const { health, coin, cards, short } = priceOf(at, Math.max(1, heads(at.es))), each = head(isHard(at.es));
  if (cards > 0) return "Clearing a room takes a card off your next hand for each one that falls.";
  if (coin === 0) return forEach(`${each.health} health`);
  return short === 0 ? forEach(`${each.coin} coin`) : `The landing that clears this room costs you ${coin} coin and ${health} health.`;
}
/** And under it what the three prices beside the cloth go by. */
const BY_KIND = "It goes by the kind your bar has most of, and two level cost health. Coin you can't pay costs health instead, and the landing that wins is free.";
/**
 * The three prices of the Private View as they hang beside the cloth, each for one she fells: the health for two kinds level
 * too. Regression (2026-12-24, somebody new): the sign had only what her line would pay with, so the other two were found out by paying.
 */
function priceTags(hard: boolean, at: SpotAt | null): readonly SpotTag[] {
  const { health, coin } = head(hard), kind = at === null ? null : mostKind(at.s), lies = at !== null && barSize(at.s.bar) > 0;
  const lit = (on: boolean): Pick<SpotTag, "lit"> => (lies && on ? { lit: true } : {});
  const one = at === null ? null : paysFor(at.es, coin, 1), broke = one !== null && one.coin === 0;
  return [
    { kinds: ["spin", "grind"], mark: costs(health), says: `Mostly spins or grinds, or two kinds level: ${health} health for each of them.`, ...lit(kind !== "hands" && kind !== "flip") },
    { kinds: ["hands"], mark: broke ? costs(one.health) : { does: "coin", n: `${coin}` }, says: broke ? `Mostly hand tricks: ${coin} coin for each of them, and you can't pay, so ${one.health} health.` : `Mostly hand tricks: ${coin} coin for each of them.`, ...lit(kind === "hands") },
    { kinds: ["flip"], mark: { does: "short", n: "1" }, says: "Mostly flips: one card less in your next hand for each of them.", ...lit(kind === "flip") },
  ];
}
const forEach = (what: string): string => `The landing that clears a room costs you ${what} for each one it fells.`;

/** What a trick of the kind the Huntsman's net hangs over costs her, past her Block. */
export const NET = { hard: 4, regular: 2 } as const;
const netCosts = (hard: boolean): number => (hard ? NET.hard : NET.regular);
/** He stands, or has got back up: once he is down for good his net is gone with him, whoever else is left. */
const hunts = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "huntsman")[0] ?? null;
/**
 * His net: `now.n` is the kind it hangs over this turn, from 1, and 0 for nothing; `now.on` the kind of each trick of this
 * turn, in the order she did them. It goes to the one there is most of, and of two level to the one she did last.
 */
const netOver = ({ now }: Pick<SpotAt, "now">): Kind | null => KINDS[now.n - 1] ?? null;
function netNext(at: SpotAt): Kind | null {
  const done = at.now.on, many = (k: number): number => done.filter((x) => x === k).length;
  const most = Math.max(...KINDS.map((_, k) => many(k))), k = hunts(at) === null ? undefined : done.findLast((x) => many(x) === most);
  return k === undefined ? null : KINDS[k]!;
}
const hisNet = (at: SpotAt): SpotNet => ({ over: netOver(at), next: netNext(at), costs: netCosts(isHard(at.es)) });
/** The thing of the place that is seen to go over her tricks (with him, as he casts it) and to catch one (alone). */
export const CASTS = "net";

/**
 * The two ends of the road's beam. `now.on[0]` is the last of them who has been given an end and the others in it are those
 * at the right one, all by uid: whoever has come since was called up by another, and stands where fewer do. A fight that an
 * earlier build saved has nothing there: all it has stand at the left.
 */
type Side = "left" | "right";
const sideOf = (at: Pick<SpotAt, "now">, uid: number): Side => (at.now.on.includes(uid, 1) ? "right" : "left");
/** Those on the beam, whatever health they have left; a debt's Bailiff stands at neither end. */
function onBeam(es: SpotAt["es"]): number[] {
  const debts = new Set(bailiffsStanding(es).map((b) => b.uid));
  return es.enc.enemies.map((e) => e.uid as number).filter((uid) => !debts.has(uid));
}
/** Those at each end, in the row's order. */
const standsAt = (at: Pick<SpotAt, "es" | "now">, side: Side): number[] => onBeam(at.es).filter((uid) => sideOf(at, uid) === side);
/** The left end's stand first in the row, then the right end's, then whoever stands at neither. */
function inOrder(at: Pick<SpotAt, "es" | "now">): void {
  const beam = [...standsAt(at, "left"), ...standsAt(at, "right")];
  beam.forEach((uid, i) => moveEnemy(at.es, uid as EnemyUid, i));
}
/** Whoever has been called up since takes his place: at the end where fewer stand, and at the left where both have as many. */
function takeSides(at: Pick<SpotAt, "es" | "now">): void {
  const { now } = at, last = now.on[0], here = onBeam(at.es);
  if (last === undefined) return void (now.on = [Math.max(0, ...here)]);
  const called = here.filter((uid) => uid > last).sort((a, b) => a - b);
  for (const uid of called) {
    const before = here.filter((x) => x <= now.on[0]!), right = before.filter((x) => sideOf(at, x) === "right").length;
    now.on = [uid, ...now.on.slice(1), ...(right < before.length - right ? [uid] : [])];
  }
  if (called.length > 0) inOrder(at);
}
/** How many are still to climb up, all told; and how many as the fight opens. */
const toClimb = (es: SpotAt["es"]): number => es.enc.waves.reduce((n, w, i) => (w.came > 0 ? n : n + (w.brings?.length ?? caseDef(es.game.content, es.enc.caseId).waves[i]!.enemies.length)), 0);
const CLIMB = 4;
/** The next ones to climb up, in words, and how many they are; null with nobody left to. */
function climbsNext(es: SpotAt["es"]): { readonly n: number; readonly words: string } | null {
  const i = nextUp(es), first = i < 0 ? undefined : caseDef(es.game.content, es.enc.caseId).waves[i]!.enemies[0], n = comeNext(es);
  if (first === undefined || n === 0) return null;
  const { name } = enemyDef(es.game.content, first.enemy);
  return { n, words: n === 1 ? `a ${name} climbs up` : `${numberWord(n)} ${name}s climb up` };
}

/** Old No's signs, by the kind of trick each is against. */
export const SIGNS: Readonly<Record<Kind, FoeKey>> = { spin: "no_spin", grind: "no_grind", hands: "no_hands", flip: "no_flip" };
const oldNo = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "old_no")[0] ?? null;
/** The kinds with a sign up against them, once those of `felled` are down. */
const banned = ({ es }: Pick<SpotAt, "es">, felled: readonly number[] = []): Kind[] => KINDS.filter((k) => kindOf(es, SIGNS[k]).some((uid) => !felled.includes(uid)));
/** The kind his next sign is against: of those with none, the one she plays most by `played`; null with one up against each. */
function nextSign(at: Pick<SpotAt, "es">, played: Bar, felled: readonly number[] = []): Kind | null {
  const up = banned(at, felled);
  return [...KINDS].filter((k) => !up.includes(k)).sort((a, b) => played[b] - played[a])[0] ?? null;
}
const nextNo = (k: Kind): string => `no ${KIND_WORD[k].many} next`;
const signSays = (k: Kind): string => `Old No puts up a sign: no ${KIND_WORD[k].many}.`;
/** He bangs on his floor, and it comes up in the row right before him. */
function plants(at: SpotAt, played: Bar): void {
  const [him, kind] = [oldNo(at), nextSign(at, played)];
  if (him === null || kind === null) return;
  moved(at.es, KINDS.indexOf(kind), 1, () => signSays(kind), him, "sign");
  stepsIn(at.es, SIGNS[kind], at.es.enc.enemies.findIndex((e) => (e.uid as number) === him));
}

export const HARD_SPOTS: Readonly<Record<string, SpotRow>> = {
  // He can't lie down while there is a sign up: somebody might skate.
  "a1-under-last": {
    says: "While one of his signs stands he gets back up. Land on the signs first.",
    rule: "He opens with a sign against the kind of trick your deck has most of. As each of your turns starts he puts up one more, against the kind you did most in your last that has none yet: four at the most. A trick with a sign against it hits you. While one of them stands he gets back up with half his health, every time he falls. A landing on a sign goes on through it, so one that takes the last of them down and then him keeps him down.",
    more: "Each turn he puts up one more, against the kind you did most. Do a trick with a sign against it and it hits you; a landing on a sign goes on through it.",
    name: "One more sign",
    thing: "signs",
    sign: (_, at) => figure(at === null ? 1 : null, [wordsOnly({ does: "up" })]),
    pays: [],
    place: true,
    allFight: true,
    hard: true,
    boss: "old_no",
    opens: (at) => plants(at, deckTricks(at.es, at.s)),
    // What she did in the turn just over, for the sign that goes up as the next one starts.
    turnEnds: ({ s, now }) => void (now.on = KINDS.map((k) => s.printed[k])),
    turnStarts: (at) => {
      if (at.es.enc.turn > 1) plants(at, Object.fromEntries(KINDS.map((k, i) => [k, at.now.on[i] ?? 0])) as Bar);
    },
    // The board says which is next; a landing says it only where it fells the sign that kind would have had.
    note: (at) => {
      const kind = nextSign(at, at.s.printed);
      return kind === null ? null : bad(nextNo(kind));
    },
    does: (at, end) => {
      if (end.t !== "land" || end.landing.endsFight) return null;
      const kind = nextSign(at, at.s.printed, end.landing.fells.filter((uid) => leavesDown(end, uid)));
      return kind === null || kind === nextSign(at, at.s.printed) ? null : { n: 1, later: true, name: capitalize(nextNo(kind)), says: signSays(kind) };
    },
    // Half of what he came with each time, and not of what he last got up with.
    rises: (at, enemy, felled) => {
      if (enemy !== foe("old_no")) return null;
      const half = Math.ceil(enemyMaxHp(at.es.game, at.es.run, enemyDef(at.es.game.content, enemy)) / 2);
      return { yet: banned(at, felled).length === 0 ? [] : [half], whole: half, says: `As long as one of his signs stands he gets back up with ${half} health.` };
    },
    at: (at) => banned(at).length / KINDS.length,
  },
  // He nets the kind of trick she does most, so a deck with one good line needs a second one for the turn after.
  "a2-hunt": {
    says: (h) => `His net goes over the kind you do most. Next turn each one costs ${netCosts(h)} health.`,
    rule: (h) => `As your turn ends his net goes over one kind of trick: the one you did most in that turn, and with two kinds level the one of them you did last. In your next turn each trick with a symbol of that kind costs you ${netCosts(h)} health as you play it, and Block doesn't stop it. Plain cards don't count. After a turn without a trick his net hangs over nothing. It goes on until he is down for good.`,
    more: "You pay as you play the trick, and Block doesn't stop it. With two kinds level he nets the one you did last.",
    now: (at) => {
      const over = netOver(at);
      if (hunts(at) === null) return { says: "He is down for good, and his net is gone.", rule: "Your tricks cost you nothing here any more." };
      if (at.es.enc.turn === 1) return null;
      return { says: over === null ? "His net hangs over nothing. He nets the kind you do most this turn." : `His net hangs over ${KIND_WORD[over].many}. Each one costs you ${netCosts(isHard(at.es))} health this turn.` };
    },
    name: "His net",
    thing: "net",
    sign: (h, at) => {
      const over = at === null ? null : netOver(at), next = at === null ? null : netNext(at);
      return figure(null, [costs(netCosts(h)), ...(next === null ? [] : [{ does: "nets", kind: next } as const])], { ...(over === null ? {} : { kind: over }), rests: at !== null && over === null && at.es.enc.turn > 1 });
    },
    pays: [],
    place: true,
    hard: true,
    net: hisNet,
    joined: (at, hers) => {
      const { es, s, now } = at, trick = s.cards.at(-1);
      if (!hers || trick === undefined) return;
      now.on = [...now.on, KINDS.indexOf(mostOn(trick.put))];
      const n = netTakes(hisNet(at), trick.put);
      if (n === 0) return;
      moved(es, n, 1, () => `His net catches it: you lose ${n} health.`, undefined, CASTS);
      placeCostsHer({ es, s }, n);
    },
    // He casts though he lost his turn: the place does it, and no move of his.
    turnEnds: (at) => {
      const { es, now } = at, next = netNext(at), him = hunts(at);
      now.n = next === null ? 0 : KINDS.indexOf(next) + 1;
      now.on = [];
      if (next !== null && him !== null) moved(es, KINDS.indexOf(next), 1, () => `His net goes over your ${KIND_WORD[next].many}.`, him, CASTS);
    },
    gone: (at) => {
      if (hunts(at) === null) at.now.n = 0;
    },
    at: ({ now }) => (now.n === 0 ? 0 : 1),
  },
  // The pit took the road and left one beam of it, with two ends: however big a landing is, it is over at the end of one.
  "a2-road": {
    says: "They hold both ends of the beam. A landing reaches only one end.",
    rule: "They hold both ends of the beam. A landing hits the one you land on, and what it has over runs on only to the others at that end. When the last one at an end is gone, the next ones climb up there: first three Crawlers, then a Gorged Crawler. They do nothing else that turn. One who is called up by another comes up at the end where fewer stand. A card that lands on everybody reaches both ends. A Bailiff stands at neither, and a landing runs on to him from either.",
    more: "What a landing has over runs on only at that end. When an end is empty, the next ones climb up there.",
    comes: "They climb up at an end as soon as it is empty, and do nothing else that turn.",
    passes: "He stands at neither end, and a landing runs on to him from either.",
    name: "Both ends",
    thing: "beam",
    sign: (_, at) => {
      const n = at === null ? CLIMB : toClimb(at.es);
      return figure(n, [], { rests: n === 0 });
    },
    pays: [],
    place: true,
    hard: true,
    opens: (at) => {
      const { es, now } = at, big = kindOf(es, "swarm_mother");
      now.on = [Math.max(0, ...onBeam(es)), ...big];
      big.forEach((uid) => waits(es, uid));
    },
    stills: ["swarm_mother"],
    stillSays: "It does nothing this turn.",
    turnStarts: takeSides,
    acted: takeSides,
    // Whatever felled the last one there: the next ones have come before anything else happens, and one who gets back up is not gone.
    gone: (at, uid) => {
      const { es, now } = at;
      takeSides(at);
      if (enemyByUid(es, uid as EnemyUid) !== null) return;
      const side = sideOf(at, uid);
      now.on = now.on.filter((x, i) => i === 0 || x !== uid);
      const next = standsAt(at, side).length > 0 || es.enc.outcome !== null ? null : climbsNext(es);
      if (next === null) return;
      const came = callWave(es, {}, undefined, side === "left" ? 0 : standsAt(at, "left").length) as readonly number[];
      now.on = [Math.max(now.on[0]!, ...came), ...now.on.slice(1), ...(side === "right" ? came : [])];
      moved(es, next.n, 1, () => `The ${side} end is empty: ${next.words}.`, came[0]);
    },
    byItself: true,
    does: (at, end) => {
      const next = end.t !== "land" || end.landing.endsFight ? null : climbsNext(at.es);
      if (next === null || bailiffsStanding(at.es).some((b) => b.uid === (end as { readonly foe: number }).foe)) return null;
      const side = sideOf(at, (end as { readonly foe: number }).foe);
      return standsAt(at, side).every((uid) => leavesDown(end, uid)) ? { n: next.n, later: "falls", says: `This end is empty: ${next.words}.`, mark: { does: "comes", n: `${next.n}`, most: true } } : null;
    },
    // What is left of a landing on a Bailiff goes no further: nobody else stands where he does.
    restSkips: (at, uid, on) => {
      const beam = onBeam(at.es);
      return beam.includes(uid) && (!beam.includes(on) || sideOf(at, uid) !== sideOf(at, on));
    },
    stands: (at, uid) => {
      const side = sideOf(at, uid);
      return [{ id: `${side}_end`, name: `At the ${side} end`, says: "A landing runs on only to the others at this end." }];
    },
    note: ({ es }) => ((n) => (n === 0 ? "nobody else climbs up" : `${n} still to climb up`))(toClimb(es)),
    at: () => 0,
  },
  // The statue their order swore on, as big as a bus. It let go of its sword before they let go of their oath; what she does
  // on the sword it wants back.
  "a3-oath": {
    says: (h) => `Every five tricks on your bar hit you for ${fist(h)} at the end of each turn.`,
    rule: (h) => `The place does this by itself, all fight. The stone hand shuts a finger for each trick on your bar, and every five make a fist. As your turn ends, landed or ridden, the fists come down on you, and each hits you for ${fist(h)}. Block stops all of them but the second, which goes through it. A landing that wins the fight comes before them. Four knights come, one after another. The second hits you as he steps in. The third steps in behind his sword, and no landing reaches him until he has struck. The last takes the Block you have left, and wears it.`,
    more: "Each five are a fist, and it comes down whether you land or ride. Block stops all but the second; a landing that wins comes before them.",
    name: "The fists",
    thing: "hand",
    sign: (h, at) => {
      const n = at?.now.n ?? 0;
      const left = FINGERS - (n % FINGERS);
      return figure(left, [costs(Math.max(1, fists(n)) * fist(h))], { bad: left === 1 });
    },
    skips: noTrick,
    pays: [],
    place: true,
    hard: true,
    opens: shuts,
    turnStarts: (at) => shuts(at),
    drawn: shuts,
    played: shuts,
    turnEnds: ({ es, s, now }) => {
      // He strikes in their turn, right after this one.
      if (es.enc.turn > (now.on[1] ?? es.enc.turn)) now.on = [];
      const down = fists(now.n);
      if (down === 0) return;
      moved(es, down, 1, () => (down === 1 ? "The fist comes down." : `The fists come down, ${down} of them.`), undefined, COMES_DOWN);
      for (let i = 1; i <= down; i++) {
        if (i === THROUGH) placeCostsHer({ es, s }, fist(isHard(es)));
        else placeHitsHer(es, fist(isHard(es)));
      }
    },
    came: ({ es, now }, uid) => {
      if (stepped(es, uid) && enemyByUid(es, uid as EnemyUid)!.origin.startsWith(`w${SHUTS_IN}s`)) now.on = [uid, es.enc.turn];
    },
    out: behindSword,
    outSays: () => "He's behind his sword until he has struck.",
    // With nobody she can reach, nobody closes in on her for riding.
    quiet: (at) => theirs(at.es).length > 0 && theirs(at.es).every((uid) => behindSword(at, uid)),
    stands: (at, uid) => (behindSword(at, uid) ? [{ id: "behind_sword", name: "Behind his sword", says: "No landing reaches him until he has struck." }] : []),
    swings: ({ es }) => (nextUp(es) === SHUTS_IN ? { n: 0, says: "He steps in behind his sword: no landing reaches him until he has struck." } : null),
    arrives: ({ es }) => (nextUp(es) === TAKES ? takesBlock(es.enc.player.block) : null),
    // A finger for each trick; a fist opens again with the trick after it.
    at: ({ now }) => (now.n === 0 ? 0 : (((now.n - 1) % FINGERS) + 1) / FINGERS),
    note: ({ now }) => {
      const [left, one] = [FINGERS - (now.n % FINGERS), fists(now.n) === 0 ? "a fist" : fists(now.n) + 1 === THROUGH ? "a fist Block can't stop" : "another fist"];
      return now.n === 0 ? null : left === 1 ? bad(`the next trick makes ${one}`) : `${left} more make ${one}`;
    },
    chalked: ({ es, now }) => [fists(now.n) * fist(isHard(es)) || null],
  },
  // What the guests were asked to see: a looking-glass, so that they could look at themselves. Bare, it has her line in it.
  "a3-private": {
    says: (h) => `The landing that clears a room costs you ${head(h).health} health for each one it fells.`,
    rule: (h) => `The place does this by itself, all fight. A landing that leaves nobody up costs you something for each one it fells, and what it costs goes by the kind your bar has most of. Spins, grinds, or two kinds level: ${head(h).health} health each, which Block doesn't stop. Hand tricks: ${head(h).coin} coin each as far as your coin goes, and ${head(h).health} health for each one you can't pay in full. Flips: for each one you draw one card fewer next turn, but never less than one. Those who step in take the coin and the cards. Fell one now and the other next turn, and you pay for one. A landing that leaves somebody up costs nothing. Nor does the one that wins the fight.`,
    more: BY_KIND,
    now: (at) => ({ says: clearingCosts(at), rule: BY_KIND }),
    name: "The mirror",
    thing: "cloth",
    // What one of them costs, by the kind she lands most of; what clearing this room comes to stands on LAND.
    sign: (h, at) => figure(null, [], { tags: priceTags(h, at), bad: at !== null && paidFor(at.es, landsNow(at.es, at.s)) > 0, rests: at !== null && lotsLeft(at.es) === 0 }),
    pays: [],
    place: true,
    hard: true,
    landCosts: (at, landing) => {
      const { health, coin, short } = priceOf(at, paidFor(at.es, landing));
      if (health === 0) return null;
      return { n: health, says: short === 0 ? `It clears the room: you lose ${health} health.` : coin === 0 ? `It clears the room and you can't pay the coin: you lose ${health} health.` : `It clears the room: you lose ${health} health for ${cantPay(short)}.` };
    },
    arrives: (at, landing) => {
      const { es } = at, kind = mostKind(at.s), n = landing === null ? heads(es) : paidFor(es, landing);
      const { health, coin, short } = priceOf(at, n), each = head(isHard(es)).coin;
      // On the button that asks for it, the picture of it stands under what it deals.
      const mark = n === 0 ? {} : { mark: inMarks(priceOf(at, n))[0]! };
      if (kind === "flip") return { ...cuts(n, "Most of your bar is flips: you draw one card fewer next turn for each one that landing fells."), ...mark, paid: true };
      if (kind !== "hands" || (n > 0 && coin === 0)) return null;
      const owes = short === 0 ? "" : `, and you lose ${health} health for ${cantPay(short)}`;
      return { does: "fee", n: coin, ...mark, paid: true, asks: `Most of your bar is hand tricks: they take ${each} coin for each one that landing fells${owes}.`, says: n === 0 ? "" : short === 0 ? `It clears the room: they take ${coin} coin as they step in.` : `They take ${coin} coin as they step in.` };
    },
    // The cloth is off while this line would clear the room.
    at: (at) => (paidFor(at.es, landsNow(at.es, at.s)) > 0 ? 1 : 0),
  },
};


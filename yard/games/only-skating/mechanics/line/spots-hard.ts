// The hard fights' own places (spots.ts, spot-verbs.ts). By Act 3 her energy stops being a limit, and nothing else takes
// its place: a turn has as many cards as she likes, and two of them can be a line far too big for whoever stands there. So
// the place of a hard fight has a price on the line itself, on the thing from before her first card, and it ticks as she
// plays: what stands on her bar, how many tricks a turn has. A turn of twenty is allowed; it
// is paid for. A line of a few tricks hardly meets it.
//
// What makes each harder is its one number: `NET`, `FIST`. The road's price is on the size of a landing: it reaches
// one end of the beam, however big it is. At Load-Bearing it is the other way round: whoever she fells brings the ceiling
// down on the rest (`SLAB`).

import type { EnemyUid } from "../../../../packages/core/src/index.ts";
import { andList, callWave, capitalize, caseDef, enemyByUid, enemyDef, moveEnemy } from "../../../../packages/core/src/index.ts";
import type { FoeKey } from "../../content/keys.ts";
import { foe } from "../../content/keys.ts";
import type { Bar, Kind, SpotNet } from "../types.ts";
import { KINDS, barSize } from "../types.ts";
import { daemonsStanding } from "../state.ts";
import { mostOn } from "./bar.ts";
import { deckTricks } from "./crowd.ts";
import { foeName } from "./foes.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import { landsNow } from "./landing.ts";
import type { SpotAt, SpotEnd, SpotRow } from "./spot-verbs.ts";
import { bad, comeNext, costs, figure, hits, isHard, kindOf, leavesDown, leftUp, moved, netTakes, noTrick, placeCostsHer, placeHits, placeHitsHer, stepsIn, strikes, theirs, waits, wordsOnly } from "./spot-verbs.ts";

/** The stone hand has five fingers. */
const FINGERS = 5;
/** What the fist hits her for as it comes down, at the end of every second turn. Block meets it. */
export const FIST = { hard: 32, regular: 22 } as const;
const fist = (hard: boolean): number => (hard ? FIST.hard : FIST.regular);
/** Whether it comes down as this turn ends, if her line leaves it a finger. */
const closes = ({ es }: Pick<SpotAt, "es">): boolean => es.enc.turn % 2 === 0;
/** Each trick on her bar holds a finger of the hand open. Kept as she plays: a landing clears the bar before the fist comes down. */
const holdsOpen = ({ s, now }: SpotAt): void => void (now.n = Math.min(FINGERS, barSize(s.bar)));
/** The thing of the place that moves as the fist comes down, whole. */
const COMES_DOWN = "fist";
/** Which of those who are still to come is next, or -1. */
const nextUp = (es: SpotAt["es"]): number => es.enc.waves.findIndex((w) => w.came === 0);

/** What a block of Load-Bearing's ceiling hits each of them for who is left under it, for each one a landing fells. */
const SLAB = { hard: 60, regular: 40 } as const;
const slab = (hard: boolean): number => (hard ? SLAB.hard : SLAB.regular);
/** Who is left under the ceiling once an end of the turn is through, and what falls on each of them. */
function comesDown({ es }: Pick<SpotAt, "es">, end: SpotEnd): { readonly on: readonly number[]; readonly n: number } {
  const on = leftUp(es, end);
  return { on, n: (theirs(es).length - on.length) * slab(isHard(es)) };
}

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
/** Those on the beam, whatever health they have left; one of the gods' stands at neither end. */
function onBeam(es: SpotAt["es"]): number[] {
  const debts = new Set(daemonsStanding(es).map((x) => x.uid));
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

/** The Great No's signs, by the kind of trick each is against. */
export const SIGNS: Readonly<Record<Kind, FoeKey>> = { spin: "no_spin", grind: "no_grind", hands: "no_hands", flip: "no_flip" };
/** The most of them that stand at once: the row is full then. */
const ROW_HOLDS = 5;
const greatNo = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "old_no")[0] ?? null;
const signsUp = ({ es }: Pick<SpotAt, "es">): number => KINDS.reduce((n, k) => n + kindOf(es, SIGNS[k]).length, 0);
/** The kind there is most of, the first of two level. */
const mostOf = (bar: Bar): Kind => KINDS.reduce((a, b) => (bar[b] > bar[a] ? b : a));
/** The kind his next sign is against: the one she did most by `played`, and after a turn without a trick the one her deck has most of. */
const nextSign = (at: Pick<SpotAt, "es" | "s">, played: Bar): Kind => mostOf(barSize(played) > 0 ? played : deckTricks(at.es, at.s));
/** What the line's event says he did as he nails one up. */
const NAILED = "sign";
/** He nails one up in the row before him, beside one against the same kind where that stands already; with the row full he waits. */
function nailsUp(at: SpotAt, played: Bar): void {
  const { es } = at, him = greatNo(at), kind = nextSign(at, played);
  if (him === null || signsUp(at) >= ROW_HOLDS) return;
  moved(es, KINDS.indexOf(kind), 1, () => `The Great No nails up a sign: no ${KIND_WORD[kind].many}.`, him, NAILED);
  const same = es.enc.enemies.findLastIndex((e) => e.enemy === foe(SIGNS[kind]));
  stepsIn(es, SIGNS[kind], same >= 0 ? same + 1 : es.enc.enemies.findIndex((e) => (e.uid as number) === him));
}

export const HARD_SPOTS: Readonly<Record<string, SpotRow>> = {
  // Every sign is against what she did most, so whoever does one thing pays for it more each turn, and she chooses: another
  // kind of trick, the signs, or him.
  "a1-under-last": {
    says: "Each turn he nails up one more NO. He hits you once, and again for each that stands.",
    rule: `He opens with a sign against the kind of trick your deck has most of. As each of your turns starts he nails up one more, against the kind you did most in the turn before, and after a turn without a trick against the kind your deck has most of. If a sign against that kind stands already, a second one goes up beside it. ${capitalize(numberWord(ROW_HOLDS))} stand at the most. A trick with a sign against it counts as ever, but each sign against its kind hits you as you play it, and Block stops that. As each turn of yours ends he hits you once, and once more for each sign that still stands. A landing on a sign goes on through it into the next one, and then into him. When he falls all his signs fall with him, and you have won.`,
    more: "Each NO is against what you did most. That trick still counts, but the sign hits you as you play it, and Block stops that.",
    name: "One more sign",
    thing: "signs",
    sign: (_, at) => figure(at === null ? 1 : null, [wordsOnly({ does: "up" })]),
    pays: [],
    place: true,
    allFight: true,
    hard: true,
    boss: "old_no",
    opens: (at) => nailsUp(at, deckTricks(at.es, at.s)),
    // What she did in the turn just over, for the sign that goes up as the next one starts.
    turnEnds: ({ s, now }) => void (now.on = KINDS.map((k) => s.printed[k])),
    turnStarts: (at) => {
      if (at.es.enc.turn > 1) nailsUp(at, Object.fromEntries(KINDS.map((k, i) => [k, at.now.on[i] ?? 0])) as Bar);
    },
    // What stands over his head goes by the tricks she has done so far. Regression (dealt, 2027-01-02): Ghost Ride did a spin again as she rode, and
    // where "Next: No Hand Tricks" had stood a No Spins went up: a ride that makes it another sign says so.
    rideMakes: (at, heard) => {
      const up = heard.find((h) => h.thing === NAILED);
      return up === undefined || KINDS[up.n] === nextSign(at, at.s.printed) ? null : `His next sign then says no ${KIND_WORD[KINDS[up.n]!].many}.`;
    },
    // Over his head is the sign that comes next, and it changes with each trick she does.
    stands: (at, uid) => {
      if (greatNo(at) !== uid) return [];
      const kind = nextSign(at, at.s.printed), full = signsUp(at) >= ROW_HOLDS, done = barSize(at.s.printed) > 0;
      const why = done ? "That's the kind you've done most this turn." : "You've done no trick yet, so it's the kind your deck has most of.";
      return [{ id: `${full ? "waits" : "next"}_${SIGNS[kind]}`, name: `Next: ${enemyDef(at.es.game.content, foe(SIGNS[kind])).name}`, says: full ? `${why} But his row is full, so he waits until a sign is down.` : why, ...(full ? {} : { n: 1 }) }];
    },
    // He hits her once, and once more with each sign that stands as he does.
    attack: (at, uid, as) => (greatNo(at) === uid ? { ...as, times: 1 + signsUp(at) } : null),
    at: (at) => signsUp(at) / ROW_HOLDS,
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
    rule: "They hold both ends of the beam. A landing hits the one you land on, and what it has over runs on only to the others at that end. When the last one at an end is gone, the next ones climb up there: first three Crawlers, then a Gorged Crawler. They do nothing else that turn. One who is called up by another comes up at the end where fewer stand. A card that lands on everybody reaches both ends. One of the gods' own stands at neither, and a landing runs on to him from either.",
    more: "What a landing has over runs on only at that end. When an end is empty, the next ones climb up there.",
    comes: "They climb up at an end as soon as it is empty, and do nothing else that turn.",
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
      if (next === null || daemonsStanding(at.es).some((x) => x.uid === (end as { readonly foe: number }).foe)) return null;
      const side = sideOf(at, (end as { readonly foe: number }).foe);
      return standsAt(at, side).every((uid) => leavesDown(end, uid)) ? { n: next.n, later: "falls", says: `This end is empty: ${next.words}.`, mark: { does: "comes", n: `${next.n}`, most: true } } : null;
    },
    // What is left of a landing on one of the gods' goes no further: nobody else stands where he does.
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
    beside: "always",
    says: (h) => `Every second turn the stone fist hits you for ${fist(h)}. Five tricks in your line hold it open.`,
    rule: (h) => `The place does this by itself, all fight. At the end of turns 2, 4, 6 and so on the stone hand closes and comes down on you as a fist, for ${fist(h)}, before they act, and Block stops it. It has five fingers, and each trick in your line holds one of them open, whether you land or ride: with five up it can't close. A landing that wins the fight comes before it. Two knights stand there at a time, ${h ? "five" : "four"} in all.`,
    more: "It closes at the end of turns 2, 4, 6 and so on, whether you land or ride, before they act. Block stops it.",
    name: "The fist",
    thing: "hand",
    // The fingers that are still hers to hold, on the turn it closes; red for as long as it will.
    sign: (h, at) => {
      const now = at !== null && closes(at), left = FINGERS - (at?.now.n ?? 0);
      return figure(at === null || left > 0 ? `${FINGERS - left}/${FINGERS}` : null, [hits(fist(h))], { bad: now && left > 0, rests: at !== null && (!now || left === 0) });
    },
    skips: noTrick,
    pays: [],
    place: true,
    hard: true,
    opens: holdsOpen,
    turnStarts: (at) => holdsOpen(at),
    drawn: holdsOpen,
    played: holdsOpen,
    turnEnds: (at) => {
      if (!closes(at) || at.now.n === FINGERS) return;
      moved(at.es, 1, 1, () => "The stone fist comes down.", undefined, COMES_DOWN);
      placeHitsHer(at.es, fist(isHard(at.es)));
    },
    // It closes by a finger for each she doesn't hold, and hangs wide open on the turn between.
    at: (at) => (closes(at) ? 1 - at.now.n / FINGERS : 0),
    note: (at) => {
      const left = FINGERS - at.now.n;
      return !closes(at) ? "it closes next turn" : left === 0 ? "it can't close" : bad(`${left === 1 ? "one more trick" : `${numberWord(left)} more tricks`} to hold it`);
    },
    chalked: (at) => [closes(at) && at.now.n < FINGERS ? fist(isHard(at.es)) : null],
  },
  // The whole dome rests on one slab, and the slab on the shoulders of whoever stands in here.
  "a3-private": {
    beside: "always",
    says: (h) => `For each one you fell, a block of the ceiling hits each of the others for ${slab(h)}.`,
    rule: (h) => `The place does this by itself, all fight. They hold the ceiling up. For each one a landing of yours fells, a block of it falls on each of those left standing, for ${slab(h)}. It falls as the landing ends, before they act.`,
    more: "It falls as your landing ends, before they act, and it can fell them too.",
    name: "The ceiling",
    thing: "cloth",
    sign: (h) => figure(null, [strikes(slab(h))]),
    pays: [],
    place: true,
    hard: true,
    does: (at, end) => {
      if (end.t !== "land") return null;
      const { on, n } = comesDown(at, end);
      return on.length === 0 || n === 0 ? null : { n, step: true, mark: strikes(n), says: `The ceiling comes down on ${andList(on.map((uid) => foeName(at.es, uid as EnemyUid)))} for ${n}.` };
    },
    did: ({ es }, _, did) => {
      for (const uid of theirs(es)) placeHits(es, uid, did.n);
    },
    // The slab sags while this line would bring a block of it down.
    at: (at) => {
      const landing = landsNow(at.es, at.s), foe = theirs(at.es)[0];
      return landing !== null && foe !== undefined && comesDown(at, { t: "land", foe, landing }).n > 0 ? 1 : 0;
    },
  },
};


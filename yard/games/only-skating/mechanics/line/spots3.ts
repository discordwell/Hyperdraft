// Act 3's spots: what skating can do to each (spots.ts, spot-verbs.ts). By now a line lands for thousands and she holds
// Block in the hundreds, so what these ask is seldom more: it is a landing that stops short, a kind left out, a trick
// kept for the end, or a ride.

import type { EncSim, EnemyUid, FoeTrait } from "../../../../packages/core/src/index.ts";
import { andList, callWave, capitalize, enemyByUid, upgradable } from "../../../../packages/core/src/index.ts";
import { godOf } from "../debt/bailiff.ts";
import { letGo } from "../debt/fight.ts";
import { debtOf, debtsOwed } from "../state.ts";
import type { Kind, Landing, LineCard, LineState, SpotPay } from "../types.ts";
import { KINDS, LINE_EV } from "../types.ts";
import { alikes, cuts, hangsBest, ropesOff, seenBefore, takesBlock } from "./arrives.ts";
import { barCounted, rideTrickOf, tricksHeld } from "./bar.ts";
import { FOE_EV, foeName, polish } from "./foes.ts";
import { wouldHit } from "./grows.ts";
import { landsNow } from "./landing.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import type { SpotAt, SpotRow } from "./spot-verbs.ts";
import { OVER, SPARES, acts, bad, callOff, costs, figure, goes, isHard, justIn, kindOf, leftUp, lost, lotsLeft, moved, noTrick, nobodyUp, paysDebts, placeCostsHer, stepped, theirs, tricksOf, waits, wakes, walkOff } from "./spot-verbs.ts";

/** Who of them would do something at the end of this turn. */
const active = ({ es }: SpotAt): number[] => theirs(es).filter((uid) => acts(es, uid));

/** The locks on the dome's inner door, each for another kind. */
const ACTS = 3;
/** Whether each of them can be of a kind that none of the others is. */
const eachItsOwn = (tricks: Readonly<LineState["cards"]>, had: readonly Kind[] = []): boolean => tricks.length === 0 || KINDS.some((k) => tricks[0]!.put[k] > 0 && !had.includes(k) && eachItsOwn(tricks.slice(1), [...had, k]));
/** How many of them the line has: none once two of its tricks are of a kind, or it has one too many. */
const actsOn = (s: LineState): number => (tricksOf(s).length <= ACTS && eachItsOwn(tricksOf(s)) ? tricksOf(s).length : 0);

/** The one who steps in slams the door back at her, as hard as she opened it: so many tricks of her landing cost her a health. */
const AGAIN = 2;

/** The health each trick she keeps in her hand costs her as her turn ends, and the turn from which it does. */
export const KEPT_AT = 3;
export const KEPT_FROM = 2;
const keptCosts = (es: EncSim, n: number): number => (es.enc.turn < KEPT_FROM ? 0 : n * KEPT_AT);


/** They stop whatever moves, and take her for one of theirs once she lies still: the health it costs her to land with any Grip left. */
const heldOn = (hard: boolean): number => (hard ? 3 : 2);

/** The health each of those still to come costs her: the next rank stands behind glass of its own, and runs through it at her. */
const GLASS = 1;

const LEDGES = 6;
/** The health each trick over six or short of it costs her. */
const ledge = (hard: boolean): number => (hard ? 2 : 1);

/** The trick of a turn the dial's shadow falls on, and the health it costs her. */
const THIRD = 3;
const third = (hard: boolean): number => (hard ? 4 : 3);

/**
 * On Hard The Stairs of Old and Bad News can have a price tag too (priced.ts), in the place of what a landing costs there: one
 * price in a room. Off. It goes on if our strongest player still wins more than 35 of 100 runs (docs/yard/only-skating/hard-round-3.md).
 */
const TWO_MORE: boolean = false;
const tagged = (hard: boolean): boolean => TWO_MORE && hard;

/** Twelve steps down cost her so much health, until she has landed more than she ever did. */
const steps = (hard: boolean): number => (hard ? 6 : 4);

/** What the Ditch holds before it floods, and what the flood costs her, past her Block and whoever it takes. */
const ditch = (hard: boolean): number => (hard ? 500 : 325);
const flood = (hard: boolean): number => (hard ? 14 : 8);
/** What is in it once a landing has run into it, and whether that floods it. */
const holdsAfter = ({ now }: SpotAt, landing: Landing | null): number => now.n + (landing?.deals ?? 0);
const floods = (at: SpotAt, landing: Landing): boolean => holdsAfter(at, landing) >= ditch(isHard(at.es));

/** The first of the steel plates, by what a landing is for; each after it takes twice as much, and behind each lies an old bet. */
const STAR = { hard: 250, regular: 170, coin: 20, shown: 5 } as const;
const star = (hard: boolean): number => (hard ? STAR.hard : STAR.regular);
const stars = (hard: boolean, n: number): number => (n < star(hard) ? 0 : 1 + Math.floor(Math.log2(n / star(hard)) + 1e-9));
/** What the Spear says will hurt her, and does: the health a landing costs while he stands. */
const foretold = (hard: boolean): number => (hard ? 3 : 2);
/** The Spear, for as long as one of the others stands before him: the two Crushers are the door to the stamps, and he is behind it. */
const behindTheDoor = (es: EncSim, uid: number): boolean => kindOf(es, "seer").includes(uid) && theirs(es).length > kindOf(es, "seer").length;
/** What the line would land for on the first of them. */
const landsFor = ({ es, s }: SpotAt): number => landsNow(es, s)?.deals ?? 0;

/** The trick that sticks to him, while he stands. */
const framedBy = (s: LineState, uid: number): LineCard | undefined => s.cards.find((c) => c.framed === uid);

/** What the two Magnets carry, left to right. */
// A second card and not one already Fixed: in Act 3 every card offered is that (content/index.ts `upgradedOfferByAct`, 2026-12-24).
const BIDS: readonly SpotPay[] = [{ pays: "coin", n: 35 }, { pays: "card" }];

/** The kind of trick a Bailiff has come about, and whether she has played it this turn. */
const cameFor = (es: EncSim, uid: number): Kind | null => godOf(es.game.content.enemies[enemyByUid(es, uid as EnemyUid)!.enemy]);
const gaveHim = ({ es, s }: SpotAt, uid: number): boolean => {
  const k = cameFor(es, uid);
  return k !== null && s.printed[k] > 0;
};
const NOTHING_FOR_HIM = 25;
/** The health the first trick of his kind in a turn costs her there and then: once a turn, so a long line pays no more than a short one. */
const dues = (hard: boolean): number => (hard ? 2 : 1);

/** What it costs her to push past the first of them with one landing. */
const pushing = (hard: boolean): number => (hard ? 8 : 5);

/** The front of the queue, by uid: the rest wait. */
const front = ({ now }: SpotAt): number | null => now.on[0] ?? null;
function toFront(at: SpotAt, uid: number | null): void {
  const { es, now } = at;
  now.on = uid === null ? [] : [uid];
  for (const x of theirs(es)) {
    if (x === uid) wakes(es, x);
    else if (acts(es, x)) waits(es, x);
  }
}

/** How many stand in it at once for as long as there is somebody to come, and how many there are in the whole fight. */
const LINE_UP = { stand: 2, all: 4 } as const;
/** Whether a landing fells more than one of them, and doesn't win by it. */
const outOfTurn = (es: EncSim, landing: Landing | null): boolean => landing !== null && !landing.endsFight && landing.fells.filter((uid) => theirs(es).includes(uid)).length > 1;
/** One waiting in it, with what he would hit for at the front; one who is just in says so himself. */
function inLine({ es }: SpotAt, uid: number): readonly FoeTrait[] {
  if (enemyByUid(es, uid as EnemyUid)?.justIn === true) return [];
  const n = wouldHit(es, uid as EnemyUid);
  return [{ id: "in_line", name: "Waiting in line", says: `He does nothing until he is at the front.${n === null ? "" : ` There he'd hit for ${n}, once for each of them.`}`, ...(n === null ? {} : { n }) }];
}

/** Whether nobody has stepped in yet. */
const firstRoom = (es: EncSim): boolean => es.enc.waves.every((w) => w.came === 0);
/** What each who steps in does, for as long as somebody is to come: the sign's words once the room's own trick can't be done any more. */
const toCome = (es: EncSim, says: string): string | null => (es.enc.waves.some((w) => w.came === 0) ? says : null);

const number = (n: number): string => n.toLocaleString("en-US");

export const SPOTS3: Readonly<Record<string, SpotRow>> = {
  "a3-first-brooms": {
    // On Hard its price tag alone hangs here, in the place of its own rule (docs/yard/only-skating/hard-round-3.md).
    priced: "grind",
    says: (h) => (h ? "" : `Tricks you don't play stay in your hand. After turn ${KEPT_FROM - 1}, each costs ${KEPT_AT} health.`),
    rule: (h) => (h ? "" : `Every trick still in your hand as your turn ends stays there for your next turn, and you draw your new cards on top of it, up to ten. From turn ${KEPT_FROM} on each of them costs you ${KEPT_AT} health as the turn ends, and Block doesn't stop it. Plain cards don't stay and cost nothing. The landing that wins the fight costs nothing.`),
    more: (h) => (h ? "" : "You pay as your turn ends, and Block doesn't stop it. The landing that wins costs nothing."),
    name: "On show",
    thing: "case",
    // Those in her hand now, and what they would come to: on the turn that is free the number stands alone.
    sign: (h, at) => {
      if (h) return figure(null);
      if (at === null) return figure(null, [costs(KEPT_AT)]);
      const n = tricksHeld(at.es, at.s).length, takes = keptCosts(at.es, n);
      return figure(n, at.es.enc.turn < KEPT_FROM ? [] : [costs(takes)], { bad: takes > 0 });
    },
    pays: [],
    place: true,
    stays: ({ es, s }) => (isHard(es) ? [] : tricksHeld(es, s)),
    // LAND and RIDE ON say what the copy that prices them heard, so what either of them still puts in her hand is counted.
    hears: (_, heard) => {
      const left = heard.find((h) => h.ev === LINE_EV.spotMoved && h.at === "end");
      return left === undefined ? null : { n: left.n, later: true, says: left.told, mark: { does: "stays", n: `${left.n}`, most: true } };
    },
    hearsLandings: true,
    // The landing that wins costs nothing.
    ended: ({ es, now }, _, wins) => void (now.on = wins ? [es.enc.turn] : []),
    turnEnds: (at) => {
      if (isHard(at.es) || at.now.on[0] === at.es.enc.turn) return;
      const n = tricksHeld(at.es, at.s).length, takes = keptCosts(at.es, n);
      at.now.n = n;
      if (n === 0) return;
      moved(at.es, n, 1, () => `${capitalize(numberWord(n))} ${n === 1 ? "trick stays" : "tricks stay"} in your hand${takes === 0 ? "" : `: you lose ${takes} health`}.`);
      if (takes > 0) placeCostsHer(at, takes);
    },
    turnStarts: ({ now }) => void (now.n = 0),
    // Under glass from the end of her turn to the start of her next.
    at: ({ now }) => (now.n > 0 ? 1 : 0),
    // How many lie there, in tenths: a hand holds ten.
    things: ({ now }) => ({ kept: now.n / 10 }),
  },
  "a3-first-play": {
    priced: "flip",
    says: "Land exactly three tricks of three kinds: the one you don't land on leaves.",
    rule: `Once, while both of them stand: land a line of three tricks, each of another kind, and no other trick with them. Plain cards don't count. The one you didn't land on goes. If both of them fall to it, nobody else comes. Else whoever steps in slams the door back at you: you lose 1 health for every ${numberWord(AGAIN)} tricks you landed.`,
    more: `Do it once, while both of them stand; plain cards don't count. The next one in slams the door back at you: 1 health for every ${numberWord(AGAIN)} tricks you landed.`,
    passes: "He isn't on the door: your three tricks don't send him away.",
    name: "Three locks",
    thing: "sea",
    sign: (_, at) => figure(`${at === null ? 0 : actsOn(at.s)}/${ACTS}`, [{ does: "out", n: "1" }], { bad: at !== null && actsOn(at.s) < tricksOf(at.s).length }),
    skips: noTrick,
    pays: [{ pays: "here", says: "one foe fewer" }, { pays: "coin", n: 20 }],
    does: ({ es, s }, end) => {
      if (end.t !== "land" || actsOn(s) < ACTS) return null;
      const up = leftUp(es, end);
      // A Bailiff who stands is no keeper of the door: the fight goes on with him (LAND said it was won).
      if (up.length === 0) return { n: ACTS, ...(nobodyUp(es, end) ? { ends: true } : {}), says: "Three locks: nobody else comes." };
      const other = up.find((uid) => uid !== end.foe) ?? up[0]!;
      return { n: ACTS, foe: other, goes: [other], says: "Three locks: one of them goes." };
    },
    before: ({ es }, did) => {
      if (did.foe === undefined) callOff(es);
    },
    did: ({ es }, _, did) => {
      if (did.foe !== undefined) goes(es, did.foe);
    },
    swings: ({ s }) => {
      const n = Math.floor(tricksOf(s).length / AGAIN);
      return { n, noHit: true, says: n === 0 ? "" : `Who steps in slams the door back at you, and you lose ${n} health.` };
    },
    things: ({ s }) => Object.fromEntries(Array.from({ length: ACTS }, (_, i) => [`sun-${i + 1}`, i < actsOn(s) ? 1 : 0])),
    worth: ({ s }) => (actsOn(s) / ACTS) * 0.5,
  },
  "a3-ledges": {
    says: (h) => `Land exactly six tricks. Each one over or short costs you ${ledge(h)} health.`,
    rule: (h) => `Land a line with six tricks on it, no fewer and no more, whichever turns you played them in, once in the fight. Until you have, each trick over six or short of it on a line you land costs you ${ledge(h)} health, unless it wins the fight. What an Attendant has taken off doesn't count, and nor do plain cards. Each Attendant who steps in ropes off the kind you landed most of, for your next turn: with two kinds level, nothing.`,
    more: "Plain cards don't count. Each Attendant who steps in ropes off the kind you landed most of, for your next turn.",
    name: "Six ledges",
    thing: "ledges",
    sign: (h, at) => {
      const n = at === null ? 0 : tricksOf(at.s).length;
      // With nothing in the line, what each one is; plain cards alone are a line too, and six short.
      const off = at === null || at.s.cards.length === 0 ? 1 : Math.abs(n - LEDGES);
      return figure(`${n}/${LEDGES}`, off === 0 ? [] : [costs(off * ledge(h))], { bad: n > LEDGES });
    },
    skips: noTrick,
    pays: [{ pays: "rare" }],
    allFight: true,
    arrives: ({ s }) => ropesOff(s),
    landCosts: ({ es, s, now }) => {
      const off = now.state === "open" ? Math.abs(tricksOf(s).length - LEDGES) : 0;
      return off === 0 ? null : { n: off * ledge(isHard(es)), says: `${off === 1 ? "One" : numberWord(off).replace(/^./, (c) => c.toUpperCase())} ${tricksOf(s).length > LEDGES ? "over" : "short of"} six: you lose ${off * ledge(isHard(es))} health.` };
    },
    does: ({ s }, end) => (end.t === "land" && tricksOf(s).length === LEDGES ? { n: tricksOf(s).length, says: "Six ledges in one line: a rare card." } : null),
    at: ({ s }) => (tricksOf(s).length > LEDGES ? 0 : tricksOf(s).length / LEDGES),
    note: ({ s }) => {
      const n = tricksOf(s).length;
      return n === 0 ? null : n > LEDGES ? bad(`${numberWord(n)}: too many`) : `${numberWord(n)} of six`;
    },
    worth: ({ s }) => (tricksOf(s).length > LEDGES ? 0 : (0.5 * tricksOf(s).length) / LEDGES),
  },
  "a3-seen": {
    says: "Ride on, and each takes a trick off your line instead of hitting you.",
    rule: "The place does this by itself, all fight. When you ride on, each of them who was about to do something takes the last trick off your line instead, and nobody closes in. One who finds no trick left does what he shows. The one who steps in does nothing that turn.",
    more: "Nobody closes in, and one who finds no trick left does what he shows.",
    passes: "He takes no trick: ride on and he hits you.",
    name: "On show",
    thing: "rope",
    sign: (_, at) => figure(at === null ? 2 : tricksOf(at.s).length === 0 ? active(at).length : Math.min(tricksOf(at.s).length, active(at).length), [{ does: "takes" }, SPARES]),
    skips: noTrick,
    pays: [],
    place: true,
    does: (at, end) => {
      const n = end.t === "ride" ? Math.min(tricksOf(at.s).length, active(at).length) : 0;
      if (n === 0) return null;
      const left = active(at).length - n;
      return { n, step: true, says: left > 0 ? `${numberWord(n) === "one" ? "One of them takes" : `${numberWord(n)} of them take`} a trick, and ${left === 1 ? "the other" : "the rest"} hit${left === 1 ? "s" : ""} you.` : `${n === 1 ? "He takes a trick" : "They take a trick each"}, and nobody hits you.` };
    },
    did: (at, _, did) => {
      const { es, s } = at;
      // Four Under keeps the line whole, as it does from a polish.
      const whole = rideTrickOf(barCounted(es, s.bar)) === "fourUnder";
      for (const uid of active(at).slice(0, did.n)) {
        waits(es, uid);
        if (!whole) polish(es, s, 1, uid as EnemyUid);
      }
    },
    quiet: (at) => active(at).length > 0 && tricksOf(at.s).length >= active(at).length,
    // A rope for each of them still behind it.
    at: ({ es }) => (lotsLeft(es) > 0 ? 1 : 0),
    things: ({ es }) => ({ rope2: lotsLeft(es) > 1 ? 1 : 0 }),
  },
  "a3-masks": {
    says: (h) => `A turn's third trick costs ${third(h)} health. Play a fourth and it counts double.`,
    rule: (h) => `The place does this by itself, all fight. The third trick of a turn costs you ${third(h)} health and scores no points, though its symbols count. Play a fourth trick in the same turn, and the third's points count twice. Plain cards don't count.`,
    more: "It's the third's points that count double, and without a fourth it scores none.",
    name: "Past the third",
    thing: "shadow",
    sign: (h, at) => {
      const n = at?.now.n ?? 0;
      return n > THIRD ? figure("\u00d72", [], { awake: true }) : figure(`${n}/${THIRD}`, [{ does: "forbids", n: "0" }, costs(third(h))], { bad: n === THIRD - 1 });
    },
    skips: noTrick,
    pays: [],
    place: true,
    // One still in her hand has none after it: a fourth from a turn before, first in the line, made it count twice there (2026-12-24).
    counts: ({ s }, _, card) => (card.nth !== THIRD ? 1 : tricksOf(s).some((c, i, all) => c.nth === THIRD + 1 && all[i - 1] === card) ? 2 : 0),
    countsSays: ({ s }, card) => (tricksOf(s).at(-1) === card ? "A turn's third trick scores nothing until you play a fourth." : "A turn's third trick counts twice once there is a fourth."),
    joined: ({ es, s, now }) => {
      now.n = s.tricksThisTurn;
      if (now.n === THIRD) placeCostsHer({ es, s }, third(isHard(es)));
      if (now.n === THIRD + 1) moved(es, now.n, 1, () => "Past the third trick: it counts twice.");
    },
    turnStarts: ({ now }) => void (now.n = 0),
    at: ({ now }) => (now.n > THIRD ? 1 : now.n === THIRD ? 0.45 : 0),
    good: ({ now }) => now.n > THIRD,
    note: ({ es, now }) => (now.n === THIRD - 1 ? bad(`next one costs you ${third(isHard(es))} health`) : now.n === THIRD ? "one more doubles it" : null),
  },
  "a3-ditch": {
    says: (h) => `Your damage fills the ditch. At ${ditch(h)} a flood takes them and costs ${flood(h)} health.`,
    rule: (h) => `The place does this by itself, all fight. With the ditch between them a landing goes no further than the one you land on, and all of it runs into the ditch, whatever he had left. Once ${ditch(h)} is in it, it floods as that landing ends, before they act. The flood costs you ${flood(h)} health, which Block doesn't stop, and everyone who stood there as you landed and still stands is out of the fight. Then the ditch is empty again. Whoever steps in on that landing stays dry. A landing or a flood that wins the fight costs nothing.`,
    more: "A landing hits only the one you land on, and all of its damage goes in. Block doesn't stop the flood, and whoever steps in on that landing stays dry.",
    passes: "The flood doesn't take him.",
    name: "In comes the water",
    thing: "water",
    // With the line on the bar in it already, so that nobody has to add it up.
    sign: (h, at) => {
      const full = ditch(h), n = at === null ? 0 : Math.min(full, holdsAfter(at, landsNow(at.es, at.s)));
      return figure(`${n}/${full}`, [{ does: "out" }, costs(flood(h))], { awake: n === full });
    },
    pays: [],
    place: true,
    restSkips: () => true,
    does: (at, end) => {
      if (end.t !== "land" || end.landing.endsFight || !floods(at, end.landing)) return null;
      const { es } = at, takes = leftUp(es, end);
      const wins = takes.length > 0 && es.enc.waves.every((w) => w.came > 0) && es.enc.enemies.every((e) => takes.includes(e.uid as number) || end.landing.fells.includes(e.uid as number));
      return {
        n: takes.length, step: true, thing: "water", goes: takes, ...(wins ? { ends: true } : {}), mark: { does: "out", n: `${takes.length}` },
        says: takes.length === 0 ? "The ditch floods with nobody left to take." : `The ditch floods and takes ${andList(takes.map((uid) => foeName(es, uid as EnemyUid)))}.`,
      };
    },
    did: (at, _, did) => {
      at.now.n = 0;
      at.now.on = [at.es.enc.turn];
      for (const uid of did.goes ?? []) goes(at.es, uid);
    },
    ended: (at, end) => {
      if (end.t === "land") at.now.n = holdsAfter(at, end.landing);
    },
    landCosts: (at, landing) => (floods(at, landing) ? { n: flood(isHard(at.es)), says: `The flood costs you ${flood(isHard(at.es))} health.` } : null),
    // It has gone by until her next turn is over, and stands in the ditch as high as the sign's number.
    at: ({ es, now }) => (now.on[0] !== undefined && es.enc.turn <= now.on[0] + 1 ? 1 : 0),
    things: (at) => ({ level: Math.min(1, holdsAfter(at, landsNow(at.es, at.s)) / ditch(isHard(at.es))) }),
  },
  "a3-review": {
    priced: "spin",
    says: (h) => `Your first landing pays ${STAR.coin} coin at ${star(h)}, ${STAR.coin * 2} at ${star(h) * 2}, ${STAR.coin * 3} at ${number(star(h) * 4)}, and so on.`,
    rule: (h) => `Your first landing of the fight and no other: it goes through one steel plate if it is for ${star(h)} or more, through two for ${star(h) * 2}, three for ${number(star(h) * 4)}, and so on, with no last one. Each pays you ${STAR.coin} coin, and the next Gunner to step in has seen it: he shoots a card out of your next hand for each plate, and leaves you one.`,
    more: `Each ${STAR.coin} coin is a steel plate your landing went through. The next Gunner to step in shoots a card out of your next hand for each, and leaves you one card.`,
    name: "Through the plates",
    thing: "stars",
    sign: (h, at) => {
      const n = at === null ? 0 : stars(h, landsFor(at));
      return figure(n === 0 ? `${star(h)}+` : n);
    },
    pays: [{ pays: "coin", n: STAR.coin, each: "a plate" }],
    allFight: true,
    does: ({ es, s }, end) => {
      const n = end.t === "land" && s.landings === 0 ? stars(isHard(es), end.landing.deals) : 0;
      return n === 0 ? null : { n, name: n === 1 ? "One plate" : `${numberWord(n).replace(/^./, (c) => c.toUpperCase())} plates`, says: `${n === 1 ? "One plate" : `${numberWord(n).replace(/^./, (c) => c.toUpperCase())} plates`}: ${n * STAR.coin} coin.`, pays: [{ pays: "coin", n: n * STAR.coin }] };
    },
    // Kept from before the blow, which may be what brings him in.
    before: ({ now }, did) => void (now.n = did.n),
    ended: (at, end) => {
      if (end.t === "land") lost(at);
    },
    arrives: (at, landing) => !firstRoom(at.es) ? null : cuts(at.s.landings === 0 && at.now.n === 0 ? stars(isHard(at.es), landing?.deals ?? landsFor(at)) : at.now.n, "A Gunner shoots a card out of your next hand for each plate your first landing went through."),
    at: (at) => Math.min(1, stars(isHard(at.es), landsFor(at)) / STAR.shown),
    rests: ({ now }) => Math.min(1, now.n / STAR.shown),
    note: (at) => {
      const n = stars(isHard(at.es), landsFor(at));
      return n === 0 ? null : n === 1 ? "one plate now" : `${numberWord(n)} plates now`;
    },
  },
  "a3-hook": {
    priced: "grind",
    says: "Ride on while both stand: he pulls off your best trick. On him it doubles.",
    rule: "Whoever steps in hangs the best trick you landed with on the wall, and you have it back when he falls. Once, while the first two stand: ride on as the Magnet is about to pull at your board, and your best trick sticks to him, where it scores only in a landing on him. That landing counts its points twice, and the card has as many points more for the rest of the run.",
    more: "He does it once. That trick then scores only on him, twice over there, and is as many points better for the rest of the run.",
    name: "Torn loose",
    thing: "frame",
    sign: (_, at) => (at !== null && kindOf(at.es, "framer").some((uid) => framedBy(at.s, uid) !== undefined) ? figure("\u00d72") : figure("\u00d72", [{ does: "takes" }])),
    pays: [],
    arrives: ({ es, s }) => hangsBest(es, s),
    still: ({ es }) => toCome(es, "Whoever steps in hangs your landing's best trick until he falls."),
    counts: (_, foe, card) => (card.framed !== undefined && card.framed === foe ? 2 : 1),
    does: ({ s }, end) => {
      const hung = end.t === "land" ? framedBy(s, end.foe) : undefined;
      if (hung === undefined) return null;
      const kind = KINDS.find((k) => hung.put[k] > 0);
      return { n: hung.points, says: "Torn loose: twice its points, now and for good.", pays: [{ pays: "better", n: hung.points, of: hung.uid, ...(kind === undefined ? {} : { kind }) }] };
    },
    hears: (_, heard) => {
      const framed = heard.find((h) => h.ev === FOE_EV.framed);
      return framed === undefined ? null : { n: 1, step: true, later: true, name: "Stuck to him", says: framed.told };
    },
    note: ({ es, s }) => (kindOf(es, "framer").some((uid) => framedBy(s, uid) !== undefined) ? "he has one on him" : null),
    worth: ({ es, s }) => (kindOf(es, "framer").some((uid) => framedBy(s, uid) !== undefined) ? 0.5 : 0),
  },
  "a3-blind": {
    ...(TWO_MORE ? { priced: "grind" as const } : {}),
    says: (h) => `${tagged(h) ? "" : `Landing costs ${foretold(h)} health. `}Ride on without getting hurt: the Spear leaves.`,
    rule: (h) => `He says you'll get hurt${tagged(h) ? "" : `, and while he stands each landing costs you ${foretold(h)} health, unless it wins the fight`}. Prove him wrong: end your turn on a ride, and if none of their hits takes your health, he is out of the fight as your next turn begins. He stands at the back: no landing reaches him while anybody stands before him, nor runs on to him from one of them.`,
    more: "It counts when none of their hits takes your health. No landing reaches him while anybody stands before him.",
    name: "He gives up",
    thing: "letter",
    sign: (h) => figure(null, [{ does: "out", n: "1" }, ...(tagged(h) ? [] : [costs(foretold(h))])]),
    pays: [],
    allFight: true,
    turnStarts: ({ es, s }) => {
      const him = kindOf(es, "seer")[0];
      return es.enc.turn === 1 || !s.rode || s.scratched || him === undefined ? null : { n: 1, foe: him, says: "Not a scratch on her: he puts the bandage away and goes." };
    },
    did: ({ es }, _, did) => goes(es, did.foe!),
    gone: (at) => {
      if (kindOf(at.es, "seer").length === 0) lost(at);
    },
    landCosts: ({ es }) => (tagged(isHard(es)) || kindOf(es, "seer").length === 0 ? null : { n: foretold(isHard(es)), says: `He said so: you lose ${foretold(isHard(es))} health.` }),
    out: ({ es }, uid) => behindTheDoor(es, uid),
    stands: ({ es }, uid) => (kindOf(es, "seer").includes(uid) ? [...(behindTheDoor(es, uid) ? [{ id: "at_back", name: "At the back", says: "No landing reaches him while anybody stands before him." }] : []), { id: "says_hurt", name: "Says you'll get hurt", says: "Ride on, and if none of their hits takes your health, he is out of the fight." }] : []),
    who: ({ es }) => kindOf(es, "seer").slice(0, 1),
  },
  "a3-next": {
    says: (h) => `Only the first hits you, once for each in line. Felling two costs ${pushing(h)} health.`,
    rule: (h) => `The place does this by itself, all fight. Two stand in line for as long as there is somebody to come: as one falls, the next takes his place at the back at once, and does nothing that turn. Only the one at the front does anything, and he hits once for each of them who stands in line. When he falls, the one behind him is at the front at once. Land on the one behind and leave him up, and he is at the front instead. One at a time: a landing that fells more than one of them costs you ${pushing(h)} health, unless it wins the fight.`,
    more: "As one falls the next steps in at the back, and does nothing that turn. Land on the one behind and leave him up, and he goes to the front instead.",
    comes: "As one falls he steps in at the back, and does nothing the turn he comes.",
    byPlace: true,
    passes: "He isn't in the line, and hits you all the same.",
    name: "He's next",
    thing: "number",
    sign: (h, at) => figure(at === null ? LINE_UP.stand : theirs(at.es).length, [{ does: "harder" }, costs(pushing(h))], { bad: at !== null && outOfTurn(at.es, landsNow(at.es, at.s)) }),
    pays: [],
    place: true,
    turnStarts: (at) => toFront(at, front(at) !== null && theirs(at.es).includes(front(at)!) ? front(at) : (theirs(at.es)[0] ?? null)),
    came: (at, uid) => {
      if (front(at) === null || !theirs(at.es).includes(front(at)!)) toFront(at, uid);
    },
    // Whatever felled him, the line moves up and the next one is in it; one who came about a debt was never in it.
    gone: (at, uid, own) => {
      if (!own) return;
      const moves = uid === front(at);
      at.now.n += 1;
      if (moves) toFront(at, theirs(at.es).find((x) => x !== uid) ?? null);
      callWave(at.es);
      if (front(at) !== null) moved(at.es, at.now.n, at.now.n / LINE_UP.all, () => (moves ? "The next one is at the front." : "The line closes up."), front(at)!);
    },
    does: (at, end) => (end.t === "land" && end.foe !== front(at) && theirs(at.es).includes(end.foe) && leftUp(at.es, end).includes(end.foe) ? { n: at.now.n, step: true, foe: end.foe, says: "He's at the front now." } : null),
    did: (at, _, did) => toFront(at, did.foe!),
    landCosts: ({ es }, landing) => (outOfTurn(es, landing) ? { n: pushing(isHard(es)), says: `Out of turn: you lose ${pushing(isHard(es))} health.` } : null),
    attack: (at, uid, as) => (uid === front(at) ? { ...as, times: as.times * theirs(at.es).length } : null),
    stands: (at, uid) => (!theirs(at.es).includes(uid) ? [] : uid === front(at) ? [{ id: "at_front", name: "At the front", says: "He hits once for each of them who stands in line. The others do nothing until he falls, or until you land on one of them." }] : inLine(at, uid)),
    at: ({ now }) => Math.min(1, now.n / LINE_UP.all),
  },
  "a3-bids": {
    says: "Your first landing: the one you don't land on drops his load and leaves.",
    rule: "Your first landing of the fight. If the one you didn't land on still stands after it, he is flung out backwards, and what he carried falls off him: from one of them you get 35 coin, from the other a second card after the fight. Whoever steps in after them takes the Block you have left, and wears it.",
    more: "From one of them you get 35 coin, from the other a second card after the fight. Whoever steps in after them takes the Block you have left.",
    passes: "He carries nothing, and if you land on him first nobody drops a thing.",
    name: "Flung out",
    thing: "paddle",
    sign: () => figure(null, [{ does: "out", n: "1" }]),
    pays: BIDS,
    either: true,
    arrives: ({ es }) => takesBlock(es.enc.player.block),
    still: ({ es }) => toCome(es, "Whoever steps in takes the Block you have left."),
    opens: ({ es, now }) => void (now.on = theirs(es).slice(0, BIDS.length)),
    does: ({ es, s, now }, end) => {
      if (end.t !== "land" || s.landings > 0 || !now.on.includes(end.foe)) return null;
      const other = now.on.find((uid) => uid !== end.foe && leftUp(es, end).includes(uid));
      const pay = other === undefined ? undefined : BIDS[now.on.indexOf(other)];
      return other === undefined || pay === undefined ? null : { n: 1, foe: other, goes: [other], name: `Flung out: ${pay.pays === "coin" ? `${pay.n} coin` : "a second card"}`, says: `Flung out: the other one goes, and you get ${pay.pays === "coin" ? `${pay.n} coin` : "a second card"}.`, pays: [pay] };
    },
    did: ({ es }, _, did) => goes(es, did.foe!),
    ended: (at, end) => {
      if (end.t === "land") lost(at);
    },
    stands: ({ now }, uid) => {
      const pay = BIDS[now.on.indexOf(uid)];
      if (pay === undefined) return [];
      return pay.pays === "coin" ? [{ id: "bids_coin", name: `Carries ${pay.n} coin`, says: "Land on the other one first and leave this one up: he goes, and you get it.", n: pay.n }] : [{ id: "bids_card", name: "Carries a second card", says: "Land on the other one first and leave this one up: he goes, and you choose a second card after the fight." }];
    },
  },
  "a3-early": {
    says: (h) => "Play none of a Bailiff's kind of trick in a turn, and he does nothing.",
    rule: (h) => `All fight. One has come about grinds, one about hand tricks, one about flips, and one to come about spins: he takes ${dues(h)} health for each spin on the line that let him in. The first trick of his kind you play in a turn costs you ${dues(h)} health there and then. In a turn in which you play none, a Bailiff does nothing. In one in which you do, felling him is no help: his hook lands as he goes. If a landing fells him in such a turn your oldest debt goes with him, or he leaves ${NOTHING_FOR_HIM} coin if you owe nothing.`,
    more: (h) => `The first trick of his kind each turn costs you ${dues(h)} health. Fell him in a turn without one, and he takes your oldest debt with him.`,
    passes: "He's here for your debt, and hits you whatever you play.",
    name: "Nothing for him",
    thing: "shapes",
    sign: (h) => figure(null, [costs(dues(h))]),
    pays: [{ pays: "here", says: `your oldest debt let go, or ${NOTHING_FOR_HIM} coin` }],
    paysNow: ({ es }) => paysDebts(es, 1, NOTHING_FOR_HIM).pays,
    allFight: true,
    again: true,
    // Whoever has had his trick gets his hook in, though he falls to the same turn's landing.
    landCosts: (at, landing) => {
      const n = theirs(at.es).filter((uid) => landing.fells.includes(uid) && gaveHim(at, uid)).reduce((sum, uid) => sum + (wouldHit(at.es, uid as EnemyUid) ?? 0), 0);
      return n === 0 ? null : { n, hit: true, says: `You gave them their trick: the hook lands all the same, for ${n}.` };
    },
    // The first three leave her the spins; he has come about those.
    swings: ({ es, s }) => {
      const n = tricksOf(s).filter((c) => c.put.spin > 0).length * dues(isHard(es));
      return { n, noHit: true, says: n === 0 ? "" : `Who steps in has come about the spins you land: you lose ${n} health.` };
    },
    stills: ["bailiff_grind", "bailiff_hands", "bailiff_flip", "bailiff_spin"],
    turnStarts: (at) => {
      // Who has had his due this turn.
      at.now.on = [];
      for (const uid of active(at)) waits(at.es, uid);
    },
    joined: (at) => {
      for (const uid of theirs(at.es)) {
        if (!gaveHim(at, uid)) continue;
        wakes(at.es, uid);
        if (at.now.on.includes(uid)) continue;
        at.now.on = [...at.now.on, uid];
        placeCostsHer(at, dues(isHard(at.es)));
      }
    },
    does: (at, end) => {
      if (end.t !== "land") return null;
      const fallen = theirs(at.es).filter((uid) => !leftUp(at.es, end).includes(uid) && !gaveHim(at, uid));
      if (fallen.length === 0) return null;
      const { debts, pays, goes } = paysDebts(at.es, fallen.length, NOTHING_FOR_HIM);
      const coin = (fallen.length - debts) * NOTHING_FOR_HIM;
      const goes_ = debts === 0 ? "" : debts === 1 ? "your oldest debt goes" : `your ${numberWord(debts)} oldest debts go`;
      return { n: fallen.length, says: `Nothing for ${fallen.length === 1 ? "him" : `${numberWord(fallen.length)} of them`}: ${[goes_, coin === 0 ? "" : `${coin} coin`].filter((x) => x !== "").join(", and ")}.`, pays, goes };
    },
    did: ({ es, now }, _, did) => {
      now.n += did.n;
      const debt = debtOf(es);
      for (const owed of debt === null ? [] : debtsOwed(es).slice(0, did.n).map((d) => d.id)) letGo(es, debt!, owed, "a Bailiff with nothing to collect");
    },
    stands: (at, uid) => {
      const k = theirs(at.es).includes(uid) ? cameFor(at.es, uid) : null;
      if (k === null) return [];
      const { one, many } = KIND_WORD[k];
      // Until she plays one he shows no hit of his own, so what one would cost her stands here.
      const n = gaveHim(at, uid) || enemyByUid(at.es, uid as EnemyUid)?.justIn === true ? null : wouldHit(at.es, uid as EnemyUid);
      return [{ id: `came_${k}`, name: `Here about ${many}`, says: gaveHim(at, uid) ? `You've played one this turn, so he can hit.` : `Play no ${many} this turn, and he does nothing.${n === null ? "" : ` Play a ${one}: ${dues(isHard(at.es))} health, and he hits for ${n}.`}`, ...(n === null ? {} : { n }) }];
    },
    at: ({ now }) => Math.min(1, now.n / 3),
  },
  "a3-rewrite": {
    says: (h) => `Wipe out while both stand and you win. Landing with Grip costs ${heldOn(h)} health.`,
    still: ({ es }) => `Landing with any Grip left costs ${heldOn(isHard(es))} health.`,
    rule: (h) => `Once, while both of them stand: wipe out, by riding on into a hit you can't cover with Grip or any other way, and the fight is over there and then. They stop whatever moves: a landing with any Grip left costs you ${heldOn(h)} health, unless it wins the fight. Each Gunner who steps in shoots a card out of your next hand for every trick you landed that was of the same kind as the one before it.`,
    more: "You wipe out by riding on into a hit your Grip can't cover. A Gunner who steps in shoots a card out of your next hand for each trick like the one before it.",
    name: "Good as dead",
    thing: "curtain",
    sign: (h, at) => figure(at?.s.grip ?? null, [OVER, ...(at?.s.grip === 0 ? [] : [costs(heldOn(h))])]),
    alone: true,
    pays: [{ pays: "coin", n: 30 }],
    arrives: ({ s }) => cuts(alikes(s), "A Gunner shoots a card out of your next hand for every trick you land that is of the same kind as the one before it."),
    landCosts: ({ es, s }) => (s.grip === 0 ? null : { n: heldOn(isHard(es)), says: `Still holding on: you lose ${heldOn(isHard(es))} health.` }),
    falls: () => ({ n: 1, ends: true, says: "You lie still, and they go back into the wall: the fight is over." }),
    did: ({ es }) => walkOff(es),
  },
  "a3-lost": {
    priced: "hands",
    says: "Ride on with one of the first three left: he calls off the charge. You win.",
    rule: `While the first three are here: end your turn on a ride with exactly one of them left standing. With nobody charging beside him he looks round, sees that his war is long over, and takes the others home, those still to come too. Otherwise the next ones charge through their glass at you, and you lose ${GLASS} health for each of them as he steps in. Block doesn't stop that.`,
    more: `Nobody else comes then. Otherwise each one who steps in after them brings his glass down on you: ${GLASS} health, and Block doesn't stop it.`,
    passes: "He isn't out of the glass case, and doesn't count as the one left.",
    name: "His war is over",
    thing: "pane",
    sign: (_, at) => figure(at === null ? 2 : Math.max(0, theirs(at.es).length - 1), [OVER]),
    alone: true,
    pays: [{ pays: "coin", n: 30 }],
    allFight: true,
    does: ({ es }, end) => (end.t === "ride" && firstRoom(es) && theirs(es).length === 1 ? { n: 1, foe: theirs(es)[0]!, ends: true, says: "He looks round. His war is long over, and he takes the others home: the fight is over." } : null),
    did: ({ es }) => walkOff(es),
    swings: ({ es }) => ({ n: GLASS, noHit: true, says: `The next ones charge through their glass at you: you lose ${GLASS} health for each.` }),
    still: ({ es }) => toCome(es, `Each to come brings his glass down on you: ${GLASS} health.`),
    came: (at) => {
      if (!firstRoom(at.es)) lost(at);
    },
    note: ({ es }) => (theirs(es).length === 1 ? "one left" : null),
    worth: ({ es }) => (theirs(es).length === 1 ? 0.6 : 0),
  },
  "a3-famous": {
    ...(TWO_MORE ? { priced: "hands" as const } : {}),
    says: (h) => (tagged(h) ? "Beat your best landing at a plain fight, and one of its cards is Fixed." : `Beat your best landing at a plain fight. Until then landing costs ${steps(h)} health.`),
    rule: (h) => `Once in the fight, land for more than your biggest landing at any ordinary fight of this run. It pays a Fix, for one of the cards you did it with. ${tagged(h) ? "" : `It is twelve steps down: until you have, each landing costs you ${steps(h)} health, unless it wins the fight. `}Whoever steps in has seen it all before: in your next turn a trick of the same kind as the one before it scores nothing.`,
    more: (h) => (tagged(h) ? "It has to beat your biggest landing at any ordinary fight of this run." : "It has to beat your biggest landing at any ordinary fight, and Fixes one of the cards you did it with. A landing that wins the fight costs nothing."),
    name: "A new number",
    thing: "wall",
    sign: (h, at) => figure(at === null || at.now.n === 0 ? null : `>${number(at.now.n)}`, tagged(h) ? [] : [costs(steps(h))]),
    pays: [{ pays: "fix" }],
    allFight: true,
    arrives: seenBefore,
    opens: ({ s, now }) => void (now.n = s.record?.best ?? 0),
    landCosts: ({ es, now }, landing) => (!tagged(isHard(es)) && now.state === "open" && landing.deals <= now.n ? { n: steps(isHard(es)), says: `Twelve steps down: you lose ${steps(isHard(es))} health.` } : null),
    does: ({ es, s, now }, end) => {
      if (end.t !== "land" || end.landing.deals <= now.n) return null;
      const fixable = new Set(upgradable(es.game, es.run).map((c) => c.uid as number));
      const with_ = [...new Set(s.cards.map((c) => c.uid))].filter((uid) => fixable.has(uid));
      return { n: end.landing.deals, says: `${number(end.landing.deals)} goes up by your name.`, pays: [{ pays: "fix", ...(with_.length === 0 ? {} : { of: with_ }) }] };
    },
    // Which fight it was she did it at: by now it is a week old.
    note: ({ es, s, now }) => {
      const at = s.record?.at === undefined ? undefined : es.game.content.cases[s.record.at as keyof typeof es.game.content.cases]?.name;
      return now.n === 0 ? null : `${number(now.n)} to beat${at === undefined ? "" : `, from ${at}`}`;
    },
    at: () => 0,
  },
};

// Act 2's spots: what skating can do to each (spots.ts, spot-verbs.ts). The fights' numbers are Hard's, and Regular's
// where the foes' health sets them.

import type { CardId, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { actionId, enemyByUid } from "../../../../packages/core/src/index.ts";
import { letGo } from "../debt/fight.ts";
import { debtOf, debtsOwed } from "../state.ts";
import type { Kind, Landing, LineState, SpotPay } from "../types.ts";
import { KINDS, emptyBar } from "../types.ts";
import { takesHold } from "./arrives.ts";
import { cardLineOf, symbolsAt } from "./data.ts";
import { barLands } from "./bar.ts";
import { lastTrick } from "./effects.ts";
import { comesTo } from "./grows.ts";
import { lineEnemyOp } from "./foes.ts";
import { landingUntold } from "./landing.ts";
import { grabber } from "./ride.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import type { SpotAt, SpotEnd, SpotRow } from "./spot-verbs.ts";
import { HALF, NOBODY, OVER, SPARES, bad, costs, figure, goes, holdsMark, isHard, isLastLot, justIn, kindOf, leavesDown, lost, mark, moved, noTrick, onlyCome, paysDebts, placeCostsHer, placeHits, placeHitsHer, strikes, theirs, tricksOf, waits, walkOff } from "./spot-verbs.ts";

/** The Flyover's gap: from one lip to the other, by what a line lands for. */
const GAP = { hard: [90, 120], regular: [60, 80] } as const;
const gap = (hard: boolean): readonly [number, number] => (hard ? GAP.hard : GAP.regular);
/** How far a line goes: its points times the multiplier that stands on it, whatever put that up. What a part or a blessing adds to every landing after that is no part of it: a good one would put the far lip behind her for good. */
const goesFar = (l: Pick<Landing, "trickPoints" | "times" | "plainPoints">): number => Math.floor(l.trickPoints * l.times + l.plainPoints);
/** The same of the line as it stands. */
const farNow = ({ es, s }: SpotAt): number => (s.cards.length === 0 || theirs(es).length === 0 ? 0 : goesFar(landingUntold(es, s, theirs(es)[0]!)));
/** The health it costs her to come down on the far side, whoever falls to it. */
const drop = (hard: boolean): number => (hard ? 6 : 4);
/** The one on the far side of it, while there is anybody on hers. */
const across = ({ es, now }: SpotAt, uid: number): boolean => now.on.includes(uid) && theirs(es).some((x) => !now.on.includes(x));
/** The lamps over the gap: the last lights as she is over. */
const LAMPS = 7;

/**
 * How many tricks running at the end of the line, plain cards aside, are each worth more than the one before; and the longest
 * such run in it, once that is all four. Regression (2026-12-25): with 5, 8 and then 3 on the line the sign still said 2/4,
 * and three more were wanted.
 */
export function rising(s: LineState): number {
  let [run, best, last] = [0, 0, 0];
  for (const c of tricksOf(s)) {
    run = c.points > last ? run + 1 : 1;
    last = c.points;
    best = Math.max(best, run);
  }
  return best >= FLOATER ? best : run;
}
const FLOATER = 4;

/** The Crater's links: that many up, and nothing reaches her. */
const LINKS = 3;

/** The kind all the line's tricks are of, two or more of them, or null. */
function oneKind(s: LineState): Kind | null {
  const tricks = tricksOf(s);
  return tricks.length < 2 ? null : (KINDS.find((k) => tricks.every((c) => c.put[k] > 0 && KINDS.every((o) => o === k || c.put[o] === 0))) ?? null);
}
/** The Larder's shelves, in the order they come down (client/skin/cutouts/places.ts): her own last. */
const SHELVES = [3, 2, 0, 1] as const;

/** The Teeming's three holes, and a Crawler's two moves: a bite, and one that calls another up. */
const HOLES = 3;
const [CHEW, MORE_COME] = [actionId("crawler_0"), actionId("crawler_1")];

/** What the pot does each time so many cards are played. */
const LID = 8;
const GRAVY = { hard: 80, regular: 50, her: 12 } as const;
const gravy = (hard: boolean): number => (hard ? GRAVY.hard : GRAVY.regular);

/** The steps left of the stair. */
const STEPS = 6;
/** The Crawlers still up after an end of the turn. */
const upAfter = (at: SpotAt, end: SpotEnd): number[] => kindOf(at.es, "crawler").filter((uid) => !leavesDown(end, uid));

/** The pages of a Privateer's licence: the next one reads his first as he comes in. */
const PAGES = 2;
const reader = ({ es }: SpotAt): number | null => kindOf(es, "privateer")[0] ?? null;

/** What a card prints. */
const printsOn = (es: EncSim, card: CardId, tier: number) => {
  const def = es.game.content.cards[card];
  const d = def === undefined ? null : cardLineOf(es.game, def);
  return d === null ? emptyBar() : symbolsAt(d, tier);
};

/** Whether he has a page to read this turn: he has some left, and isn't just in. */
const readsOn = (at: SpotAt): boolean => at.now.n > 0 && reader(at) !== null && !justIn(at.es, reader(at)!);

/** He has so many turns still to read, and does nothing in this one while he has any. */
function reads(at: SpotAt, n: number): void {
  at.now.n = n;
  const him = reader(at);
  if (him !== null && n > 0) waits(at.es, him);
}

/** The Bought who does the tricks: the first of them. */
const front = ({ es }: SpotAt): number | null => kindOf(es, "bought")[0] ?? null;
/** Whether the line ends on a trick like the one he does, played this turn. */
const likeHis = ({ s, now }: SpotAt): boolean => now.on[0] !== undefined && s.tricksThisTurn > 0 && (lastTrick(s)?.put[KINDS[now.on[0]]!] ?? 0) > 0;
/** The one who comes last goes down to his own trick alone: a line that ends on anything else doesn't reach him. */
const onlyHis = (at: SpotAt, uid: number): boolean => at.now.on[0] !== undefined && uid === front(at) && lastLot(at) && !likeHis(at);
const lastLot = ({ es }: SpotAt): boolean => isLastLot(es);
const endsOnHis = (h: boolean): string => `End your turn on his kind of trick or lose ${letter(h)} health. Three times: he's out.`;
const LETTERS = 3;
/** The coin he leaves on his way out where she owes nothing. */
const HE_LEAVES = 40;

/** A Greedygut who has hold of her: the health a landing costs her with him on her jacket. */
export const heldAt = (hard: boolean): number => (hard ? 5 : 3);
/**
 * What a ride with the line as it is drags him for, half of what it would land on him for; the health he loses by it, and
 * what he bites her for: a tenth of that health, so never more than a tenth of what he has. Null with nobody's hand on her,
 * or nothing on the line to ride with.
 */
function drag({ es, s }: SpotAt): { readonly him: number; readonly n: number; readonly loses: number; readonly bite: number } | null {
  const him = s.cards.length > 0 ? grabber(es, s) : null, he = him === null ? null : enemyByUid(es, him);
  if (he === null) return null;
  const n = Math.floor(landingUntold(es, s, he.uid as number).deals / 2), loses = Math.min(he.hp, Math.max(0, n - he.block));
  return { him: he.uid as number, n, loses, bite: Math.floor(loses / BITES[isHard(es) ? "hard" : "regular"]) };
}
/** One bitten off her for so much of his health. */
const BITES = { hard: 10, regular: 20 } as const;

/**
 * Where a landing on the row of holes comes to a stop: the Crawler whose hole it is, or null for an empty one; undefined
 * where it runs past them all, or one of the gods' has stopped it. A Crawler it fells leaves an empty hole, which stops nothing
 * more of it. The last hole left stops anything.
 */
function stopsIn({ es, now }: SpotAt, { hurts, fells, deals, takes }: Landing): number | null | undefined {
  const up = theirs(es);
  const open = HOLES - now.n;
  const reached = [...fells.map(Number), ...Object.keys(hurts).map(Number)];
  const last = reached.at(-1);
  if (open === 1) return reached.find((uid) => up.includes(uid));
  if (last !== undefined && (Object.keys(hurts).length > 0 || deals <= takes || fells.length < es.enc.enemies.length)) return up.includes(last) ? last : undefined;
  return up.length < open ? null : undefined;
}

/** What each of those who come up out of an open hole bites for as it does. */
const nip = (hard: boolean): number => (hard ? 7 : 5);

/** The health it costs her, and no Block stops it: a landing without a licence; a page he reads her; a turn that doesn't end on his trick. */
const fine = (hard: boolean): number => (hard ? 4 : 3);
const page = (hard: boolean): number => (hard ? 5 : 3);
const letter = (hard: boolean): number => (hard ? 4 : 3);
/**
 * What of a landing on the pots comes down on her: a tenth of what each of them gets of it, and no more than ten. With
 * nobody else left to land on, a line that had grown past ten times her health could only kill her, and so could riding
 * on (`players`, 2026-12-23: 230 health at 63, 439 at 60).
 */
const onHer = (each: number): number => Math.min(10, Math.floor(each / 10));
/**
 * The pots stand and there is nobody for them to fall on. Regression (2026-12-24, somebody's whole evening): both Crawlers were
 * down before the pots, and the place went on promising half her landing on them.
 */
const nobodyInFront = (es: EncSim): boolean => theirs(es).every((uid) => kindOf(es, "brute").includes(uid));
/** The pots in the row: each of them gets half of what she lands on them. */
const POTS = { name: "the pots", share: 1 / 2 } as const;
/** A Greedygut at his dinner. */
const BIB_UP = actionId("brute_2");

/** How many her two longest kinds have, as they are counted. */
const longest = (es: EncSim, s: LineState): readonly [number, number] => {
  const bar = barLands(es, s);
  return KINDS.map((k) => bar[k]).sort((x, y) => y - x) as unknown as [number, number];
};
/** Whether her two longest kinds are level, two or more each. */
const LEVEL = 2;
function level(es: EncSim, s: LineState): boolean {
  const [a, b] = longest(es, s);
  return a === b && a >= LEVEL;
}

export const SPOTS2: Readonly<Record<string, SpotRow>> = {
  "a2-first-scouts": {
    says: (h) => `Landing costs ${heldAt(h)} health. Ride on: half your line hits him, and he bites you.`,
    rule: (h) => `A Greedygut has hold of you from the start. While he has, a landing costs you ${heldAt(h)} health, unless it wins the fight. Or ride on: you don't have to tear loose of him, and you keep the line. He takes half of what your line would have landed on him for. As you drag him he bites you for a ${h ? "tenth" : "twentieth"} of the health he loses by it, though it fells him, and Block doesn't stop the bite. If he still stands he does what he shows. The next one has hold of you as he steps in, and does nothing else that turn.`,
    more: (h) => `You needn't tear loose of him, and you keep the line. The bite is a ${h ? "tenth" : "twentieth"} of the health he loses and goes past Block, and then he does what he shows.`,
    name: "Drag him",
    thing: "furrow",
    sign: (h, at) => {
      const by = at === null ? null : drag(at);
      return figure(by === null ? null : by.bite, [by === null ? { does: "strikes", n: HALF, rides: true } : strikes(by.loses), costs(heldAt(h))], { bad: by !== null && by.bite > 0, rests: at !== null && grabber(at.es, at.s) === null });
    },
    pays: [],
    allFight: true,
    again: true,
    drags: true,
    does: (at, end) => {
      const by = end.t === "ride" ? drag(at) : null;
      if (by === null) return null;
      return { n: by.loses, foe: by.him, mark: strikes(by.loses), takes: { foe: by.him, n: by.n }, costs: by.bite, where: "from his bite", says: `You drag him along: he takes ${by.loses}${by.bite === 0 ? "" : `, and bites you for ${by.bite}`}.` };
    },
    // He bites before the drag is done with him.
    did: (at, _, did) => {
      placeCostsHer(at, did.costs!);
      placeHits(at.es, did.foe!, did.takes!.n);
    },
    landCosts: ({ es, s }) => (grabber(es, s) === null ? null : { n: heldAt(isHard(es)), says: `With him on your jacket: you lose ${heldAt(isHard(es))} health.` }),
    opens: ({ es, s }) => lineEnemyOp.apply(es, s, "grab", 1, theirs(es)[0] as EnemyUid),
    arrives: takesHold,
  },
  "a2-first-swarm": {
    says: "The hole your landing stops in caves in: no more come out of that one.",
    rule: (h) => `There are three holes. The one your landing stops in caves in, and the Crawler in it is gone, whatever it had left: nothing comes up there again. An empty hole stops a landing as well. One big enough to run past all of them shuts none, but the last hole left stops anything. Once those in front are gone, one more comes up out of each hole still open, and bites you for ${nip(h)} as it does. When all three are shut, the fight is over.`,
    more: (h) => `Run past them all and none caves in. Once the front ones are down each open hole lets one more out, who bites you for ${nip(h)}; shut all three and you win.`,
    name: "A hole caves in",
    thing: "holes",
    sign: (_, at) => figure(HOLES - (at?.now.n ?? 0), [OVER]),
    pays: [],
    place: true,
    does: (at, end) => {
      const him = end.t === "land" ? stopsIn(at, end.landing) : undefined;
      if (him === undefined) return null;
      const n = at.now.n + 1;
      const who = him === null ? {} : { foe: him, goes: [him] };
      return n < HOLES ? { n, step: true, ...who, says: `The hole it stops in caves in: ${numberWord(HOLES - n)} left.` } : { n, ends: true, ...who, says: "The last hole caves in: the fight is over." };
    },
    before: ({ es }, did) => onlyCome(es, HOLES - did.n),
    did: ({ es, now }, _, did) => {
      now.n = did.n;
      if (did.ends === true) walkOff(es);
      else for (const uid of did.goes ?? []) goes(es, uid);
    },
    // Nobody is called up where there is no hole left to come out of.
    shows: ({ es, now }, uid, picked) => (picked === MORE_COME && theirs(es).indexOf(uid) >= HOLES - now.n - theirs(es).length ? CHEW : picked),
    swings: ({ es }) => ({ n: nip(isHard(es)), says: `Each who comes up bites you for ${nip(isHard(es))}.` }),
    at: ({ now }) => now.n / HOLES,
    note: ({ now }) => (now.n === 0 ? null : `${numberWord(HOLES - now.n)} left`),
  },
  "a2-seal": {
    beside: true,
    says: (h) => `Landing costs ${fine(h)} health until you land on a Privateer without felling him.`,
    rule: (h) => `Without a licence each landing here costs you ${fine(h)} health, unless it wins the fight. Land on a Privateer and don't fell him, and you have his, and 15 coin: that landing costs nothing, nor does any after it. For the rest of this act no Privateer charges you for riding.`,
    more: "Then you have his licence and 15 coin, and landing is free from there on. For the rest of this act no Privateer charges you for riding.",
    name: "Take his licence",
    thing: "stamp",
    sign: (h) => figure(null, [costs(fine(h))]),
    pays: [{ pays: "coin", n: 15 }],
    allFight: true,
    does: ({ es }, end) => (end.t === "land" && kindOf(es, "privateer").includes(end.foe) && !end.landing.fells.includes(end.foe) ? { n: 1, foe: end.foe, says: "You have his licence." } : null),
    did: ({ s }) => mark(s, "licence"),
    landCosts: ({ es, s }, landing) => (holdsMark(s, "licence") > 0 || landing.trick !== undefined ? null : { n: fine(isHard(es)), says: `No licence: you lose ${fine(isHard(es))} health.` }),
  },
  "a2-bigger": {
    says: (h) => "He reads two turns, then hits twice a turn. Land on him and he starts over.",
    rule: (h) => `A Privateer has to read his licence out before he may hit you: two pages, one a turn, and each costs you ${page(h)} health. The next one reads you his first as he comes in. Then he hits twice every turn. Land on him and leave him standing, and he loses his place: no page that turn, and he starts again.`,
    more: (h) => `Each turn he reads costs you ${page(h)} health, but he can't hit you. Your landing has to leave him up: then he reads from the first page again.`,
    name: "He starts again",
    thing: "forms",
    sign: (h, at) => {
      const left = at === null ? PAGES : at.now.n;
      return left > 0 ? figure(left, [costs(page(h))]) : figure(null, [{ does: "harder", n: "\u00d72" }], { bad: true });
    },
    pays: [],
    place: true,
    opens: (at) => reads(at, PAGES),
    came: (at, uid) => {
      if (kindOf(at.es, "privateer").includes(uid)) at.now.n = PAGES;
    },
    turnStarts: (at) => {
      if (at.es.enc.turn > 1 && reader(at) !== null) reads(at, Math.max(0, at.now.n - 1));
    },
    does: (at, end) => (end.t === "land" && end.foe === reader(at) && !end.landing.fells.includes(end.foe) ? { n: PAGES, step: true, foe: end.foe, says: "He loses his place and starts again." } : null),
    did: ({ es, now }, _, did) => {
      waits(es, did.foe!);
      // The page he is on now is this turn's: the count starts from the next.
      now.n = did.n + 1;
    },
    // A page is charged for as it is read: to a landing that lets him read on, and to a ride.
    landCosts: (at, landing) => (!readsOn(at) || landing.trick !== undefined || (landing.fells as readonly number[]).includes(reader(at)!) ? null : { n: page(isHard(at.es)), says: `He reads on: you lose ${page(isHard(at.es))} health.` }),
    ended: (at, end) => {
      if (end.t === "ride" && readsOn(at)) placeCostsHer(at, page(isHard(at.es)));
    },
    // The next one reads as he walks in, so the room is never left for nothing.
    swings: ({ es }) => ({ n: page(isHard(es)), noHit: true, says: `The next one reads you a page as he comes in: you lose ${page(isHard(es))} health.` }),
    attack: (at, uid, as) => (uid === reader(at) && at.now.n === 0 ? { ...as, times: as.times * 2 } : null),
    stands: (at, uid) => (uid !== reader(at) ? [] : at.now.n > 0 ? [{ id: "reading", name: "Reading it out", says: `He hits nobody for ${at.now.n === 1 ? "this turn" : `${numberWord(at.now.n)} turns`}, and each page costs you ${page(isHard(at.es))} health. Land on him and he starts again.`, n: at.now.n }] : [{ id: "read_out", name: "All read out", says: "He hits twice. Land on him and he starts again." }]),
    at: (at) => (reader(at) === null ? 0 : 1 - Math.min(1, at.now.n / PAGES)),
  },
  "a2-bowl": {
    says: "Until you land, each ride makes hits a third weaker and your prize bigger.",
    rule: "Each ride with a line up, before your first landing here, lifts you a link: while you are up there each hit on you is a third less, two links two thirds, and at three nothing reaches you. Your first landing pays for the links. One: a card you are offered after the fight is already Fixed. Two: a part. Three: both. None: nothing.",
    more: "Ride with a line up. Your first landing pays: for one ride a card already Fixed, for two a part, for three both.",
    name: "Down from the top",
    thing: "chains",
    sign: (_, at) => figure(`${Math.min(at?.s.ridden ?? 0, LINKS)}/${LINKS}`, [SPARES]),
    pays: [{ pays: "fixed" }, { pays: "part" }],
    does: ({ s }, end) => {
      if (end.t === "ride") return s.cards.length === 0 || s.ridden >= 3 ? null : { n: s.ridden + 1, step: true, name: "Further up", says: ["Land next, and a card comes Fixed.", "Land next, and there is a part.", "Land next for a part and a card that comes Fixed."][s.ridden]! };
      if (end.t !== "land" || s.ridden === 0) return null;
      const pays: SpotPay[] = [...(s.ridden === 2 ? [] : [{ pays: "fixed" } as const]), ...(s.ridden >= 2 ? [{ pays: "part" } as const] : [])];
      return { n: s.ridden, pays, says: s.ridden === 1 ? "One ride up: a card comes Fixed." : s.ridden === 2 ? "Two rides up: a part." : "Three rides up: a part, and a card comes Fixed." };
    },
    ended: (at, end) => {
      if (end.t === "land") lost(at);
    },
    attack: ({ es, s }, uid, as) => {
      const him = enemyByUid(es, uid as EnemyUid);
      return him === null || s.ridden === 0 ? null : { ...as, amount: as.amount - Math.round((comesTo(es, him, as.amount) * Math.min(LINKS, s.ridden)) / LINKS) };
    },
    at: ({ s }) => Math.min(1, s.ridden / LINKS),
    rests: () => 0,
    note: ({ s }) => (s.ridden === 0 ? null : `${numberWord(s.ridden)} up`),
    worth: ({ s }) => (s.ridden === 0 ? 0 : s.ridden === 1 ? 0.2 : 0.8),
  },
  "a2-air": {
    beside: true,
    says: "While both stand, land four tricks in a row, each worth more: nobody comes.",
    rule: "Once, while both of them stand: land a line with four tricks running, each worth more points than the one before it. Plain cards don't count. It pays you 25 coin, and the next one stays up there with him.",
    more: "One worth no more points than the last starts the count again. Plain cards between them don't count.",
    name: "Four up",
    thing: "floater",
    sign: (_, at) => figure(`${at === null ? 0 : Math.min(rising(at.s), FLOATER)}/${FLOATER}`, [NOBODY]),
    skips: (at, card) => {
      const last = tricksOf(at.s).at(-1);
      return noTrick(at, card) ?? (last === undefined || card.points > last.points || rising(at.s) >= FLOATER ? null : `It's worth ${card.points}, no more than your last trick's ${last.points}: the count starts again.`);
    },
    alone: true,
    pays: [{ pays: "coin", n: 25 }],
    does: ({ s }, end) => (end.t === "land" && rising(s) >= FLOATER ? { n: rising(s), says: "Four up, and you reach him: nobody else comes." } : null),
    at: ({ s }) => Math.min(1, rising(s) / FLOATER),
    note: ({ s }) => (rising(s) < 2 ? null : `${numberWord(rising(s))} running`),
    worth: ({ s }) => (s.ridden === 0 ? 0 : (0.25 * Math.min(FLOATER, rising(s))) / FLOATER),
  },
  "a2-debt": {
    beside: true,
    says: endsOnHis,
    now: (at) => ({ says: lastLot(at) && front(at) !== null ? `Only a landing that ends on his kind of trick hits him. Else ${letter(isHard(at.es))} health.` : endsOnHis(isHard(at.es)) }),
    rule: (h) => `The first of them does a trick each turn, of a kind you have in your hand. Play one like it last, and he does nothing that turn. End your turn on anything else and it costs you ${letter(h)} health, unless it wins the fight. The third time you match him he is out of the fight, and your oldest debt goes with him. If you owe nothing, he leaves ${HE_LEAVES} coin. The one who comes last goes down to nothing else: no landing reaches him but one that ends on his trick.`,
    more: `End on it and he does nothing that turn. The third time your oldest debt goes with him, or he leaves ${HE_LEAVES} coin if you owe nothing.`,
    name: "Same as his",
    thing: "letters",
    sign: (h, at) => {
      const k = at?.now.on[0];
      return figure(`${at?.now.n ?? 0}/${LETTERS}`, [SPARES, ...(at !== null && likeHis(at) ? [] : [costs(letter(h))])], k === undefined ? {} : { kind: KINDS[k]! });
    },
    pays: [{ pays: "here", says: `your oldest debt goes with him, or ${HE_LEAVES} coin` }],
    paysNow: ({ es }) => paysDebts(es, 1, HE_LEAVES).pays,
    allFight: true,
    drawn: (at) => {
      const { es, now } = at;
      const hand = es.enc.piles.hand.map((h) => es.run.deck[h.uid]!);
      const has = KINDS.map((_, i) => i).filter((i) => hand.some((c) => (printsOn(es, c.card, c.tier)[KINDS[i]!] ?? 0) > 0));
      const last = now.on[0] ?? -1;
      const next = has.find((i) => i > last) ?? has[0];
      now.on = next === undefined ? [] : [next];
    },
    does: (at, end) => {
      const { es, now } = at;
      const him = front(at);
      if (him === null || !likeHis(at)) return null;
      if (end.t !== "ride" && end.landing.fells.includes(him)) return null;
      const n = now.n + 1;
      if (n < LETTERS) return { n, step: true, foe: him, says: `Same as his: he does nothing, and that's ${numberWord(n)} of three.` };
      const paid = paysDebts(es, 1, HE_LEAVES);
      return { n, foe: him, goes: [him, ...paid.goes], name: "He's out", says: paid.debts > 0 ? "That's three: he's out, and your oldest debt goes with him." : "That's three: he's out.", pays: paid.pays };
    },
    did: ({ es, now }, _, did) => {
      now.n = did.n;
      if (did.step === true) return void waits(es, did.foe!);
      const oldest = debtsOwed(es)[0];
      const debt = debtOf(es);
      if (oldest !== undefined && debt !== null) letGo(es, debt, oldest.id, "a game of tricks");
      goes(es, did.foe!);
    },
    // A landing that ends on his kind and fells him scores nothing off him, and it was his kind: it costs nothing.
    landCosts: (at, landing) => (at.now.on[0] === undefined || front(at) === null || landing.trick !== undefined || likeHis(at) ? null : { n: letter(isHard(at.es)), says: `Not his trick: you lose ${letter(isHard(at.es))} health.` }),
    ended: (at, end) => {
      if (end.t === "ride" && at.now.on[0] !== undefined && front(at) !== null) placeCostsHer(at, letter(isHard(at.es)));
    },
    stands: (at, uid) => {
      const k = at.now.on[0];
      if (uid !== front(at) || k === undefined) return [];
      const one = KIND_WORD[KINDS[k]!].one;
      const only = onlyHis(at, uid) ? [{ id: "his_only", name: "His own trick", says: `No landing reaches him but one that ends on a ${one}.` }] : [];
      return [...only, { id: `his_${KINDS[k]!}`, name: `He does a ${one}`, says: `Play a ${one} last this turn, and he does nothing.` }];
    },
    out: onlyHis,
    outSays: ({ now }) => `Only a landing that ends on a ${KIND_WORD[KINDS[now.on[0]!]!].one} reaches him.`,
    at: ({ now }) => now.n / LETTERS,
    note: ({ now }) => (now.n === 0 ? null : `${numberWord(now.n)} of three`),
    worth: ({ now }) => now.n / LETTERS / 2,
  },
  "a2-gravy": {
    beside: true,
    says: (h) => `Every eighth card you play hits each of them for ${gravy(h)} and you for ${GRAVY.her}.`,
    rule: (h) => `Each eighth card you play here, counted over the turns, boils the pot over at once: ${gravy(h)} to each of them, and ${GRAVY.her} to you, which Block stops.`,
    more: "It counts on from one turn to the next. Block stops what hits you.",
    passes: "The pot doesn't hit him.",
    name: "Over it boils",
    thing: "lid",
    sign: (h, at) => figure(`${at?.now.n ?? 0}/${LID}`, [strikes(gravy(h)), costs(GRAVY.her)], { awake: at?.now.n === LID - 1 }),
    pays: [],
    place: true,
    played: ({ es, now }) => {
      now.n += 1;
      if (now.n < LID) return;
      now.n = 0;
      moved(es, 0, 1, () => "The pot boils over.");
      for (const uid of theirs(es)) placeHits(es, uid, gravy(isHard(es)));
      placeHitsHer(es, GRAVY.her);
    },
    at: ({ now }) => now.n / (LID * 2),
    note: ({ now }) => `${numberWord(now.n)} of ${numberWord(LID)}`,
  },
  "a2-fees": {
    beside: true,
    says: "End a turn with your two biggest kinds equal, and no Privateer hits you.",
    rule: "All fight: when your turn ends with your two longest kinds the same length, two or more of each, neither Privateer hits you or charges you that turn. The first time, it pays you 25 coin.",
    more: "Two or more of each, and no Privateer charges you that turn either. The first time pays 25 coin.",
    name: "Down the middle",
    thing: "poles",
    sign: (_, at) => {
      const [a, b] = at === null ? [0, 0] : longest(at.es, at.s);
      return figure(a < LEVEL ? `=${LEVEL}` : a === b ? null : a - b, [SPARES]);
    },
    pays: [{ pays: "coin", n: 25 }],
    paysNow: ({ now }) => (now.n === 0 ? [{ pays: "coin", n: 25 }] : []),
    allFight: true,
    again: true,
    does: (at, end) => {
      const left = kindOf(at.es, "privateer").filter((uid) => !leavesDown(end, uid));
      if (!level(at.es, at.s) || left.length === 0) return null;
      return { n: at.now.n + 1, says: "Level: no Privateer touches you.", ...(at.now.n === 0 ? {} : { pays: [] }) };
    },
    did: ({ es, now }, _, did) => {
      now.n = did.n;
      for (const uid of kindOf(es, "privateer")) waits(es, uid);
    },
  },
  "a2-larder": {
    beside: true,
    says: "While both stand, land tricks all of one kind: he eats and doesn't hit you.",
    rule: "While both of them stand and there are shelves up, four of them: land two tricks or more, all of one kind. Plain cards don't count. A shelf comes down on the one you land on, with 20 coin on it for you, and he does nothing that turn but eat.",
    more: "Two tricks or more; plain cards don't count. A shelf comes down on the one you land on, with 20 coin on it for you.",
    name: "Down it comes",
    thing: "shelves",
    // The tricks on the line, of the two it takes; it stays short, in red, while they are not all of one kind.
    sign: (_, at) => {
      const n = at === null ? 0 : tricksOf(at.s).length, mixed = n > 1 && oneKind(at!.s) === null;
      return figure(`${mixed ? 1 : Math.min(n, 2)}/2`, [SPARES], { bad: mixed });
    },
    skips: noTrick,
    pays: [{ pays: "coin", n: 20 }],
    again: true,
    does: ({ s, now }, end) => {
      const k = end.t === "land" ? oneKind(s) : null, shelf = SHELVES[now.on.length];
      if (k === null || shelf === undefined) return null;
      const eats = end.t === "land" && !leavesDown(end, end.foe);
      return { n: shelf, says: `All ${KIND_WORD[k].many}: a shelf comes down${eats ? ", and he stops to eat" : ""}.` };
    },
    did: ({ es, now }, end, did) => {
      if (end.t === "land") waits(es, end.foe);
      now.on = [...now.on, did.n];
      if (now.on.length === SHELVES.length) now.state = "done";
    },
    at: ({ now }) => now.on.length / SHELVES.length,
    // One comes down, and the others stay up: as it is told, this one is not counted yet (seen on film, 2026-12-31: all four fell, and three were back).
    rests: ({ now }) => (now.on.length + 1) / SHELVES.length,
  },
  "a2-rubble": {
    says: "Each Crawler you leave up eats a step and doesn't bite. Six eaten: you win.",
    rule: "All fight, while the Attendant stands: no landing reaches him past a Crawler, nor runs on to him from one. Each Crawler still up when your turn ends eats a step and doesn't bite. When all six are gone the fight is over, and his rope is yours.",
    more: "No landing reaches the Attendant past a Crawler. When all six steps are eaten you have his rope too.",
    name: "Let them eat",
    thing: "steps",
    sign: (_, at) => figure(STEPS - (at?.now.n ?? 0), [OVER]),
    pays: [{ pays: "part", part: "velvet_rope" }],
    allFight: true,
    stills: ["crawler"],
    stillSays: "Left up, it eats a step and doesn't bite.",
    does: (at, end) => {
      const him = kindOf(at.es, "crater_attendant")[0];
      const eat = upAfter(at, end).length;
      if (eat === 0 || him === undefined || leavesDown(end, him)) return null;
      const n = Math.min(STEPS, at.now.n + eat);
      return n < STEPS ? { n, step: true, says: `They eat ${eat === 1 ? "a step" : `${numberWord(eat)} steps`}: ${numberWord(STEPS - n)} left.` } : { n, ends: true, name: "The last step", says: "The last step is gone: the fight is over." };
    },
    did: ({ es, now }, _, did) => {
      now.n = did.n;
      if (did.ends === true) walkOff(es);
      else for (const uid of kindOf(es, "crawler")) waits(es, uid);
    },
    out: ({ es }, uid) => kindOf(es, "crawler").length > 0 && kindOf(es, "crater_attendant").includes(uid),
    stands: ({ es }, uid) => (kindOf(es, "crawler").length > 0 && kindOf(es, "crater_attendant").includes(uid) ? [{ id: "at_back", name: "At the back", says: "No landing reaches him while a Crawler stands." }] : []),
    gone: (at, uid) => {
      if (enemyByUid(at.es, uid as EnemyUid) === null && kindOf(at.es, "crater_attendant").length === 0) lost(at);
    },
    at: ({ now }) => now.n / STEPS,
    note: ({ now }) => (now.n === 0 ? null : `${numberWord(STEPS - now.n)} left`),
    worth: ({ now }) => (now.n / STEPS) * 0.6,
  },
  "a2-trench": {
    beside: true,
    says: "Ride on two turns in a row and you get away: the fight is won.",
    rule: "Ride on two turns running with a line up, and the fight is over before they act. Nobody else comes.",
    more: "Have a line up both times. It ends before they act, and nobody else comes.",
    name: "Out of the far end",
    thing: "daylight",
    sign: (_, at) => figure((at?.s.ridden ?? 0) > 0 ? 1 : 2, [OVER]),
    pays: [{ pays: "card" }],
    allFight: true,
    does: ({ s }, end) => (end.t === "ride" && s.cards.length > 0 && s.ridden > 0 ? { n: 2, says: "You're away: the fight is over." } : null),
    did: ({ es }) => walkOff(es),
    at: ({ s }) => (s.ridden > 0 ? 0.5 : 0),
    note: ({ s }) => (s.ridden > 0 ? "one more ride" : null),
    worth: ({ s }) => (s.ridden > 0 ? 0.5 : 0),
  },
  "a2-pots": {
    says: "You can't reach him till you land on the pots. They fall on the Crawlers.",
    rule: "While the pots stand a Greedygut eats and does nothing else, and no landing reaches him, nor runs on to him from a Crawler. Land on them, once: whoever stands in front of them takes half the landing, a tenth of that comes off your health, ten at most, and there is nothing left for him to hide behind.",
    more: "Till then he only eats. Whoever is in front takes half your landing, and you lose a tenth of that, ten at most.",
    name: "Over go the pots",
    thing: "pots",
    sign: (_, at) => {
      const each = at === null || at.s.cards.length === 0 ? 0 : landingUntold(at.es, at.s, null, POTS).deals;
      const on = at !== null && nobodyInFront(at.es) ? [strikes(0)] : null;
      return figure(null, each === 0 ? [...(on ?? [{ does: "strikes" as const, n: HALF }]), { does: "costs" }] : [...(on ?? [strikes(each)]), ...(onHer(each) === 0 ? [] : [costs(onHer(each))])]);
    },
    allFight: true,
    pays: [{ pays: "tip" }],
    target: POTS,
    does: (_, end) => (end.t === "thing" ? { n: end.landing.deals, says: `Over go the pots: ${onHer(end.landing.deals) === 0 ? "" : `you lose ${onHer(end.landing.deals)} health, and `}he's in the open.` } : null),
    // Before they come down on the rest: a landing that ends it there is under them too.
    before: ({ es, s }, did) => placeCostsHer({ es, s }, onHer(did.n)),
    shows: ({ es }, uid, picked) => (kindOf(es, "brute").includes(uid) ? BIB_UP : picked),
    out: ({ es }, uid) => kindOf(es, "brute").includes(uid),
    stands: ({ es }, uid) => (kindOf(es, "brute").includes(uid) ? [{ id: "behind_pots", name: "Behind the pots", says: "No landing reaches him while the pots stand." }] : []),
  },
  "a2-gap": {
    says: (h) => `Before more come, land ${gap(h)[0]} to ${gap(h)[1]} to cross to the last one. Costs ${drop(h)} health.`,
    rule: (h) => `The last of the three stands on the far side: no landing reaches him while another of them is up. Land a line worth ${gap(h)[0]} to ${gap(h)[1]}, its points times its multiplier, before the next two come, and you are over: it's a long way down and costs you ${drop(h)} health, but there are 30 coin there, he can be reached, and those two stay on their side. More is too far. What your parts and blessings add to the landing after that isn't counted.`,
    more: "It goes by points times multiplier as they stand on the line. The next two stay away then, you find 30 coin, and a landing reaches him.",
    name: "Over the gap",
    thing: "gap",
    sign: (h, at) => {
      const [from, to] = gap(h);
      return figure(`${from}\u2013${to}`, [NOBODY, costs(drop(h))], { bad: at !== null && farNow(at) > to });
    },
    alone: true,
    pays: [{ pays: "coin", n: 30 }],
    allFight: true,
    opens: ({ es, now }) => void (now.on = theirs(es).slice(-1)),
    came: (at) => {
      if (at.es.enc.waves.every((w) => w.came > 0)) lost(at);
    },
    out: (at, uid) => across(at, uid),
    stands: (at, uid) => (across(at, uid) ? [{ id: "across", name: "Across the gap", says: "No landing reaches him while another of them is up, or until you are over." }] : []),
    does: ({ es }, end) => {
      const [from, to] = gap(isHard(es));
      const far = end.t === "land" ? goesFar(end.landing) : 0;
      return far >= from && far <= to ? { n: far, says: `Over the gap: you lose ${drop(isHard(es))} health, and nobody else comes.` } : null;
    },
    before: ({ es, s }) => placeCostsHer({ es, s }, drop(isHard(es))),
    chalked: ({ es }) => gap(isHard(es)),
    note: (at) => {
      const far = farNow(at);
      return far === 0 ? null : far > gap(isHard(at.es))[1] ? bad(`${far} now: too far`) : `${far} now`;
    },
    at: (at) => {
      const [far, [, to]] = [farNow(at), gap(isHard(at.es))];
      return at.now.state === "gone" || far > to ? 0 : Math.min((LAMPS - 1) / LAMPS, far / to);
    },
  },
};

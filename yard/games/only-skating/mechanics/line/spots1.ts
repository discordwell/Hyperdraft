// Act 1's spots, and the three of the undercity: what skating can do to each (spots.ts, spot-verbs.ts). The fights'
// numbers are Hard's, and Regular's where the foes' health sets them.

import type { CardUid, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { actionId, emitMech, enemyByUid, toExhausted } from "../../../../packages/core/src/index.ts";
import type { FoeKey } from "../../content/keys.ts";
import { lineRunOf } from "../state.ts";
import type { Bar, Kind, LineState, SpotDid } from "../types.ts";
import { KINDS, LINE } from "../types.ts";
import { cardName } from "./card-name.ts";
import { FOE_EV, foeName } from "./foes.ts";
import { KIND_WORD, NTH, numberWord } from "./say.ts";
import type { SpotAt, SpotEnd, SpotRow } from "./spot-verbs.ts";
import { OVER, SPARES, bad, costs, figure, gateOf, goes, isDoing, isHard, kindOf, leavesDown, lost, mark, moved, noTrick, placeHits, placeHitsHer, strikes, theirs, tricksOf, waits, wakes, walkOff, wordsOnly } from "./spot-verbs.ts";
import { GOLDER, inAPile } from "./effects.ts";

/** A landing's number of tricks, or null for a ride. */
const landed = (s: LineState, end: SpotEnd): number | null => (end.t === "ride" ? null : tricksOf(s).length);
/** Whom an end of the turn leaves standing, of one kind, left to right. */
const leftOf = (es: EncSim, k: FoeKey, end: SpotEnd): number[] => kindOf(es, k).filter((uid) => !leavesDown(end, uid));
const NONE: Bar = { spin: 0, grind: 0, hands: 0, flip: 0 };

/** The kind there is most of, the first of the kinds where two are level; null where there is none. */
const mostOf = (b: Bar): Kind | null => {
  const best = [...KINDS].sort((x, y) => b[y] - b[x])[0]!;
  return b[best] > 0 ? best : null;
};

/** So many of the Sergeant's men left standing go home as he falls: none, and there is nothing in it. */
const homes = (n: number, hard: boolean): SpotDid | null => (n === 0 ? null : { n, ends: true, name: `${n} ${n === 1 ? "goes" : "go"} home`, pays: [{ pays: "here", says: `${n * gateOf(hard)} health off whoever waits at the gate`, later: true }], says: `${n === 1 ? "His last man goes" : `His ${numberWord(n)} men go`} home, and it's over.` });

/** The three landings of the stair by night: so many flights up, the last for so much. */
const FLIGHTS = 3;
const climbed = (now: SpotAt["now"], n: number, deals: number): void => void ((now.n = n), (now.on = [deals]));

/** The barrow, heaped with wheels, where there is an energy left to kick it with and a Wright to run after it. */
const kicked = (es: EncSim, him: number | undefined): SpotDid | null => (es.enc.player.energy < 1 || him === undefined ? null : { n: 1, foe: him, later: true, says: "The front Wright runs after the barrow." });

/** A bell on whoever stands under it, the tram on all of them, a stopper on the one in front. */
const BELL = { hard: 18, regular: 12 } as const;
const BELLS = 3;
const TRAM = { hard: 25, regular: 16 } as const;
const STOPPER = { hard: 12, regular: 8 } as const;
const by = (n: { readonly hard: number; readonly regular: number }) => (hard: boolean): number => (hard ? n.hard : n.regular);
const [bell, tram, stopper] = [by(BELL), by(TRAM), by(STOPPER)];
const stoppered = (trick: string, hard: boolean): string => `Your first ${trick} scores nothing: it hits the front one for ${stopper(hard)} instead.`;

/** What the front Wright does with her trick as the turn ends, where he is among those `up`: takes it, and the turn after he blesses it. */
function blesses({ es, now }: SpotAt, up: readonly number[]): SpotDid | null {
  const [uid, taken] = now.on;
  if (uid === undefined || !up.includes(now.n)) return null;
  const name = cardName(es, uid);
  if (taken === undefined) return { n: now.n, step: true, later: true, name: "He takes it", says: `He takes ${name} to bless.` };
  const fixed = es.run.deck[uid as CardUid]!.tier > 0;
  return fixed ? { n: now.n, later: true, says: `He blesses ${name}: ${GOLDER} points better for good.`, pays: [] } : { n: now.n, later: true, says: `He blesses ${name}: it's Fixed.`, pays: [{ pays: "fix", of: [uid] }] };
}

/** The most a landing on the knight may deal and still be a tap. */
const TAP = 12;

/** The knight's Hammer, and an Attendant's polish, by their places among their moves (content/act1.ts). */
const HAMMER = actionId("knight_1");
const POLISH = actionId("attendant_0");
/** A Wright's two hits: the one that takes a trick, and the plain one. */
const [SEIZE, GRAB] = [actionId("wright_0"), actionId("wright_3")];

/** Whether this is a turn the bell rings, or the tram comes: every second one. */
const second = ({ es }: SpotAt): boolean => es.enc.turn % 2 === 0;

/** The man under a bell: they came in under them from left to right, and nobody takes a place that is empty. */
const under = (es: EncSim, n: number): number | null => theirs(es).find((uid) => uid === n) ?? null;

/** The last trick she has played this turn that is hers to keep. */
const hers = (es: EncSim, uid: number): boolean => es.run.deck[uid as CardUid]?.lifetime === "run";

/** How many tricks her line has, the kind it starts with, and whether it ends with the same: of a first trick of two kinds the one the last has too. */
const onAndOff = (s: LineState | undefined): { readonly n: number; readonly on: Kind | undefined; readonly same: boolean } => {
  const tricks = s === undefined ? [] : tricksOf(s), first = KINDS.filter((k) => (tricks[0]?.put[k] ?? 0) > 0), both = first.find((k) => tricks.at(-1)!.put[k] > 0);
  return { n: tricks.length, on: both ?? first[0], same: both !== undefined };
};

export const SPOTS1: Readonly<Record<string, SpotRow>> = {
  "a1-first-boots": {
    says: "On your first ride the back two trip on the stairs and don't hit you.",
    rule: "Once, while two or more of them stand: ride on, and everybody behind the front one trips on the stairs and loses the move he shows. The front one still hits you, and they still close in.",
    more: "It works once, while two or more of them stand: they lose the move they show. The front one still hits you, and they still close in.",
    passes: "He doesn't trip on the stairs: he hits you when you ride on.",
    name: "Down the stairs",
    thing: "helmets",
    sign: (_, at) => figure(at === null ? 2 : null, [SPARES]),
    pays: [],
    allFight: true,
    does: ({ es }, end) => {
      const n = theirs(es).length - 1;
      return end.t === "ride" && n > 0 ? { n, says: n === 1 ? "The back one trips on the stairs." : `The back ${numberWord(n)} trip on the stairs.` } : null;
    },
    did: ({ es }) => theirs(es).slice(1).forEach((uid) => waits(es, uid)),
    gone: (at) => {
      if (theirs(at.es).length < 2) lost(at);
    },
  },
  "a1-first-shrine": {
    says: "Keep 1 energy and a Wright runs after the barrow instead of hitting you.",
    rule: "Every turn: end it with an energy left, and she kicks the barrow with it. The front Wright runs after it and loses the move he shows. He brings it back up.",
    more: "It's the front Wright, and he loses the move he shows. He brings the barrow back up, so it works every turn.",
    name: "Kick the barrow",
    thing: "pram",
    sign: (_, at) => figure(at === null ? 1 : null, [SPARES]),
    pays: [],
    allFight: true,
    again: true,
    does: ({ es }, end) => kicked(es, leftOf(es, "wright", end)[0]),
    turnEnds: ({ es }) => kicked(es, kindOf(es, "wright")[0]),
    did: ({ es }, _, did) => void waits(es, did.foe!),
  },
  "a1-first-bell": {
    says: "Every second turn the bell rings: the Sisters kneel and don't hit you.",
    rule: "On turns 2, 4, 6 and so on the bell rings, and no Sister does anything that turn. If you ride they still close in.",
    more: "It rings on turns 2, 4, 6 and so on. If you ride they still close in.",
    name: "They kneel",
    thing: "bell",
    sign: (_, at) => (at !== null && second(at) ? figure(null, [SPARES], { awake: true }) : figure(1, [SPARES])),
    pays: [],
    place: true,
    stills: ["sister"],
    turnStarts: (at) => {
      if (!second(at)) return;
      moved(at.es, 1, 1, () => "The bell rings, and the Sisters kneel.", undefined, "bell");
      for (const uid of kindOf(at.es, "sister")) waits(at.es, uid);
    },
    note: (at) => (second(at) ? "they kneel now" : "next turn"),
  },
  "a1-sacks": {
    says: (hard) => `Fell the Sergeant and you win: each man still up costs the boss ${gateOf(hard)} health.`,
    rule: (hard) => `All fight: when the Sergeant falls, every Trooper still up goes home and the fight is over. Each who does takes ${gateOf(hard)} health off whoever waits at the gate, before you get there.`,
    more: (hard) => `Each man who goes home takes ${gateOf(hard)} health off whoever waits at the gate.`,
    name: "They go home",
    thing: "doors",
    sign: (h, at) => {
      const men = at === null ? 2 : kindOf(at.es, "trooper").length;
      return figure(at === null ? men : null, [OVER, wordsOnly({ does: "gate", n: `\u2212${men * gateOf(h)}` })]);
    },
    pays: [{ pays: "here", says: "health off whoever waits at the gate" }],
    allFight: true,
    does: ({ es }, end) => {
      const him = kindOf(es, "sergeant")[0];
      return him === undefined || end.t === "ride" || !end.landing.fells.includes(him) ? null : homes(leftOf(es, "trooper", end).length, isHard(es));
    },
    did: ({ es, s }, _, did) => {
      mark(s, "home", did.n);
      walkOff(es);
    },
    gone: (at, uid) => {
      const { es } = at;
      const men = kindOf(es, "trooper").filter((x) => x !== uid).length;
      if (men === 0) lost(at);
      return kindOf(es, "sergeant").some((x) => x !== uid) ? null : homes(men, isHard(es));
    },
  },
  "a1-pilgrims": {
    says: "While both stand, land exactly one trick. Plain cards don't count.",
    rule: "Once, while both of them stand: land a line with exactly one trick in it, and as many plain cards as you like.",
    more: "It pays once, and as many plain cards as you like may be in the line.",
    name: "The whole stair",
    thing: "steps",
    // Regression (2026-12-25): it said =1 whatever lay in the line.
    sign: (_, at) => {
      const n = at === null ? 0 : tricksOf(at.s).length;
      return figure(`${n}/1`, [], { bad: n > 1 });
    },
    skips: noTrick,
    pays: [{ pays: "card" }],
    does: ({ s }, end) => (landed(s, end) === 1 ? { n: 1, says: "The whole stair in one trick." } : null),
  },
  "a1-knees": {
    says: "Land three times, each landing bigger than the one before it.",
    rule: "While one of them stands: land three times, and each time for more than the last. One that isn't more is the first again. You can ride in between.",
    more: "Do it while one of them stands, and ride in between if you like. A landing that isn't bigger is the first again.",
    name: "The top step",
    thing: "flight",
    sign: (_, at) => figure(at === null || at.now.n === 0 ? `0/${FLIGHTS}` : `>${at.now.on[0]!}`),
    pays: [{ pays: "throw" }],
    allFight: true,
    does: ({ now }, end) => {
      if (end.t === "ride" || now.n === 0 || end.landing.deals <= now.on[0]!) return null;
      const n = now.n + 1;
      return n < FLIGHTS ? { n, step: true, name: "Up a flight", says: `Bigger than the last: that's ${numberWord(n)} of ${numberWord(FLIGHTS)}.` } : { n, says: "Three, each bigger than the last." };
    },
    did: ({ now }, end, did) => {
      if ("landing" in end) climbed(now, did.n, end.landing.deals);
    },
    ended: (at, end) => {
      if (end.t === "ride" || end.landing.deals <= 0) return;
      climbed(at.now, 1, end.landing.deals);
      moved(at.es, 1, 1 / FLIGHTS, () => "The first flight.");
    },
    at: ({ now }) => now.n / FLIGHTS,
    note: ({ now }) => (now.n === 0 ? null : `${numberWord(now.n)} up: beat ${now.on[0]!}`),
    worth: ({ now }) => (now.n / FLIGHTS) * 0.6,
  },
  "a1-hung": {
    says: "While both stand, land three tricks or more, first and last the same kind.",
    rule: "Once, while both of them stand: land a line of three tricks or more, the first and the last of the same kind. Plain cards don't count.",
    more: "It pays once, and nothing any more when one of them has fallen. Plain cards don't count.",
    name: "Same on, same off",
    thing: "wheels",
    // With the kind it has to end with, and not full while it ends with another. Regression (played by thumb, 2026-12-24): it
    // said 3/3 beside 25 coin for a line that began with a spin and ended with a hand trick, and the landing paid nothing.
    sign: (_, at) => {
      const { n, on, same } = onAndOff(at?.s);
      return figure(`${n >= 3 && !same ? 2 : Math.min(n, 3)}/3`, [], { ...(on === undefined ? {} : { kind: on }), bad: n >= 3 && !same });
    },
    skips: noTrick,
    pays: [{ pays: "coin", n: 25 }],
    does: ({ s }, end) => {
      const { n, on, same } = onAndOff(s);
      return end.t === "ride" || n < 3 || !same ? null : { n, says: `On with a ${KIND_WORD[on!].one}, off with a ${KIND_WORD[on!].one}.` };
    },
    note: ({ s }) => {
      const { n, on, same } = onAndOff(s);
      if (on === undefined || (n >= 3 && same)) return null;
      const says = `it starts with a ${KIND_WORD[on].one}, so it has to end with one`;
      return n < 3 ? says : bad(says);
    },
  },
  "a1-rite": {
    says: "The front Wright takes your last trick. Leave him up a turn: it's Fixed.",
    rule: "At the end of a turn the front Wright takes the last trick you played. If he is still up at the end of the next, he does nothing else that turn, and the card is Fixed for good (or 4 points better, if it was already). You have it back when he falls. The other Wright takes nothing.",
    more: "Fixed already, it gets 4 points better instead. Fell him sooner and you just have it back.",
    name: "Let him bless it",
    thing: "wheel",
    sign: (_, at) => (at !== null && at.now.on.length > 1 ? figure(1, [], { card: at.now.on[0]!, awake: true }) : figure(2, [wordsOnly({ does: "keeps" })])),
    pays: [{ pays: "fix" }],
    allFight: true,
    opens: ({ es, now }) => void (now.n = kindOf(es, "wright")[0] ?? 0),
    turnStarts: ({ now }) => {
      if (now.on.length === 1) now.on = [];
    },
    played: ({ es, s, now }) => {
      const last = tricksOf(s).at(-1);
      if (now.on.length < 2 && last !== undefined && hers(es, last.uid)) now.on = [last.uid];
    },
    // He lets go of it as he falls, and has none of it when he is up again.
    does: (at, end) => (end.t !== "ride" && end.landing.fells.includes(at.now.n) ? null : blesses(at, kindOf(at.es, "wright"))),
    turnEnds: (at) => blesses(at, kindOf(at.es, "wright")),
    did: ({ es, s, now }, _, did) => {
      const uid = now.on[0]! as CardUid;
      const him = now.n as EnemyUid;
      if (did.step === true) {
        // Out of whichever pile it lies in, and his until he falls (foes.ts `letGo`).
        if (es.enc.piles.hand.some((h) => h.uid === uid) || inAPile(es)(uid)) toExhausted(es, uid);
        s.seized.push({ by: him as number, uid: uid as number });
        now.on = [uid as number, 1];
        emitMech(es, LINE, FOE_EV.seized, uid as number, () => `${foeName(es, him)} takes ${cardName(es, uid as number)} until it falls.`);
        return;
      }
      waits(es, him as number);
      if (did.pays?.length === 0) s.notches = { ...s.notches, [uid]: (s.notches[uid] ?? 0) + GOLDER };
    },
    // Neither of them helps himself to a trick here: the front one asks for hers, and the other only hits.
    shows: (_, __, picked) => (picked === SEIZE ? GRAB : picked),
    gone: (at, uid) => {
      if (uid === at.now.n) lost(at);
    },
    at: ({ now }) => (now.on.length > 1 ? 0.5 : 0),
    note: ({ es, now }) => (now.on.length > 1 ? `he has your ${cardName(es, now.on[0]!)}` : null),
    worth: ({ now }) => (now.on.length > 1 ? 0.5 : 0),
  },
  "a1-poster": {
    says: "The Provost's Man does nothing until you play the kind you play most.",
    rule: "All fight: he isn't sure it's you until he sees a trick of the kind you've done most this run, and until then he does nothing. Win without one, and for the rest of this act every Provost loses his first move.",
    more: "He isn't sure it's you. Win without that kind, and for the rest of this act every Provost loses his first move.",
    now: ({ now }) => {
      const k = KIND_WORD[KINDS[now.on[0] ?? 0]!];
      return {
        says: `The Provost's Man does nothing until he sees you do a ${k.one}.`,
        rule: `It's the kind you've done most this run. Win without a ${k.one}, and for the rest of this act every Provost loses his first move.`,
      };
    },
    name: "Nobody saw you",
    thing: "poster",
    sign: (_, at) => figure(null, [{ does: "forbids", ...(at === null ? {} : { kind: KINDS[at.now.on[0] ?? 0]! }) }, SPARES], { awake: at !== null }),
    pays: [{ pays: "here", says: "a free first turn at every Provost this act", later: true }],
    allFight: true,
    opens: ({ es, now }) => {
      const k = mostOf(lineRunOf(es.run)?.tally?.did ?? NONE) ?? "spin";
      now.on = [KINDS.indexOf(k)];
    },
    stills: ["provost"],
    turnStarts: ({ es }) => kindOf(es, "provost").forEach((uid) => waits(es, uid)),
    played: (at) => {
      const { es, s, now } = at;
      if ((s.cards.at(-1)?.put[KINDS[now.on[0]!]!] ?? 0) === 0) return;
      lost(at);
      kindOf(es, "provost").forEach((uid) => wakes(es, uid));
    },
    does: (_, end) => (end.t !== "ride" && end.landing.endsFight ? { n: 1, says: "Nobody can say it was you." } : null),
    did: ({ s }) => mark(s, "unseen"),
  },
  "a1-bells": {
    says: (h) => `Land 1, 2 or 3 tricks: the bell with that number hits the one below for ${bell(h)}.`,
    rule: (h) => `All fight: land exactly one trick and the first bell comes down, two the second, three the third. Each falls once, for ${bell(h)} on whoever stands under it, or on the floor. Plain cards don't count. The tip is for all three.`,
    more: "Count tricks only, not plain cards, and each bell falls once. The tip is for all three.",
    passes: "No bell hangs over him.",
    name: "Down it comes",
    thing: "great-bell",
    // The numbers of the bells that still hang; with tricks on the line how many, which is the number of the one that falls: in red where none does.
    sign: (h, at) => {
      const n = at === null ? 0 : tricksOf(at.s).length, up = [1, 2, 3].filter((x) => at?.now.on.includes(x) !== true);
      return figure(n > 0 ? n : up.length === BELLS ? `1\u2013${BELLS}` : up.join(", "), [strikes(bell(h))], { bad: n > 0 && !up.includes(n) });
    },
    skips: noTrick,
    pays: [{ pays: "tip" }],
    allFight: true,
    does: ({ es, s, now }, end) => {
      const n = landed(s, end) ?? 0;
      if (end.t === "ride" || n < 1 || n > BELLS || now.on.includes(n)) return null;
      const him = under(es, n);
      const hit = him === null || end.landing.fells.includes(him) ? null : him;
      const says = `The ${NTH[n]!} bell comes down on ${hit === null ? "the floor" : `${foeName(es, hit as EnemyUid)} for ${bell(isHard(es))}`}.`;
      return { n, says, thing: `fall-${n}`, ...(hit === null ? {} : { foe: hit, takes: { foe: hit, n: bell(isHard(es)) } }), ...(now.on.length < BELLS - 1 ? { step: true as const } : {}) };
    },
    did: ({ es, now }, _, did) => {
      now.on = [...now.on, did.n];
      if (did.foe !== undefined) placeHits(es, did.foe, bell(isHard(es)));
    },
    things: ({ now }) => Object.fromEntries([1, 2, 3].map((n) => [`fall-${n}`, now.on.includes(n) ? 1 : 0])),
    chalked: ({ now }) => [1, 2, 3].map((n) => (now.on.includes(n) ? null : n)),
    note: ({ now }) => (now.on.length === 0 ? null : `${numberWord(BELLS - now.on.length)} still up`),
    worth: ({ now }) => (now.on.length / BELLS) * 0.6,
  },
  "a1-curfew": {
    says: "It's dark: until you land nobody can hit you. They only close in.",
    rule: "Until your first landing nobody does what he shows. If you ride they close in, as ever. When you land the windows light up, and they do what they show from that turn on.",
    more: "If you ride they still come closer. When you land the windows light up, and from that turn on they do what they show.",
    passes: "He hits you in the dark as well.",
    name: "In the dark",
    thing: "windows",
    sign: (_, at) => figure(null, [SPARES], { awake: at !== null }),
    pays: [],
    place: true,
    // They show what a landing would bring all along, and a ride in the dark takes it from them.
    ended: (at, end) => {
      if (end.t === "ride") return theirs(at.es).forEach((uid) => waits(at.es, uid));
      at.now.n = 1;
      moved(at.es, 1, 1, () => "Every window lights up.", undefined, "windows");
      lost(at);
    },
    at: ({ now }) => now.n,
  },
  "a1-shares": {
    says: "Fell just one with a landing, and the others don't hit you that turn.",
    rule: "Every time: a landing that fells exactly one of them, with others still up, costs all the others the move they show.",
    more: "They share out his things and lose the move they show. It works every time.",
    passes: "He hits you whoever falls.",
    name: "Fair shares",
    thing: "scales",
    sign: () => figure("=1", [SPARES]),
    pays: [],
    allFight: true,
    again: true,
    does: ({ es }, end) => {
      if (end.t === "ride") return null;
      const all = theirs(es);
      const down = all.filter((uid) => end.landing.fells.includes(uid) && !end.landing.up.includes(uid as EnemyUid));
      return down.length !== 1 || all.length < 2 ? null : { n: all.length - 1, says: `${all.length === 2 ? "The other one stops" : `The other ${numberWord(all.length - 1)} stop`} to share out his things.` };
    },
    did: ({ es }) => theirs(es).forEach((uid) => waits(es, uid)),
  },
  "a1-again": {
    says: (h) => `Every second turn a tram hits each of them for ${tram(h)}, and you if you landed.`,
    rule: (h) => `At the end of turns 2, 4, 6 and so on the tram goes through, before they act: ${tram(h)} to each of them. If you landed that turn it hits you for ${tram(h)} too, which Block stops. If you ride you go along its side.`,
    more: "It comes at the end of turns 2, 4, 6 and so on, before they act. Block stops it, and if you ride it misses you.",
    passes: "The tram doesn't hit him.",
    name: "Here it comes",
    thing: "tram",
    sign: (h, at) => (at !== null && second(at) ? figure(null, [strikes(tram(h)), costs(tram(h))], { awake: true }) : figure(1, [wordsOnly(strikes(tram(h))), wordsOnly(costs(tram(h)))])),
    pays: [],
    place: true,
    does: (at, end) => {
      if (!second(at)) return null;
      const n = tram(isHard(at.es));
      return end.t === "ride" ? { n, later: true, says: `The tram hits each of them for ${n}.` } : { n, later: true, name: `You too: ${n}`, says: `The tram hits each of them for ${n}, and you.` };
    },
    turnEnds: (at) => {
      if (!second(at)) return;
      const n = tram(isHard(at.es));
      moved(at.es, n, 1, () => "The tram goes through.", undefined, "tram");
      for (const uid of theirs(at.es)) placeHits(at.es, uid, n);
      if (at.s.landedOn.length > 0) placeHitsHer(at.es, n);
    },
    note: (at) => (second(at) ? "this turn" : "next turn"),
  },
  "a1-marble": {
    says: "While both stand, ride on: if they leave your first trick, you Double it.",
    rule: "Once, while both of them stand: ride on with more tricks up than they polish off the end of the line, so that your first is still there when they've finished. You can Double that card after the fight.",
    more: "They polish tricks off the end of your line, so have more up than they take. After the fight you can Double that card.",
    name: "Keep its reflection",
    thing: "reflection",
    sign: () => figure(null),
    pays: [{ pays: "double" }],
    does: ({ es, s }, end) => {
      const tricks = tricksOf(s);
      const first = tricks[0];
      if (end.t !== "ride" || first === undefined || !hers(es, first.uid)) return null;
      const off = kindOf(es, "attendant").filter((uid) => isDoing(es, uid, POLISH)).length;
      return tricks.length <= off ? null : { n: first.uid, says: `${cardName(es, first.uid)} is still up when they've done: you can Double it.`, pays: [{ pays: "double", of: [first.uid] }] };
    },
  },
  "a1-label": {
    says: (h) => stoppered("grind", h),
    rule: (h) => `Each turn one kind of trick is stoppered: the first you play of it scores no points, and knocks the stopper into the front one for ${stopper(h)}. It's grinds on turn 1, and after that whatever kind you played most the turn before.`,
    more: "It's grinds on turn 1, and after that whatever kind you played most the turn before. The trick knocks a stopper into him.",
    now: ({ es, now }) => ({ says: now.n > 0 ? "That's the stopper gone for this turn." : stoppered(KIND_WORD[KINDS[now.on[0] ?? 0]!].one, isHard(es)) }),
    passes: "The stopper never hits him.",
    name: "Mind the stopper",
    thing: "stopper",
    sign: (h, at) => (at !== null && at.now.n > 0 ? figure(null, [], { rests: true }) : figure(null, [{ does: "forbids", kind: at === null ? "grind" : KINDS[at.now.on[0] ?? 0]!, n: "0" }, strikes(stopper(h))], { awake: at !== null })),
    pays: [],
    place: true,
    opens: ({ now }) => void (now.on = [KINDS.indexOf("grind")]),
    turnStarts: ({ now }) => void (now.n = 0),
    stops: ({ now }) => (now.n > 0 ? null : KINDS[now.on[0]!]!),
    played: ({ es, s, now }) => {
      if (now.n > 0 || s.cards.at(-1)?.stale !== true) return;
      now.n = 1;
      const front = theirs(es)[0];
      moved(es, 1, 1, () => "Off comes the stopper.", front, "stopper");
      if (front !== undefined) placeHits(es, front, stopper(isHard(es)));
    },
    turnEnds: ({ s, now }) => {
      const most = mostOf(s.printed);
      if (most !== null) now.on = [KINDS.indexOf(most)];
    },
  },
  "a1-statue": {
    says: `Land ${TAP} or less on the knight: a statue falls on Lord Alabaster's man.`,
    rule: `Once, while both of them stand: land on the knight for ${TAP} or less, before his Block. He trips backwards into the statue and loses the move he shows, and it falls on the Attendant, who is out of the fight.`,
    more: "Do it while both of them stand. The knight loses the move he shows, and the other one is out of the fight.",
    name: "Just a tap",
    thing: "statue",
    sign: () => figure(`0\u2013${TAP}`, [{ does: "out", n: "1" }]),
    pays: [],
    does: ({ es }, end) => {
      const him = end.t === "land" && kindOf(es, "knight").includes(end.foe) && end.landing.deals <= TAP ? leftOf(es, "attendant", end)[0] : undefined;
      return him === undefined ? null : { n: 1, foe: him, goes: [him], says: "The statue falls on the Attendant." };
    },
    did: ({ es }, _, did) => {
      goes(es, did.foe!);
      kindOf(es, "knight").forEach((uid) => waits(es, uid));
    },
  },
  "a1-bridge": {
    says: "Ride on when he shows his Hammer: it misses, and any next stop is open.",
    rule: "Once: ride on the turn he shows his Hammer, and it misses. After the fight every stop of the next row is open to you, this one time.",
    more: "It works once. After the fight every stop of the next row is open to you, this one time.",
    name: "Over him",
    thing: "parapet",
    sign: (_, at) => figure(null, [SPARES], { awake: at !== null && kindOf(at.es, "knight").some((uid) => isDoing(at.es, uid, HAMMER)) }),
    pays: [{ pays: "here", says: "any stop you like next", later: true, mark: "map" }],
    does: ({ es }, end) => (end.t === "ride" && kindOf(es, "knight").some((uid) => isDoing(es, uid, HAMMER)) ? { n: 1, says: "The Hammer misses, and any stop is open next." } : null),
    did: ({ es }) => {
      for (const uid of kindOf(es, "knight")) waits(es, uid);
      if (es.run.map !== undefined) es.run.map.open = true;
    },
  },
  // The undercity's three stand as they are: each of their people has a habit that is a rule about how she skates already, and
  // the board says it.
  "a1-under-robe": {
    says: "Fell him and two Tangles crawl out. Each spoils a spin in every landing.",
    rule: "When he falls two Tangles crawl out of the robe. While one of them stands, one spin of each landing counts for nothing.",
    name: "Two of him",
    thing: "bones",
    sign: (_, at) => figure(at === null ? 2 : null, [wordsOnly({ does: "forbids", kind: "spin", n: "0" })]),
    pays: [],
    place: true,
    foes: true,
    gone: ({ es, now }) => {
      if (now.n > 0) return;
      now.n = 1;
      moved(es, 1, 1, () => "He comes apart.", undefined, "bones");
    },
    at: ({ now }) => now.n,
  },
  "a1-under-safety": {
    says: "The Tick hits 3 harder each ride. A landing under 12 only rocks the Limpet.",
    rule: "The Tick's hits are 3 more for each turn you ride on, until you land on it. A landing under 12 only rocks the Limpet, and it loses nothing.",
    name: "Kept waiting",
    thing: "rules",
    sign: (_, at) => figure(at === null || kindOf(at.es, "inspector").length > 0 ? "12+" : null, [{ does: "harder", n: "+3" }]),
    pays: [],
    place: true,
    foes: true,
    ended: ({ es, now }, end) => {
      if (end.t === "ride") now.n += 1;
      else if (end.t === "land" && kindOf(es, "bedtime").includes(end.foe)) now.n = 0;
    },
    at: ({ now }) => Math.min(1, now.n / 10),
  },
  "a1-under-hush": {
    says: "Your third trick each turn scores nothing. The last card in hand is taken.",
    rule: "The third trick of a turn scores no points. Each turn the Picker takes the last card left in your hand, up to four, and you have them back when it falls.",
    more: "Its symbols still count. The Picker takes the last card left in your hand, four at most, and you have them back when it falls.",
    name: "Every third",
    thing: "lamp",
    sign: (_, at) => {
      const n = at === null ? 0 : Math.min(at.s.tricksThisTurn, 3);
      return figure(`${n}/3`, [wordsOnly({ does: "forbids", n: "0" })], { bad: n === 2, rests: n === 3 });
    },
    skips: noTrick,
    pays: [],
    place: true,
    foes: true,
    at: ({ s }) => (s.tricksThisTurn >= 3 ? 1 : 0),
  },
};

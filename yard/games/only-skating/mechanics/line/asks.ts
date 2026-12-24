// THROWAWAY, never lands (24 December 2026): rooms of Acts 2 and 3 with another question, laid over the rules by name, for
// whoever wants to play them: ASK=oath2 (a3-oath), ends (a2-road), door:a3-bids, cloak (a3-seen). Without ASK the game is as
// it is. What was tried and is out stays here too: crater, oath, alarm, road, hunt, tidy, door on another place.
// The numbers to play them at: N_OATH=20; N_ENDHIT=1 (1.25 is too dear); the door as it stands (N_D1 40, N_D2 0, N_D3 20); N_CLOAK=5 N_CLOAKFREE=2 N_CLOAKH=1.
// Not done, for whoever builds one: whoever is called by a foe at the beam's right end stands at the left one here.

import type { EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { callWave, defOf, enemyByUid } from "../../../../packages/core/src/index.ts";
import type { Kind, Landing, LineCard } from "../types.ts";
import { KINDS } from "../types.ts";
import { mostKind, takesBlock } from "./arrives.ts";
import { mostOn } from "./bar.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import { SPOTS2 } from "./spots2.ts";
import { HARD_SPOTS } from "./spots-hard.ts";
import { SPOTS3 } from "./spots3.ts";
import type { SpotAt, SpotRow } from "./spot-verbs.ts";
import { empties, figure, kindOf, lotsLeft, moved, placeCostsHer, placeHitsHer, theirs, waits, wakes, stepsIn } from "./spot-verbs.ts";
import { foe } from "../../content/keys.ts";

import { DOOR, HELD, HUNT, RIGHT, ROAD, asked, num } from "./ask-on.ts";
import { cardLineOf } from "./data.ts";

const ASKS: Record<string, SpotRow> = {};
let built = false;
export const askRow = (key: string): SpotRow | undefined => {
  if (!built) { built = true; build(); }
  return ASKS[key];
};
// N_DOORFALL (break:hardasks): no timetable; the number starts at N_D1 and falls by so much for each turn she keeps the door shut (`now.n`: the turn it was last at its most).
const FALL = num("N_DOORFALL", 0), LEAST = num("N_DOORLEAST", 0), BY = num("N_DOORPAST", 0) === 1;
const doorNow = (es: EncSim, ahead = 0, from = 1): number => (FALL > 0 ? Math.max(LEAST, DOOR[0]! - FALL * Math.max(0, es.enc.turn + ahead - Math.max(1, from))) : DOOR[(es.enc.turn - 1 + ahead) % DOOR.length]!);

function build(): void {

// ---- The Crater: the prize grows with each ride, and so does the crowd under her ------------------------------------------
if (asked("crater")) {
  const old = SPOTS2["a2-bowl"]!;
  ASKS["a2-bowl"] = {
    ...old,
    says: "Each ride before you land brings a bigger prize, and one more of them.",
    alone: true,
    does: (at, end) => {
      const { es, s } = at;
      if (end.t === "ride") return s.cards.length === 0 || lotsLeft(es) === 0 ? null : { n: s.ridden + 1, step: true, name: "Further up", says: `One more comes. ${["Land next, and a card comes Fixed.", "Land next, and there is a part.", "Land next for a part and a card that comes Fixed."][s.ridden] ?? ""}` };
      return old.does!(at, end);
    },
    did: ({ es }, end) => {
      if (end.t === "ride") callWave(es);
    },
    ended: ({ es, now }, end) => {
      if (end.t !== "land") return;
      now.state = "gone";
      // Straight in: the one who was coming comes, and nobody after him.
      es.enc.waves.forEach((w, i) => { if (i > 0 && w.came === 0) w.came = 1; });
    },
  };
}

// ---- The Oathless: four knights, and each kind of trick fells one ----------------------------------------------------------
if (asked("oath")) {
  const old = HARD_SPOTS["a3-oath"]!;
  const used = (at: SpotAt): Kind[] => at.now.on.filter((x) => x >= 1000).map((x) => KINDS[x - 1000]!);
  const dead = (at: SpotAt, c: LineCard): boolean => !c.plain && used(at).includes(mostOn(c.put));
  const felling = (at: SpotAt, l: Landing): boolean => l.fells.some((u) => theirs(at.es).includes(u as number)) && !l.endsFight;
  const { turnEnds: _t, played: _p, drawn: _d, note: _n, chalked: _c, at: _a, opens: _o, turnStarts: _s, ...rest } = old;
  ASKS["a3-oath"] = {
    ...rest,
    says: "The kind of trick that fells one knight does nothing to the knights after him.",
    rule: "Four knights come, one after another. When a landing of yours fells one, the kind your bar has most of is spent: tricks of that kind score no points against the knights after him, though their symbols count. Two kinds level: nothing is spent.",
    more: "It goes by the kind your bar has most of as he falls. Two kinds level: nothing is spent. Spent tricks score no points, but their symbols still count.",
    sign: (_, at) => { const k = at === null ? null : mostKind(at.s); return figure(at === null ? 4 : 4 - used(at).length, [], k === null ? {} : { kind: k }); },
    counts: (at, _foe, c) => (dead(at, c) ? 0 : 1),
    countsSays: (at, c) => (dead(at, c) ? `${KIND_WORD[mostOn(c.put)].many} are spent: it scores nothing.` : ""),
    turnEnds: ({ es, now }) => {
      const b = now.on.findIndex((x) => x < 1000);
      if (b >= 0 && es.enc.turn > (now.on[b + 1] === undefined ? es.enc.turn : now.on[b + 1]! + 1000)) now.on = now.on.filter((x) => x >= 1000);
    },
    does: (at, end) => {
      if (end.t !== "land" || !felling(at, end.landing)) return null;
      const k = mostKind(at.s);
      return { n: k === null ? -1 : KINDS.indexOf(k), step: true, says: k === null ? "Two kinds level: nothing is spent." : `He falls to ${KIND_WORD[k].many}: they score nothing on the rest.` };
    },
    did: (at, _e, did) => { if (did.n >= 0 && !at.now.on.includes(1000 + did.n)) at.now.on = [...at.now.on, 1000 + did.n]; },
    note: (at) => `spent: ${used(at).map((k) => KIND_WORD[k].many).join(", ") || "none"}; this line spends ${mostKind(at.s) === null ? "none" : KIND_WORD[mostKind(at.s)!].many}`,
    // The one behind his sword is gone from this trial.
    came: () => {},
    out: () => false,
    quiet: () => false,
    stands: () => [],
    swings: undefined as never,
  };
  delete (ASKS["a3-oath"] as { swings?: unknown }).swings;
}

// ---- The same knights, and no kind of trick may fell two of them ----------------------------------------------------------
if (asked("oath2")) {
  const base = HARD_SPOTS["a3-oath"]!;
  const used = (at: SpotAt): Kind[] => at.now.on.map((x) => KINDS[x]!);
  // N_LAST=1: four knights, four kinds. The one who ends the fight counts too.
  const LAST = num("N_LAST", 0) === 1;
  const felling = (at: SpotAt, l: Landing): boolean => l.fells.some((u) => theirs(at.es).includes(u as number)) && (LAST || !l.endsFight);
  const BOTH = num("N_LEVEL", 0) === 1; // two kinds level: both are used up
  const tops = (at: SpotAt): Kind[] => { const k = mostKind(at.s); if (!BOTH) return k === null ? [] : [k]; const m = Math.max(...KINDS.map((x) => at.s.bar[x])); return m <= 0 ? [] : KINDS.filter((x) => at.s.bar[x] === m); };
  const again = (at: SpotAt): boolean => tops(at).some((k) => used(at).includes(k));
  const price = num("N_OATH", 15);
  ASKS["a3-oath"] = {
    thing: base.thing, name: base.name, pays: [], place: true, hard: true, allFight: true,
    says: LAST ? `Four knights, four kinds of trick. Fell two with the same kind: ${price} health.` : `No kind of trick may fell two knights: the second time costs ${price} health.`,
    rule: `Four knights come, one after another. The kind your bar has most of as a knight falls is the kind that fells him. Fell another with the same kind, and it costs you ${price} health, which Block doesn't stop. Two kinds level count for none. The landing that wins the fight is free.`,
    more: "It goes by the kind your bar has most of as he falls. Two kinds level count for none. The landing that wins is free.",
    sign: (_, at) => { const k = at === null ? null : mostKind(at.s); return figure(null, [{ does: "costs", n: `\u2212${price}` }], { ...(k === null ? {} : { kind: k }), bad: at !== null && again(at) }); },
    note: (at) => `have felled one: ${used(at).map((k) => KIND_WORD[k].many).join(", ") || "none"}; your bar has most ${mostKind(at.s) === null ? "of none" : KIND_WORD[mostKind(at.s)!].many}`,
    landCosts: (at, l) => (felling(at, l) && again(at) ? { n: price, says: `${KIND_WORD[tops(at).find((k) => used(at).includes(k))!].many} have felled one: you lose ${price} health.` } : null),
    does: (at, end) => {
      if (end.t !== "land" || !felling(at, end.landing)) return null;
      const k = mostKind(at.s);
      return { n: k === null ? -1 : KINDS.indexOf(k), step: true, says: k === null ? (BOTH ? "Two kinds level: both are used up." : "Two kinds level: none is used up.") : `${KIND_WORD[k].many} fell him.` };
    },
    did: (at, _e, did) => { for (const n of BOTH ? tops(at).map((k) => KINDS.indexOf(k)) : [did.n]) if (n >= 0 && !at.now.on.includes(n)) at.now.on = [...at.now.on, n]; },
  };
}

// ---- One for the Wall: waste sets off the alarm ----------------------------------------------------------------------------
if (asked("alarm")) {
  const old = SPOTS3["a3-hook"]!;
  const OVER_BY = num("N_ALARM", 100);
  const EXTRA = 2; // the wave that only the alarm brings
  const over = (at: SpotAt, l: Landing): number => (l.up.length === 0 && at.es.enc.enemies.every((e) => e.hp <= 0 || l.fells.includes(e.uid as number)) && at.es.enc.waves.some((w, i) => i < EXTRA && w.came === 0) ? l.deals - l.takes : 0);
  const { arrives: _a, still: _s, counts: _c, hears: _h, worth: _w, does: _d, note: _n, ...rest } = old;
  ASKS["a3-hook"] = {
    ...rest,
    says: `What a landing has over goes into the wall. At ${OVER_BY} the alarm brings everybody.`,
    rule: `When a landing clears the room and has ${OVER_BY} or more left over, the alarm goes: everybody still to come steps in at once, and two more with them.`,
    more: "Everybody still to come steps in at once, and two more with them. The landing that wins the fight sets nothing off.",
    allFight: true, again: true, place: true,
    sign: (_, at) => figure(`${OVER_BY}`, []),
    opens: ({ es }) => { es.enc.waves[EXTRA]!.came = 1; },
    does: (at, end) => (end.t !== "land" || over(at, end.landing) < OVER_BY ? null : { n: over(at, end.landing), step: true, name: "The alarm", says: `The alarm: ${over(at, end.landing)} over. Everybody comes.` }),
    did: ({ es }) => { es.enc.waves[EXTRA]!.came = 0; callWave(es, 9); },
  };
}

// ---- A door that swings: what whoever steps in hits for goes by the turn ----------------------------------------------------
for (const key of ["a3-hook", "a3-bids", "a3-famous", "a3-first-play"]) {
  if (!asked(`door:${key}`)) continue;
  const old = SPOTS3[key]!;
  ASKS[key] = {
    thing: old.thing, name: "The next one", pays: [], place: true, allFight: true,
    ...(FALL > 0 ? { came: ({ es, now }: SpotAt): void => { now.n = es.enc.turn + 1; } } : {}),
    says: FALL > 0 ? `Whoever steps in hits you for ${DOOR[0]}, ${FALL} less for each turn he had to wait.` : "Whoever is next hits as he steps in, and each turn for another number.",
    rule: "Clear the room and the next one steps in and hits you there and then, for the number that stands over the door this turn. Next turn's stands beside it. Block stops it.",
    sign: (_h, at) => figure(at === null ? DOOR[0]! : doorNow(at.es, 0, at.now.n), []),
    note: ({ es, now }) => `${doorNow(es, 0, now.n)} now, ${doorNow(es, 1, now.n)} next turn, then ${doorNow(es, 2, now.n)}`,
    ...(BY ? { landCosts: (at: SpotAt, l: Landing) => (at.es.enc.waves.some((w) => w.came === 0) && theirs(at.es).every((u) => l.fells.includes(u as EnemyUid)) && doorNow(at.es, 0, at.now.n) > 0 ? { n: doorNow(at.es, 0, at.now.n), says: `Who steps in takes ${doorNow(at.es, 0, at.now.n)} health.` } : null) } : { swings: ({ es, now }: SpotAt) => ({ n: doorNow(es, 0, now.n), says: `Who steps in hits you for ${doorNow(es, 0, now.n)}.` }) }),
  };
}

// ---- The Teeming Grown: it eats whoever falls beside it, and holds the rest of them back ------------------------------------
if (asked("road")) {
  const old = HARD_SPOTS["a2-road"]!;
  const big = (es: EncSim): number | null => kindOf(es, "swarm_mother")[0] ?? null;
  const { joined: _j, turnStarts: _t, turnEnds: _e, chalked: _c, ...rest } = old;
  ASKS["a2-road"] = {
    ...rest,
    says: "Fell the big one, and all that are left in the pit come up at once.",
    rule: `While the Gorged Crawler stands, one climbs up for each Crawler that falls. Fell the Gorged one, and all that are left in the pit come up at once. Each that comes up bites you for ${ROAD.bites} as it does.`,
    more: `While it stands, one comes up for each that falls. Each that comes up bites you for ${ROAD.bites}, which Block stops.`,
    sign: (_h, at) => figure(at === null ? ROAD.pit : lotsLeft(at.es), []),
    note: ({ es }) => `${lotsLeft(es)} still in the pit`,
    at: () => 0,
    swings: () => ({ n: ROAD.bites, says: `Each that comes up bites you for ${ROAD.bites}.` }),
    does: (at, end) => {
      if (end.t !== "land") return null;
      const him = big(at.es);
      if (him === null || !end.landing.fells.includes(him as EnemyUid) || lotsLeft(at.es) === 0) return null;
      return { n: lotsLeft(at.es), step: true, name: "All of them", says: `It falls, and ${numberWord(lotsLeft(at.es))} come up at once: ${lotsLeft(at.es) * ROAD.bites} in bites.` };
    },
    did: ({ es }) => callWave(es, 99),
  };
  ASKS["a2-road"] = { ...ASKS["a2-road"]!, gone: ({ es }, uid) => {
    const him = big(es);
    if (him === null || him === uid) return;
    const e = enemyByUid(es, him as EnemyUid)!;
    e.maxHp += ROAD.eats; e.hp += ROAD.eats;
    callWave(es);
  } };
}

// ---- The Teeming Grown: they hold both ends of the beam, and a landing reaches one ------------------------------------------
if (asked("ends")) {
  const { joined: _j, turnStarts: _t, turnEnds: _e, chalked: _c, at: _a, says: _s, ...rest } = HARD_SPOTS["a2-road"]!;
  // The right end is written in now.on, so an undone move undoes it; RIGHT is read off it before each reckoning.
  const at = (x: SpotAt): void => { RIGHT.clear(); for (const u of x.now.on) RIGHT.add(u); };
  const up = (es: EncSim): number[] => es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number);
  ASKS["a2-road"] = {
    ...rest,
    thing: "beam", name: "Both ends",
    says: "They hold both ends of the beam. A landing reaches only one end.",
    rule: "They stand at both ends of the beam, and you between them. What a landing has over runs on only to the others at that end. When an end is empty, the next ones climb up there.",
    more: "What a landing has over runs on only at that end. When an end is empty, the next ones climb up there.",
    sign: () => figure(null, []),
    note: (x) => { at(x); const es = x.es; return `left: ${es.enc.enemies.filter((e) => e.hp > 0 && !x.now.on.includes(e.uid as number)).map((e) => `${e.hp}`).join(", ")}; right: ${es.enc.enemies.filter((e) => e.hp > 0 && x.now.on.includes(e.uid as number)).map((e) => `${e.hp}`).join(", ")}; to climb up: ${lotsLeft(es)}`; },
    opens: (x) => { x.now.on = kindOf(x.es, "swarm_mother"); at(x); if (num("N_ENDWAIT", 0) === 1) for (const u of x.now.on) waits(x.es, u); },
    turnStarts: (x) => at(x),
    came: (x, uid) => {
      const others = up(x.es).filter((u) => u !== uid);
      const right = others.some((u) => x.now.on.includes(u)), left = others.some((u) => !x.now.on.includes(u));
      // With one of his own lot up beside him already he goes where they went: `n` is the end that was empty (1 right).
      if (!(right && left)) x.now.n = right ? 0 : 1;
      if (x.now.n === 1) x.now.on = [...x.now.on, uid];
      at(x);
    },
    gone: (x, uid) => {
      const was = x.now.on.includes(uid);
      if (up(x.es).some((u) => u !== uid && x.now.on.includes(u) === was)) return;
      callWave(x.es);
    },
    attack: (_x, _uid, as) => (num("N_ENDHIT", 1) === 1 ? null : { ...as, amount: Math.round((as as unknown as { amount: number }).amount * num("N_ENDHIT", 1)) }),
    stands: (x, uid) => [{ id: x.now.on.includes(uid) ? "right_end" : "left_end", name: x.now.on.includes(uid) ? "At the right end" : "At the left end", says: "A landing runs on only to the others at his end." }],
  };
}

// ---- More Attendants: each shuffle calls one more ---------------------------------------------------------------------------
if (asked("tidy")) {
  const HIT = num("N_TIDY", 20);
  const pile = (es: EncSim): number => es.enc.piles.window.length + es.enc.piles.unseen.length;
  ASKS["a3-seen"] = {
    thing: "rope", name: "They tidy up", pays: [], place: true, allFight: true,
    says: "Each turn you shuffle your deck, one more Attendant comes to tidy up.",
    rule: `He steps in as that turn ends and hits you for ${HIT}, which Block stops. However often you shuffle in a turn, one comes. A landing that wins the fight comes before him.`,
    more: `He steps in as that turn ends and hits you for ${HIT}. Block stops it. The landing that wins comes before him.`,
    sign: (_, at) => (at === null ? figure(null, [{ does: "comes" }]) : figure(pile(at.es), [{ does: "comes" }], { bad: at.s.shuffled })),
    note: ({ es, s }) => (s.shuffled ? `you have shuffled: one comes as this turn ends, for ${HIT}` : `${pile(es)} left to draw`),
    turnEnds: ({ es, s }) => {
      if (!s.shuffled) return;
      stepsIn(es, foe("deep_attendant") as never);
      placeHitsHer(es, HIT);
    },
  };
}

// ---- More Attendants: the cloakroom ----------------------------------------------------------------------------------------
if (asked("cloak")) {
  // N_CLOAKFREE: so many are held for nothing. N_CLOAKH=1: health, which Block doesn't stop; emptying the hand does.
  const FEE = num("N_CLOAK", 4), FREE = num("N_CLOAKFREE", 0), HEALTH = num("N_CLOAKH", 0) === 1;
  // N_CLOAKFIRST=1 (break:hardasks): turn 1 costs nothing.
  const FIRST = num("N_CLOAKFIRST", 0) === 1;
  const costs = (n: number, turn = 2): number => (FIRST && turn === 1 ? 0 : Math.max(0, n - FREE) * FEE);
  const left = (es: EncSim): number[] => es.enc.piles.hand.map((h) => h.uid as number).filter((uid) => (cardLineOf(es.game, defOf(es.game, es.run, uid as never)) as { kind?: unknown } | null)?.kind != null);
  // N_CLOAKAT=1 (choose:hardasks): in the first room of the act, in place of More Attendants.
  ASKS[num("N_CLOAKAT", 0) === 1 ? "a3-first-brooms" : "a3-seen"] = {
    thing: num("N_CLOAKAT", 0) === 1 ? "case" : "rope", name: "The cloakroom", pays: [], place: true, allFight: true,
    says: FIRST ? `Tricks you don't play stay in your hand. After turn 1, each costs ${FEE} health.` : FREE > 0 ? `Tricks you don't play stay in your hand. Past ${numberWord(FREE)}, each costs ${FEE} health.` : `Tricks you don't play stay in your hand, and each costs you ${FEE}.`,
    rule: `As your turn ends, every trick still in your hand stays there for your next one, and each hits you for ${FEE}, which Block stops. Whatever else is in your hand goes as ever. The landing that wins costs nothing.`,
    more: `Each hits you for ${FEE} as your turn ends, and Block stops it. The landing that wins costs nothing.`,
    sign: (_, at) => figure(at === null ? null : left(at.es).length, [{ does: "costs", n: `\u2212${at === null ? FEE : costs(left(at.es).length, at.es.enc.turn)}` }]),
    note: ({ es }) => `${left(es).length} tricks in your hand: ${costs(left(es).length, es.enc.turn)}`,
    turnStarts: () => { HELD.uids = []; },
    turnEnds: ({ es, s }) => {
      HELD.uids = left(es);
      const n = costs(HELD.uids.length, es.enc.turn);
      if (HEALTH && n > 0) placeCostsHer({ es, s }, n);
      if (!HEALTH) for (let i = FREE; i < HELD.uids.length; i++) placeHitsHer(es, FEE);
    },
  };
}

// ---- The Huntsman: he won't shoot past his own men -------------------------------------------------------------------------
if (asked("hunt")) {
  const him = (es: EncSim): number | null => kindOf(es, "huntsman")[0] ?? null;
  const men = (es: EncSim): number[] => theirs(es).filter((u) => u !== him(es));
  const shot = (es: EncSim): number => HUNT.shot + HUNT.more * (es.enc.turn - 1);
  // now.n: 0 his men stand before him, 1 he has shot and loads: she has him in the open this turn.
  ASKS["a2-hunt"] = {
    thing: "gun", name: "He shoots", pays: [], place: true, allFight: true, hard: true, boss: "huntsman" as never,
    says: "He won't shoot past his own men. The turn the last one falls, he does.",
    rule: `While one of his men stands no landing reaches the Huntsman, and he doesn't shoot. The turn the last of them falls he shoots as it ends: ${HUNT.shot}, and ${HUNT.more} more for each turn gone by. Then he has to load, and for one turn you have him in the open. As it ends he whistles, and two more men step in.`,
    sign: (_h, at) => figure(at === null ? HUNT.shot : shot(at.es), []),
    note: ({ es, now }) => (now.n === 1 ? "he is loading: he is in the open this turn" : `his shot: ${shot(es)} this turn, ${HUNT.more} more next turn`),
    turnStarts: ({ es, now }) => { const h = him(es); if (h !== null && (men(es).length > 0 || now.n === 1)) waits(es, h); },
    came: ({ es, now }, uid) => { if (uid === him(es) && now.n === 0) waits(es, uid); },
    opens: ({ es }) => { const h = him(es); if (h !== null) waits(es, h); },
    out: ({ es }, uid) => uid === him(es) && men(es).length > 0,
    stands: ({ es }, uid) => (uid === him(es) && men(es).length > 0 ? [{ id: "at_back", name: "At the back", says: "No landing reaches him while one of his men stands." }] : []),
    gone: ({ es, now }, uid) => { const h = him(es); if (h !== null && uid !== h && men(es).filter((x) => x !== uid && enemyByUid(es, x as EnemyUid)!.hp > 0).length === 0 && now.n === 0) wakes(es, h); },
    attack: ({ es }, uid, as) => (uid === him(es) ? { ...as, amount: shot(es), times: 1 } : null),
    acted: ({ es, now }, uid) => { if (uid === him(es)) now.n = 2; },
    turnEnds: ({ es, now }) => {
      if (now.n === 1) { now.n = 0; now.on = [es.enc.turn]; stepsIn(es, foe("front_trooper") as never, 0); stepsIn(es, foe("front_trooper") as never, 1); }
    },
  };
  const row = ASKS["a2-hunt"]!;
  ASKS["a2-hunt"] = { ...row, turnStarts: ({ es, now }) => {
    const h = him(es);
    if (now.n === 2) now.n = 1;
    if (h !== null && (men(es).length > 0 || now.n === 1)) waits(es, h);
  } };
}

// ---- The Huntsman (choose:hardasks): he lies in wait where she went last ----------------------------------------------------
if (asked("track")) {
  // N_TRACK: what each trick of the kind he aims at costs her, past her Block. N_TRACKBY 0: the kind most of this turn's tricks were (two level: the later one); 1: the kind of her last trick; 2: the kind her bar has most of (two level: none).
  const PRICE = num("N_TRACK", 4), BY = num("N_TRACKBY", 0);
  const him = (es: EncSim): number | null => kindOf(es, "huntsman")[0] ?? null;
  const ALL = BY === 3; // every kind of her last turn: now.n holds a bit for each
  const marked = (at: SpotAt): Kind[] => (ALL ? KINDS.filter((_, i) => (at.now.n >> i) % 2 === 1) : at.now.n === 0 ? [] : [KINDS[at.now.n - 1]!]);
  const aimed = (at: SpotAt): Kind | null => marked(at)[0] ?? null;
  // now.n: the kind he aims at this turn, from 1; now.on: how many tricks of each kind this turn, and the last one's.
  const next = (at: SpotAt): Kind | null => {
    if (BY === 2) return mostKind(at.s);
    if (BY === 1) return at.now.on[4] === undefined || at.now.on[4] === 0 ? null : KINDS[at.now.on[4] - 1]!;
    const on = KINDS.map((_, i) => at.now.on[i] ?? 0), most = Math.max(...on);
    if (most <= 0) return null;
    const last = at.now.on[4] ?? 0;
    return last > 0 && on[last - 1] === most ? KINDS[last - 1]! : KINDS[on.indexOf(most)]!;
  };
  ASKS["a2-hunt"] = {
    thing: "gun", name: "In his sights", pays: [], place: true, allFight: true, hard: true, boss: "huntsman" as never,
    says: BY === 1 ? `He aims at the kind of your last trick: next turn each of those costs ${PRICE} health.` : `He aims at the kind you did most of last turn. Each one costs you ${PRICE} health.`,
    rule: `As your turn ends he takes aim at the kind of trick you did most of. On your next turn each trick of that kind costs you ${PRICE} health, which Block doesn't stop.`,
    sign: (_h, at) => { const k = at === null ? null : aimed(at); return figure(null, [{ does: "costs", n: `\u2212${PRICE}` }], k === null ? {} : { kind: k }); },
    note: (at) => `${aimed(at) === null ? "he aims at nothing yet" : `he aims at ${KIND_WORD[aimed(at)!].many}: ${PRICE} each`}; next turn: ${next(at) === null ? "nothing" : KIND_WORD[next(at)!].many}`,
    opens: ({ now }) => { now.n = 0; now.on = [0, 0, 0, 0, 0]; },
    turnStarts: ({ now }) => { now.on = [0, 0, 0, 0, 0]; },
    joined: (at) => {
      const c = at.s.cards.at(-1);
      if (c === undefined || c.plain) return;
      const main = KINDS.indexOf(mostOn(c.put)), k = aimed(at);
      at.now.on = at.now.on.map((x, i) => (i === main ? x + 1 : i === 4 ? main + 1 : x));
      if (k !== null && him(at.es) !== null && marked(at).some((x) => c.put[x] > 0)) { moved(at.es, PRICE, 1, () => `He was waiting for that: you lose ${PRICE} health.`, him(at.es)!); placeCostsHer(at, PRICE); }
    },
    turnEnds: (at) => { if (ALL) { at.now.n = KINDS.reduce((n, _, i) => n + ((at.now.on[i] ?? 0) > 0 ? 1 << i : 0), 0); return; } const k = next(at); at.now.n = k === null ? 0 : KINDS.indexOf(k) + 1; },
  };
}

// ---- The Huntsman (choose:hardasks): he shoots whoever rides on, by the length of the line --------------------------------
if (asked("shot")) {
  const EACH = num("N_SHOTEACH", 1);
  const him = (es: EncSim): number | null => kindOf(es, "huntsman")[0] ?? null;
  const tricks = (at: SpotAt): number => at.s.cards.filter((c) => !c.plain).length;
  ASKS["a2-hunt"] = {
    thing: "gun", name: "He shoots", pays: [], place: true, allFight: true, hard: true, boss: "huntsman" as never,
    says: `Ride on and he shoots: you lose ${EACH} health for each trick in your line.`,
    rule: `When you ride on he shoots as the turn ends: you lose ${EACH} health for each trick in your line, which Block doesn't stop.`,
    sign: (_h, at) => figure(at === null ? null : tricks(at), [{ does: "costs", n: `\u2212${at === null ? EACH : tricks(at) * EACH}` }]),
    note: (at) => `ride on: ${tricks(at) * EACH} health`,
    turnEnds: (at) => { const h = him(at.es), n = tricks(at) * EACH; if (h !== null && at.s.rode && n > 0 && at.es.enc.turn >= num("N_SHOTFROM", 1)) { moved(at.es, n, 1, () => `He shoots: you lose ${n} health.`, h); placeCostsHer(at, n); } },
  };
}

// ---- More Attendants (choose:hardasks): you break it, you pay --------------------------------------------------------------
if (asked("breaks")) {
  const EACH = num("N_BREAKS", 50), MOST = num("N_BREAKSMOST", 999);
  const over = (at: SpotAt, l: Landing): number => (at.es.enc.waves.some((w) => w.came === 0) && at.es.enc.enemies.every((e) => e.hp <= 0 || l.fells.includes(e.uid as number)) ? Math.max(0, l.deals - l.takes) : 0);
  ASKS["a3-seen"] = {
    thing: "rope", name: "You break it, you pay", pays: [], place: true, allFight: true,
    says: `You break it, you pay: 1 health for each ${EACH} your landing has over.`,
    rule: `When a landing clears the room, what it has over goes into the pictures: you lose 1 health for each ${EACH} of it, which Block doesn't stop. The landing that wins the fight costs nothing.`,
    sign: () => figure(`${EACH}`, [{ does: "costs", n: "\u22121" }]),
    landCosts: (at, l) => { const n = Math.min(MOST, Math.floor(over(at, l) / EACH)); return n === 0 ? null : { n, says: `${over(at, l)} over goes into the pictures: you lose ${n} health.` }; },
  };
}

// ---- More Attendants (choose:hardasks): the first room's ride, without the sweeping, in place of the trick thrown out -------
if (asked("seenride")) {
  const { swings: _swings, ...ride } = SPOTS3["a3-first-brooms"]!;
  ASKS["a3-seen"] = { ...ride, thing: "rope", more: "Nobody closes in. One who finds no trick left does what he shows." };
}

// ---- More Attendants (choose:hardasks): whoever steps in takes her Block and wears it, in place of the trick thrown out ------
if (asked("wears")) {
  ASKS["a3-seen"] = {
    thing: "rope", name: "He wears it", pays: [], place: true,
    says: "Clear the room, and the next one takes the Block you have left and wears it.",
    rule: "Whoever steps in takes the Block you have left as your turn ends, and wears it.",
    sign: (_, at) => figure(at === null ? null : at.es.enc.player.block, [{ does: "takes" }]),
    arrives: ({ es }, landing) => (landing !== null && !empties(es, landing) ? null : takesBlock(es.enc.player.block)),
  };
}
}

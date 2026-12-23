// The bosses' own places (spots.ts, spot-verbs.ts): one idea each, on the stage before her first card, that grows and
// answers a huge landing with something to see (docs/yard/only-skating/bosses.md, which has the why and the counts). The
// foes, their health and their moves are content/act1.ts's; numbers here are Hard's with Regular's beside them.

import type { EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import { LINE_EV } from "../types.ts";
import { numberWord } from "./say.ts";
import type { SpotAt, SpotHeard, SpotRow } from "./spot-verbs.ts";
import { goes, heHitsHer, holdsMark, isHard, kindOf, mark, moved, placeHits, showing, stepsIn } from "./spot-verbs.ts";

/** What a man she stops tears off the Pay Wagon. A new player has little Block, so on Regular a man is worth more. */
export const PLATE = { hard: 40, regular: 70 } as const;
const plateOf = (hard: boolean): number => (hard ? PLATE.hard : PLATE.regular);
/** What stands on each man for it (content/act1.ts). */
export const backPay = (hard: boolean): string => `He hits once and goes home. If your Block stops him, he tears a plate off the Pay Wagon instead: ${plateOf(hard)}.`;

/** The plate one of them tears off, by its name on the stage. */
const TORN = "plate";
const wagonOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "pay_wagon")[0] ?? null;
const plates = (heard: readonly SpotHeard[]): readonly SpotHeard[] => heard.filter((h) => h.ev === LINE_EV.spotMoved && h.thing === TORN && h.at === "foes");

/** He takes what he is owed out of the Wagon, and goes. */
function tears({ es }: SpotAt, uid: number): void {
  const [wagon, n] = [wagonOf({ es }), plateOf(isHard(es))];
  if (wagon !== null) {
    moved(es, n, 1, () => `He tears a plate off the Pay Wagon: ${n}.`, uid, TORN);
    placeHits(es, wagon, n);
  }
  goes(es, uid);
}

export const BOSS_SPOTS: Readonly<Record<string, SpotRow>> = {
  // She carries their back pay, says the Colonel at the gate. A man who can't get it out of her takes it out of the box it
  // was promised from, and whoever has been paid goes home, because pay is all he stayed for.
  "a1-boss": {
    says: "Each man takes his pay: from you, or from the Wagon.",
    rule: (hard) => `Each man hits you once and goes home. If your Block stops him, he tears a plate off the Wagon instead: ${plateOf(hard)}. You can't land on the Wagon while a man stands before it, but a landing on the men goes on through them into it. When the Wagon is down it's over.`,
    name: "Plates off",
    thing: "doors",
    pays: [],
    place: true,
    allFight: true,
    boss: "pay_wagon",
    behind: (at, uid) => uid === wagonOf(at) && kindOf(at.es, "unpaid").length > 0,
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
      // For each man she sent home at Pressed Men, one of those it has just called doesn't wait for her.
      for (const man of kindOf(es, "unpaid")) {
        if (holdsMark(s, "home") <= 0) return;
        mark(s, "home", -1);
        tears(at, man);
      }
    },
    hears: (at, heard) => {
      const off = plates(heard);
      const n = off.reduce((sum, h) => sum + h.n, 0);
      return off.length === 0 ? null : { n, later: true, name: off.length === 1 ? "A plate off" : `${off.length} plates off`, says: `${off.length === 1 ? "A plate comes" : `${numberWord(off.length).replace(/^./, (c) => c.toUpperCase())} plates come`} off the Pay Wagon: ${n}.` };
    },
    signs: (_, heard) => plates(heard).flatMap((h) => (h.foe === undefined ? [] : [{ foe: h.foe, does: "plate" as const, n: h.n, says: `Your Block stops him, so he tears a plate off the Pay Wagon: ${h.n}.` }])),
    at: ({ es }) => (es.enc.turn > 1 ? 1 : 0),
    // How much is left of what the shut doors put up (`n`).
    things: (at) => ({ plates: platesLeft(at) }),
  },
  // Nobody eats before it's hot, and he cooks for everybody: a pot over the road, him behind it, and the next one on its
  // way as soon as she has had that one over. No number gets past a pot: each is a landing of its own.
  "a2-boss": {
    says: (hard) => `He cooks behind ${numberWord(potsOf(hard))} pots. Land on one for its heat and it goes over them.`,
    rule: (hard) => `Land on the pot for its heat or more, and it goes over: that much on each of them, and 1 on you for each 100 of it, which Block doesn't stop. You can't land on Suet while a pot hangs. A Greedygut brings the next one as your turn ends, hotter than the last, and hits you for ${POT.swing[+hard]!} as he comes; after ${numberWord(potsOf(hard))} there are no more. Each turn a pot hangs it is ${POT.grows[+hard]!} hotter. Every third turn Suet dips you in it, for ${POT.dip[+hard]!} for each 100 of heat. When it goes over you're out of anybody's hands.`,
    name: "Over it goes",
    thing: "pot",
    pays: [],
    allFight: true,
    again: true,
    boss: "cook",
    target: { name: "the pot", held: true, all: ({ now }) => now.n },
    opens: ({ es, now }) => {
      now.n = heatOf(0, isHard(es));
      now.on = [0, HANGS];
    },
    turnStarts: ({ es, now }) => {
      if (es.enc.turn === 1) return;
      if (now.on[1] === HANGS && now.n > 0) now.n += POT.grows[+isHard(es)]!;
      now.on = [now.on[0]!, HANGS];
    },
    does: ({ es, now }, end) => {
      if (end.t !== "thing") return null;
      const left = potsOf(isHard(es)) - now.on[0]! - 1;
      return { n: now.n, says: left === 0 ? "That was the last one: nothing stands before Suet." : `Over it goes. ${left === 1 ? "One more" : `${left} more`} to come.` };
    },
    // Nobody stands that near a pot as big as a lane and stays dry: what no line is too good for.
    landCosts: ({ now }, landing) => (landing.items.some((i) => i.what === "thing") && splash(now.n) > 0 ? { n: splash(now.n), says: `It splashes: you lose ${splash(now.n)} health.` } : null),
    // Before it comes down on them: Suet is behind it no more.
    before: ({ s, now }) => {
      now.n = 0;
      now.on = [now.on[0]! + 1, TIPPED];
      s.grabbedBy = null;
    },
    out: (at, uid) => uid === cookOf(at) && at.now.n > 0,
    turnEnds: (at) => {
      const { es, now } = at;
      const [cook, hard] = [cookOf(at), isHard(es)];
      if (now.on[1] !== TIPPED || cook === null || now.on[0]! >= potsOf(hard)) return;
      const by = stepsIn(es, "brute", placeOf(es, cook));
      now.n = heatOf(now.on[0]!, hard);
      now.on = [now.on[0]!, BROUGHT];
      moved(es, now.n, 0, () => `A Greedygut brings the next pot: ${now.n}.`, by);
      heHitsHer(es, by, POT.swing[+hard]!);
    },
    attack: (at, uid, as) => (uid === cookOf(at) && showing(at.es, uid) === DIP ? { ...as, amount: Math.round((at.now.n / 100) * POT.dip[+isHard(at.es)]!) } : null),
    at: ({ now }) => (now.n > 0 ? 0 : 1),
    things: ({ now }) => ({ heat: Math.min(1, now.n / 800) }),
    chalked: ({ now }) => [now.n > 0 ? now.n : null],
    note: ({ es, now }) => {
      const left = potsOf(isHard(es)) - now.on[0]! - (now.n > 0 ? 1 : 0);
      return now.n === 0 ? (left > 0 ? null : "The last one is over") : left === 0 ? "The last one" : `${left} more to come`;
    },
  },
};

/** The Cook's pots, on Regular and on Hard: how many there are, how hot the first is as it is hung and how much hotter each next one, what one more turn over the fire adds, what he dips her for by each 100, and what whoever brings one hits her for as he comes. */
export const POT = { pots: [3, 4], heat: [90, 150], more: [90, 150], grows: [30, 50], dip: [3, 4], swing: [5, 6] } as const;
const potsOf = (hard: boolean): number => POT.pots[+hard]!;
const heatOf = (gone: number, hard: boolean): number => POT.heat[+hard]! + gone * POT.more[+hard]!;
const splash = (heat: number): number => Math.floor(heat / 100);
/** The move he dips her with (content/act2.ts). */
export const DIP = "Into the Pot";
/** The pot (`on`: how many are over, and this): it hangs; it went over this turn; the next was brought before her turn began. */
const [HANGS, TIPPED, BROUGHT] = [0, 1, 2];
const cookOf = ({ es }: Pick<SpotAt, "es">): number | null => kindOf(es, "cook")[0] ?? null;
const placeOf = (es: EncSim, uid: number): number => es.enc.enemies.findIndex((e) => (e.uid as number) === uid);

function platesLeft(at: SpotAt): number {
  const uid = wagonOf(at);
  const e = uid === null ? null : enemyByUid(at.es, uid as EnemyUid);
  return e === null || at.now.n === 0 ? 0 : Math.min(1, e.block / at.now.n);
}

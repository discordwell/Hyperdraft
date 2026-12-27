// A stand-in for the fight, behind the run's door (packages/run/src/fight-door.ts), so that the run can be played from
// its title to its end until the owner has picked the real one. They have hours free, he has patience; what they will do is
// in sight before the turn ends; whoever's week is full works for him. The run knows one thing of it beside the door: a won
// fight's result says who that is (`Signed`).

import { type CardInDeck, type Dice, type FightAct, type FightDoor, type Rules, die, loose, newDice, some } from "../../../packages/run/src/index.ts";
import { words } from "../content/words.ts";
import type { Work } from "./cards.ts";
import { GROWS, PEOPLE } from "./people.ts";

export type Foe = { readonly uid: string; readonly id: string; health: number; readonly max: number; /** Which of its hits comes next. */ move: number; readonly grows: number };
export type Fight = {
  readonly dice: Dice;
  readonly rules: Rules;
  readonly cards: readonly CardInDeck[];
  readonly you: { health: number; readonly max: number; shrug: number };
  /** All who were in the room as it began: whoever has no hour left free has signed. */
  foes: Foe[];
  /** The night bus is outside: whether she can still lean on the horn, and whether she did this turn. Null where she is not here. */
  horn: { left: boolean; now: boolean } | null;
  turn: number; energy: number;
  draw: string[]; hand: string[]; gone: string[];
};
/** A moment of a step, for the board to show: the fight then, whom it touches (a foe's uid, or "you"), and how long it stands. */
export type Shown = { readonly fight: Fight; readonly hits: readonly string[]; readonly ms: number };
/** What the run keeps of a won fight. */
export type Signed = { readonly signed: readonly string[] };

const HORN: FightAct = { key: "horn", kind: "horn", moves: false, text: "Lean on the horn" };
const END: FightAct = { key: "end", kind: "end", moves: false, text: "End your turn" };

export const cardOf = (f: Fight, uid: string): CardInDeck => f.cards.find((c) => c.uid === uid)!;
const faceOf = (f: Fight, uid: string) => words.face(cardOf(f, uid).id, cardOf(f, uid).level);
export const holdOut = (f: Fight): Foe[] => f.foes.filter((x) => x.health > 0);
const over = (f: Fight): "won" | "lost" | null => (f.you.health <= 0 ? "lost" : holdOut(f).length === 0 ? "won" : null);
/** What it takes off his patience as this turn ends, before he shrugs. */
export function hitOf(f: Fight, foe: Foe): number {
  if (f.horn?.now === true) return 0;
  const { hits } = PEOPLE[foe.id]!;
  const n = hits[foe.move % hits.length]!;
  return n === 0 ? 0 : Math.max(1, Math.round(n * foe.grows * f.rules.foeHits));
}

/** What a player may see of it. */
const see = (f: Fight): Fight => ({ ...f, dice: newDice(0), draw: [...f.draw].sort() });

/** Their part of a turn, on a copy, and each moment of it. */
export function turnOver(was: Fight): { readonly end: Fight; readonly moments: readonly Shown[] } {
  const f = structuredClone(was);
  const moments = holdOut(f).flatMap((foe): Shown[] => {
    const n = hitOf(f, foe);
    foe.move++;
    if (n === 0 || f.you.health <= 0) return [];
    const kept = Math.min(f.you.shrug, n);
    f.you.shrug -= kept;
    f.you.health = Math.max(0, f.you.health - (n - kept));
    return [{ fight: see(structuredClone(f)), hits: ["you", foe.uid], ms: 420 }];
  });
  return { end: f, moments };
}

function drawCards(f: Fight, n: number): void {
  for (let i = 0; i < n; i++) {
    if (f.draw.length === 0) f.draw = some(die(f.dice, "draw"), f.gone.splice(0), Infinity);
    f.hand.push(...f.draw.splice(-1));
  }
}

function begin(f: Fight): void {
  f.turn++;
  f.energy = f.rules["energy"]!;
  if (f.horn !== null) f.horn.now = false;
  f.you.shrug = f.turn === 1 ? f.rules["ready"]! : 0;
  drawCards(f, f.rules["cards"]! + (f.turn === 1 ? f.rules["early"]! : 0));
}

const aimed = (f: Fight, uid: string): boolean => words.aims(faceOf(f, uid).does) !== null;

function play(f: Fight, uid: string, at: string): readonly string[] {
  const { cost, does } = faceOf(f, uid);
  const touched = new Set<string>();
  f.energy -= cost!;
  f.gone.push(...f.hand.splice(f.hand.indexOf(uid), 1));
  const hands: Work = {
    hand(n, which) {
      for (const foe of holdOut(f)) if (which === "all" || foe.uid === at) (foe.health = Math.max(0, foe.health - n - f.rules["louder"]!)), touched.add(foe.uid);
    },
    shrug: (n) => void (f.you.shrug += n + f.rules["thicker"]!),
    draw: (n) => drawCards(f, n),
  };
  words.run(hands as Parameters<typeof words.run>[0], does);
  return [...touched];
}

export const door: FightDoor<Fight> = {
  start({ seed, act, foes, deck, health, healthMax, rules, begins }) {
    const dice = newDice(seed), grows = GROWS[act - 1] ?? 1;
    const f: Fight = {
      dice, rules, cards: deck, you: { health, max: healthMax, shrug: 0 },
      foes: foes.map((id, i) => ((max) => ({ uid: `e${i + 1}`, id, health: max, max, move: i, grows }))(Math.round(PEOPLE[id]!.hours * grows))),
      horn: begins?.includes("bus") === true ? { left: true, now: false } : null, turn: 0, energy: 0, draw: some(die(dice, "draw"), deck.map((c) => c.uid), Infinity), hand: [], gone: [],
    };
    begin(f);
    return f;
  },
  legal(f) {
    const plays = f.hand.flatMap((uid): FightAct[] => {
      const { cost } = faceOf(f, uid);
      if (cost === null || cost > f.energy) return [];
      const act = (key: string): FightAct => ({ key, kind: "play", moves: false, text: words.name(cardOf(f, uid).id) });
      return aimed(f, uid) ? holdOut(f).map((x) => act(`play:${uid}@${x.uid}`)) : [act(`play:${uid}`)];
    });
    return [...plays, ...(f.horn?.left === true ? [HORN] : []), END];
  },
  read: (f, key) => door.legal(f).find((a) => a.key === key) ?? null,
  step(was, act) {
    if (act.kind === "end") {
      const { end: f, moments } = turnOver({ ...was, hand: [], gone: [...was.gone, ...was.hand] });
      if (over(f) === null) begin(f);
      return { state: f, events: moments, reveals: true };
    }
    const f = structuredClone(was);
    if (act.kind === "horn") {
      f.horn = { left: false, now: true };
      return { state: f, events: [{ fight: see(f), hits: holdOut(f).map((x) => x.uid), ms: 500 }], reveals: false };
    }
    const [, uid, at] = /^play:([^@]+)@?(\w*)$/.exec(act.key)!;
    const hits = play(f, uid!, at!);
    // The end of a fight is seen in the room before the next page opens.
    return { state: f, events: [{ fight: see(f), hits, ms: over(f) === null ? 200 : 1300 }], reveals: f.hand.length >= was.hand.length };
  },
  forecast: (f) => turnOver(f).end,
  over,
  health: (f) => ({ you: f.you.health, youMax: f.you.max, foes: f.foes.reduce((n, x) => n + x.health, 0), foesMax: f.foes.reduce((n, x) => n + x.max, 0) }),
  value: (f) => f.you.health - holdOut(f).reduce((n, x) => n + 6 + x.health * 0.6, 0),
  guess: (f, seed) => ({ ...structuredClone(f), dice: newDice(seed), draw: some(loose(seed), f.draw, Infinity) }),
  see,
  result: (f) => ({ health: f.you.health, turns: f.turn, own: { signed: f.foes.map((x) => x.id) } satisfies Signed }),
};

// The fight, behind the run's door (packages/run/src/fight-door.ts): you and the foes on the floor, a hand of cards, and
// a plan for each foe that is fixed when the turn begins and kept as offsets, so that pushing a foe moves where it
// strikes. What the end of a turn does is worked out in one place, `foesAct`: the plans the board draws, the health END
// TURN says and the turn itself all come from it. The run never looks in here.

import type { CardInDeck, Dice, FightAct, FightDoor, Rules, Use } from "../../../packages/run/src/index.ts";
import { die, loose, newDice, some } from "../../../packages/run/src/index.ts";
import { words } from "../content/words.ts";
import type { Floor } from "./cards.ts";
import type { Square, Way } from "./floor.ts";
import { DEEP, WAYS, WIDE, col, far, to, walk, wayTo } from "./floor.ts";
import type { Move } from "./foes.ts";
import { FOES, hitsOf } from "./foes.ts";

export type Foe = { readonly uid: string; readonly id: string; at: Square; health: number; /** Which of its moves comes next. */ move: number; /** How far off it means to go, and the way it will face there. */ goes: Way; faces: Way };
export type Fight = {
  readonly dice: Dice;
  readonly rules: Rules;
  readonly cards: readonly CardInDeck[];
  readonly you: { at: Square; health: number; readonly max: number };
  foes: Foe[];
  holes: Square[];
  turn: number;
  energy: number;
  draw: string[];
  hand: string[];
  gone: string[];
};
/** A moment of a step, for the board to show: the fight then, the squares being hit, and how long it stands. */
export type Shown = { readonly fight: Fight; readonly hits: readonly Square[]; readonly ms: number };
/** What a foe will do as the turn ends. */
export type Will = { readonly uid: string; readonly from: Square; readonly at: Square; readonly hits: readonly Square[]; readonly n: number };

/** What it costs to be pushed into a wall or a body, for both. */
export const BUMP = 3;
const END: FightAct = { key: "end", kind: "end", moves: false, text: "End your turn" };

const floor = Array.from({ length: WIDE * DEEP }, (_, s): Square => s);
const foeAt = (f: Fight, s: Square): Foe | undefined => f.foes.find((x) => x.at === s);
const body = (f: Fight, s: Square): boolean => f.you.at === s || foeAt(f, s) !== undefined;
const free = (f: Fight, s: Square): boolean => !body(f, s) && !f.holes.includes(s);
export const moveOf = (foe: Foe): Move => FOES[foe.id]!.moves[foe.move % FOES[foe.id]!.moves.length]!;
export const cardOf = (f: Fight, uid: string): CardInDeck => f.cards.find((c) => c.uid === uid)!;
const faceOf = (f: Fight, uid: string) => words.face(cardOf(f, uid).id, cardOf(f, uid).level);
const over = (f: Fight): "won" | "lost" | null => (f.you.health <= 0 ? "lost" : f.foes.length === 0 ? "won" : null);

function hurt(f: Fight, s: Square, n: number): void {
  const foe = foeAt(f, s);
  if (foe !== undefined) foe.health -= n;
  if (f.you.at === s) f.you.health = Math.max(0, f.you.health - n);
  f.foes = f.foes.filter((x) => x.health > 0);
}

function push(f: Fight, foe: Foe, [x, y]: Way, squares: number): void {
  if (FOES[foe.id]!.heavy) return;
  for (let i = 0; i < squares; i++) {
    const next = to(foe.at, x, y);
    if (next === null || body(f, next)) {
      if (next !== null && next !== f.you.at) hurt(f, next, BUMP);
      return next === f.you.at ? undefined : hurt(f, foe.at, BUMP);
    }
    foe.at = next;
    if (f.holes.includes(next)) return hurt(f, next, foe.health);
  }
}

/** Each foe in turn goes where it meant to, if that square is still free, and hits what stands where it strikes, foes too. */
function foesAct(f: Fight, told: (will: Will) => void): void {
  for (const { uid } of [...f.foes]) {
    const foe = f.foes.find((x) => x.uid === uid);
    if (foe === undefined) continue;
    const from = foe.at;
    const goes = to(from, ...foe.goes);
    if (goes !== null && free(f, goes)) foe.at = goes;
    const { shape, n } = moveOf(foe);
    const hits = hitsOf(shape, foe.at, foe.faces, (s) => body(f, s));
    foe.move++;
    const will = { uid, from, at: foe.at, hits, n: Math.max(1, Math.round(n * f.rules.foeHits)) };
    for (const s of hits) hurt(f, s, will.n);
    told(will);
  }
}

/** How many steps each square is from you, round the holes and through the bodies. */
const stepsTo = (f: Fight): ((s: Square) => number) => {
  const steps = walk(f.you.at, Infinity, (s) => !f.holes.includes(s));
  return (s) => steps.get(s) ?? WIDE * DEEP;
};

/** Each foe looks for a square to hit you from, and else comes nearer; those before it are taken to have gone. */
function plan(f: Fight): void {
  const then = structuredClone(f);
  const off = stepsTo(f);
  for (const foe of f.foes) {
    const { steps, shape } = moveOf(foe);
    const others = then.foes.filter((x) => x.uid !== foe.uid);
    let best = -Infinity;
    for (const at of [foe.at, ...walk(foe.at, steps, (s) => free(then, s)).keys()])
      for (const way of WAYS) {
        const hits = hitsOf(shape, at, way, (s) => s === then.you.at || others.some((x) => x.at === s));
        const worth = (hits.includes(f.you.at) ? 100 : 0) - 40 * others.filter((x) => hits.includes(x.at)).length - off(at) - far(hits[0] ?? at, f.you.at) / 10;
        if (worth <= best) continue;
        best = worth;
        foe.goes = [col(at) - col(foe.at), (at - col(at) - foe.at + col(foe.at)) / WIDE];
        foe.faces = way;
      }
    then.foes.find((x) => x.uid === foe.uid)!.at = to(foe.at, ...foe.goes)!;
  }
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
  drawCards(f, f.rules["cards"]!);
  plan(f);
}

/** The squares a card can be played at, or null for one that is played at none. */
function aims(f: Fight, does: readonly Use[]): Square[] | null {
  const u = does.find((x) => words.aims([x]) !== null);
  if (u === undefined) return null;
  const reach = (u["reach"] as number | undefined) ?? 1;
  if (u.v === "go") return [...walk(f.you.at, (u["n"] as number) + f.rules["stride"]!, (s) => free(f, s)).keys()];
  if (u.v === "dig") return floor.filter((s) => s !== f.you.at && far(s, f.you.at) <= reach && !f.holes.includes(s) && !FOES[foeAt(f, s)?.id ?? ""]?.heavy);
  return WAYS.flatMap((way) => hitsOf("line", f.you.at, way, (s) => foeAt(f, s) !== undefined).slice(0, reach).filter((s) => foeAt(f, s) !== undefined));
}

function play(f: Fight, uid: string, at: Square): void {
  const { cost, does } = faceOf(f, uid);
  f.energy -= cost!;
  f.gone.push(...f.hand.splice(f.hand.indexOf(uid), 1));
  const beside = (): Foe[] => WAYS.flatMap(([x, y]) => foeAt(f, to(f.you.at, x, y) ?? -1) ?? []);
  const of = (which: "aim" | "beside"): Foe[] => (which === "aim" ? f.foes.filter((x) => x.at === at) : beside());
  const hands: Floor = {
    go: () => void (f.you.at = at),
    strike: (n, which) => of(which).forEach((foe) => hurt(f, foe.at, n + f.rules["strike"]!)),
    push: (n, which) => of(which).forEach((foe) => push(f, foe, wayTo(f.you.at, foe.at)!.map((d) => d * Math.sign(n)) as [number, number], Math.abs(n))),
    dig() {
      f.holes.push(at);
      hurt(f, at, Infinity);
    },
    draw: (n) => drawCards(f, n),
    energy: (n) => void (f.energy += n),
  };
  words.run(hands as Parameters<typeof words.run>[0], does);
}

const see = (f: Fight): Fight => ({ ...f, dice: newDice(0), draw: [...f.draw].sort() });

export const door: FightDoor<Fight> = {
  start({ seed, foes, deck, health, healthMax, rules }) {
    const dice = newDice(seed);
    const d = die(dice, "floor");
    const at = some(d, floor.filter((s) => col(s) > 4), foes.length);
    const f: Fight = {
      dice, rules, cards: deck, you: { at: to(0, 1, Math.floor(DEEP / 2))!, health, max: healthMax },
      foes: foes.map((id, i) => ({ uid: `e${i + 1}`, id, at: at[i]!, health: FOES[id]!.health, move: 0, goes: [0, 0], faces: [-1, 0] })),
      holes: some(d, floor.filter((s) => col(s) > 1 && col(s) < 5), 3), turn: 0, energy: 0, draw: some(die(dice, "draw"), deck.map((c) => c.uid), Infinity), hand: [], gone: [],
    };
    begin(f);
    return f;
  },
  legal(f) {
    if (over(f) !== null) return [END];
    const plays = f.hand.flatMap((uid): FightAct[] => {
      const { cost, does } = faceOf(f, uid);
      if (cost === null || cost > f.energy) return [];
      const act = (key: string): FightAct => ({ key, kind: "play", moves: does.some((u) => u.v === "go"), text: words.name(cardOf(f, uid).id) });
      return aims(f, does)?.map((s) => act(`play:${uid}@${s}`)) ?? [act(`play:${uid}`)];
    });
    return [...plays, END];
  },
  read: (f, key) => door.legal(f).find((a) => a.key === key) ?? null,
  step(was, act) {
    const f = structuredClone(was);
    const events: Shown[] = [];
    if (act.kind !== "end") {
      const [, uid, at] = /^play:([^@]+)@?(\d*)$/.exec(act.key)!;
      play(f, uid!, Number(at));
      return { state: f, events: [{ fight: see(f), hits: [], ms: 180 }], reveals: f.hand.length >= was.hand.length };
    }
    f.gone.push(...f.hand.splice(0));
    foesAct(f, ({ hits }) => events.push({ fight: see(f), hits, ms: 520 }));
    if (over(f) === null) begin(f);
    return { state: f, events, reveals: true };
  },
  forecast(was) {
    const f = structuredClone(was);
    foesAct(f, () => undefined);
    return f;
  },
  over,
  health: (f) => ({ you: f.you.health, youMax: f.you.max, foes: f.foes.reduce((n, x) => n + x.health, 0), foesMax: f.foes.reduce((n, x) => n + FOES[x.id]!.health, 0) }),
  // A foe is worth the hits it still has in it, and one far off is a turn away from being hit.
  value(f) {
    const off = stepsTo(f);
    return f.you.health - f.foes.reduce((n, x) => n + 5 + x.health * 0.6 + off(x.at) * 0.3, 0);
  },
  guess: (f, seed) => ({ ...structuredClone(f), dice: newDice(seed), draw: some(loose(seed), f.draw, Infinity) }),
  see,
  result: (f) => ({ health: f.you.health, turns: f.turn }),
};

/** A fight that stands still, as the board shows it. */
export const atRest = (f: Fight): Shown => ({ fight: see(f), hits: [], ms: 0 });

/** What each foe will do if the turn ends now, in the order they do it. */
export function willDo(f: Fight): readonly Will[] {
  const all: Will[] = [];
  foesAct(structuredClone(f), (w) => all.push(w));
  return all;
}

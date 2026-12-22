// A small fight to stand behind the door until the real one does, so that whole runs can be walked. She has a hand for
// each arm: a card wants some of them for the turn, a foe she grips keeps one for as long as she holds on, and what she
// holds when the last foe breaks is hers. Containers are thrown. Nothing here is the game's; it goes when `fight/` comes.

import { rollAt } from "./dice.ts";
import { type FightDoor, type FightSetup, pocket } from "./fight-door.ts";
import type { Hands } from "./run-verbs.ts";
import type { CardInDeck, Foe, Json, Person, Rank, Use } from "./types.ts";
import { harderAt } from "./siege.ts";
import { type Tongue, verb } from "./verbs.ts";

export type StandInFoe = Foe & { readonly blood: number; readonly hit: number };

type Them = { readonly id: string; readonly kind: string; blood: number; readonly max: number; readonly hit: number; /** What it does if the turn ends now. */ plan: number; /** Hands of hers on it. */ held: number; gone: boolean };
export type StandIn = {
  readonly setup: FightSetup;
  rolled: number;
  turn: number;
  blood: number;
  bloodMax: number;
  containers: number;
  guard: number;
  /** Hands still free this turn. */
  free: number;
  hand: CardInDeck[];
  pile: CardInDeck[];
  used: CardInDeck[];
  foes: Them[];
  counts: Record<string, Record<string, number>>;
  earned: Use[];
  over: "won" | "lost" | null;
};

/** What a wound costs that was open before the fight. */
const WOUND = 5;
/** Hands it takes to hold on to a foe of a rank. */
const GRIP: Readonly<Record<Rank, number>> = { fight: 1, hard: 2, boss: 2 };
/** `city`: what each lit quarter does to a foe each turn, in the last fight. `shots`: how many shots of the real fight a foe's one blow a turn stands for, each of which the siege makes harder. */
export const STAND_IN = { hinders: 2, thrown: 8, draw: 5, city: 1, shots: 1.5 };

type FightHands = Hands & { hit(n: number): void; sweep(n: number): void; guard(n: number): void; grip(): void; draw(n: number): void; hand(n: number): void };
export type FightWords = Readonly<Record<"hit" | "sweep" | "guard" | "draw" | "hand" | "harder" | "tougher" | "draws", (n: number) => string>> & { grip(): string };
type N = { readonly n: number };

export const standInVerbs = (say: FightWords) => ({
  hit: verb<N, FightHands>({ run: (c, p) => c.hit(p.n), words: (p) => say.hit(p.n), worth: (p) => p.n, aims: "foe", makes: ["hit"] }),
  sweep: verb<N, FightHands>({ run: (c, p) => c.sweep(p.n), words: (p) => say.sweep(p.n), worth: (p) => p.n * 1.6, makes: ["hit"] }),
  guard: verb<N, FightHands>({ run: (c, p) => c.guard(p.n), words: (p) => say.guard(p.n), worth: (p) => p.n * 0.9 }),
  grip: verb<Record<never, never>, FightHands>({ run: (c) => c.grip(), words: () => say.grip(), worth: () => 6, aims: "foe", makes: ["grip"] }),
  draw: verb<N, FightHands>({ run: (c, p) => c.draw(p.n), words: (p) => say.draw(p.n), worth: (p) => p.n * 4 }),
  hand: verb<N, FightHands>({ run: (c, p) => c.hand(p.n), words: (p) => say.hand(p.n), worth: (p) => p.n * 6 }),
  harder: verb<N>({ rule: (r, p) => void (r["harder"] = (r["harder"] ?? 0) + p.n), words: (p) => say.harder(p.n), worth: (p) => p.n * 30 }),
  tougher: verb<N>({ rule: (r, p) => void (r["tougher"] = (r["tougher"] ?? 0) + p.n), words: (p) => say.tougher(p.n), worth: (p) => p.n * 20 }),
  draws: verb<N>({ rule: (r, p) => void (r["draws"] = (r["draws"] ?? 0) + p.n), words: (p) => say.draws(p.n), worth: (p) => p.n * 40 }),
});

export function standIn(book: { readonly tongue: Tongue<Hands>; readonly foes: Readonly<Record<string, StandInFoe>>; readonly people: Readonly<Record<string, Person>> }): FightDoor<StandIn> {
  const roll = (f: StandIn): number => rollAt(f.setup.seed, f.rolled++);
  const rule = (f: StandIn, name: string): number => f.setup.rules[name] ?? 0;
  const alive = (x: Them): boolean => x.blood > 0 && !x.gone;
  const copy = (f: StandIn): StandIn => ({ ...f, hand: [...f.hand], pile: [...f.pile], used: [...f.used], foes: f.foes.map((x) => ({ ...x })), earned: [...f.earned], counts: { ...f.counts } });

  const draw = (f: StandIn, n: number): void => {
    for (let i = 0; i < n; i++) {
      if (f.pile.length === 0) [f.pile, f.used] = [f.used, []];
      if (f.pile.length === 0) return;
      f.hand.push(...f.pile.splice(Math.floor(roll(f) * f.pile.length), 1));
    }
  };
  const plan = (f: StandIn): void => {
    for (const x of f.foes) x.plan = Math.round(x.hit * (0.75 + roll(f) * 0.5) * f.setup.rules.foeHits) + Math.round(STAND_IN.shots * harderAt(f.setup.lights));
  };
  const hurt = (f: StandIn, x: Them | undefined, n: number): void => {
    if (!x || !alive(x)) return;
    x.blood = Math.max(0, x.blood - n - rule(f, "harder"));
    if (f.foes.every((y) => !alive(y))) f.over = "won";
  };
  const hands = (f: StandIn, at?: Them): FightHands => ({
    ...pocket(f.earned, {
      blood: (n) => void (f.blood = Math.min(f.bloodMax, Math.max(1, f.blood + n))),
      bloodMax: (n) => void (f.bloodMax += n),
    }),
    hit: (n) => hurt(f, at ?? f.foes.find(alive), n),
    sweep: (n) => f.foes.forEach((x) => hurt(f, x, n)),
    guard: (n) => void (f.guard += n + rule(f, "tougher")),
    grip: () => {
      const x = at ?? f.foes.find(alive);
      if (x) x.held = Math.max(x.held, GRIP[f.setup.rank]);
    },
    draw: (n) => draw(f, n),
    hand: (n) => void (f.free += n),
  });
  const moment = (f: StandIn, on: string): void => {
    for (const p of f.setup.people) for (const h of book.people[p.id]?.when ?? []) {
      if (h.on !== on) continue;
      if (h.every !== undefined) {
        const c = { ...(f.counts[p.id] ?? p.counts) };
        c[on] = ((c[on] ?? 0) + 1) % h.every;
        f.counts[p.id] = c;
        if (c[on] !== 0) continue;
      }
      book.tongue.run(hands(f) as Hands, h.does);
    }
  };
  /** Hands that let go of nothing are what is left for the turn. */
  const begin = (f: StandIn): void => {
    f.turn++;
    f.guard = 0;
    f.free = Math.max(0, f.setup.arms.length - f.foes.reduce((n, x) => n + (x.gone ? 0 : x.held), 0));
    if (f.turn === 1 && f.setup.begins.includes("tired")) f.free = Math.max(1, f.free - 1);
    if (f.turn === 1 && f.setup.begins.includes("rested")) f.free += 1;
    if (f.turn === 1 && f.setup.begins.includes("wounded")) f.blood = Math.max(1, f.blood - WOUND);
    f.used.push(...f.hand.splice(0));
    draw(f, STAND_IN.draw + rule(f, "draws"));
    moment(f, "turnBegun");
  };
  const strike = (f: StandIn): void => {
    if (f.turn === 1 && f.setup.begins.includes("unseen")) return;
    for (const x of f.foes) {
      if (!alive(x)) continue;
      const blow = Math.max(0, Math.round(x.plan * (f.turn === 1 && f.setup.begins.includes("seen") ? 1.5 : 1)) - x.held * STAND_IN.hinders);
      const through = Math.max(0, blow - f.guard);
      f.guard = Math.max(0, f.guard - blow);
      f.blood -= through;
    }
    if (f.blood <= 0) [f.blood, f.over] = [0, "lost"];
  };
  const city = (f: StandIn): void => {
    const x = f.foes.find(alive);
    if (f.setup.city > 0) hurt(f, x, f.setup.city * STAND_IN.city);
  };
  /** What breaks loose with nobody holding it drifts away. */
  const drift = (f: StandIn): void => {
    for (const x of f.foes) if (x.blood <= 0 && x.held < GRIP[f.setup.rank]) x.gone = true;
  };
  type Doing = { readonly kind: "play" | "grip" | "throw" | "drop" | "end"; readonly foe?: Them; readonly card?: CardInDeck };
  const all = (f: StandIn): { key: string; text: string; doing: Doing }[] => {
    if (f.over) return [];
    const foes = f.foes.filter(alive);
    return [
      ...f.hand.flatMap((c) => {
        const face = book.tongue.face(c.id, c.way);
        if (face.hands === null || face.hands > f.free) return [];
        const text = book.tongue.name(c.id);
        return book.tongue.aims(face.does) === "foe"
          ? foes.map((x) => ({ key: `play:${c.uid}:${x.id}`, text: `${text}: ${book.tongue.name(x.kind)}`, doing: { kind: "play" as const, card: c, foe: x } }))
          : [{ key: `play:${c.uid}`, text, doing: { kind: "play" as const, card: c } }];
      }),
      ...(f.free > 0 ? foes.filter((x) => x.held < GRIP[f.setup.rank]).map((x) => ({ key: `grip:${x.id}`, text: `Grip ${book.tongue.name(x.kind)}`, doing: { kind: "grip" as const, foe: x } })) : []),
      ...(f.free > 0 && f.containers > 0 ? foes.map((x) => ({ key: `throw:${x.id}`, text: `Throw a container at ${book.tongue.name(x.kind)}`, doing: { kind: "throw" as const, foe: x } })) : []),
      ...f.foes.filter((x) => x.held > 0 && !x.gone).map((x) => ({ key: `drop:${x.id}`, text: `Let go of ${book.tongue.name(x.kind)}`, doing: { kind: "drop" as const, foe: x } })),
      { key: "end", text: "End turn", doing: { kind: "end" as const } },
    ];
  };
  const moves = false;

  const door: FightDoor<StandIn> = {
    start(setup) {
      const f: StandIn = {
        setup, rolled: 0, turn: 0, blood: setup.blood, bloodMax: setup.bloodMax, containers: setup.containers, guard: 0, free: 0, hand: [], pile: [...setup.deck], used: [], counts: {}, earned: [], over: null,
        foes: setup.foes.map((kind, i) => {
          const k = book.foes[kind] as StandInFoe;
          return { id: `f${i}`, kind, blood: k.blood, max: k.blood, hit: k.hit, plan: 0, held: 0, gone: false };
        }),
      };
      plan(f);
      moment(f, "fightBegun");
      begin(f);
      return f;
    },
    legal: (f) => all(f).map(({ key, text, doing }) => ({ key, kind: doing.kind, moves, text })),
    read: (f, key) => {
      const a = all(f).find((x) => x.key === key);
      return a ? { key, kind: a.doing.kind, moves, text: a.text } : null;
    },
    step(was, act) {
      const f = copy(was);
      const doing = all(f).find((x) => x.key === act.key)?.doing;
      if (!doing) throw new Error(`"${act.key}" cannot be done`);
      const before = f.rolled;
      const { foe, card } = doing;
      const events: Json[] = [{ t: doing.kind, ...(foe ? { foe: foe.id } : {}), ...(card ? { card: card.id } : {}) }];
      if (doing.kind === "play" && card) {
        const face = book.tongue.face(card.id, card.way);
        f.free -= face.hands ?? 0;
        f.hand = f.hand.filter((c) => c !== card);
        f.used.push(card);
        book.tongue.run(hands(f, foe) as Hands, face.does);
      } else if (doing.kind === "grip" && foe) {
        // Where a boss is thin, the first hand counts double.
        foe.held += foe.held === 0 && f.setup.begins.includes("weak") ? 2 : 1;
        f.free--;
      } else if (doing.kind === "throw") {
        f.containers--;
        f.free--;
        hurt(f, foe, STAND_IN.thrown);
      } else if (doing.kind === "drop" && foe) {
        foe.held = 0;
        drift(f);
      } else {
        strike(f);
        if (f.over === null) city(f);
        if (f.over === null) {
          drift(f);
          plan(f);
          begin(f);
        }
      }
      return { state: f, events, reveals: f.rolled !== before };
    },
    forecast(was) {
      const f = copy(was);
      if (f.over === null) strike(f);
      if (f.over === null) city(f);
      return f;
    },
    over: (f) => f.over,
    health: (f) => ({ you: f.blood, youMax: f.bloodMax, foes: f.foes.reduce((n, x) => n + x.blood, 0), foesMax: f.foes.reduce((n, x) => n + x.max, 0) }),
    value(f) {
      if (f.over === "lost") return -1000;
      const { rank, act } = f.setup;
      const need = GRIP[rank];
      const wrecks = f.foes.reduce((n, x) => n + (x.gone ? 0 : Math.min(1, x.held / need) * (x.blood > 0 ? 10 - 6 * (x.blood / x.max) : 14)), 0);
      const left = f.foes.reduce((n, x) => n + x.blood + (alive(x) ? 3 + x.hit : 0), 0);
      return f.blood * (f.blood < 25 ? 1.4 : 1) + f.containers * 3 + (rank === "boss" && act === 3 ? 0 : wrecks) - left * 0.7 + (f.over === "won" ? 20 : 0);
    },
    guess: (f, seed) => ({ ...f, setup: { ...f.setup, seed } }),
    see: (f) => ({ turn: f.turn, blood: f.blood, bloodMax: f.bloodMax, containers: f.containers, guard: f.guard, free: f.free, hands: f.setup.arms.length, hand: f.hand, foes: f.foes, pile: f.pile.length, used: f.used.length, lights: f.setup.lights, city: f.setup.city, grip: GRIP[f.setup.rank] }),
    result: (f) => ({
      blood: f.blood, containers: f.containers, turns: f.turn, earned: f.earned, counts: f.counts,
      wrecks: f.foes.filter((x) => !x.gone && x.held >= GRIP[f.setup.rank]).map((x) => ({ foe: x.kind, parts: book.foes[x.kind]?.parts ?? [] })),
    }),
  };
  return door;
}

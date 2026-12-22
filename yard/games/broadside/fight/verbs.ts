// The verbs of the fight: what a card does where it is loaded and what it does at the wheel, what a souvenir does, how
// each is said and what it is worth. A verb of a loaded card writes into the card's Kit, which is all the road reads of
// a card; a verb of the wheel or of a souvenir acts at once, with the fight's hands.

import type { Hands } from "../rules/run-verbs.ts";
import type { Rules, Use } from "../rules/types.ts";
import type { Tongue, Verb } from "../rules/verbs.ts";
import { norm, type Side } from "./geo.ts";
import { K } from "./numbers.ts";
import type { Fight } from "./state.ts";

/** What a honk can count: each adds so much to a hit. The rules know how many there are. */
export type Count = "aims" | "loaded" | "aboard" | "speed" | "driven" | "bend" | "met" | "passes" | "bite" | "bites";

/** What a card is on the road. */
export type Kit = {
  /** The room it takes in a side. */
  room: number;
  /** The sides it can be loaded in; empty: only the wheel. */
  sides: readonly Side[];
  /** What one place at the wheel gives. */
  readonly wheel: "turn" | "thrust";
  /** What it also does at the wheel. */
  helm: readonly Use[];
  /** It does not honk: it stays where it is loaded. */
  stays: boolean;
  once: boolean;
  hit: number; times: number;
  /** Times harder door to door. */
  close: number;
  tally: number; wait: number; spill: number; run: number;
  drill: number;
  again: 0 | 1 | 2;
  push: number;
  /** What a crash of the ship it shoved does. */
  crash: number;
  pile: number;
  spin: 0 | 1 | 2;
  /** How far it shoves what is near where the drive ends. */
  burst: number;
  heavy: number;
  save: number;
  /** So much more for each of these. */
  more: readonly { readonly of: Count; readonly n: number }[];
  /** It hits what is behind the ship it hits, too: the next one, or all. */
  through: 0 | 1 | 2;
  /** Its side (1) or it alone (2) keeps quiet the turn it is loaded; the turn after, its side hits so many times as hard. */
  hold: 0 | 1 | 2;
  /** A ship that touches it slides straight on so far. */
  slick: number;
  /** What it leaves on the road stays there for the fight. */
  lasts: boolean;
  halt: boolean;
  /** A burning ship hits you for less. */
  haze: boolean;
  /** Who aims at you when your drive ends burns so much. */
  glare: number;
  /** What a crash burns, and whether it also burns what is near. */
  fuel: number; fuelWide: boolean;
  /** So many times as hard from a side the ship cannot honk from. */
  blind: number;
  /** It does what the card loaded before it does, so many times. */
  echo: 0 | 1 | 2;
  /** Driving into a ship does not end your drive (1), and each one is a card next turn (2). */
  plow: 0 | 1 | 2;
  /** What a card left in the hand hits for as a cone behind you, and whether a card at the wheel is one, too. */
  litter: number; litterAll: boolean;
  /** How many times as hard drivers hit each other. */
  feud: number;
  /** What a wreck did not need goes to the nearest ship: of this card (1), or of its whole side (2). */
  over: 0 | 1 | 2;
  burn: number; kindle: number; spread: number; bellows: number; flash: number;
  guard: number; grow: number;
  loader: 0 | 1 | 2;
  far: number;
  mines: number; every: number;
  tar: number;
  keep: 0 | 1 | 2;
  smoke: boolean;
  prow: number;
  tow: 0 | 1 | 2;
  mute: 0 | 1 | 2;
  answer: number;
  /** Everything else it says is done when it first honks. */
  then: readonly Use[];
};

export const newKit = (room: number, wheel: "turn" | "thrust"): Kit => ({
  room, wheel, sides: ["port", "starboard", "bow", "stern"], helm: [], stays: false, once: false, hit: 0, times: 1, close: 2, tally: 0, wait: 0, spill: 0, run: 0, drill: 0, again: 0, push: 0, crash: 1, pile: 0, spin: 0, burst: 0, heavy: 0, save: 0, more: [], through: 0, hold: 0, slick: 0, lasts: false, halt: false, haze: false, glare: 0, fuel: 0, fuelWide: false, blind: 1, echo: 0, plow: 0, litter: 0, litterAll: false, feud: 1, over: 0,
  burn: 0, kindle: 0, spread: 0, bellows: 0, flash: 0, guard: 0, grow: 0, loader: 0, far: 1, mines: 0, every: 2, tar: 0, keep: 0, smoke: false, prow: 0, tow: 0, mute: 0, answer: 0, then: [],
});

/** What a fight verb acts with when it acts at once. */
export type AtFight = Hands & { readonly s: Fight; deal(n: number): void; /** How many drivers aim at where the drive ends now. */ aims(): number; /** Every driver aims again, at where the drive ends now. */ decoy(): void; /** The last cards at the wheel come back to the hand. */ recall(n: number): void; /** A new item on the clipboard, if the last one is over. */ renew(): void };

type FightVerb<P> = Verb<P, AtFight> & { kit?(k: Kit, p: P): void };
const verb = <P extends object>(v: FightVerb<P>): FightVerb<P> => v;

export type FightWords = {
  hit(n: number, times: number): string;
  near(times: number): string;
  tally(n: number): string;
  wait(n: number): string;
  spill(n: number): string;
  run(times: number): string;
  drill(n: number): string;
  again(always: boolean): string;
  push(n: number): string;
  crash(times: number): string;
  pile(n: number): string;
  spin(all: boolean): string;
  burst(n: number): string;
  heavy(n: number): string;
  save(times: number): string;
  stare(n: number): string;
  more: Readonly<Record<Count, (n: number, alone: boolean) => string>>;
  through(all: boolean): string;
  hold(times: number, alone: boolean): string;
  slick(n: number): string;
  lasts(): string;
  halt(): string;
  haze(): string;
  glare(n: number): string;
  fuel(n: number, wide: boolean): string;
  blind(times: number): string;
  echo(times: number): string;
  plow(cards: boolean): string;
  litter(n: number, all: boolean): string;
  feud(times: number): string;
  over(side: boolean): string;
  straight(): string;
  about(keeps: boolean): string;
  decoy(): string;
  recall(n: number): string;
  renew(): string;
  bumper(n: number): string;
  grow(n: number): string;
  burn(n: number): string;
  kindle(n: number): string;
  spread(n: number): string;
  bellows(times: number): string;
  flash(times: number): string;
  reload(both: boolean): string;
  far(): string;
  cones(n: number, every: number): string;
  tar(times: number): string;
  keep(wide: boolean): string;
  smoke(): string;
  prow(times: number): string;
  tow(all: boolean): string;
  mute(all: boolean): string;
  answer(times: number): string;
  once(): string;
  wheel(words: string): string;
  top(n: number): string;
  skid(): string;
  back(): string;
  draw(n: number): string;
  bend(n: number): string;
  gas(n: number): string;
  leak(n: number): string;
  loud(n: number): string;
  bumpers(n: number): string;
  hand(n: number): string;
  sides(n: number): string;
  trunk(n: number): string;
  keel(): string;
  hot(n: number): string;
  spark(): string;
  parade(n: number): string;
  bell(n: number): string;
};

/** How many times as hard a side hits that has kept quiet for a turn. */
export const HELD = 3;
type N = { readonly n: number };
type X = { readonly times?: number };
/** `alone`: the card has no hit of its own, and the sentence says so. */
type More = N & { readonly alone?: true };
type None = Record<never, never>;
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const standing = (name: string, by = 1) => (r: Rules, p: { readonly n?: number }): void => void (r[name] = (r[name] ?? 0) + (p.n ?? 1) * by);

/** A verb that adds so much for each of something. The sentence stands alone when the card has no hit of its own. */
const more = (of: Count, words: (n: number, alone: boolean) => string, each: number, reads: readonly string[]): FightVerb<More> => ({
  kit: (k, p) => { k.more = [...k.more, { of, n: p.n }]; },
  words: (p) => words(p.n, p.alone === true),
  worth: (p) => p.n * each * 1.5,
  reads: ["loud", ...reads],
});

/** Worth is in points of hull, for a card that is honked about every other turn it is drawn. */
export const fightVerbs = (say: FightWords) => ({
  hit: verb<N & X>({ kit: (k, p) => { k.hit = p.n; k.times = p.times ?? 1; }, words: (p) => say.hit(p.n, p.times ?? 1), worth: (p) => (p.n + 1) * (p.times ?? 1) * 1.5, reads: ["loud"] }),
  near: verb<{ readonly times: number }>({ kit: (k, p) => { k.close = p.times; }, words: (p) => say.near(p.times), worth: (p) => p.times }),
  tally: verb<N>({ kit: (k, p) => { k.tally = p.n; }, words: (p) => say.tally(p.n), worth: (p) => p.n * 1.6, reads: ["passes"] }),
  wait: verb<N>({ kit: (k, p) => { k.wait = p.n; }, words: (p) => say.wait(p.n), worth: (p) => p.n * 1.6 }),
  spill: verb<N>({ kit: (k, p) => { k.spill = p.n; }, words: (p) => say.spill(p.n), worth: (p) => p.n * 1.8, reads: ["cards"] }),
  run: verb<X>({ kit: (k, p) => { k.run = 1; k.times = p.times ?? 1; }, words: (p) => say.run(p.times ?? 1), worth: (p) => 10 * (p.times ?? 1), reads: ["speed", "loud"] }),
  drill: verb<N>({ kit: (k, p) => { k.drill = p.n; }, words: (p) => say.drill(p.n), worth: (p) => p.n * 9, makes: ["loud"] }),
  again: verb<{ readonly always?: true }>({ kit: (k, p) => { k.again = p.always ? 2 : 1; }, words: (p) => say.again(p.always === true), worth: (p) => (p.always ? 8 : 4), reads: ["passes"] }),
  push: verb<N>({ kit: (k, p) => { k.push = p.n; }, words: (p) => say.push(p.n), worth: (p) => p.n * 1.6, makes: ["shove"] }),
  crash: verb<{ readonly times: number }>({ kit: (k, p) => { k.crash = p.times; }, words: (p) => say.crash(p.times), worth: (p) => p.times * 2, reads: ["shove"] }),
  pile: verb<N>({ kit: (k, p) => { k.pile = p.n; }, words: (p) => say.pile(p.n), worth: (p) => p.n * 7, reads: ["shove"] }),
  spin: verb<{ readonly all?: true }>({ kit: (k, p) => { k.spin = p.all ? 2 : 1; }, words: (p) => say.spin(p.all === true), worth: (p) => (p.all ? 16 : 11) }),
  burst: verb<N>({ kit: (k, p) => { k.burst = p.n; }, words: (p) => say.burst(p.n), worth: (p) => p.n * 3.2, makes: ["shove"] }),
  heavy: verb<N>({ kit: (k, p) => { k.stays = true; k.heavy = p.n; }, words: (p) => say.heavy(p.n), worth: (p) => p.n * 8, reads: ["shove"], makes: ["loads"] }),
  save: verb<X>({ kit: (k, p) => { k.stays = true; k.save = p.times ?? 1; }, words: (p) => say.save(p.times ?? 1), worth: (p) => 13 * (p.times ?? 1), makes: ["loads"] }),
  stare: verb<N>({ run: (c, p) => c.deal(p.n * c.aims()), words: (p) => say.stare(p.n), worth: (p) => p.n * 8, reads: ["aims"], makes: ["cards"] }),
  dare: verb<More>(more("aims", (n, alone) => say.more.aims(n, alone), 1.7, ["aims"])),
  full: verb<More>(more("loaded", (n, alone) => say.more.loaded(n, alone), 4.5, ["loads"])),
  aboard: verb<More>(more("aboard", (n, alone) => say.more.aboard(n, alone), 6, ["loads", "cards"])),
  speed: verb<More>(more("speed", (n, alone) => say.more.speed(n, alone), 5, [])),
  brake: verb<More>(more("driven", (n, alone) => say.more.driven(n, alone), 2, [])),
  donut: verb<More>(more("bend", (n, alone) => say.more.bend(n, alone), 1.5, [])),
  met: verb<More>(more("met", (n, alone) => say.more.met(n, alone), 1.6, ["passes"])),
  passes: verb<More>(more("passes", (n, alone) => say.more.passes(n, alone), 4, ["passes"])),
  taste: verb<More>(more("bite", (n, alone) => say.more.bite(n, alone), 15, [])),
  tastes: verb<More>(more("bites", (n, alone) => say.more.bites(n, alone), 20, ["aims"])),
  blind: verb<{ readonly times: number }>({ kit: (k, p) => { k.blind = p.times; }, words: (p) => say.blind(p.times), worth: (p) => p.times * 2, reads: ["quiet"] }),
  echo: verb<X>({ kit: (k, p) => { k.sides = ["port", "starboard"]; k.echo = p.times === 2 ? 2 : 1; }, words: (p) => say.echo(p.times ?? 1), worth: (p) => 9 * (p.times ?? 1), reads: ["loud"] }),
  plow: verb<{ readonly cards?: true }>({ kit: (k, p) => { k.stays = true; k.plow = p.cards ? 2 : 1; }, words: (p) => say.plow(p.cards === true), worth: (p) => (p.cards ? 16 : 11), reads: ["shove", "speed"], makes: ["loads", "shove", "passes"] }),
  litter: verb<N & { readonly wheel?: true }>({ kit: (k, p) => { k.stays = true; k.litter = p.n; k.litterAll = p.wheel === true; }, words: (p) => say.litter(p.n, p.wheel === true), worth: (p) => p.n * (p.wheel ? 3 : 2), reads: ["cards"], makes: ["loads"] }),
  feud: verb<{ readonly times: number }>({ kit: (k, p) => { k.stays = true; k.feud = p.times; }, words: (p) => say.feud(p.times), worth: (p) => p.times * 6, makes: ["loads"] }),
  over: verb<{ readonly side?: true }>({ kit: (k, p) => { k.over = p.side ? 2 : 1; }, words: (p) => say.over(p.side === true), worth: (p) => (p.side ? 9 : 5), reads: ["loud"] }),
  through: verb<{ readonly all?: true }>({ kit: (k, p) => { k.through = p.all ? 2 : 1; }, words: (p) => say.through(p.all === true), worth: (p) => (p.all ? 8 : 5) }),
  hold: verb<{ readonly alone?: true }>({ kit: (k, p) => { k.sides = ["port", "starboard", "bow"]; k.hold = p.alone ? 2 : 1; }, words: (p) => say.hold(HELD, p.alone === true), worth: (p) => (p.alone ? 16 : 10) }),
  slick: verb<N>({ kit: (k, p) => { k.sides = ["stern"]; k.slick = p.n; }, words: (p) => say.slick(p.n), worth: (p) => p.n * 3, reads: ["shove"], makes: ["shove"] }),
  lasts: verb<None>({ kit: (k) => { k.lasts = true; }, words: () => say.lasts(), worth: () => 6 }),
  halt: verb<None>({ kit: (k) => { k.halt = true; }, words: () => say.halt(), worth: () => 6 }),
  haze: verb<None>({ kit: (k) => { k.stays = true; k.haze = true; }, words: () => say.haze(), worth: () => 11, reads: ["fire"], makes: ["loads"] }),
  glare: verb<N>({ kit: (k, p) => { k.glare = p.n; }, words: (p) => say.glare(p.n), worth: (p) => p.n * 4, makes: ["fire"] }),
  fuel: verb<N & { readonly wide?: true }>({ kit: (k, p) => { k.stays = true; k.fuel = p.n; k.fuelWide = p.wide === true; }, words: (p) => say.fuel(p.n, p.wide === true), worth: (p) => p.n * (p.wide ? 6 : 4), reads: ["shove"], makes: ["loads", "fire"] }),
  bumper: verb<N>({ kit: (k, p) => { k.stays = true; k.guard = p.n; }, words: (p) => say.bumper(p.n), worth: (p) => p.n * 1.4, makes: ["loads"] }),
  grow: verb<N>({ kit: (k, p) => { k.grow = p.n; }, words: (p) => say.grow(p.n), worth: (p) => p.n * 1.6 }),
  burn: verb<N>({ kit: (k, p) => { k.burn = p.n; }, words: (p) => say.burn(p.n), worth: (p) => (p.n * (p.n + 1)) / 2 + 1, makes: ["fire"] }),
  kindle: verb<N>({ kit: (k, p) => { k.kindle = p.n; }, words: (p) => say.kindle(p.n), worth: (p) => p.n * 3, reads: ["fire"], makes: ["fire"] }),
  spread: verb<N>({ kit: (k, p) => { k.spread = p.n; }, words: (p) => say.spread(p.n), worth: (p) => p.n * 1.5 }),
  bellows: verb<{ readonly times: number }>({ kit: (k, p) => { k.bellows = p.times; }, words: (p) => say.bellows(p.times), worth: (p) => p.times * 5, reads: ["fire"] }),
  flash: verb<X>({ kit: (k, p) => { k.flash = p.times ?? 1; }, words: (p) => say.flash(p.times ?? 1), worth: (p) => 9 * (p.times ?? 1), reads: ["fire"] }),
  reload: verb<{ readonly both?: true }>({ kit: (k, p) => { k.stays = true; k.loader = p.both ? 2 : 1; }, words: (p) => say.reload(p.both === true), worth: (p) => (p.both ? 34 : 22), makes: ["loads"] }),
  far: verb<None>({ kit: (k) => { k.far = 2; }, words: () => say.far(), worth: () => 6, makes: ["passes"] }),
  cones: verb<N & { readonly every: number }>({ kit: (k, p) => { k.sides = ["stern"]; k.mines = p.n; k.every = p.every; }, words: (p) => say.cones(p.n, p.every), worth: (p) => (p.n * 2.6) / p.every + 4, reads: ["speed", "loud"] }),
  tar: verb<{ readonly times: number }>({ kit: (k, p) => { k.tar = p.times; }, words: (p) => say.tar(p.times), worth: (p) => p.times * 6 }),
  keep: verb<{ readonly wide?: true }>({ kit: (k, p) => { k.stays = true; k.keep = p.wide ? 2 : 1; }, words: (p) => say.keep(p.wide === true), worth: (p) => (p.wide ? 32 : 22), reads: ["fire"], makes: ["loads"] }),
  smoke: verb<None>({ kit: (k) => { k.sides = ["stern"]; k.smoke = true; }, words: () => say.smoke(), worth: () => 13 }),
  prow: verb<{ readonly times: number }>({ kit: (k, p) => { k.sides = ["bow"]; k.stays = true; k.prow = p.times; }, words: (p) => say.prow(p.times), worth: (p) => p.times * 7, reads: ["speed"] }),
  tow: verb<{ readonly all?: true }>({ kit: (k, p) => { k.tow = p.all ? 2 : 1; }, words: (p) => say.tow(p.all === true), worth: (p) => (p.all ? 15 : 11), makes: ["shove"] }),
  mute: verb<{ readonly all?: true }>({ kit: (k, p) => { k.mute = p.all ? 2 : 1; }, words: (p) => say.mute(p.all === true), worth: (p) => (p.all ? 13 : 9), makes: ["quiet"] }),
  answer: verb<X>({ kit: (k, p) => { k.stays = true; k.answer = p.times ?? 1; }, words: (p) => say.answer(p.times ?? 1), worth: (p) => 12 * (p.times ?? 1), makes: ["loads"] }),
  once: verb<None>({ kit: (k) => { k.once = true; }, words: () => say.once(), worth: () => -2 }),

  // At the wheel, and what a souvenir does when its moment comes.
  wheel: verb<{ readonly does: readonly Use[] }>({
    kit: (k, p) => { k.helm = p.does; },
    words: (p, t) => say.wheel(lower(t.words(p.does)).slice(0, -1)),
    worth: (p, at, t) => t.worth(p.does, at),
    inner: (p) => p.does,
  }),
  straight: verb<None>({ run: (c) => void (c.s.helm.straight = 1), words: () => say.straight(), worth: () => -3 }),
  about: verb<{ readonly keeps?: true }>({ run: (c, p) => { c.s.me.h = norm(c.s.me.h + 180); if (!p.keeps) c.s.me.len = K.SLOW; }, words: (p) => say.about(p.keeps === true), worth: (p) => (p.keeps ? 16 : 12), makes: ["passes"] }),
  decoy: verb<None>({ run: (c) => c.decoy(), words: () => say.decoy(), worth: () => 10, makes: ["aims"] }),
  recall: verb<N>({ run: (c, p) => c.recall(p.n), words: (p) => say.recall(p.n), worth: (p) => 4 + p.n * 6, reads: ["cards"], makes: ["cards"] }),
  renew: verb<None>({ run: (c) => c.renew(), words: () => say.renew(), worth: () => 13 }),
  top: verb<N>({ run: (c, p) => void (c.s.top += p.n), words: (p) => say.top(p.n), worth: (p) => p.n * 6, makes: ["speed"] }),
  skid: verb<None>({ run: (c) => void (c.s.helm.skid = 1), words: () => say.skid(), worth: () => 11 }),
  back: verb<None>({ run: (c) => void (c.s.helm.back = 1), words: () => say.back(), worth: () => 18, makes: ["passes"] }),
  draw: verb<N>({ run: (c, p) => c.deal(p.n), words: (p) => say.draw(p.n), worth: (p) => p.n * 5, makes: ["cards"] }),
  bend: verb<N>({ run: (c, p) => void (c.s.helm.turn += p.n), words: (p) => say.bend(p.n), worth: (p) => p.n * 3 }),
  gas: verb<N>({ run: (c, p) => void (c.s.helm.thrust += p.n), words: (p) => say.gas(p.n), worth: (p) => p.n * 3, makes: ["speed"] }),
  loud: verb<N>({ run: (c, p) => void (c.s.drill += p.n), words: (p) => say.loud(p.n), worth: (p) => p.n * 9, makes: ["loud"] }),
  bumpers: verb<N>({ run: (c, p) => void (c.s.skin += p.n), words: (p) => say.bumpers(p.n), worth: (p) => p.n }),
  leak: verb<N>({ words: (p) => say.leak(p.n), worth: (p) => -p.n - 3 }),

  // What stands as long as a souvenir is held.
  hand: verb<N>({ rule: standing("hand"), words: (p) => say.hand(p.n), worth: (p) => p.n * 55, makes: ["cards"] }),
  sides: verb<N>({ rule: standing("sides"), words: (p) => say.sides(p.n), worth: (p) => p.n * 60 }),
  trunk: verb<N>({ rule: standing("trunk"), words: (p) => say.trunk(p.n), worth: (p) => p.n * 25 }),
  keel: verb<None>({ rule: standing("keel"), words: () => say.keel(), worth: () => 45 }),
  hot: verb<N>({ rule: standing("hot"), words: (p) => say.hot(p.n), worth: (p) => p.n * 40, makes: ["fire"] }),
  spark: verb<None>({ rule: standing("spark"), words: () => say.spark(), worth: () => 40, reads: ["fire"] }),
  parade: verb<N>({ rule: standing("parade"), words: (p) => say.parade(p.n), worth: (p) => p.n * 20, reads: ["passes"] }),
  bell: verb<N>({ rule: standing("bell"), words: (p) => say.bell(p.n), worth: (p) => p.n * 45, reads: ["cards"] }),
});

/** Reads a card's kit off its verbs. */
export function kitOf<C>(tongue: Tongue<C>, verbs: Readonly<Record<string, unknown>>, id: string, level: number, wheel: "turn" | "thrust"): Kit {
  const face = tongue.face(id, level);
  const k = newKit(face.cost ?? 1, wheel);
  const then: Use[] = [];
  for (const u of face.does) {
    const v = verbs[u.v] as { kit?(k: Kit, p: Use): void } | undefined;
    if (v?.kit) v.kit(k, u);
    else then.push(u);
  }
  k.then = then;
  // A card with nothing to say in a side belongs to the wheel; one that cannot be played, to neither.
  if (face.cost === null || face.does.every((u) => u.v === "wheel" || u.v === "once")) k.sides = [];
  return k;
}

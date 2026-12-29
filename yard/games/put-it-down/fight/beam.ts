// The piano as a beam, seen from its straight side. He holds the left end (0), she the right one (1), and nine people can stand on its
// lid. A turn begins with it level and everybody on it; by hand it is tipped once a turn, and what was tipped is level again when the turn ends.
// The rungs of both (`reach`) are one health: a weight that nobody carries when a turn ends breaks one.
// Everything that moves on it moves here, and says so in `log` as it goes, for the board to show.

import type { CardInDeck, Dice, Rules } from "../../../packages/run/src/index.ts";
import { CAGE, CORNER, CROSS, HEAVIER, KINDS, type Kind, MOST, RISES, TAKES, TRIPS, type Trip } from "./foes.ts";
import { when } from "./times.ts";

/** His end, or hers. */
export type End = 0 | 1;
export const ENDS: readonly End[] = [0, 1];
export const PLACES = 9;
/** The middle seat, the fifth of the nine: whoever has it weighs on neither end. */
export const MID = 4;
/** As high as an end is ever held. */
export const TOP = 8;
/** Where both ends hang when a turn begins. */
export const START = 7;
/** What a crate takes off whoever it hits, besides the way it came. */
export const BOX = 20;
/** What a crate of ours takes off whoever stands right beside where it comes down. So a key with a crate does something in the turn it is played, and not only a throw later. */
export const BUMP = 12;
/** How much more everybody else wants it put down when the widow has played; in the second act as many times that as everybody wants it there (`playsIn`). */
export const PLAYS = 12;
/** What the piano weighs on each end, and after how many turns it weighs one more. */
export const OWN = 2;
export const TIRE = 4;

/** What somebody means to do when the turn ends. `on`: gets on at that end. Of the rest it follows from where he is by then at which end (`towards`). `put`: a crate comes on at the other end. `tug`: hangs from his own and pulls. `play`: everybody else wants it more. */
export type Plan =
  | { readonly do: "on"; readonly end: End }
  /** `out`: he climbs out of the piano. */
  | { readonly do: "put" | "walk" | "run" | "tug" | "settle" | "jump" | "play" | "out" };
export type Body = {
  readonly uid: string;
  readonly id: string;
  /** 0 beside him to 8 beside her, or -1: on the floor at `side` (`onFloor`), or in the piano. */
  place: number;
  side: End;
  weight: number;
  /** How much they still want it put down. A thing wants nothing. */
  want: number;
  readonly max: number;
  plan: Plan | null;
  /** They let go: they slide at any slope this turn. */
  loose: boolean;
  /** How many places more each slide of his counts this turn. */
  slick: number;
  /** How often it has done what it does. */
  n: number;
  /** He hangs from the end at `side`, his heels on the floor, and weighs on it until the other one is pulled down or a key has him get on. */
  hung?: true;
  /**
   * He sits in the piano among its strings, for so many turns more: on nobody's end and out of everybody's way. Each key that is played strikes him with its hammer,
   * and takes `each` more off him than the one before, of which there were `struck`.
   */
  inside?: Inside;
  /** He fell off and has not got on again since. */
  fell?: true;
  /** He lies asleep on the lid and does nothing. `hit`: something has taken from him, and when the throw is over, or the key is played, he wakes and is cross (`wake`). */
  nap?: "lies" | "hit";
  /** While a turn ends: he stands under the end at his side and carries it (MAKE YOURSELF USEFUL). */
  helps?: true;
};
export type Inside = { readonly turns: number; readonly struck: number; readonly each: number };
/**
 * The lift at her end. Whoever is on the floor there stands in it, and each weight of his lights a square of its sign; a crate is nobody, and falls there as it falls everywhere.
 * With all of them lit and not one weight more it goes down with them, as soon as the throw is over. Too full it stays where it is, as every lift does. `gone`: how many trips it has made. `since`: the turn it came in; it is back at the end of the turn in which it went.
 */
export type Lift = { gone: number; here: boolean; since: number };
/**
 * The lift the other way: it hangs in its shaft, under her end. Her end goes down no further than to it, and it is the lift that takes it up again, whenever the
 * piano is held level: she carries nothing for it, each rung lights a square, and from then on the piano is heavier at both ends (`ridden`). Every turn it stops
 * elsewhere (`stopAt`). `lit`: how many squares are. `n`: how often it has taken her end up. `out`: how many have got out of it.
 */
export type Cage = { lit: number; n: number; out: number };
/** The corner of floor 26 (foes.ts `CORNER`). `n`: how many bits it has come round. `high`: the end that lies on the next flight this turn. `been`: which end has been down at its mark since it last came round. `at`: the end that hangs there now and has been counted. */
export type Corner = { n: number; high: End; been: [boolean, boolean]; at?: End };
/**
 * What the keys of one way to win make in a fight, and the payoffs of that way count. `swing`: it was tipped the other way than the last time somebody was
 * thrown. `crate`: one fell off. `music`: somebody played. `rung`: a key broke it.
 */
export type Count = "swing" | "crate" | "music" | "rung";
/**
 * What holds for the whole fight. `far`, `fro`: every slide counts so many places more.
 * `tune`: what the end of a turn takes off everybody on it. `hit`: what a crate takes more.
 * one that has fallen. `racket`: a crate that falls off is music, and takes so much off everybody on it for each time there was any. `third`, `half`: whoever goes home takes a third, or half, of what everybody else at his end wants with him. `seat`: every slide that begins on the middle seat or right beside it counts four times: how far from it the first seat is that does not. `slick`: nobody holds on at any slope. `worn`: both carry so much more, and as much again for each rung a key broke.
 * `next`: when a throw sends somebody home it is level again, the next one gets on, and they may throw once more; with 2 everybody on the floor gets on too (`onward`).
 * `across`: whoever fell off gets on again at the other end; with 2 as soon as it is level. `heavy`: a hit counts as often as whoever hits weighs, and with 2 once more (`blowOf`).
 */
export type Stay = "far" | "fro" | "straps" | "round" | "tune" | "hit" | "slick" | "seat" | "across" | "racket" | "third" | "half" | "heavy" | "next";
/**
 * What holds for this turn alone. `soft`: of what nobody carries only every second breaks a rung. `quiet`: nobody who is on it does anything when it ends. `one`: what he
 * carries with carries her end too. `again`: how many places more every slide after the first of the turn counts, whoever slides and whatever made him. `soap`: every slide counts so many more.
 * `door`: so many who fall off get on again at the other end. `down`: so many rungs an end hangs low for nothing. `crash`: so much more a crate takes.
 * `floor`: an end can be put down on the floor, which carries it then, and every slide down to it counts so many times.
 * `halves`: whoever slides in a throw at the gentlest slope that moves him wants it half as much, and with 2 whoever he hits as well.
 * `full0`, `full1`: his end, or hers, is taken up again for nothing. `back`: he carries nothing, and each strength of his makes every slide count so many places more.
 * `useful`: whoever is on the floor when it ends stays there and carries as much as he weighs, and wants it `sweat` less.
 */
export type Just = "soft" | "quiet" | "one" | "again" | "soap" | "door" | "down" | "crash" | "full0" | "full1" | "back" | "useful" | "sweat" | "floor" | "halves";
export type Waits = { readonly id: string; readonly want: number; readonly side: End };
export type Fight = {
  readonly dice: Dice;
  readonly rules: Rules;
  readonly cards: readonly CardInDeck[];
  readonly healthMax: number;
  turn: number;
  /** How often it can still be tipped this turn. */
  tips: number;
  /** A pull has moved somebody this turn. */
  thrown?: boolean;
  /** How many throws of this turn have sent somebody home, one after the other, while WHO'S NEXT? held. */
  nexts?: number;
  /** While a throw goes on that comes of such a one: it counts so many times. */
  wild?: number;
  /** Something has slid this turn, by a pull or by a key: every slide from now on is one after the first. */
  slid?: boolean;
  /** What he and she can still spend on keys this turn. What they carry with is `arms`, and no key takes from it. */
  breath: [number, number];
  /** For him and for her: how high the end hangs, the rungs that are whole, what is carried, what is carried besides this turn, whether nothing falls off there. */
  h: [number, number]; reach: [number, number]; arms: [number, number]; hold: [number, number]; shut: [boolean, boolean];
  /** The way it was last tipped when somebody was thrown. */
  lean: number;
  /** How often each of these was in this fight. */
  made: Record<Count, number>;
  /** What holds for the whole fight, and how often. */
  stay: Record<Stay, number>;
  just: Record<Just, number>;
  /** Where everybody who has come so far stood when this turn began, the floor being -1, and so with whoever came later or has gone home; what each carries less next turn, or more, where it is under 0; the keys they can spend less then; what the crates under an end carry. */
  stood: Record<string, number>; owe: [number, number]; winded: number; prop: [number, number];
  /** How often each key was played this turn. */
  times: Record<string, number>;
  who: Body[];
  /** Who is still behind the doors, the next one first, and at which end he comes out. So many of them are on it at once (`crowd`): as many as began, or one more. */
  waits: readonly Waits[]; readonly crowd: number;
  /** Their arms are tired as it begins: so much more the piano weighs at each end (foes.ts `UPPER`). */
  readonly tired?: number;
  /** The stairs are wet: so many rungs sooner everybody lets go. */
  readonly wet?: number;
  /** How much more the others want it for what the widow plays, where that is not `PLAYS`. */
  readonly loud?: number;
  lift: Lift | null;
  cage?: Cage;
  corner?: Corner;
  /** What they were given to take up: it stands in the middle of the lid, behind everybody. */
  lid: string[];
  /** The end at which the skateboard lies, if they have one. */
  skate: End | null;
  next: number;
  draw: string[]; hand: string[]; gone: string[];
  down: End | null;
  /** A board of the lesson: nothing that happens on it ends the fight, so what came of it can be looked at. */
  readonly lesson?: true;
};

export type Ev =
  /** `from`, `to`: how high both ends hung before, and hang now. `sink`: an end is on the floor. */
  | { readonly t: "tip"; readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly sink?: true; /** Who jumps as it tips. */ readonly hops?: readonly string[] }
  /** `chain`: how many slid before him in this step. `dir`: to him (-1) or to her. */
  | { readonly t: "slide"; readonly uid: string; /** How many places he came, for how many they count, and what each took off him. */ readonly far: number; readonly counts: number; readonly each: number; /** It counts so many times: for the seat it began on, or for the floor it went down to. */ readonly times?: number; /** A hit of his counts so many times. */ readonly blow?: number; /** What was taken off each as he let go at the gentlest slope: half of what he wanted. */ readonly halved?: Readonly<Record<string, number>>; readonly dir: -1 | 1; readonly chain: number; /** On the skateboard. */ readonly rides?: true; readonly off?: End; readonly hit?: string; readonly lost: Readonly<Record<string, number>> }
  /** `far`: how many places he went. */
  | { readonly t: "act"; readonly uid: string; readonly does: Plan["do"] | "hang"; readonly far: number; /** A hand or a key of ours has him do it, before the turn ends. */ readonly now?: true }
  | { readonly t: "tell"; readonly lost: Readonly<Record<string, number>>; readonly music?: true; /** The noise of this crate, which has just fallen off that end: `n` off everybody. */ readonly crash?: { readonly uid: string; readonly off: End; readonly n: number }; /** These have gone home, and it is what the others at that end want less for it; `behind`: those behind the doors, one after the other. */ readonly after?: { readonly uids: readonly string[]; readonly behind: readonly number[] }; /** The crate that came down beside them counts so many times. */ readonly blow?: number }
  /** The lid opens under him and he falls into the piano. */
  | { readonly t: "in"; readonly uid: string }
  /** A key of ours strikes whoever sits in it, the `nth` one that does. */
  | { readonly t: "strike"; readonly uid: string; readonly nth: number; readonly lost: Readonly<Record<string, number>> }
  /** They go under the end each is at, and carry so much there; with nothing to carry they let go of it again. */
  | { readonly t: "helps"; readonly uids: readonly string[]; readonly carries: readonly [number, number] }
  /** `last`: with them the floor is won. */
  | { readonly t: "go"; readonly uids: readonly string[]; readonly last?: true }
  | { readonly t: "weigh"; readonly heavy: readonly [number, number]; /** How much of it is the way an end has to be taken up again. */ readonly up: readonly [number, number]; readonly held: readonly [number, number]; readonly short: readonly [number, number]; /** Which end stands on the floor, that carries it. */ readonly rests?: End }
  /** The lift: it goes down with them, it comes back with others, or one more gets out. `last`: it stays down, and the floor is won. */
  | { readonly t: "lift"; readonly does: "goes" | "comes" | "opens"; readonly uids: readonly string[]; readonly last?: true }
  /** The next one comes out of a door. */
  | { readonly t: "comes"; readonly uid: string }
  /** WHO'S NEXT?: somebody has gone home by a throw, and it goes on. What the hand holds is shown as it is before this (board.tsx `tried`). */
  | { readonly t: "next" }
  /** Something on the lid does what it does. */
  | { readonly t: "thing"; readonly id: string }
  /** The cake slides off that end. */
  | { readonly t: "cake"; readonly off: End }
  /** Whoever was hit in his sleep wakes, and wants it so much more; or it has got too quiet for them, and they want it no more than before. */
  | { readonly t: "wakes"; readonly more: Readonly<Record<string, number>> }
  /** The corner: it has come round a bit. */
  | { readonly t: "round" }
  /** They come to the landing with it, before the first hand: who gets on then, one after the other. The page alone says it (../client/engine.ts). `lift`: it comes up too. */
  | { readonly t: "arrives"; readonly on: readonly string[]; readonly lift: boolean }
  /** `crack`: a rung is broken by hand. */
  | { readonly t: "stay" | "crack" };
/** A moment of a step, for the board to show: the fight then, what just happened, how long it stands, and how many moments of the step came before it. */
export type Shown = { readonly fight: Fight; readonly ev: Ev | null; readonly ms: number; readonly nth?: number };
export type Log = Shown[] | null;

export function clone(f: Fight): Fight {
  return { ...f, h: [...f.h], reach: [...f.reach], arms: [...f.arms], breath: [...f.breath], hold: [...f.hold], shut: [...f.shut], made: { ...f.made }, stay: { ...f.stay }, just: { ...f.just }, owe: [...f.owe], prop: [...f.prop], stood: { ...f.stood }, times: { ...f.times }, who: f.who.map((w) => ({ ...w })), lift: f.lift && { ...f.lift }, ...(f.cage && { cage: { ...f.cage } }), ...(f.corner && { corner: { ...f.corner, been: [...f.corner.been] } }), lid: [...f.lid], draw: [...f.draw], hand: [...f.hand], gone: [...f.gone] };
}
const say = (f: Fight, log: Log, ev: Ev): void => void log?.push({ fight: clone(f), ev, ms: when(ev).ms, nth: log.length });

export const kindOf = (w: Pick<Body, "id">): Kind => KINDS[w.id]!;
export const isThing = (w: Pick<Body, "id">): boolean => kindOf(w).thing === true;
export const people = (f: Fight): Body[] => f.who.filter((w) => !isThing(w));
export const onIt = (f: Fight): Body[] => f.who.filter((w) => w.place >= 0);
/** He stands or hangs beside the piano. Whoever sits in it is neither there nor on the lid. */
export const onFloor = (w: Pick<Body, "place" | "inside">): boolean => w.place < 0 && w.inside === undefined;
export const inIt = (f: Pick<Fight, "who">): Body[] => f.who.filter((w) => w.inside !== undefined);
/** He lies in the middle and nothing wakes him but a slope he can't hold on at. */
export const sleeps = (w: Body): boolean => kindOf(w).way === "sleep" && w.place === MID;
/** Where it slopes more than this the sailor has his rope round the piano, and holds on. */
export const CLINGS = 4;
/**
 * The end at which he does what he means to, or to which he goes: his own or the other, from where he is now. A key that moved the caretaker over the middle left
 * him hanging from the end he had been at before it, and the aunt's crate came on at her own (12-24).
 */
export const towards = (w: Body): End | null => {
  const here: End = w.place < 0 ? w.side : w.place > MID ? 1 : 0;
  switch (w.plan?.do) {
    case "on": return w.plan.end;
    case "tug": return here;
    case "put": case "walk": case "run": return other(here);
    default: return null;
  }
};
/** A key has made him let go: he slides at any slope, whatever holds him otherwise. */
export const letGo = (f: Pick<Fight, "stay">, w: Body): boolean => w.loose || f.stay.slick > 0;
/** The slope at which he slides by himself: one less where the stairs are wet, but it has to slope. */
export const gripOf = (f: Pick<Fight, "wet">, w: Body): number => (isThing(w) ? kindOf(w).grip : Math.max(1, kindOf(w).grip - (f.wet ?? 0)));
/** What the widow's playing adds. */
export const playsIn = (f: Pick<Fight, "loud">): number => f.loud ?? PLAYS;
/** Whether one keeps his place at that slope, by himself. */
export const holdsOn = (f: Pick<Fight, "wet">, w: Body, k: number): boolean => k < gripOf(f, w) || (kindOf(w).way === "rope" && k > CLINGS);
/** He walks in his sleep: a slide of his own takes nothing off him, only what runs into him does. With nobody else left it is too quiet for him, and he wakes. */
export const asleep = (f: Pick<Fight, "who">, w: Body): boolean => kindOf(w).way === "sleep" && f.who.some((x) => x !== w && !isThing(x));
/**
 * The boy shows off: while somebody who is no boy is on it with him he jumps as it tips, and the first throw of a turn passes under him. Whoever runs into
 * him takes him along, and one who was made to let go does not jump.
 */
export const hops = (f: Fight, w: Body): boolean => kindOf(w).way === "jump" && w.nap === undefined && w.place >= 0 && f.thrown !== true && !letGo(f, w) && onIt(f).some((x) => !isThing(x) && kindOf(x).way !== "jump");
const at = (f: Fight, p: number): Body | undefined => f.who.find((w) => w.place === p);
export const other = (e: End): End => (e === 0 ? 1 : 0);
/** Above 0 it slopes down to him, under 0 down to her. */
export const slope = (f: Fight): number => f.h[1] - f.h[0];
/** How high the two ends hang while nobody pulls: level, but for the corner. */
export const rest = (f: Pick<Fight, "corner">): [number, number] => (f.corner === undefined ? [START, START] : f.corner.high === 0 ? [START, START - CORNER.awry] : [START - CORNER.awry, START]);
/** It hangs as it does while nobody pulls. */
export const isLevel = (f: Fight): boolean => ((r) => f.h[0] === r[0] && f.h[1] === r[1])(rest(f));
/** How steeply it slopes for whoever might slide. At the corner whoever can't hold on is at the lower end already: while it slopes that way, and no more than it did, nobody moves. */
export const steep = (f: Fight): number => ((k) => (f.corner !== undefined && Math.abs(k) <= CORNER.awry && k * ((r) => r[1] - r[0])(rest(f)) > 0 ? 0 : Math.abs(k)))(slope(f));
/** How many bits it takes to be round the corner. */
export const bitsOf = (f: Pick<Fight, "rules">): number => CORNER.takes[milder(f)];
export const isRound = (f: Pick<Fight, "corner" | "rules">): boolean => f.corner !== undefined && f.corner.n >= bitsOf(f);
/** The rungs that are gone from both ladders. */
export const broken = (f: Fight): number => 2 * TOP - f.reach[0] - f.reach[1];
/** They come to it with the piano: whoever is awake gets on then; who sleeps on it, and what stands on it, is brought along. */
export const arrives = (f: Fight): Ev => ({ t: "arrives", on: f.who.filter((w) => w.place >= 0 && !isThing(w) && !sleeps(w) && w.nap === undefined).map((w) => w.uid), lift: f.lift?.here === true });
/** Who stands in the lift, and weight for weight lights its squares: not the caretaker, who hangs from the piano over it. */
export const inLift = (f: Pick<Fight, "who" | "lift">): Body[] => (f.lift?.here === true ? f.who.filter((w) => onFloor(w) && w.side === 1 && w.hung !== true && !isThing(w)) : []);
export const lit = (f: Pick<Fight, "who" | "lift">): number => inLift(f).reduce((n, w) => n + w.weight, 0);
/** The trip it is on, or comes back for. */
export const tripOf = (lift: Lift): Trip => TRIPS[Math.min(lift.gone, TRIPS.length - 1)]!;
/** How many squares its sign has: fewer where the floors are milder. */
export const signOf = (f: Pick<Fight, "lift" | "rules">): number => (f.lift === null ? 0 : TAKES[milder(f)]);
/** How many rungs down the cage hangs, this turn or so many turns from now: it waits for nobody. */
export const stopAt = (f: Pick<Fight, "turn">, on = 0): number => CAGE.stops[(f.turn - 1 + on) % CAGE.stops.length]!;
/** How many squares of the cage's sign light as her end is taken up from where it hangs. */
export const lights = (f: Pick<Fight, "cage" | "h">): number => (f.cage === undefined ? 0 : Math.min(CAGE.squares - f.cage.lit, START - f.h[1]));
/** Who gets out of the cage next, and at the end of which turn from now, 1 for this one: not then while there is no room for him. */
export const comesOut = (f: Pick<Fight, "cage" | "lift" | "turn" | "who" | "rules">): { readonly id: string; readonly in: number } | null => (f.cage === undefined ? null : { id: CAGE.then[f.cage.out % CAGE.then.length]!, in: risesOf(f) - (f.turn - 1) % risesOf(f) });
export const milder = (f: Pick<Fight, "rules">): "regular" | "hard" => (f.rules.foeHits < 1 ? "regular" : "hard");
/** After how many turns one more gets out. */
export const risesOf = (f: Pick<Fight, "rules" | "lift">): number => (f.lift === null ? RISES[milder(f)] : 1);
/** How many times what is written on them those who come with the lift want it, by either of its ways. */
export const wantIn = (f: Pick<Fight, "rules">): number => CAGE.want * f.rules.foeHits;
export const halfOf = (place: number): End | null => (place < 0 ? null : place < MID ? 0 : place > MID ? 1 : null);
/** How much heavier the piano is at each end for each time the lift has taken her end up. */
export const heavierBy = (f: Pick<Fight, "rules">): number => HEAVIER[milder(f)];
const ridden = (f: Pick<Fight, "cage" | "rules">): number => (f.cage === undefined ? 0 : f.cage.n * heavierBy(f));
/** What the piano itself weighs on each end now: more as arms tire, and by the cage each time it was picked up again. What people gave them to take up stands in its middle and weighs on neither. */
export const own = (f: Fight): number => OWN + (f.tired ?? 0) + Math.floor((f.turn - 1) / TIRE) + ridden(f);
export const health = (f: Fight): number => (f.down !== null ? 0 : f.reach[0] + f.reach[1]);
export const over = (f: Fight): "won" | "lost" | null => (f.lesson ? null : f.down !== null ? "lost" : (f.cage !== undefined ? f.cage.lit >= CAGE.squares : f.lift === null ? isRound(f) || people(f).length + f.waits.length === 0 : f.lift.gone >= TRIPS.length) ? "won" : null);

/** The first place free, counted from an end. */
function free(f: Fight, end: End): number {
  for (let i = 0; i < PLACES; i++) {
    const p = end === 0 ? i : PLACES - 1 - i;
    if (at(f, p) === undefined) return p;
  }
  return -1;
}
/** Where somebody gets on at that end. Whoever comes out of a door, or of the lift, sits down on the cushion, which lies on the middle seat, if nobody has it; who has fallen off knows better. */
const seatFor = (f: Fight, w: Body, end: End): number => (f.rules["cushion"]! > 0 && w.fell !== true && w.hung !== true && !isThing(w) && at(f, MID) === undefined ? MID : free(f, end));
/** The middle seat, or the free one nearest to it. */
const nearMiddle = (f: Fight): number => [4, 3, 5, 2, 6, 1, 7, 0, 8].find((p) => at(f, p) === undefined) ?? -1;
export function add(f: Fight, id: string, side: End, want = KINDS[id]!.want): Body {
  const w: Body = { uid: `w${f.next++}`, id, place: -1, side, weight: KINDS[id]!.weight, want, max: want, plan: null, loose: false, slick: 0, n: 0 };
  f.stood[w.uid] = -1;
  f.who.push(w);
  return w;
}
/** What our keys add for whoever a crate hits, however it does: beside where it comes down, in its way, or under the end it falls off. */
const hitsMore = (f: Pick<Fight, "stay" | "just">): number => f.stay.hit + f.just.crash;
/** `ours`: a key of ours throws it on, and it hits whoever stands right beside it; those who bring one up put it down with care. */
export function put(f: Fight, end: End, log: Log, ours = false): void {
  const p = free(f, end);
  if (p < 0) return;
  add(f, "crate", end).place = p;
  say(f, log, { t: "stay" });
  const beside = ours ? people(f).filter((w) => Math.abs(w.place - p) === 1 && w.place >= 0) : [];
  const blow = blowOf(f, f.who.at(-1)!);
  if (beside.length > 0) tell(f, beside, (BUMP + hitsMore(f)) * blow, log, false, blow);
}

/** How many times a hit of his counts: as often as he weighs with HEAVIER THAN HE LOOKS, and tuned once more. */
export const blowOf = (f: Pick<Fight, "stay">, w: Pick<Body, "weight">): number => (f.stay.heavy === 0 ? 1 : w.weight + f.stay.heavy - 1);
/** The gentlest slope that moves him. */
export const gentlest = (f: Pick<Fight, "stay" | "wet">, w: Body): number => (letGo(f, w) ? 1 : gripOf(f, w));
/** Whom somebody falls on who goes off that end: the one who stands nearest to it. */
export const under = (f: Fight, end: End, faller: string): Body | undefined => f.who.find((x) => x.uid !== faller && x.side === end && onFloor(x) && !isThing(x));
/** `soft`: it is music, or somebody he goes along with, and no hit: nobody wakes from it. */
function lose(w: Body, n: number, lost: Record<string, number>, soft = false): void {
  if (isThing(w) || n <= 0) return;
  if (w.nap !== undefined && !soft) w.nap = "hit";
  const took = Math.min(w.want, n);
  w.want -= took;
  lost[w.uid] = (lost[w.uid] ?? 0) + n;
}
/** The end at which he goes home: whoever has the middle seat, or sits in the piano, is at neither. */
const goesAt = (w: Body): End | null => (w.inside !== undefined ? null : w.place >= 0 ? halfOf(w.place) : w.side);
/** IF HE GOES, I GO: what one still wants after so many have gone home at his end. Rounded up, so that nobody goes by it alone. */
const follows = (f: Fight, want: number, gone: number): number => Math.ceil(want * ((2 / 3) ** f.stay.third * 0.5 ** f.stay.half) ** gone - 1e-9);
function takesAlong(f: Fight, done: readonly Body[], log: Log): void {
  if (f.stay.third + f.stay.half === 0) return;
  const gone = (e: End | null): number => (e === null ? 0 : done.filter((w) => goesAt(w) === e).length);
  const lost: Record<string, number> = {}, behind = f.waits.map((w) => w.want - follows(f, w.want, gone(w.side)));
  for (const w of people(f)) lose(w, w.want - follows(f, w.want, gone(goesAt(w))), lost, true);
  f.waits = f.waits.map((w, i) => ({ ...w, want: w.want - behind[i]! }));
  if (Object.keys(lost).length + behind.filter((n) => n > 0).length > 0) say(f, log, { t: "tell", lost, after: { uids: done.map((w) => w.uid), behind } });
}
/** WHAT A RACKET: a crate has crashed down the stairs, which is music, louder each time. Whoever it sends home goes when the throw is over, as with every other hit. */
function crash(f: Fight, crate: Body, off: End, log: Log): void {
  if (f.stay.racket === 0) return;
  f.made.music += 1 + f.rules["beat"]!;
  const lost: Record<string, number> = {}, n = f.stay.racket * f.made.music;
  for (const w of onIt(f)) lose(w, n, lost, true);
  say(f, log, { t: "tell", lost, music: true, crash: { uid: crate.uid, off, n } });
}
/** A throw is over, or a key is played: the lift goes if it is just full, whoever wants nothing more goes home, and with him gone it may be no longer too full. */
export function leave(f: Fight, log: Log): void {
  ride(f, log);
  const done = f.who.filter((w) => !isThing(w) && w.want <= 0);
  if (done.length === 0) return wake(f, f.who.filter((w) => w.nap === "hit"), CROSS, log);
  f.who = f.who.filter((w) => !done.includes(w));
  say(f, log, { t: "go", uids: done.map((w) => w.uid), ...(f.lift === null && f.cage === undefined && people(f).length + f.waits.length === 0 ? { last: true as const } : {}) });
  takesAlong(f, done, log);
  wake(f, f.who.filter((w) => w.nap === "hit"), CROSS, log);
  ride(f, log);
}
/** They wake, and want it more by that share of what they wanted at first. What each means to do now stands over his head at once, and he does it as this turn ends. */
function wake(f: Fight, who: readonly Body[], share: number, log: Log): void {
  if (who.length === 0) return;
  const more: Record<string, number> = {};
  for (const w of who) {
    delete w.nap;
    w.want += more[w.uid] = Math.round(w.max * share);
    w.n = 1;
    if (w.place >= 0 || w.inside !== undefined) planFor(f, w, true);
  }
  say(f, log, { t: "wakes", more });
}
/** All the squares are lit, and nobody is too many: the lift goes down with everybody in it, and they are home. After its last trip nobody else has a reason to stay. */
function ride(f: Fight, log: Log): void {
  const { lift } = f;
  if (lift === null || !lift.here || lit(f) !== signOf(f)) return;
  const uids = inLift(f).map((w) => w.uid);
  f.who = f.who.filter((w) => !uids.includes(w.uid));
  Object.assign(lift, { gone: lift.gone + 1, here: false, since: f.turn });
  const last = lift.gone >= TRIPS.length, rest = last ? people(f).map((w) => w.uid) : [];
  say(f, log, { t: "lift", does: "goes", uids, ...(last && rest.length === 0 ? { last: true as const } : {}) });
  if (!last) return;
  f.who = [];
  if (rest.length > 0) say(f, log, { t: "go", uids: rest, last: true });
}

/**
 * How many places more every slide counts that is made now, whoever slides. A key that pushes shows it beforehand (door.ts `nowOf`), and the plate under the piano (counts.ts).
 * AND AGAIN counted for each of them by himself, and one more for every slide he had made, also within one throw: nobody could tell which were second (a stranger, 12-24).
 */
export const furtherNow = (f: Pick<Fight, "just" | "stay" | "slid" | "arms" | "hold">): number => f.just.soap + f.stay.fro + f.stay.far + (f.slid === true ? f.just.again : 0) + f.just.back * strengthOf(f, 0);
/** His strength, or hers, without what a crate carries there. */
export const strengthOf = (f: Pick<Fight, "stay" | "arms" | "hold">, e: End): number => f.arms[e] + f.hold[e] + f.stay.straps;
/** His own strength, or hers, as a turn begins that has `owe` less of it, or more, under 0. */
export const freshArms = (f: Pick<Fight, "rules">, e: End, owe: number): number => Math.max(0, f.rules[e === 0 ? "his" : "hers"]! - owe);
/** And what can be carried there then, with all that stays. The sign of it left out Double Straps and the crate under an end (a stranger on a phone, 12-28). */
export const heldNext = (f: Pick<Fight, "rules" | "stay" | "prop">, e: End, owe: number): number => freshArms(f, e, owe) + f.stay.straps + f.prop[e];
/** How many times what it comes to a slide counts that begins there: the best seat in the house. */
export const SEAT = 4;
export const timesFrom = (f: Pick<Fight, "stay">, place: number): number => (Math.abs(place - MID) < f.stay.seat ? SEAT : 1);
/** WHO'S NEXT?: how many times the next throw counts, twice as often as the last one for each that has sent somebody home this turn. */
export const nextTimes = (f: Pick<Fight, "nexts">): number => 2 ** (f.nexts ?? 0);
/** The same for a slide that goes that way: down to an end that lies on the floor it counts more often still. */
export const timesTo = (f: Pick<Fight, "stay" | "h" | "just" | "wild">, place: number, dir: -1 | 1): number => timesFrom(f, place) * (f.h[dir < 0 ? 0 : 1] === 0 ? Math.max(1, f.just.floor) : 1) * (f.wild ?? 1);

/** Whether a slide that begins there takes the skateboard along: from the last two places of the end it lies at, away from it. */
export const ridesFrom = (f: Pick<Fight, "skate">, place: number, dir: -1 | 1): boolean => (dir > 0 ? f.skate === 0 && place <= 1 : f.skate === 1 && place >= PLACES - 2);

/** OTHER SIDE, PLEASE holds, and he fell off: he walks round. Whoever has got out of the lift did not fall. */
const goesRound = (f: Fight, w: Body): boolean => f.stay.across > 0 && w.fell === true;
/** Who fell off, and what he does about it when the turn ends: the caretaker hangs from that end and pulls, the boy runs round to the other one, and the rest get on where they fell. */
const comesBack = (f: Fight, w: Body): Plan => {
  const { way } = kindOf(w);
  if (goesRound(f, w)) return { do: "on", end: other(w.side) };
  return way === "tug" && people(f).length > 1 ? { do: "tug" } : { do: "on", end: way === "jump" ? other(w.side) : w.side };
};
/**
 * One goes `dir` (-1 to him, 1 to her) until something stops him. Each place he comes takes off as much as it slopes, or as `least`, which is
 * how hard a hand of ours pushes. Whoever he runs into loses the same, and lets go too. Off the end he falls on whoever stands nearest there.
 */
export function go(f: Fight, w: Body, dir: -1 | 1, most: number, loose: Set<string>, log: Log, least = 1, /** He goes at the gentlest slope that moves him: he wants it half as much, and with `hit` so does whoever he hits. `done`: who has been halved in this throw. */ halves?: { readonly done: Set<string>; readonly hit: boolean }): void {
  const end: End = dir < 0 ? 0 : 1;
  const lost: Record<string, number> = {};
  let far = 0;
  const rides = ridesFrom(f, w.place, dir);
  const further = furtherNow(f) + w.slick + (rides ? f.rules["skate"]! : 0);
  const each = Math.max(least, Math.abs(slope(f))), times = timesTo(f, w.place, dir), blow = blowOf(f, w), halved: Record<string, number> = {};
  /** Rounded up, so that nobody goes home by it alone. */
  const half = (x: Body): void => {
    if (halves === undefined || isThing(x) || halves.done.has(x.uid) || x.want < 2) return;
    halves.done.add(x.uid);
    lose(x, (halved[x.uid] = Math.floor(x.want / 2)), lost);
  };
  half(w);
  const count = (): number => (far === 0 ? 0 : (far + further) * each * times);
  /** Nothing while he sleeps. */
  const off = (n: number): number => (asleep(f, w) ? 0 : n);
  const slid = (more: { off?: End; hit?: string } = {}): void => (far > 0 && (f.slid = true), far > 0 && rides && (f.skate = end), say(f, log, { t: "slide", ...(rides ? { rides } : {}), uid: w.uid, far, counts: far + further, each, ...(times > 1 ? { times } : {}), ...(blow > 1 ? { blow } : {}), ...(Object.keys(halved).length > 0 ? { halved } : {}), dir, chain: log?.filter((m) => m.ev?.t === "slide").length ?? 0, lost, ...more }));
  while (far < most) {
    const p = w.place + dir;
    if (p < 0 || p >= PLACES) {
      if (f.shut[end]) {
        // A crate that stands at a shut end goes nowhere: said as a slide of no place it stopped the page (a stranger, floor 10, 12-24).
        if (far === 0) return;
        // A crate goes on through whoever is in its way, and stops on the last place that is free: two of them stood on the same one (12-24).
        while (f.who.some((x) => x !== w && x.place === w.place)) w.place -= dir, far--;
        // It hit them and has not moved: a slide of no place stops the page.
        if (far === 0) return say(f, log, { t: "tell", lost });
        lose(w, off(count()), lost);
        return slid();
      }
      far++;
      w.place = -1;
      w.side = end;
      const fell = count();
      // In the lift he keeps what he weighs, until he gets on again.
      const inside = inLift(f).includes(w);
      if (!inside) w.weight = kindOf(w).weight;
      const hits = under(f, end, w.uid);
      if (hits !== undefined) {
        if (halves?.hit === true) half(hits);
        lose(hits, (fell + (isThing(w) ? hitsMore(f) * (f.wild ?? 1) : 0)) * blow, lost);
      }
      if (!isThing(w)) {
        w.fell = true;
        lose(w, off(fell), lost);
        if (f.just.door > 0) f.just.door--, (w.side = other(end));
        w.plan = comesBack(f, w);
      } else {
        f.made.crate++;
        f.who = f.who.filter((x) => x !== w);
        if (f.stay.round > 0) add(f, w.id, other(end)).plan = { do: "on", end: other(end) };
      }
      slid({ off: end });
      if (isThing(w)) crash(f, w, end, log);
      return;
    }
    const b = f.who.find((x) => x !== w && x.place === p && !isThing(x)) ?? (isThing(w) ? undefined : at(f, p));
    if (b !== undefined && isThing(w)) {
      // What rolls goes on through all of them, and whoever it hits lets go.
      far++;
      lose(b, (count() + (BOX + hitsMore(f)) * (f.wild ?? 1)) * blow, lost);
      if (!sleeps(b)) loose.add(b.uid);
      w.place = p;
      continue;
    }
    if (b !== undefined) {
      if (far === 0) return;
      if (halves?.hit === true) half(b);
      lose(b, count() * blow, lost);
      lose(w, off(count()), lost);
      if (!sleeps(b)) loose.add(b.uid);
      return slid({ hit: b.uid });
    }
    w.place = p;
    far++;
  }
  if (far === 0) return;
  lose(w, off(count()), lost);
  slid();
}

/** Everything that cannot hold on at this slope goes, the lowest first, until nothing moves any more. */
export function slide(f: Fight, log: Log, hop: readonly string[] = [], loose = new Set<string>()): void {
  const k = slope(f), done = new Set<string>();
  if (k === 0) return;
  const dir = k > 0 ? -1 : 1;
  if (f.lid.includes("cake") && Math.abs(k) >= f.rules["cake"]!) {
    f.lid = f.lid.filter((id) => id !== "cake");
    say(f, log, { t: "cake", off: dir < 0 ? 0 : 1 });
  }
  for (const c of onIt(f).filter(isThing).sort((a, b) => (b.place - a.place) * dir)) go(f, c, dir, Infinity, loose, log);
  for (let again = true, guard = 0; again && guard < 60 && over(f) === null; guard++) {
    again = false;
    for (const w of onIt(f).sort((a, b) => (b.place - a.place) * dir)) {
      if (w.place < 0 || !f.who.includes(w) || (!loose.has(w.uid) && !w.loose && (hop.includes(w.uid) || (!letGo(f, w) && holdsOn(f, w, Math.abs(k)))))) continue;
      const p = w.place + dir;
      const edge = p < 0 || p >= PLACES;
      if (edge ? f.shut[dir < 0 ? 0 : 1] : at(f, p) !== undefined) continue;
      const had = loose.size;
      go(f, w, dir, Infinity, loose, log, 1, f.just.halves > 0 && !isThing(w) && !asleep(f, w) && Math.abs(k) === gentlest(f, w) ? { done, hit: f.just.halves > 1 } : undefined);
      again = true;
      if (loose.size !== had) break;
    }
  }
}

// ---------------------------------------------------------------------------
// What keys do to people and to what stands on it.

/** One gets on the lid from the floor, no heavier than he came. */
function getsOn(w: Body, place: number): void {
  if (w.place < 0) w.weight = kindOf(w).weight;
  w.place = place;
  delete w.hung;
  if (place >= 0) delete w.fell;
}
/** Everybody on the floor gets on where he stands, from left to right, and what he meant to do is spent. How many did. */
export function mount(f: Fight, log: Log): number {
  const row = (e: End): Body[] => f.who.filter((w) => onFloor(w) && w.side === e);
  let n = 0;
  for (const w of [...row(0).reverse(), ...row(1)]) {
    const p = seatFor(f, w, w.side);
    if (p < 0) break;
    getsOn(w, p);
    w.plan = null;
    if (!isThing(w)) n++;
    say(f, log, { t: "act", uid: w.uid, does: "on", far: 0, now: true });
  }
  leave(f, log);
  return n;
}
/** Everybody on it, from both sides, round the middle seat, which is no slide: whoever is nearest to it has it. */
export function sing(f: Fight, log: Log): void {
  const row = onIt(f).filter((w) => !isThing(w)).sort((a, b) => Math.abs(a.place - MID) - Math.abs(b.place - MID));
  for (const w of row) w.place = -1;
  for (const w of row) w.place = nearMiddle(f);
  say(f, log, { t: "stay" });
}
/** The lid opens under whoever has the middle seat, and he falls in among the strings: for this turn and the next. */
export function dropIn(f: Fight, each: number, log: Log): void {
  const w = people(f).find((x) => x.place === MID);
  if (w === undefined) return;
  Object.assign(w, { place: -1, plan: null, loose: false, slick: 0, inside: { turns: 2, struck: 0, each } satisfies Inside });
  say(f, log, { t: "in", uid: w.uid });
}
/** What the next key takes off him. */
export const strikesFor = ({ each, struck }: Inside): number => each * (struck + 1);
/** A key is played, and its hammer strikes each of these who still sits in it. */
export function strike(f: Fight, uids: readonly string[], log: Log): void {
  for (const w of inIt(f)) if (uids.includes(w.uid)) {
    const lost: Record<string, number> = {}, it = w.inside!;
    lose(w, strikesFor(it), lost);
    w.inside = { ...it, struck: it.struck + 1 };
    say(f, log, { t: "strike", uid: w.uid, nth: it.struck + 1, lost });
  }
  leave(f, log);
}
/** Everybody on it steps back from that end, as close together as they can stand. */
export function back(f: Fight, end: End, log: Log): void {
  const row = onIt(f).filter((w) => !isThing(w)).sort((a, b) => (end === 0 ? b.place - a.place : a.place - b.place));
  for (const w of row) w.place = -1;
  for (const w of row) w.place = free(f, other(end));
  say(f, log, { t: "stay" });
}
/** Everybody and everything on it is at the other end now. */
export function mirror(f: Fight, log: Log): void {
  for (const w of onIt(f)) w.place = PLACES - 1 - w.place;
  say(f, log, { t: "stay" });
}
/** Whoever was on it when the turn began is there again, and stands where he stood; a crate that came since goes where there is room. */
export function rewind(f: Fight, log: Log): void {
  const stood = (w: Body): number => f.stood[w.uid] ?? -1, rest = onIt(f).filter((w) => stood(w) < 0);
  for (const w of f.who) if (stood(w) >= 0 && w.inside === undefined) getsOn(w, stood(w)), (w.plan = null);
  for (const w of rest) if (f.who.some((x) => x !== w && x.place === w.place)) w.place = -1, (w.place = free(f, w.side));
  plan(f, true);
  say(f, log, { t: "stay" });
}
/** The crate at that end of the lid which stands nearest to it. */
export const crateAt = (f: Pick<Fight, "who">, end: End): Body | undefined => f.who.filter((w) => isThing(w) && halfOf(w.place) === end).sort((a, b) => (a.place - b.place) * (end === 0 ? 1 : -1))[0];
/** A crate is taken off that end of the lid, goes under it and carries `n` there, for as long as the fight lasts. Nothing stands there: nothing goes under it. */
export function prop(f: Fight, end: End, n: number, log: Log): void {
  const crate = crateAt(f, end);
  if (crate === undefined) return;
  f.who = f.who.filter((w) => w !== crate);
  f.prop[end] += n;
  say(f, log, { t: "stay" });
}
/** A rung breaks: of his where he has more left than she. The last one is never broken so. */
export function crack(f: Fight, log: Log): void {
  if (health(f) <= 1) return;
  f.reach[f.reach[0] >= f.reach[1] ? 0 : 1]--;
  f.made.rung++;
  say(f, log, { t: "crack" });
}

/** From now on whoever fell off gets on again at the other end, those too who lie there now; with 2 as soon as it is level (`comeOver`). */
export function across(f: Fight, n: number, log: Log): void {
  f.stay.across = Math.max(f.stay.across, n);
  for (const w of people(f)) if (w.fell === true && w.hung !== true) w.plan = comesBack(f, w);
  say(f, log, { t: "stay" });
}
/** It is level, by a key, by hand or because a turn begins: whoever fell is on it again at the other end at once, if the key that holds is a tuned one, and what he meant to do is spent. */
export function comeOver(f: Fight, log: Log): void {
  if (f.stay.across < 2 || !isLevel(f)) return;
  for (const w of people(f)) {
    const p = goesRound(f, w) && w.hung !== true ? free(f, other(w.side)) : -1;
    if (p < 0) continue;
    getsOn(w, p);
    w.plan = null;
    say(f, log, { t: "act", uid: w.uid, does: "on", far: PLACES, now: true });
  }
}
/** Whoever is on the floor when the turn ends stays there and carries: not who hangs from an end, and no crate. */
export const helpers = (f: Fight): Body[] => (f.just.useful > 0 ? people(f).filter((w) => onFloor(w) && w.hung !== true) : []);
/** What they carry at each end. */
export const helpOf = (f: Fight): [number, number] => ENDS.map((e) => helpers(f).reduce((n, w) => n + (w.side === e ? w.weight : 0), 0)) as [number, number];
/** Whether he would do anything if he did now what his sign says: tried with the very thing that does it. Nobody gets on where it slopes. */
export function canNow(f: Fight, w: Body): boolean {
  if (w.plan === null || isThing(w) || w.inside !== undefined || w.hung === true || (w.plan.do === "on" && !isLevel(f))) return false;
  const then = clone(f), load: [number, number] = [0, 0], lies_ = (g: Fight): string => JSON.stringify(g.who.map((x) => [x.uid, x.place, x.side, x.weight, x.want, x.hung]));
  act(then, then.who.find((x) => x.uid === w.uid)!, load, null);
  return load[0] + load[1] > 0 || lies_(then) !== lies_(f);
}
/** These do now what their signs say, one after the other as when a turn ends, and nothing more when it does. A weight that is thrown on for a turn is thrown on for nothing. */
export function doNow(f: Fight, uids: readonly string[], log: Log): void {
  for (const w of [...f.who]) if (uids.includes(w.uid) && f.who.includes(w)) act(f, w, [0, 0], log, true), (w.plan = null);
}

// ---------------------------------------------------------------------------
// The people's part of a turn.

/** What each means to do. It is shown before the player does anything, and kept. `anew`: for those alone who have nothing in mind. */
export function plan(f: Fight, anew = false): void {
  for (const w of f.who) planFor(f, w, anew);
}
function planFor(f: Fight, w: Body, anew: boolean): void {
  const { way } = kindOf(w);
  // Whoever sits in the piano does nothing there, and climbs out as the second turn ends.
  if (w.inside !== undefined) return void (w.plan = w.inside.turns <= 1 ? { do: "out" } : null);
  if (w.nap !== undefined) return void (w.plan = null);
  if (anew && (w.plan !== null || w.place < 0)) return;
  if (isThing(w)) return void (w.plan = w.place >= 0 ? null : { do: "on", end: w.side });
  if (!anew) w.n++;
  if (w.place < 0) w.plan = w.hung || w.fell ? comesBack(f, w) : { do: "on", end: w.side };
  else if (way === "put") w.plan = { do: "put" };
  else if (way === "tug" && people(f).length > 1) w.plan = { do: "tug" };
  else if (way === "rope") w.plan = null;
  else if (way === "settle") w.plan = { do: "settle" };
  else if (way === "sleep") w.plan = sleeps(w) ? null : { do: "walk" };
  else if (way === "play") w.plan = { do: "play" };
  else if (way === "tug") w.plan = { do: "walk" };
  else w.plan = w.n % 2 === 0 ? { do: "jump" } : { do: "run" };
}

function act(f: Fight, w: Body, load: [number, number], log: Log, now = false): void {
  const p = w.plan;
  if (p === null) return;
  const stood = w.place, end = towards(w), round = p.do === "on" && p.end !== w.side;
  switch (p.do) {
    case "on":
      getsOn(w, seatFor(f, w, p.end));
      if (kindOf(w).way === "put") put(f, other(p.end), null);
      break;
    case "play":
      for (const x of people(f)) if (x !== w && x.inside === undefined) x.want += playsIn(f);
      break;
    case "out":
      delete w.inside;
      w.place = nearMiddle(f);
      break;
    case "tug":
      w.side = end!;
      w.place = -1;
      w.hung = true;
      delete w.fell;
      break;
    case "put":
      put(f, end!, null);
      break;
    case "settle":
      if (w.weight >= kindOf(w).weight + 2) return;
      w.weight++;
      break;
    case "walk":
    case "run":
      // Where he meant to go: a key put him there.
      if (p.do === "walk" && w.place === MID) return;
      for (let i = p.do === "run" ? PLACES : 3; i > 0; i--) {
        const q = w.place + (end === 1 ? 1 : -1);
        if (q < 0 || q >= PLACES || at(f, q) !== undefined) break;
        w.place = q;
        if (w.place === MID && p.do === "walk") break;
      }
      break;
    case "jump": {
      const e = halfOf(w.place);
      if (e !== null) load[e] += 2;
    }
  }
  say(f, log, { t: "act", uid: w.uid, does: p.do === "tug" ? "hang" : p.do, far: round ? PLACES : stood < 0 || w.place < 0 ? 0 : Math.abs(w.place - stood), ...(now ? { now } : {}) });
}

/** Somebody who comes up with the lift, by either of its ways: on the floor at her end, where it stands. */
const comesUp = (f: Fight, id: string): Body => add(f, id, 1, Math.round(KINDS[id]!.want * wantIn(f)));
/** The lift's own part of a turn's end: it is back with its next people, or one more gets out of it. */
function liftActs(f: Fight, log: Log): void {
  const { lift } = f;
  if (lift === null) return;
  const { lets, then } = tripOf(lift);
  if (!lift.here) {
    lift.here = true;
    const came = lets[milder(f)].map((id) => comesUp(f, id));
    say(f, log, { t: "lift", does: "comes", uids: came.map((w) => w.uid) });
    // They get out and on at once: the next turn has somebody on it.
    for (const w of came) w.plan = { do: "on", end: 1 }, act(f, w, [0, 0], log);
    return;
  }
  const turns = f.turn - lift.since;
  if (turns > 0 && turns % risesOf(f) === 0 && people(f).length < MOST) say(f, log, { t: "lift", does: "opens", uids: [comesUp(f, then[(turns / risesOf(f) - 1) % then.length]!).uid] });
}

/** One more gets out of the cage. He stands beside it, and gets on when the next turn ends. */
function getsOut(f: Fight, log: Log): void {
  const cage = f.cage!, id = CAGE.then[cage.out++ % CAGE.then.length]!;
  say(f, log, { t: "lift", does: "opens", uids: [comesUp(f, id).uid] });
}
/** By the lift and by the cage a turn begins with somebody on the lid: whoever stands beside it gets on at once when nobody is, and where nobody stands by the cage one gets out. */
function someoneUp(f: Fight, log: Log): void {
  if ((f.cage === undefined && f.lift === null) || people(f).some((w) => w.place >= 0 || w.hung)) return;
  if (f.cage !== undefined && people(f).every((w) => w.inside !== undefined)) getsOut(f, log);
  for (const w of people(f)) if (w.inside === undefined) w.plan = { do: "on", end: goesRound(f, w) ? other(w.side) : w.side }, act(f, w, [0, 0], log);
}
/** The cage's own part of a turn's end: every so many turns one more gets out. */
function cageActs(f: Fight, log: Log): void {
  if (comesOut(f)?.in === 1 && people(f).length < MOST) getsOut(f, log);
}

/** Whether the next one comes out of his door as this turn ends: for somebody who went home, or because there is room for one more. */
export const comesNow = (f: Fight): boolean => f.waits.length > 0 && people(f).length < f.crowd;
/** The next ones come out of their doors and get on, as many as there is room for. */
function nextOnes(f: Fight, log: Log): void {
  while (comesNow(f)) {
    const [one, ...rest] = f.waits;
    f.waits = rest;
    const w = add(f, one!.id, one!.side, one!.want);
    say(f, log, { t: "comes", uid: w.uid });
    w.plan = { do: "on", end: one!.side };
    act(f, w, [0, 0], log);
  }
}

/** What stands on each end, the piano with it. */
export function loadOf(f: Fight): [number, number] {
  const load: [number, number] = [own(f), own(f)];
  for (const w of onIt(f)) {
    const e = halfOf(w.place);
    if (e !== null) load[e] += w.weight;
  }
  for (const w of f.who) if (w.hung) load[w.side] += w.weight + 1;
  return load;
}
/** With his back in the pull he holds nothing, and only a crate under his end carries there. */
const heldAt = (f: Fight, e: End): number => (e === 0 && f.just.back > 0 ? 0 : strengthOf(f, e)) + f.prop[e];
/** What there is to carry an end. */
export const heldBy = (f: Fight, e: End): number => heldAt(f, e) + (e === 1 && f.just.one > 0 ? heldAt(f, 0) : 0);

/** They hold it level again; her end the lift takes up, where the cage is under it, and with the last square nobody has a reason to stay. */
export function levels(f: Fight, log: Log): void {
  // It has come round a bit: now the other end lies on the next flight.
  if (f.corner !== undefined) f.corner.high = highNext(f.corner), delete f.corner.at;
  const from: [number, number] = [...f.h], to = rest(f);
  if (from[0] === to[0] && from[1] === to[1]) return;
  const n = lights(f);
  if (f.cage !== undefined && n > 0) f.cage.lit += n, f.cage.n++;
  f.h = to;
  say(f, log, { t: "tip", from, to: [...f.h] });
  if (f.cage !== undefined && over(f) !== null) allGo(f, log);
}
/** It is up, or round: nobody has a reason to stay. */
function allGo(f: Fight, log: Log): void {
  const uids = people(f).map((w) => w.uid);
  f.who = [];
  f.waits = [];
  say(f, log, { t: "go", uids, last: true });
}
/** The end that lies higher once this turn is over. */
const highNext = (c: Corner): End => (c.n % 2 === 0 ? 1 : 0);
/** The corner: an end hangs at its mark, after a throw or as the turn ends; and with the other's it comes round a bit. Tried and taken up again it counts for nothing. */
function marks(f: Fight, log: Log): void {
  const c = f.corner;
  if (c === undefined || over(f) !== null) return;
  for (const e of ENDS) if (f.h[e] <= CORNER.mark && c.at !== e) c.been[e] = true, c.at = e;
  if (!c.been[0] || !c.been[1]) return;
  c.n++;
  c.been = [false, false];
  say(f, log, { t: "round" });
  if (isRound(f)) allGo(f, log);
}
/** The corner: it slopes as they hold it, and whoever can't hold on there, and every crate, is at the lower end when all is done. Nobody loses anything by it. */
export function slips(f: Fight, log: Log): void {
  if (f.corner === undefined || !isLevel(f)) return;
  const dir = slope(f) > 0 ? -1 : 1;
  for (const w of onIt(f).sort((a, b) => (b.place - a.place) * dir)) {
    if (!isThing(w) && !letGo(f, w) && holdsOn(f, w, CORNER.awry)) continue;
    const was = w.place;
    while (w.place + dir >= 0 && w.place + dir < PLACES && at(f, w.place + dir) === undefined) w.place += dir;
    const far = Math.abs(w.place - was);
    if (far > 0) say(f, log, { t: "slide", uid: w.uid, far, counts: far, each: 0, dir, chain: 0, lost: {} });
  }
}
/** How many rungs an end has to be taken up again when the turn ends, to where it hangs then: each asks as much of whoever carries it as a weight does. */
export const lowBy = (f: Fight, e: End): number => (f.just[e === 0 ? "full0" : "full1"] > 0 || (e === 1 && f.cage !== undefined) ? 0 : Math.max(0, (f.corner === undefined ? START : rest({ corner: { ...f.corner, high: highNext(f.corner) } })[e]) - f.h[e] - f.just.down));
/** How many rungs so much weight breaks that nobody carries. */
export const breaksOf = (f: Fight, short: number): number => (f.just.soft > 0 ? Math.floor(short / 2) : short);
/** How low a hand can pull an end: to its last rung, and hers no further than the cage, where it is under it. */
const LOWEST = 1;
/** With NOBODY SAW THAT it can stand on the floor, but for hers where the cage hangs under it. */
export const lowest = (f: Pick<Fight, "cage" | "just" | "turn">, e: End): number => (e === 1 && f.cage !== undefined ? START - stopAt(f) : f.just.floor > 0 ? 0 : LOWEST);
const lies = (f: Fight): string => JSON.stringify([f.lid, f.who.map((w) => [w.uid, w.place, w.side, w.want])]);
/**
 * The one thing that throws people: a hand pulls that end down as far as it likes, the other hangs where a turn begins, and all that comes of it.
 * Whoever hangs from the other is pulled on. Whether anybody moved: a pull that moves nobody is none, and the end hangs there until one pulls on.
 */
export function pull(f: Fight, low: End, to: number, log: Log): boolean {
  const times = nextTimes(f);
  if (times > 1) f.wild = times;
  const moved = pulled(f, low, to, log);
  delete f.wild;
  return moved;
}
function pulled(f: Fight, low: End, to: number, log: Log): boolean {
  const from: [number, number] = [...f.h], up = other(low), was = lies(f);
  if (f.corner?.at === up) delete f.corner.at;
  f.h = low === 0 ? [to, rest(f)[1]] : [rest(f)[0], to];
  const hop = steep(f) === 0 ? [] : f.who.filter((w) => hops(f, w)).map((w) => w.uid);
  say(f, log, { t: "tip", from, to: [...f.h], ...(hop.length > 0 ? { hops: hop } : {}) });
  if (to < rest(f)[low]) for (const w of f.who) if (w.hung && w.side === up) {
    const p = free(f, up);
    if (p < 0) continue;
    getsOn(w, p);
    say(f, log, { t: "act", uid: w.uid, does: "on", far: 0, now: true });
  }
  const way = Math.sign(slope(f));
  const swings = f.lean !== 0 && way !== 0 && way !== f.lean ? 1 : 0;
  f.made.swing += swings;
  if (steep(f) > 0) slide(f, log, hop);
  leave(f, log);
  // The last squares of the cage's sign light as soon as her end hangs low enough: it takes the piano then and does not wait for the turn's end
  // (a stranger had all of them lit, saw nothing happen for a quarter of a minute and thought it had stopped, 12-24).
  if (f.cage !== undefined && f.cage.lit + lights(f) >= CAGE.squares) return levels(f, log), true;
  if (lies(f) === was) {
    f.made.swing -= swings;
    comeOver(f, log);
    return false;
  }
  f.thrown = true;
  if (way !== 0) f.lean = way;
  marks(f, log);
  return true;
}
/**
 * WHO'S NEXT?: a throw has sent somebody home, so it is level again, the next one comes out of his door and gets on, and they may throw once more, for twice as much (`nextTimes`).
 * `was`: who was there before the throw. With 2 everybody on the floor gets on again besides. It ends by itself with the first throw that sends nobody home.
 */
export function onward(f: Fight, was: readonly Body[], log: Log): void {
  if (f.stay.next === 0 || over(f) !== null || was.every((w) => isThing(w) || f.who.some((x) => x.uid === w.uid))) return;
  f.nexts = (f.nexts ?? 0) + 1;
  say(f, log, { t: "next" });
  levels(f, log);
  if (over(f) !== null) return;
  const here = f.who.map((w) => w.uid);
  nextOnes(f, log);
  // Whoever has just come out does nothing yet when this turn ends, as somebody who comes out then.
  for (const w of f.who) if (!here.includes(w.uid)) w.plan = null;
  if (f.stay.next > 1) mount(f, log);
  comeOver(f, log);
  f.tips++;
}
/** THAT'LL DO: to which height an end would have to be pulled for somebody to be halved, and whom that would be. It asks the pull itself, so the boy's jump and whoever hits whom are in it. */
export function halvedAt(f: Fight): readonly { readonly end: End; readonly to: number; readonly uids: readonly string[] }[] {
  if (f.just.halves === 0 || f.tips < 1) return [];
  return ENDS.flatMap((end) => Array.from({ length: START - lowest(f, end) }, (_, i) => START - 1 - i).filter((to) => to < rest(f)[end]).flatMap((to) => {
    const g = clone(f), log: Shown[] = [];
    pull(g, end, to, log);
    const uids = [...new Set(log.flatMap(({ ev }) => (ev?.t === "slide" ? Object.keys(ev.halved ?? {}) : [])))];
    return uids.length === 0 ? [] : [{ end, to, uids }];
  }));
}
/** The end of a turn: all that comes of it (`ending`), and then what the things on the lid do. */
export function turnOver(f: Fight, log: Log): void {
  const still = isLevel(f) && f.thrown !== true;
  ending(f, log);
  if (over(f) !== null) return;
  const below = f.who.filter((w) => w.helps === true);
  for (const w of below) delete w.helps;
  if (below.length > 0) say(f, log, { t: "helps", uids: below.map((w) => w.uid), carries: [0, 0] });
  // With nobody else left it is too quiet for them.
  if (f.waits.length === 0 && people(f).every((w) => w.nap !== undefined)) wake(f, people(f), 0, log);
  someoneUp(f, log);
  comeOver(f, log);
  slips(f, log);
  // The water in the goldfish bowl stands still: not after a throw, though a key has taken that end up again.
  if (f.rules["bowl"]! > 0 && still) {
    for (const e of ENDS) f.owe[e] -= f.rules["bowl"]!;
    say(f, log, { t: "thing", id: "bowl" });
  }
}
/** They hold it level, everybody does what he showed, and each weight that nobody carries breaks a rung. */
function ending(f: Fight, log: Log): void {
  // An end that stands on the floor is carried by it, with everybody there and all the way up again.
  marks(f, log);
  if (over(f) !== null) return;
  const up: [number, number] = [lowBy(f, 0), lowBy(f, 1)], rests = ENDS.find((e) => f.h[e] === 0);
  levels(f, log);
  if (over(f) !== null) return;
  const load: [number, number] = [0, 0], below = helpers(f), helped = helpOf(f);
  for (const w of below) w.helps = true;
  if (below.length > 0) say(f, log, { t: "helps", uids: below.map((w) => w.uid), carries: helped });
  // Whoever goes home by it has carried all the same, and the next one gets on this turn.
  if (below.length > 0 && f.just.sweat > 0) tell(f, below, f.just.sweat, log);
  if (over(f) !== null) return;
  if (f.just.quiet > 0) for (const w of people(f)) if (w.place >= 0) w.plan = null;
  for (const w of inIt(f)) w.inside = { ...w.inside!, turns: w.inside!.turns - 1 };
  for (const w of [...f.who]) if (f.who.includes(w) && !below.includes(w)) act(f, w, load, log);
  // Whoever has come round to her end stands in the lift now.
  ride(f, log);
  if (over(f) !== null) return;
  liftActs(f, log);
  cageActs(f, log);
  nextOnes(f, log);
  if (over(f) !== null) return;
  slips(f, log);
  const stands = loadOf(f);
  const heavy: [number, number] = [stands[0] + load[0] + up[0], stands[1] + load[1] + up[1]];
  if (rests !== undefined) heavy[rests] = up[rests] = 0;
  const held: [number, number] = [heldBy(f, 0) + helped[0], heldBy(f, 1) + helped[1]];
  const short: [number, number] = [0, 0];
  const from: [number, number] = [...f.h];
  for (const e of ENDS) {
    short[e] = Math.max(0, heavy[e] - held[e]);
    // One health: what one of them has no rung left for, the other pays.
    for (let i = 0; i < breaksOf(f, short[e]); i++) f.reach[f.reach[e] > 0 ? e : other(e)] = Math.max(0, f.reach[f.reach[e] > 0 ? e : other(e)] - 1);
  }
  say(f, log, { t: "weigh", heavy, up, held, short, ...(rests === undefined ? {} : { rests }) });
  const down = f.reach[0] + f.reach[1] > 0 ? undefined : (ENDS.find((e) => short[e] > 0) ?? 0);
  if (down !== undefined) {
    f.down = down;
    f.h[down] = 0;
    return say(f, log, { t: "tip", from, to: [...f.h], sink: true });
  }
  // The deck chair: what he did not need of his own strength he has in the next turn besides.
  const rested = f.rules["chair"]! > 0 && f.just.back === 0 ? Math.max(0, Math.min(held[0] - heavy[0], strengthOf(f, 0))) : 0;
  if (rested > 0) {
    f.owe[0] -= rested;
    say(f, log, { t: "thing", id: "chair" });
  }
  leave(f, log);
  if (over(f) !== null) return;
  if (f.stay.tune > 0) tell(f, onIt(f), f.stay.tune, log, true);
  // Whom the music sent home is followed as anybody is: the next turn began with nobody on the lid and one still behind his door (12-24).
  if (over(f) === null) nextOnes(f, log);
}

/** Each of them wants it so much less. `music`: for somebody played, and that is counted. */
export function tell(f: Fight, who: readonly Body[], n: number, log: Log, music = false, blow = 1): void {
  if (music) f.made.music += 1 + f.rules["beat"]!;
  const lost: Record<string, number> = {};
  for (const w of who) lose(w, n, lost, music);
  say(f, log, { t: "tell", lost, ...(music ? { music: true as const } : {}), ...(blow > 1 ? { blow } : {}) });
  leave(f, log);
}

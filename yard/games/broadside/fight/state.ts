// What a fight is made of. Plain JSON, with the names the toy gave them, so that a page can read either.

import type { Side } from "./geo.ts";
import type { CardInDeck, Held, Rules, Use } from "../rules/types.ts";

/** A card in a side. `c` is its uid; `g` the bumper it has left; `w` the turns it has waited; `old` was there before this turn. */
export type Load = { readonly c: string; g?: number; w?: number; old?: 1; /** It honked this turn. */ f?: 1; /** It has hooked a ship this turn. */ tow?: 1 };

/** One gun of a driver. `touch`: what it does by driving into you. */
export type Gun = { readonly side: Side | "touch"; readonly reach?: number; readonly hit: number };

/** How a driver chooses its course: what it wants of where it ends, and how it goes there. */
export type Wish = "point" | "pass" | "cut" | "hit" | "curl" | "follow";

/** A driver, as data. */
export type Kind = {
  readonly hull: number;
  /** Half its size. */
  readonly r: number;
  /** The shortest and longest it drives in a turn, and how far it can bend. */
  readonly run: readonly [number, number];
  readonly turn: number;
  readonly wish: Wish;
  /** How far from you it likes to end. */
  readonly want?: number;
  readonly guns: readonly Gun[];
  /** Things it drops, and what each hits for. */
  readonly mines?: number;
  /** It is a part of a long ship: nothing shoves it, and what follows is towed. */
  readonly chain?: true;
};

/** A course: how far, and how much it bends. It belongs to its ship: shove the ship and the course goes along. */
export type Plan = { len: number; turn: number };

export type Foe = {
  readonly id: string;
  kind: string;
  x: number; y: number; h: number;
  /** How far it drove last. */
  len: number;
  hp: number;
  readonly max: number;
  burn: number;
  plan: Plan;
  /** Its sides that cannot honk this turn, a bit each. */
  mute: number;
  /** 0: this part's guns are shut this turn. */
  open: 0 | 1;
  /** The turn in which your pass hits it harder. */
  tar?: number;
  /** How many times harder. */
  tarBy?: number;
  /** Towed on this side, while you drive. */
  towed?: Side;
};

/** A driver on its way: it comes in at this place on this turn. */
export type Due = Foe & { readonly turn: number };

/** Something left on the road. `mine`: you left it. */
export type Mine = { readonly x: number; readonly y: number; readonly hit: number; readonly mine?: 1; readonly by?: string; dead?: 1 };

/** What lies along the way you drove: `p` is x, y, x, y; `lay` the cards in it, with what they had when they were laid. */
export type Wake = { readonly id: number; readonly p: readonly number[]; readonly lay: readonly { readonly c: string; readonly w: number; readonly n: number; readonly r: number }[]; readonly wide?: 1 };

export type Fight = {
  readonly fight: string;
  readonly act: number;
  turn: number;
  rng: number;
  hp: number;
  max: number;
  me: { x: number; y: number; h: number; len: number };
  /** The course drawn: length, bend, and how far she swings at its end. */
  plan: { len: number; turn: number; swing: number };
  /** What went to the wheel this turn; `n` counts the cards. */
  helm: { turn: number; thrust: number; n: number; skid: 0 | 1; back: 0 | 1 };
  ports: Record<Side, Load[]>;
  /** What every honk does more, this fight. */
  drill: number;
  top: number;
  /** Cards more next turn. */
  more: number;
  readonly cards: Readonly<Record<string, CardInDeck>>;
  draw: string[];
  hand: string[];
  gone: string[];
  /** Used up for this fight. */
  out: string[];
  readonly arts: readonly string[];
  artifacts: Held[];
  readonly rules: Rules;
  /** A bumper all round: it stops harm from any side before a side's own does. */
  skin: number;
  foes: Foe[];
  due: Due[];
  wakes: Wake[];
  mines: Mine[];
  /** The number of the next thing that needs one. */
  n: number;
  readonly foesMax: number;
  earned: Use[];
};

/** Something that happened, for the page to play. `at`: when, as a share of the drive it happened on; `act`: which driver's go. */
export type Ev = {
  readonly t:
    | "sail" | "pass" | "ram" | "hit" | "dies" | "burn" | "drill" | "push" | "crash" | "boom" | "mine" | "mute" | "hook" | "towed" | "stop" | "smoked" | "miss"
    | "bow" | "wake" | "hurt" | "yields" | "draw" | "swept";
  readonly at?: number;
  readonly act?: number;
  readonly by?: string;
  readonly to?: string;
  readonly from?: string;
  readonly id?: string;
  readonly side?: Side | "touch" | "all";
  readonly card?: string;
  readonly dmg?: number;
  readonly hp?: number;
  /** What the bumper took. */
  readonly stopped?: number;
  /** How many times harder it hit, and why. */
  readonly m?: number;
  readonly close?: boolean;
  readonly rake?: boolean;
  readonly tar?: boolean;
  readonly again?: 1;
  readonly answer?: 1;
  readonly wake?: 1;
  readonly n?: number;
  readonly burn?: number;
  readonly gap?: number;
  readonly x?: number;
  readonly y?: number;
  readonly h?: number;
  readonly cards?: readonly string[];
  path?: readonly number[];
  of?: number;
  swing?: number;
};

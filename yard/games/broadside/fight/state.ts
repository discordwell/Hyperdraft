// What a fight is made of. Plain JSON, with the names the toy gave them, so that a page can read either.

import type { Side } from "./geo.ts";
import type { CardInDeck, Held, Rules, Use } from "../../../packages/run/src/types.ts";

/** A card in a side. `c` is its uid; `g` the bumper it has left; `w` the turns it has waited; `old` was there before this turn. */
export type Load = { readonly c: string; g?: number; w?: number; old?: 1; /** It honked this turn. */ f?: 1; /** It has hooked a ship this turn. */ tow?: 1; /** It has turned a ship this turn. */ spin?: 1; /** It stays loaded though it honked this turn. */ keep?: 1 };

/** One gun of a driver. `touch`: what it does by driving into you; `round`: to everything near it, once it stands. */
export type Gun = { readonly side: Side | "touch" | "round"; readonly reach?: number; readonly hit: number };

/** How a driver chooses its course: what it wants of where it ends, and how it goes there. `follow`: it chooses none, and drives wherever you end. `lead`: just before you, on your way. `plow`: through the place where you stand, as early as it can. `slide`: nobody drives it, it goes on as it goes and off the rim. `copy`: nor does it: it drives the course you drive, from where it is. `on`: nor does it: it goes straight on. These three never look where they go, and run into what is in the way. */
export type Wish = "point" | "pass" | "cut" | "curl" | "park" | "follow" | "copy" | "on" | "lead" | "plow" | "slide";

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
  /** Only one of its sides honks: the left in odd turns, the right in even ones. */
  readonly swaps?: true;
  /** It drives one turn with its guns shut, and stands the next with them open. */
  readonly parks?: true;
  /** What is behind it cannot be honked at: it takes that honk too. */
  readonly cover?: true;
  /** It is a part of a long ship of so many parts: nothing shoves it, and what follows is towed. */
  readonly chain?: number;
  /** A part whose guns are open only every other turn. */
  readonly shuts?: true;
  /** A part that is left behind when what tows it is wrecked. */
  readonly load?: true;
  /** It takes a card from you when it touches you, and is off with it to the nearest edge of the road. */
  readonly takes?: true;
  /** It hits nobody: what it runs into it shoves along for the rest of its drive. So much each space costs you that is left when you can go no farther. */
  readonly plow?: number;
  /** Wrecked, it blows up when whoever is driving has stopped, and hits everything within so far of it. */
  readonly blows?: { readonly reach: number; readonly hit: number };
  /** Whoever it hits brakes: it drives no farther than the slowest the turn after. */
  readonly brakes?: true;
  /** It is what the fight is about: it never gives up, and at the end of its hull it stands there and is not wrecked. */
  readonly boss?: true;
  /** Nothing shoves it, turns it or hooks it. */
  readonly heavy?: true;
  /** It is something else when so much of its hull is left; `with`: and what comes off it then. */
  readonly next?: { readonly at: number; readonly kind: string; readonly with?: string };
  /** What stands in its way it flattens, and each takes so much off it. */
  readonly crushes?: number;
  /** Things that fall off it as it drives, and stay on the road. */
  readonly sheds?: readonly string[];
  /** Where the road ends it is gone for good. */
  readonly away?: true;
  /** It drives in lanes: it changes them without turning, and where the road ends it drives off and comes in again at the other end. */
  readonly lanes?: true;
};

/** A course: how far, and how much it bends; `lane`: and then as much back; `bounce`: straight on, and off the rim. It belongs to its ship: shove the ship and the course goes along. */
export type Plan = { len: number; turn: number; lane?: 1; bounce?: 1 };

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
  /** The turn in which it was made to stop. */
  halted?: number;
  /** How often you have passed it. */
  met?: number;
  /** The card it has taken from you. */
  has?: string;
  /** Towed on this side, while you drive. */
  towed?: Side;
};

/** A driver on its way: it comes in at this place on this turn. */
export type Due = Foe & { readonly turn: number };

/** Something left on the road. `mine`: you left it. */
export type Mine = { readonly x: number; readonly y: number; readonly hit: number; readonly mine?: 1; readonly by?: string; dead?: 1 };

/** What stands on the road and is nobody's, a wreck with the id it had as a driver. Whoever drives into it crashes. */
export type Block = { readonly id: string; readonly kind: string; readonly r: number; x: number; y: number; h: number };

/** What lies along the way you drove: `p` is x, y, x, y; `lay` the cards in it, with what they had when they were laid. */
export type Wake = { readonly id: number; readonly p: readonly number[]; readonly lay: readonly { readonly c: string; readonly w: number; readonly n: number; readonly r: number }[]; readonly wide?: 1 };

/** The item on the examiner's clipboard. `h` is the way through it. */
export type Item = {
  readonly kind: "spot" | "cones" | "line" | "pass";
  readonly x: number; readonly y: number; readonly h: number;
  /** For a pass: which driver, its kind, and with which of your sides. */
  readonly who?: string;
  readonly driver?: string;
  readonly side?: "port" | "starboard";
  /** The last turn it can be done in. */
  readonly last: number;
  readonly pay: readonly Use[];
  /** What the pay is worth, in points of hull. */
  readonly worth: number;
  done: "open" | "yes" | "no";
};

export type Fight = {
  readonly fight: string;
  readonly act: number;
  turn: number;
  rng: number;
  hp: number;
  max: number;
  me: { x: number; y: number; h: number; len: number; /** The turn in which you have to go slow. */ slow?: number };
  /** The course drawn: length, bend, and how far she swings at its end. */
  plan: { len: number; turn: number; swing: number };
  /** What went to the wheel this turn; `n` counts the cards. */
  helm: { turn: number; thrust: number; n: number; skid: 0 | 1; back: 0 | 1; /** No bend at all. */ straight?: 1; /** How often every driver's way was halved. */ zone?: number; /** The cards, in the order they went. */ went: string[] };
  ports: Record<Side, Load[]>;
  /** What every honk does more, this fight. */
  drill: number;
  /** What every crash does more for each space, this fight. */
  pile: number;
  /** How much of that ends with this turn. */
  fade: number;
  /** The ships wrecked this fight. */
  wrecks: number;
  /** How often you have passed a ship, this fight. */
  passes: number;
  /** What the bumpers stopped, kept for the next honk. */
  saved: number;
  top: number;
  /** How much farther she can go next turn, as cards at the wheel would let her. */
  gas: number;
  /** The cards in the hand stay there this once. */
  holds?: 1;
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
  blocks: Block[];
  item: Item;
  /** The number of the next thing that needs one. */
  n: number;
  readonly foesMax: number;
  earned: Use[];
};

/** Something that happened, for the page to play. `at`: when, as a share of the drive it happened on; `act`: which driver's go. */
export type Ev = {
  readonly t:
    | "sail" | "pass" | "ram" | "hit" | "dies" | "burn" | "drill" | "push" | "crash" | "boom" | "mine" | "mute" | "hook" | "towed" | "stop" | "smoked" | "miss"
    | "bow" | "wake" | "hurt" | "yields" | "draw" | "cover" | "test" | "spin" | "leaves" | "takes" | "gives" | "turns" | "falls";
  readonly at?: number;
  readonly act?: number;
  readonly by?: string;
  readonly to?: string;
  readonly from?: string;
  readonly id?: string;
  /** The side it came from, of whoever did it. */
  readonly side?: Gun["side"];
  /** The side of `to` that cannot honk now. */
  readonly quiet?: Side | "all";
  readonly card?: string;
  readonly dmg?: number;
  readonly hp?: number;
  /** What the bumper took. */
  readonly stopped?: number;
  /** How many times harder it hit, and why. */
  readonly m?: number;
  readonly close?: boolean;
  /** It aims at you, so it is hit double. */
  readonly aims?: boolean;
  /** Of the examiner's item: whether it was done, or can no longer be. Of one that leaves: whether for good. */
  readonly done?: boolean;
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

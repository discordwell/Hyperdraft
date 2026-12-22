// What the board knows of the fight's rules. The board tries things on what it was shown and draws what would come of it;
// it never works out a rule of its own. Two make one of these: the real fight's door (door.ts) and the toy (bench/toy.ts).

export type Hand = { readonly id: string; readonly card: string; readonly grip: number; readonly on: string | null; readonly also?: readonly string[]; readonly acted: boolean; readonly limp: boolean };
export type Act = { readonly t: string; readonly rib?: number; readonly n?: number };
export type Foe = { readonly id: string; readonly kind: string; hull: number; readonly max: number; readonly slot: number; rib: number | null; readonly tame: boolean; acts: readonly Act[] };
export type Thing = { readonly id: string; readonly kind: string; n: number; readonly of?: string | null; rib: number | null; home: number | null; left: number | null; land?: number | string | null };
export type Wound = { n: number; was: number };
/** The part of a fight's state that is drawn. */
export type Fight = { readonly turn: number; blood: number; readonly max: number; arms: Hand[]; foes: Foe[]; things: Thing[]; wounds: Wound[]; readonly over: "won" | "lost" | null };
/** Something that happened: `t` its name, the rest its fields. */
export type Ev = { readonly t: string; readonly id?: string; readonly arm?: string; readonly to?: string; readonly from?: string; readonly by?: string; readonly rib?: number; readonly n?: number; readonly left?: number; readonly now?: number; readonly wreck?: string | null };

/** What is said of a thing that is pointed at. */
export type Told = { readonly title: string; readonly words: string; /** A foe: what it does at the end of this turn, and what is known of the next. */ readonly now?: string; readonly next?: string };

export interface Rules {
  legal(f: Fight): readonly string[];
  step(f: Fight, key: string): { readonly state: Fight; readonly events: readonly Ev[] };
  power(f: Fight, hand: Hand): number;
  gripOn(f: Fight, id: string): number;
  /** The grip that catches a foe; null when nothing does. */
  pull(f: Fight, foe: Foe): number | null;
  caught(f: Fight, foe: Foe): boolean;
  /** What stands in front of a rib. */
  front(f: Fight, rib: number): string | null;
  /** The things she would keep if it ended so. */
  keeps(f: Fight): readonly string[];
  /** A foe that sits on one of her places instead of standing off. */
  clings(f: Fight, foe: Foe): boolean;
  /** How a hand looks: a name in the ship's `KINDS`, and whether it is taken metal. */
  looks(hand: Hand): { readonly looks: string; readonly metal: boolean };
  name(hand: Hand): string;
  /** How large a foe is, 1 an ordinary one. */
  bulk(kind: string): number;
  tell(f: Fight, id: string): Told;
}

export const handsOn = (f: Fight, id: string): Hand[] => f.arms.filter((a) => a.on === id || a.also?.includes(id) === true);
export const foeOf = (f: Fight, id: string | null | undefined): Foe | undefined => f.foes.find((x) => x.id === id);
export const thingOf = (f: Fight, id: string | null | undefined): Thing | undefined => f.things.find((x) => x.id === id);
export const handOf = (f: Fight, id: string | null | undefined): Hand | undefined => f.arms.find((x) => x.id === id);
/** A foe's place among those that stand off, as the board orders them: left to right. */
export const RIBS = 5;

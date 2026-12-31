// What a blow does to the picture, by how much of one it is. Hers grow by `forceOf` (playback.ts); a blow into her by the
// health it takes, so that 4, 10 and 14 are told apart with the sound off.

import type { ActionDef } from "../../../packages/core/src/index.ts";
import { DEBT } from "../mechanics/types.ts";

/** The most the picture jolts for a landing, px at 1440 wide; one of the smallest jolts nothing. */
const LANDED = 14;
/** What each time more that a place counts it whole adds of that, and how many of them the picture takes. */
const AGAIN = { each: 0.4, most: 5 } as const;
export const joltOf = (force: number, times = 1): number => LANDED * force * (1 + AGAIN.each * Math.min(AGAIN.most, times - 1));

/** From this much health on a blow into her jolts the picture, by `from` px, up to `most` for one of `all` or more; one of `light` or less barely bends her. */
const HURT = { light: 4, jolts: 10, all: 24, from: 4, most: 10 } as const;
export function hurts(lost: number): { readonly force: number; readonly jolt: number } {
  const part = (from: number): number => Math.max(0, Math.min(1, (lost - from) / (HURT.all - from)));
  return { force: part(HURT.light), jolt: lost < HURT.jolts ? 0 : HURT.from + (HURT.most - HURT.from) * part(HURT.jolts) };
}

/** What Velvet does once she is stopped at 1: nothing of her own. She hangs there, and what has hold of her reaches out of her. */
export const HELD = "held";
/** Moves whose name says more of how they are done than their `how` does: two of one foe with the same thing that are not the same blow (content/act3.ts: the Oathless Knight, the Magnet), what Lord Alabaster has over her on his rod, the Gunner's barrel at the cards she holds, the Pay Wagon's gun, which goes off as its men come, and those who take hold of her. */
const NAMED: Readonly<Record<string, string>> = { "Great Swing": "great", Backswing: "back", Shakedown: "shake", "Grab at the Wheels": "grab", "Warm Embrace": "grab", "Strip the Armour": "straighten", "Drop the Load": "nail", "Plate Wall": "wall", "Turning Round": "turn", "Pull at the Board": "frames", "Out of Her Hand": "reach", "Tip a Cart In": "carts", "Please Don't Touch": "pieces", "Reach Out of Her": HELD, Cannon: "fires" };
/** What has hold of her as it lands, and pulls her to whoever has it (the shell's game.ts Beat "attack" `pulls`): a hand, a wrench, a hook. */
export const pullsHer = (using: string | undefined): boolean => using === "grab" || using === "hook" || shakesHer(using);
/** Who has her by the strap shakes her on it, and what he takes jumps out of her from the first of it on. */
export const shakesHer = (using: string | undefined): boolean => using === "shake";
/**
 * What a foe's act is made with, in the words a body's blows go by (bodies.ts `STRIKES`): what else it does to her, or the
 * way its hits are done; and one that hits nobody by what it does in place of that.
 */
export function withOf(act: ActionDef): string | undefined {
  for (const e of act.effect) {
    if (e.op === "summon") return NAMED[act.name] ?? "order";
    if (e.op === "mech" && e.ev === "whistle") return "whistle";
    if (e.op === "mech" && (e.ev === "grab" || e.ev === "seize")) return "grab";
    if (e.op === "mech" && (e.ev === "polish" || e.ev === "rope")) return e.ev;
    if (e.op === "mech" && e.id === DEBT && e.ev === "sign") return "offer";
    if ("flags" in e && e.flags?.includes("cue") === true) return "cue";
  }
  return NAMED[act.name] ?? act.how ?? (act.effect.some((e) => e.op === "gainBlock") ? "guard" : undefined);
}

/** What goes over to her from one who strikes her from where he stands (skin/crosses.ts), in the colour of his trade: `load` a cart of sand over her, `spill` what is left in the one that hangs there; `stones` are the road's own. */
export type Sent = "load" | "spill" | "stones" | "frame" | "net" | "ink" | "paper" | "cord" | "blare";
/** By what it does to her as it lands, and by its name where it is a hit and nothing more. */
const SENDS: Readonly<Record<string, Sent>> = { frame: "frame", lift: "ink", sign: "paper", collect: "cord", pocket: "cord" }, BY_NAME: Readonly<Record<string, Sent>> = { "Cast the Net": "net", "Call an Attendant": "load", "Off the Floor, Please": "load", "Please Don't Touch": "load", "Tip a Cart In": "spill" };
/**
 * What falls on her once his stroke has let it go, how long that takes, ms at Normal; and what more he has for the first
 * blow of his fight and for one that ends her run: a cart then hangs over her for a moment, for all to see, before it goes over.
 */
const FALLS: ReadonlySet<Sent | undefined> = new Set<Sent>(["load", "spill"]);
export const LETS_GO = { falls: 210, shown: { raises: 500, falls: 330 } } as const;
export const falls = (sent: Sent | undefined): boolean => FALLS.has(sent);
/** What a reach sends over, or undefined for a blow that is no reach. */
export function sentBy(act: ActionDef): Sent | undefined {
  if (act.how !== "reach") return undefined;
  for (const e of act.effect) if (e.op === "mech" && SENDS[e.ev] !== undefined) return SENDS[e.ev];
  return BY_NAME[act.name] ?? "stones";
}

/** How long a shot is on its way, ms: a cannon's shell is seen coming, a pistol's is a streak. */
const SHELL = 150;
const BULLET = 70;
export const flightOf = (enemy: string | undefined): number => (enemy === "pay_wagon" ? SHELL : BULLET);

/**
 * The last boss hits her with her own cards (the line's `thrown`), in ms at Normal: its arm goes back, each flies so long,
 * and they come closer and closer behind one another. `lands`: when each strikes her, from the cue's start; `all`: until the
 * last of them has, and she has taken it.
 */
export const THROWN = { back: 170, fly: 230, apart: 130, sooner: 8, closest: 50, taken: 240 } as const;
export function volley(n: number): { readonly lands: readonly number[]; readonly all: number } {
  const lands: number[] = [];
  for (let i = 0, t: number = THROWN.back + THROWN.fly; i < n; t += Math.max(THROWN.closest, THROWN.apart - THROWN.sooner * i), i++) lands.push(t);
  return { lands, all: (lands.at(-1) ?? 0) + THROWN.taken };
}

/**
 * A foe takes cards of her next hand (the line's `lifted`), in ms at Normal: each is so long on its way, and they leave one
 * behind another, so that they are counted as they go; many go closer together. `leaves`: when each sets out, from the cue's
 * start; `all`: until he has the last of them.
 */
export const LIFTS = { fly: 520, apart: 120, most: 360 } as const;
export function liftsOf(n: number): { readonly leaves: readonly number[]; readonly all: number } {
  const apart = n < 2 ? 0 : Math.min(LIFTS.apart, LIFTS.most / (n - 1));
  return { leaves: Array.from({ length: n }, (_, i) => i * apart), all: LIFTS.fly + apart * Math.max(0, n - 1) };
}

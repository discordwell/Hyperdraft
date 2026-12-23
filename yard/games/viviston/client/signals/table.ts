// What happens at a signal, once, as its page comes to stand: the thing its lines speak of, and nothing they do not say. Where
// a sight would tell what an answer brings, it stays shut. There are five kinds of it, and no sixth.

import type { SignalId } from "../../story/signals.ts";

export type Happens =
  /** A hand of hers holds one of her containers out. */
  | { readonly is: "container"; readonly does: "knocks" | "falls open" }
  /** Her own hands do it. `with`: what is there for them. */
  | { readonly is: "hands"; readonly does: "disagree" | "takes" | "stops short"; readonly with?: "letter" | "missile" }
  /** Somebody comes out of the dark and lies beside her. */
  | { readonly is: "alongside"; readonly who: "person"; readonly id: string; readonly tows?: "hammer" }
  /** So does a ship: it only lies there (`dead`: without a light), breaks off its blow, has its windows lit one by one, keeps away from her hands, or opens its shutter. */
  | { readonly is: "alongside"; readonly who: "ship"; readonly id: string; readonly does: "lies" | "drifts" | "breaks off" | "wakes" | "shies" | "opens" }
  /** The crane of a dock: its joint gives; or it hangs as it did then, and `with` a craft beside it. */
  | { readonly is: "crane"; readonly does: "gives" | "hangs" }
  /** Mirrors of the city, far off, turn their light on something, one after another. */
  | { readonly is: "mirrors"; readonly on: "bundle" | "craft" };
/** `calls`: somebody is on the radio. Without `happens` whoever it is about lies beside her from the first (`story.tsx`), or it is not told yet. */
export type Told = { readonly happens: Happens | null; readonly calls: boolean };

const calls: Told = { happens: null, calls: true }, silent: Told = { happens: null, calls: false };
export const HAPPENS: Readonly<Record<SignalId, Told>> = {
  knocking: { happens: { is: "container", does: "knocks" }, calls: false },
  ticking: { happens: { is: "hands", does: "stops short", with: "missile" }, calls: false },
  wilfWrites: { happens: { is: "hands", does: "takes", with: "letter" }, calls: false },
  vote: { happens: { is: "hands", does: "disagree" }, calls: false },
  usher: { happens: { is: "alongside", who: "person", id: "usher", tows: "hammer" }, calls: true },
  supperPaid: { happens: { is: "container", does: "falls open" }, calls: false },
  dinner: { happens: { is: "alongside", who: "ship", id: "bitaxi1", does: "breaks off" }, calls: true },
  school: { happens: { is: "alongside", who: "ship", id: "court1", does: "wakes" }, calls: true },
  pilot: { happens: { is: "alongside", who: "ship", id: "passenger", does: "shies" }, calls: true },
  wages: { happens: { is: "alongside", who: "ship", id: "station", does: "opens" }, calls: true },
  rentedArm: { happens: { is: "crane", does: "gives" }, calls: true },
  armBack: { happens: { is: "crane", does: "hangs" }, calls: true },
  eastSide: { happens: { is: "mirrors", on: "bundle" }, calls: true },
  register: { happens: { is: "mirrors", on: "craft" }, calls: true },
  asleep: silent, tableLaid: silent,
  sister: calls, afloat: calls, fairExchange: calls, directions: calls, maudBack: calls, wilfBack: calls, usherAgain: calls, usherLast: calls, blanketBack: calls,
};
export const toldAt = (signal: string): Told | null => (HAPPENS as Readonly<Record<string, Told>>)[signal] ?? null;

// What happens at a signal, once, as its page comes to stand: the thing its lines speak of, and nothing they do not say. Where
// a sight would tell what an answer brings, it stays shut. There are five kinds of it, and no sixth.

import type { SignalId } from "../../story/signals.ts";

export type Happens =
  /** A hand of hers holds one of her containers out. */
  | { readonly is: "container"; readonly does: "knocks" | "falls open" }
  /** Her own hands do it. `with`: what is there for them. */
  | { readonly is: "hands"; readonly does: "disagree" | "takes" | "stops short"; readonly with?: "letter" | "missile" }
  /** Somebody comes out of the dark and lies beside her. */
  | { readonly is: "alongside"; readonly who: "person"; readonly id: string; readonly tows?: "hammer" };
/** `calls`: somebody is on the radio. Without `happens` whoever it is about lies beside her from the first (`story.tsx`), or it is not told yet. */
export type Told = { readonly happens: Happens | null; readonly calls: boolean };

const calls: Told = { happens: null, calls: true }, silent: Told = { happens: null, calls: false };
export const HAPPENS: Readonly<Record<SignalId, Told>> = {
  knocking: { happens: { is: "container", does: "knocks" }, calls: false },
  ticking: { happens: { is: "hands", does: "stops short", with: "missile" }, calls: false },
  wilfWrites: { happens: { is: "hands", does: "takes", with: "letter" }, calls: false },
  vote: { happens: { is: "hands", does: "disagree" }, calls: false },
  usher: { happens: { is: "alongside", who: "person", id: "usher", tows: "hammer" }, calls: true },
  supperPaid: silent, asleep: silent, tableLaid: silent,
  rentedArm: calls, dinner: calls, school: calls, pilot: calls, wages: calls, eastSide: calls, armBack: calls, register: calls,
  sister: calls, afloat: calls, fairExchange: calls, directions: calls, maudBack: calls, wilfBack: calls, usherAgain: calls, usherLast: calls, blanketBack: calls,
};
export const toldAt = (signal: string): Told | null => (HAPPENS as Readonly<Record<string, Told>>)[signal] ?? null;

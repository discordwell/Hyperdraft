// What happens at a signal, once, as its page comes to stand: the thing its lines speak of, and nothing they do not say. Where
// a sight would tell what an answer brings, it stays shut. There are five kinds of it, and no sixth.

import { EVENTS, type EventId } from "../../look/event-shots.ts";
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
/** `calls`: somebody is on the radio. */
export type Told = { readonly happens: Happens; readonly calls: boolean };

const lies = (id: string, { does = "lies", calls = true }: { readonly does?: "lies" | "drifts"; readonly calls?: boolean } = {}): Told => ({ happens: { is: "alongside", who: "ship", id, does }, calls });
const comes = (id: string): Told => ({ happens: { is: "alongside", who: "person", id }, calls: true });
export const HAPPENS: Readonly<Record<SignalId, Told>> = {
  // One painting each: what comes is heard, and nothing is drawn of it; what is said of one below goes before it.
  ...Object.fromEntries((Object.keys(EVENTS) as EventId[]).map((id) => [id, comes(id)])) as Record<EventId, Told>,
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
  asleep: lies("picket", { does: "drifts", calls: false }), tableLaid: lies("court2", { calls: false }),
  blanketBack: lies("picket"), directions: lies("porter"), fairExchange: lies("start"), afloat: lies("pigeon", { does: "drifts" }),
  // The new ones, each whole in itself.
  bet: lies("picket"), gangs: lies("grinder", { calls: false }), hisPiece: lies("passenger"), sprout: { happens: { is: "container", does: "falls open" }, calls: false },
  thief: { happens: { is: "hands", does: "disagree" }, calls: false }, twoIntoOne: lies("porter"), dummy: lies("start", { does: "drifts", calls: false }), nest: lies("bitaxi1"), calf: lies("passenger"),
  wantsOff: lies("passenger"), before: lies("start", { does: "drifts", calls: false }), beforeCrew: { happens: { is: "container", does: "falls open" }, calls: false }, beforeCargo: { happens: { is: "container", does: "falls open" }, calls: false },
  trial: lies("court1"), trialWon: lies("court1"), trialLost: lies("court1"), shadow: { happens: { is: "mirrors", on: "craft" }, calls: false }, sunk: lies("court2", { calls: false }), stuck: lies("picket"),
  bait: { happens: { is: "container", does: "knocks" }, calls: false }, baitOne: { happens: { is: "container", does: "falls open" }, calls: false }, baitTwo: { happens: { is: "container", does: "falls open" }, calls: false }, baitAll: { happens: { is: "container", does: "falls open" }, calls: false }, baitBlast: { happens: { is: "hands", does: "stops short", with: "missile" }, calls: false },
  ...Object.fromEntries((["nadiaWrites", "ferdieOwes", "inesWeds", "brunoCooks", "mirelaHeld"] as const).map((id) => [id, { happens: { is: "hands", does: "takes", with: "letter" }, calls: false }])) as Record<"nadiaWrites" | "ferdieOwes" | "inesWeds" | "brunoCooks" | "mirelaHeld", Told>,
  nadiaBack: lies("court2"), ferdieSold: lies("passenger"), inesKin: lies("picket"), brunoMoves: lies("passenger"), mirelaOut: lies("passenger"),
  onYourBack: { happens: { is: "hands", does: "disagree" }, calls: false }, claireAsked: lies("court1"),
  sister: comes("maud"), maudBack: comes("maud"), wilfBack: comes("wilf"), usherAgain: comes("usher"), usherLast: comes("usher"),
};
export const toldAt = (signal: string): Told | null => (HAPPENS as Readonly<Record<string, Told>>)[signal] ?? null;

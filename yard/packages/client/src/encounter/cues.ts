// The encounter UI's cue table (SPEC §8.5, §12): what the DOM side does for
// each event kind, as a request the effects layer (fx/fx.ts) carries out on
// the replay's clock. Mapped over core's event kinds, so a new kind fails to
// compile until it has an entry; `null` means the redraw from the presented
// View is all it needs.

import type { CardId, CardSymbol, CardUid, EnemyUid, RelicId, StepKey, UnitRef } from "@yard/core";
import { weighs } from "../shared/timeline/blows.ts";
import type { EventCueTable, MarkCueTable } from "../shared/timeline/cue.ts";

export type FxRequest =
  /** A card leaves the hand for the play point above Augie. */
  | { readonly fx: "play"; readonly uid: CardUid }
  /** A card leaves the play point: to a pile, to the IN PLAY rail, or burns. */
  | { readonly fx: "leave"; readonly uid: CardUid; readonly to: "discard" | "habits" | "exhausted" | "window" | "unseen" }
  /** A card goes to a pile, unplayed: out of your hand, with all the rest of it as a turn ends, or off the scry's panel. The one furthest right goes first. */
  | { readonly fx: "gathered"; readonly uid: CardUid; readonly off: "hand" | "scry"; readonly to: "discard" | "exhausted" | "window" | "unseen" }
  /** The discard pile is squared up and laid under the draw pile, `n` cards of it. */
  | { readonly fx: "squared"; readonly n: number }
  /** A drawn card slides into the hand from the draw pile (face down) or the window. */
  | { readonly fx: "draw"; readonly uid: CardUid; readonly from: "unseen" | "window" }
  /** Somebody takes a card out of the hand, or it comes back from him (core engine/taken.ts). */
  | { readonly fx: "taken" | "back"; readonly uid: CardUid; readonly by: EnemyUid }
  /** The staged cards lift from the clip and their symbols fly to the lit step. */
  | { readonly fx: "spent"; readonly cards: readonly CardUid[]; readonly symbols: readonly CardSymbol[] }
  /** A spent card, its symbols gone, leaves the clip for the discard pile. */
  | { readonly fx: "spentLeaves"; readonly uid: CardUid }
  /** Wilds the spend is given (rules 26 and 29): a stamp in the clip, and wild tokens join the pool. */
  | { readonly fx: "wilds"; readonly label: string; readonly n: number; /** Out of whom you pinned it on, as he falls. */ readonly from?: EnemyUid }
  /** Tokens leave the pool for a step's rings: these, as the rules laid them there. */
  | { readonly fx: "placed"; readonly step: StepKey; readonly n: number; readonly after: number; readonly symbols: readonly CardSymbol[] }
  /** What the case could not take drops off and crumbles. */
  | { readonly fx: "lost"; readonly n: number }
  /**
   * Rule 28: symbols held for a later beat fly from the pool into the held tray (`added` > 0), or out of the tray into the
   * pool as a beat takes them (`added` < 0), the `placed` after it carrying them to their step, at a spend or as a kill
   * opens the beat mid-turn (game2-check: "Held: 3 on Out the rag chute").
   */
  | { readonly fx: "held"; readonly added: number }
  /** The case is closed: its file comes to the middle and is stamped with these words, or with `last` where the run ends with it. */
  | { readonly fx: "closed"; readonly words: string; readonly last: string }
  /** He is down, and the run with him: these words under him while the dark holds round him. */
  | { readonly fx: "down"; readonly words: string }
  /** What somebody loses, at his chest, as large as it is much; `blocked`: what his Block took of a blow it stopped whole. `nth`: which of a row. */
  | { readonly fx: "loss"; readonly unit: UnitRef; readonly n: number; readonly blocked: boolean; readonly nth: number; /** As large as one of so many points. */ readonly as?: number }
  /** Block goes from one of you to the other. */
  | { readonly fx: "shield"; readonly from: UnitRef; readonly to: UnitRef; readonly n: number }
  /** What it pays flies into the purse. */
  | { readonly fx: "coins"; readonly gold: number }
  | { readonly fx: "stamp"; readonly target: string; readonly text: string; readonly size: "sm" | "lg"; readonly id?: string; readonly hold?: number }
  /** `hold`: it stays up this long, ms, where it is words to read. */
  | { readonly fx: "pop"; readonly target: string; /** Where the energy has just become what this was, and this what the energy was, the two numbers are seen to change places instead (Switcheroo). */ readonly trades?: number; readonly text: string; readonly dir: "up" | "down"; readonly hold?: number }
  /** A relic becomes his in the middle of a fight: from where it lay, on the rule's sign, it flies to his others. */
  | { readonly fx: "kept"; readonly relic: RelicId }
  /** A card came into the deck: a dead one is said, by its name. */
  | { readonly fx: "junk"; readonly card: CardId }
  /** A card in play or a relic does its thing: a ring of light on it, or on what it is folded into, the first of these on the page. */
  | { readonly fx: "light"; readonly on: readonly string[]; /** The relic that does it, for a page that shows them as one sign. */ readonly relic?: string };

const unitTarget = (u: { readonly unit: "player" } | { readonly unit: "enemy"; readonly uid: number }): string => (u.unit === "player" ? "[data-region=player-plate]" : `[data-enemy-uid="${u.uid}"]`);

export const encounterCues: EventCueTable<FxRequest | null> = {
  cardMoved: (e, d) => {
    if (e.by !== undefined && (e.to === "taken" || e.to === "hand")) return { fx: e.to === "taken" ? "taken" : "back", uid: e.card, by: e.by };
    if (e.from === "hand" && e.to === "resolving") return { fx: "play", uid: e.card };
    if (e.from === "resolving" && (e.to === "discard" || e.to === "habits" || e.to === "exhausted" || e.to === "window" || e.to === "unseen")) return { fx: "leave", uid: e.card, to: e.to };
    if (e.to === "hand" && (e.from === "unseen" || e.from === "window")) return { fx: "draw", uid: e.card, from: e.from };
    if (e.from === "hand" && e.to === "discard" && d.cue.t === "event" && d.cue.within.includes("spend")) return { fx: "spentLeaves", uid: e.card };
    if (e.from === "hand" && (e.to === "discard" || e.to === "exhausted" || e.to === "window" || e.to === "unseen")) return { fx: "gathered", uid: e.card, off: "hand", to: e.to };
    if ((e.from === "revealed" || e.from === "window") && (e.to === "discard" || e.to === "window" || e.to === "unseen")) return { fx: "gathered", uid: e.card, off: "scry", to: e.to };
    return null;
  },
  shuffled: (e) => (e.from === "discard" ? { fx: "squared", n: e.order.length } : null),
  paired: null,
  marked: null,
  mech: null,
  handFull: () => ({ fx: "pop", target: "[data-pile=draw]", text: "HAND FULL", dir: "up" }),
  cardGained: (e) => ({ fx: "junk", card: e.def }),
  cardRemoved: null,
  favor: null,
  cardUpgraded: null,
  // Only what got through is the number. What Block took is counted down on the shield, and a blow it took whole stands there.
  hit: (e, d) => {
    const through = Math.max(0, e.amount - e.absorbed);
    // Felt late, the number is no loss yet (`late`).
    if (e.late === true) return null;
    const blow = d.cue.t === "event" ? d.cue.blow : undefined;
    return { fx: "loss", unit: e.target, n: through > 0 ? through : e.absorbed, blocked: through === 0, nth: blow?.nth ?? 0, ...(blow?.ends === true ? { as: weighs(e, blow) } : {}) };
  },
  hp: (e, d) => (e.cause === "heal" ? { fx: "pop", target: unitTarget(e.unit), text: `+${e.delta}`, dir: "up" } : e.cause === "damage" ? null : { fx: "loss", unit: e.unit, n: -e.delta, blocked: false, nth: 0, ...(d.cue.t === "event" && d.cue.blow !== undefined ? { as: weighs(e) } : {}) }),
  // The shield falls on his plate as a stamp (PlateParts.tsx `BlockShield`); one that covers somebody else flies there first.
  block: (e) => (e.from === undefined || e.delta <= 0 ? null : { fx: "shield", from: e.from, to: e.unit, n: e.delta }),
  status: (e) => (e.delta > 0 ? { fx: "pop", target: unitTarget(e.unit), text: `+${e.delta} ${e.status.toUpperCase()}`, dir: "up" } : null),
  // A turn begins by adding; what takes some as it begins (the dive below the trunk) is seen to.
  energy: (e, d) => (e.delta < 0 && d.cue.t === "event" && d.cue.within.includes("turnStart") ? { fx: "pop", target: "[data-energy-burst]", text: `\u2212${-e.delta} ENERGY`, dir: "up" } : null),
  drunk: (e) => (e.delta > 0 ? { fx: "pop", target: "[data-region=drunk]", text: `DRUNK ${e.after}`, dir: "up" } : null),
  spendLimit: (e) => ({ fx: "pop", target: "[data-region=clip]", text: `${e.delta > 0 ? "+" : ""}${e.delta} SPEND${Math.abs(e.delta) === 1 ? "" : "S"} ${e.lasts === "turn" ? "THIS TURN" : "THIS CASE"}`, dir: e.delta > 0 ? "up" : "down", ...(e.lasts === "turn" ? { trades: e.delta } : {}) }),
  arrived: null,
  waveIn: null,
  beatOpened: null,
  stepWorked: null,
  defeated: null,
  stoodUp: null,
  keptOut: (e) => (e.card === null ? null : { fx: "pop", target: "[data-region=player-plate]", text: `NO ${e.card.toUpperCase()}`, dir: "up", hold: 1200 }),
  moved: null,
  triggered: (e) =>
    e.by.src === "habit"
      ? { fx: "light", on: [`[data-region=in-play] [data-card-uid="${e.by.card}"]`, "[data-region=in-play] button"] }
      : e.by.src === "relic"
        ? { fx: "light", on: [`.relic-shelf [data-relic-id="${e.by.relic}"]`, ".relic-shelf"], relic: e.by.relic }
        : null,
  intent: null,
  spent: (e) => ({ fx: "spent", cards: e.cards, symbols: e.symbols }),
  pinned: (e) => ({ fx: "pop", target: `[data-enemy-uid="${e.enemy}"]`, text: "PINNED ON HIM", dir: "up" }),
  sleepsOn: null,
  countsTwice: () => ({ fx: "pop", target: "[data-region=clip]", text: "COUNTS TWICE", dir: "up" }),
  pinPaid: (e) => ({ fx: "wilds", label: `+${e.n} WILD`, n: e.n, from: e.enemy }),
  answered: (e) => ({ fx: "pop", target: `[data-enemy-uid="${e.enemy}"]`, text: e.card === null ? "PAID" : e.bribe === true ? "PAID OFF" : "ANSWERED", dir: "up" }),
  hunch: (e) => ({ fx: "wilds", label: `+${e.wilds} WILD`, n: e.wilds }),
  floor: (e) => ({ fx: "wilds", label: `+${e.wilds} WILD`, n: e.wilds }),
  late: (e) => ({ fx: "pop", target: unitTarget({ unit: "player" }), text: `${e.n} LATER`, dir: "up" }),
  matched: (e) => (e.wilds === 0 ? null : { fx: "wilds", label: `+${e.wilds} WILD`, n: e.wilds }),
  placed: (e) => ({ fx: "placed", step: e.step, n: e.n, after: e.after, symbols: [...(e.symbols ?? []), ...Array.from({ length: e.wilds ?? 0 }, () => "wild" as const)] }),
  unplaced: null,
  symbolsLost: (e) => ({ fx: "lost", n: e.n }),
  held: (e) => ({ fx: "held", added: e.added }),
  // The tile draws its own tick; this stamp only times its slam (fx.stampOf).
  stepFilled: (e) => ({ fx: "stamp", target: `[data-step-key="${e.step}"]`, text: e.lost === true ? "LOST" : "DONE", size: "sm", id: `done:${e.step}` }),
  rewritten: (e) => ({ fx: "stamp", target: `[data-step-key="${e.step}"]`, text: "REWRITTEN", size: "sm" }),
  meter: null,
  meterFull: () => ({ fx: "stamp", target: "[data-region=case-band]", text: "THE TRACK FILLS", size: "lg" }),
  encounterStarted: null,
  turnStarted: null,
  // Rule 181: one passed by fighting, or whose last step filled, is CASE CLOSED; one whose pay had gone is not.
  encounterEnded: (e) => (e.result === "victory" ? { fx: "closed", words: e.way === "unpaid" ? "EMPTY-HANDED" : "CASE CLOSED", last: "CASE CLOSED FOR GOOD" } : { fx: "down", words: "YOU DIDN'T GET UP." }),
  gold: (e, d) => (e.delta > 0 && d.cue.t === "event" && d.cue.within.includes("reward") ? { fx: "coins", gold: e.delta } : null),
  flag: null,
  // Acts 2 and 3 (the gameplay side's smallest edit for a contract change, loops/README.md): new events with no cue
  // until the screen gives them one (notes/acts-client-asks.md).
  actEnded: null,
  actStarted: null,
  told: null,
  ending: null,
  relic: (e) => ({ fx: "kept", relic: e.relic }),
  piece: null,
  pieceRefused: null,
  relicWorn: null,
  day: null,
  leadArrived: null,
  leadGone: null,
  runEnded: null,
};

/** A miss (rule 167), stamped on the enemy the Attack was played at (or over the intents when it named none) as the card reaches the play point. */
export const encounterMarkCues: MarkCueTable<FxRequest | null> = {
  missed: (m) => ({ fx: "stamp", target: m.target === null ? "[data-region=intent-lane]" : `[data-enemy-uid="${m.target}"]`, text: "MISS", size: "lg" }),
};

// Pelagic's slice of the shell's store (packages/shell/src/game.ts `Slice`; the T7 engine unit, round 1, 2026-12-20; the
// contract is shape.tsx `Local`, `Msg`, `Model`). What a view holds before an action and never sends to the engine:
// - `hand`: a hand card picked up and waiting for its target, a click on the card then on a foe (LN503, LN2061c). A step
//   lets go of it, a pick whose card left the hand goes, and Escape lets go of it;
// - `arms`: the cards given to Maren's arms for an ink that takes more than one, one to an arm (Cuttlefish to several), sent to nobody until the last. They stay over the
//   turn's other steps; `laid`: how many of them were given since the last step, each one press of UNDO;
// - `sure`: what END TURN was pressed on once while it had still to happen (unmade.tsx);
// - `act`: the follower whose Act waits for what it names;
// - `scene`: the act that began with the newest step, until the player goes on from its picture. It is the page's and not the
//   state's, so a run saved before there were any opens as it was, and one loaded shows none;
// - `removal`: the shop's clean-out shows the deck, opened by a click, and left by the way back or Escape with nothing
//   removed and nothing paid (LN539, LN2064b). A step closes it.
// - `kept`: why the newest step of this turn that undo cannot take back was kept, said by UNDO while nothing is left to
//   take back (undo.tsx; 2026-12-21, the owner's undo). A step undo takes back leaves it as it was; a new turn clears it.
// - `went`: who went home and who came back by themselves, told under the bar until she travels on (deck.tsx).
// - `brought`: what the newest step between two hunts brought her, seen home as the page after it is drawn (homing.tsx).
// - `slept`: the newest step was a rest (rest.tsx `Slept`).
// - `took`: the way she has taken at an Unknown, kept over the steps it asks for (answer.tsx).
// - `pick`: a follower picked up by a tap or a key and waiting for its place. A step lets go of it, and so does Escape.
// - `asked`, `asks`, `stirs`: the seahorse's words (stirs.ts); this device keeps the first.
// - `met`: the hunters whose own rule has been said here in words, on the first turn a player ever had with each; this device
//   keeps them, and from then on that rule is a sign (board/sign.tsx). `greeted`: the one whose first turn the newest step ended.
// The orders themselves and the spend step are the engine's state, not this (engine.tsx): each change of them is a key the
// run records. Nothing else here outlives a reload.

import type { LogEntry } from "../../../packages/core/src/index.ts";
import type { Slice } from "../../../packages/shell/src/game.ts";
import { broughtBy, tookAfter, wentAfter } from "./brought.ts";
import { keptBy } from "./engine.tsx";
import { inkStirs, stirIn } from "./stirs.ts";
import { TERM } from "../content/term-ids.ts";
import type { ActBegun, Kept, Local, Model, PgObs, Shape } from "./shape.tsx";
import { mechOf } from "./shape.tsx";

const NONE: Local = { hand: null, arms: [], laid: 0, act: null, pick: null, scene: null, removal: false, kept: null, went: null, asked: [], asks: null, stirs: null, met: [], greeted: null };

/** Why the newest step of this turn undo cannot take back was kept, after a step that showed `shown` (`Local.kept`). */
export function keptAfter(was: Kept | null, why: Kept | null): Kept | null {
  if (why === "turn") return null;
  return why ?? was;
}

/** The act a step began, or null where the run is in the act it was in. */
const begun = (was: number, now: number): ActBegun | null => (now !== was && (now === 2 || now === 3) ? now : null);

/** How many cards stand in her arms: one of them may fill several. */
const given = (arms: Local["arms"]): number => new Set(arms.map((x) => x.card)).size;

/** What she holds, let go. */
const LET_GO = { hand: null, act: null, pick: null, sure: null } as const;

/** The seahorse stirs for a word, this once. */
const stirred = (l: Local, word: string): Local => ({ ...l, stirs: null, asks: word, asked: [...l.asked, word] });

/** Escape (`Slice.cancel`): what is picked up goes, then the picture that stands over the page, then the cards in her arms, else the clean-out's list closes; null when nothing is held. */
export const cancel = (l: Local): Local | null => (l.hand !== null || l.act !== null || l.pick !== null ? { ...l, ...LET_GO } : l.scene !== null ? { ...l, scene: null } : l.arms.length > 0 ? { ...l, arms: [], laid: 0 } : l.removal ? { ...l, removal: false } : null);

/** What this device has kept of one of those lists. */
const keptIn = (raw: unknown, list: "asked" | "met"): readonly string[] => {
  const had = typeof raw === "object" && raw !== null ? (raw as Readonly<Record<string, unknown>>)[list] : null;
  return Array.isArray(had) ? had.filter((x) => typeof x === "string") : [];
};

/** Whether this step won the run. */
const wonBy = ({ before, after }: { readonly before: PgObs; readonly after: PgObs }): boolean => before.screen.view !== "over" && after.screen.view === "over" && after.screen.result === "won";

/** The hunter whose first turn a step ended, or null. */
const greetedIn = ({ before, after }: { readonly before: PgObs; readonly after: PgObs }): string | null => {
  if (before.screen.view !== "encounter" || before.screen.turn !== 1 || (after.screen.view === "encounter" && after.screen.turn === 1)) return null;
  const uid = mechOf(before)?.fall.hunter?.uid;
  return (before.screen.enemies.find((e) => (e.uid as number) === uid)?.enemy as string | undefined) ?? null;
};

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i): Model => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, local: i.local, shell: i.shell }),
  update: (local, msg, obs) => {
    switch (msg.t) {
      case "hand":
        return { ...local, ...LET_GO, hand: msg.card };
      case "drop":
        return { ...local, ...LET_GO };
      case "pick":
        return { ...local, ...LET_GO, pick: msg.follower };
      case "act":
        return { ...local, ...LET_GO, act: msg.follower };
      case "arms": {
        const l: Local = { ...local, ...LET_GO, arms: msg.arms, laid: msg.arms.length > local.arms.length ? local.laid + 1 : Math.min(local.laid, given(msg.arms)) };
        return inkStirs(obs, msg.arms, l.asked) ? stirred(l, TERM.ink) : l;
      }
      case "sure":
        return { ...local, sure: msg.of };
      case "scene":
        return { ...local, scene: msg.of };
      case "removal":
        return { ...local, removal: msg.open };
      case "heard":
        return { ...local, asks: null };
    }
  },
  // What stands in her arms stays there over the turn's other steps; once the ink is made its cards are gone (`onSettle`).
  onStep: (c, local) => {
    const why = keptBy(c.action, c.shown as unknown as readonly LogEntry[]);
    // What she stirred for is to be asked until the turn is over.
    return { ...NONE, asked: local.asked, met: local.met ?? [], greeted: greetedIn(c), asks: why === "turn" ? null : local.asks, stirs: stirIn(c, local.asked), scene: wonBy(c) ? "left" : begun(c.before.run.act, c.after.run.act), arms: why === "turn" ? [] : local.arms, kept: keptAfter(local.kept ?? null, why), went: wentAfter(local.went, c), brought: broughtBy(c), took: tookAfter(local.took ?? null, c), slept: c.action.t === "pack" && c.action.action.t === "offDuty" && c.action.action.what === "rest" && c.after.run.hp > c.before.run.hp };
  },
  onCue: ({ cue }, local) => (local.stirs !== null && cue.t === "event" && cue.event === local.stirs.event ? stirred(local, local.stirs.word) : local),
  onSettle: (obs, was) => {
    const local = { ...(was.stirs === null ? was : stirred(was, was.stirs.word)), met: was.greeted == null ? (was.met ?? []) : [...new Set([...(was.met ?? []), was.greeted])], greeted: null };
    const held = obs.screen.view === "encounter" ? obs.screen.hand.map((h) => h.uid as number) : [];
    const arms = local.arms.filter((x) => held.includes(x.card));
    return { ...local, hand: local.hand !== null && held.includes(local.hand) ? local.hand : null, arms, laid: Math.min(local.laid, given(arms)) };
  },
  cancel,
  device: { write: (local) => ({ asked: local.asked, met: local.met ?? [] }), read: (raw, local) => ({ ...local, asked: keptIn(raw, "asked"), met: keptIn(raw, "met") }) },
  // The card given to her arms last comes back first. Regression (the player of 2026-12-22): UNDO was grey with two cards in them.
  undo: (local) => (local.laid === 0 ? null : { ...local, ...LET_GO, arms: local.arms.filter((x) => x.card !== local.arms.at(-1)!.card), laid: local.laid - 1 }),
};

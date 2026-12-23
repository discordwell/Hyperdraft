// The lesson's six steps: each a real state of the rules, one thing to do, and how it can end. What is asked is read off
// the fight as it stands, so UNDO needs nothing of its own. Every order of every step is played by test/lesson.test.ts.

import type { CaseId, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { actionId, createLog, encSim, legalAction, newRun, seed, showMove, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { S as Kept } from "../../mechanics/beasts/own.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import { TUNING } from "../../mechanics/moult.ts";
import { MOULT_KEY } from "../stage/keys.ts";

type Card = "plate" | "cut" | "topple";
/** What a player can do in a step: play a card, climb out, end the turn, or point at the moult for as long as it takes to read. */
export type Deed = Card | "moult" | "end" | "look";
/** `does`: what is ringed. `open`: what else can be done. `held`: the words for a finger, where they are others. */
export type Asks = { readonly says: string; readonly held?: string; readonly does: readonly Deed[]; readonly open?: readonly Deed[] };
export type Ends = { readonly ends: "right" | "wrong"; readonly says: string };
type Stands = { readonly turn: number; readonly soft: boolean; readonly moulted: boolean; readonly might: number; readonly cast: number; readonly hurt: boolean; readonly looked: boolean; readonly has: (c: Card) => boolean };
export type Step = { readonly name: string; readonly begins: () => GameState; readonly now: (s: Stands) => Asks | Ends };

/** A fight on her first turn with these cards alone, nothing on her from the start of a run. */
function fight(against: string, deck: readonly Card[], shell: number): GameState {
  const state = newRun(game, { seed: seed(4), difficulty: "regular", deck: deck.map((card) => ({ card, upgraded: false })) } as never);
  state.run.relics = [];
  startEncounter({ game, state, log: createLog(false) }, { caseId: against as CaseId, soured: false, street: null });
  return stands(state, (enc) => void (enc.player.block = shell));
}
type Enc = Extract<GameState["screen"], { readonly screen: "encounter" }>["enc"];
function stands(state: GameState, set: (enc: Enc, kept: Kept) => void): GameState {
  if (state.screen.screen !== "encounter") throw new Error("the lesson has no fight");
  set(state.screen.enc, state.screen.enc.mech!["moult"] as unknown as Kept);
  return state;
}
/** Its foe is about to make this move. */
const about = (state: GameState, move: string): GameState => stands(state, (enc) => showMove(encSim({ game, state, log: createLog(false) }), enc.enemies[0]!.uid, actionId(move)));
const onItsBack = (state: GameState): GameState => about(stands(state, (enc, kept) => void (kept.beasts.foes[enc.enemies[0]!.uid as number]!.flat = true)), "back");
function climbedOut(state: GameState): GameState {
  const r = step(game, state, legalAction(game, state, MOULT_KEY)!.action);
  if (!r.ok) throw new Error("the lesson's moult is refused");
  return r.state;
}

const END: Asks = { says: "Press End turn.", does: ["end"] };
/** Struck in a step that asks for Shell. */
const through = (s: Stands): Ends => ({ ends: "wrong", says: s.moulted ? "You had climbed out of your shell." : "Some of it came through." });

// The sentences are the lead's (2026-12-23, the lesson's brief). They may be made shorter, never longer.
// A wrong move that teaches is open: it is played out, its end says what it cost, and Again begins the step anew (2026-12-23).
export const STEPS: readonly Step[] = [
  {
    name: "Plate",
    begins: () => about(fight("a1_watchman", ["plate"], 12), "lunge"),
    now: (s) =>
      s.turn > 1 ? (s.hurt ? through(s) : { ends: "right", says: "What is left of it stays on you." })
      : s.has("plate") ? { says: "Put on the Plate.", does: ["plate"], open: ["end", "moult"] }
      : s.moulted ? END
      : { says: "Shell takes the blow. Press End turn.", does: ["end"], open: ["moult"] },
  },
  {
    name: "Moult",
    begins: () => onItsBack(fight("a1_watchman", ["cut"], 30)),
    now: (s) =>
      !s.soft ? (s.has("cut") ? { says: "Your shell holds 30. Climb out of it: press Moult.", does: ["moult"], open: ["cut"] } : { ends: "wrong", says: "That did 6. Moult first and it does 12." })
      : s.has("cut") ? { says: "6 Might: 6 more on every hit, till the fight is over. Cut it.", does: ["cut"] }
      : { ends: "right", says: "5 Shell make 1 Might. You are Soft now, and nothing stops a blow." },
  },
  {
    // Not the Watchman: one that smells her strikes in the very turn she moults in. The Trap-jaw has no nose, and its jaws have just shut.
    name: "When",
    begins: () => about(fight("a1_trapjaw", ["plate", "cut"], 20), "spent"),
    now: (s) =>
      s.turn === 1 ? (s.soft ? { ends: "wrong", says: `${s.might} Might. Next turn the same Shell makes ${Math.floor((2 * s.cast) / TUNING.per)}.` } : { says: "Nothing hits you this turn. Keep your Shell on and press End turn.", does: ["end"], open: ["moult", "plate", "cut"] })
      : s.turn > 2 ? (!s.moulted ? { ends: "wrong", says: "You left the Might in your shell." } : s.hurt ? { ends: "wrong", says: "You stood there Soft, with no Plate on." } : { ends: "right", says: `${s.might} Might. A turn ago the same Shell gave ${Math.floor(s.cast / TUNING.per)}.` })
      : !s.soft && !s.moulted ? { says: "Shell still on from last turn counts double. Moult now.", does: ["moult"], open: ["end", "plate", "cut"] }
      : s.has("plate") ? { says: "Put the Plate on before it strikes.", does: ["plate"], open: ["end", "cut"] }
      : { ...END, open: ["cut"] },
  },
  {
    name: "The empty shell",
    begins: () => climbedOut(onItsBack(fight("a1_watchman", ["topple"], 20))),
    now: (s) =>
      s.turn > 1 ? { ends: "wrong", says: "It did nothing by itself." }
      : s.has("topple") ? { says: "What you climbed out of stays behind you and does nothing by itself. Use it.", does: ["topple"], open: ["end"] }
      : { ends: "right", says: "It hit for the 20 Shell in it, and 4 more for your Might." },
  },
  {
    name: "The nose",
    begins: () => fight("a1_watchman", ["cut"], 20),
    now: (s) =>
      s.turn > 1 ? (s.looked ? { ends: "right", says: "The page always shows what comes before you press." } : { ends: "wrong", says: "It smelled that. Read Moult before you press it." })
      : s.soft ? { ...END, open: ["cut"] }
      : s.looked ? (s.has("cut") ? { says: "Moult and take it, or play the Cut.", does: ["moult", "cut"] } : { ...END, open: ["moult"] })
      : { says: "This one smells a moult. Point at Moult and read what it does then.", held: "This one smells a moult. Hold Moult and read what it does then.", does: ["look"], open: ["moult", "cut"] },
  },
  {
    // The third charge of a fight. One Plate is not enough against it.
    name: "Stand fast",
    begins: () => about(stands(fight("a1_watchman", ["plate", "plate"], 12), (enc, kept) => void (kept.beasts.foes[enc.enemies[0]!.uid as number]!.made = { charge: 2 })), "charge"),
    now: (s) =>
      s.turn > 1 ? (s.hurt ? through(s) : { ends: "right", says: "It lies on its back, and loses a turn." })
      : s.has("plate") ? { says: "Nothing makes you moult. Stop the whole charge.", does: ["plate"], open: ["end", "moult"] }
      : s.moulted ? END
      : { ...END, open: ["moult"] },
  },
];
/** After the last of them. */
export const OVER = "The rest is yours.";
/** What a press says on anything that is not open. */
export const SHUT = "Not in this step.";

export const isEnd = (x: Asks | Ends): x is Ends => "ends" in x;

/** What a step says of a fight as it is seen. */
export function nowIn(n: number, obs: Observation, looked: boolean): Asks | Ends {
  const s = obs.screen;
  if (s.view !== "encounter") throw new Error(`step ${n} of the lesson left its fight`);
  const v = s.mech!["moult"] as unknown as MoultView, cards = new Set(s.hand.map((c) => cardOf(c)));
  return STEPS[n - 1]!.now({ turn: s.turn, soft: v.soft, moulted: v.moults > 0, might: s.statuses.grit, cast: v.cast, hurt: obs.run.hp < obs.run.maxHp, looked, has: (c) => cards.has(c) });
}
export const cardOf = (c: { readonly card: unknown }): string => c.card as string;

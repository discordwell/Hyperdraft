// The generated sweep's types (sweep.tsx), apart so a Node project with no JSX (the harness's) reads them.

import type { Game } from "../../core/src/index.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import type { Says } from "../src/page.ts";

/** Where a page was drawn: the place (the pack's case), the card kind, how it stood, and the window's size. */
export type SweepAt = { readonly place: string; readonly kind: string; readonly how: "in hand" | "laid" | "offered" | "scripted"; readonly size: string; readonly step: string | null };

export type RenderFault = SweepAt & { readonly fault: "threw" | "blank" | "card not drawn"; readonly message: string };
export type SaysFault = SweepAt & { readonly claim: Says; readonly on: string; readonly message: string };

/**
 * A control a scripted frame's page draws whose action changes what the facts give (a number of `truth`, a thing's place
 * in `where`), with no claim on the page naming that action (ask A1-says-unclaimed): what it changes, unsaid.
 */
export type Unclaimed = { readonly frame: string; readonly key: string; readonly name: string; readonly changes: readonly string[] };

export type SweepOut = {
  /** Why the sweep reached no page of the game, or null. */
  readonly blind: string | null;
  readonly places: number;
  readonly kinds: number;
  /** Pages drawn, at every size. */
  readonly pages: number;
  readonly renders: readonly RenderFault[];
  /** Claims read on the pages, held to the step, and left unread (a thing or a number the facts do not give, an action not open). */
  readonly claims: { readonly read: number; readonly held: number; readonly unread: number; readonly unreadWhy: readonly string[] };
  readonly says: readonly SaysFault[];
  /** Controls of the scripted frames' pages whose action changes what the facts give, which no claim on the page names. */
  readonly unclaimed: readonly Unclaimed[];
  /** Each card kind as the pages draw it (WHY.md ask 9): its words' opening, its glyphs on the board, and its fate. */
  readonly seen: readonly KindSeen[];
};

/**
 * A card kind as a player watches it: the first sentence its drawn words open with (each number as #), the glyphs drawn
 * on it once it is laid or played and stands on the board, and where it is once the turn it was laid or played in has
 * ended (the facts' `where`: "discard", "block:3", "beside"; null when not read, or nothing places it then).
 */
export type KindSeen = { readonly id: string; readonly name: string; readonly opening: string | null; readonly board: readonly string[]; readonly fate: string | null; readonly words?: string | null };

export type SweepOpts = {
  /** Window sizes, as [w, h]; default the narrow and the wide end of the grid. */
  readonly sizes?: readonly (readonly [number, number])[];
  /** How many lays or plays are taken from each hand to draw the card laid; default 4. */
  readonly expand?: number;
  /** Only these card kinds (ids), or every kind of the pack. */
  readonly kinds?: readonly string[];
  /** Only these places (case ids), or one case for each picture the pack's cases stand in. */
  readonly places?: readonly string[];
  /**
   * Every place, at every size: what no caller but a test of the sweep asks. Absent, the sweep is a client's unit
   * test: every card kind in the pack's first place, at the narrow size, with the scripted frames' claims. The whole
   * sweep grows with the pack's places (the second game's, once its run was a map: 110,000 claims and 204 s of one
   * core).
   */
  readonly whole?: boolean;
  /**
   * Only draws the pages, and says which failed: no claim is read and no card's fate, and no scripted frame is drawn.
   * What `pnpm yard playable` asks. Each claim is a step of the engine: on one game they were most of the 6 to 9 minutes
   * that check waited for, and it threw them away (its lead, 2026-12-23). A client's unit test reads them.
   */
  readonly drawOnly?: true;
};

/** The sweep itself (sweep.tsx `sweep`). */
export type SweepFn = <G extends GameShape>(client: GameClient<G>, game: Game, opts?: SweepOpts) => SweepOut;

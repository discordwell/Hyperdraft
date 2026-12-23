// What Pelagic's sound table (audio/play.ts `pelagicAudio`, handed to the shell by index.tsx) reads of the client: where the
// run stands, as a bed is chosen by it, and what a page holds beside its kind, as her hand is heard on it.

import type { Game, Observation } from "../../../packages/core/src/index.ts";
import type { BedAt } from "../../../packages/shell/src/game.ts";
import type { Held } from "../audio/touch.ts";
import type { Model } from "./shape.tsx";

/** Its act (its depth), whether the fight under way holds a boss (an enemy whose role is "boss"), and which. */
export const bedAt =
  (game: Game) =>
  (o: Observation): BedAt => {
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const boss = enc?.enemies.find((e) => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[e.enemy]?.role === "boss");
    return { act: o.run.act, boss: boss !== undefined, ...(boss === undefined ? {} : { who: boss.enemy }) };
  };

const NO_ORDERS: Held["orders"] = new Map();

/** What is open over the page, what is taken up on it, and the orders of the turn being set. */
export function heldOf({ obs, local, shell }: Model): Held {
  const draft = obs?.turn?.draft ?? null;
  return {
    drawer: shell.drawer,
    list: local.removal,
    fish: local.pick,
    arms: local.arms.length,
    turn: draft === null || obs?.screen.view !== "encounter" ? null : obs.screen.turn,
    orders: draft === null ? NO_ORDERS : new Map(draft.orders.map((o) => [o.follower, `${o.kind}>${o.guards ?? ""}`])),
    undo: shell.undoDepth,
  };
}

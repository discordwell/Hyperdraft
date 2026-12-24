// What Pelagic's sound table (audio/play.ts `pelagicAudio`, handed to the shell by index.tsx) reads of the client: where the
// run stands, as a bed is chosen by it, and what a page holds beside its kind, as her hand is heard on it.

import type { Game, Observation } from "../../../packages/core/src/index.ts";
import type { Place, Where } from "../audio/cues.ts";
import type { Held } from "../audio/touch.ts";
import type { Model, PgObs } from "./shape.tsx";
import { mechOf } from "./shape.tsx";
import { orderOf, verdictOf } from "./turn.tsx";

/** Which stop of the way it is, and how a run ended, where the page's kind does not say (route.ts); null elsewhere. */
function stopOf({ screen }: Observation): Place | null {
  switch (screen.view) {
    case "fence":
      return "shop";
    case "over":
      return screen.result;
    case "board":
      return "unknown";
    default:
      return null;
  }
}

/** Its act (its depth), the place it stands at, whether the fight under way holds a boss (an enemy whose role is "boss") and which, and how the hunt stands. */
export const bedAt =
  (game: Game) =>
  (o: PgObs): Where => {
    const place = stopOf(o);
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const boss = enc?.enemies.find((e) => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[e.enemy]?.role === "boss");
    const hunter = mechOf(o)?.fall.hunter ?? null;
    const hunt = hunter === null ? {} : { stage: hunter.stage, dies: verdictOf(o.plan?.outcome ?? null, hunter.uid) === "dies" };
    return { act: o.run.act, boss: boss !== undefined, ...(boss === undefined ? {} : { who: boss.enemy }), ...(place === null ? {} : { place }), ...hunt };
  };

/** What is open over the page, what is taken up on it, the orders of the turn being set, and who stays at home. */
export function heldOf({ obs, local, shell }: Model): Held {
  const draft = obs?.turn?.draft ?? null;
  return {
    drawer: shell.drawer,
    list: local.removal,
    fish: local.pick,
    arms: local.arms.length,
    asks: local.asks,
    turn: draft === null || obs?.screen.view !== "encounter" ? null : obs.screen.turn,
    // Each follower's, the ones that wait too: the draft names only those told to do something.
    orders: new Map(
      (draft === null ? [] : (mechOf(obs)?.fall.followers ?? [])).map(({ id }) => {
        const o = orderOf(draft!, id);
        return [id, `${o.kind}>${o.guards ?? ""}`];
      }),
    ),
    home: (obs?.deck?.cards ?? []).flatMap((c) => (c.home ? [c.uid] : [])).join(" "),
    undo: shell.undoDepth,
  };
}

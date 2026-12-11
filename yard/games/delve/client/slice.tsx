// Delve's slice of the shell's store (packages/shell/src/game.ts `Slice`). What a view holds before an action: a hand
// card picked up by a click, waiting for a block's click (a drag needs none); and the rows of the run layer dug so far,
// which a reload keeps. The model is what a player may see, the numbers as presented, and those. A step clears the pick;
// a pick whose card left the hand, or was laid, goes; Escape lets go of it.

import type { Committed, Slice } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { dugOf, hereOf } from "./grid.tsx";
import { forgeOffers } from "./views.tsx";
import type { CellKind, DelveEvent, Dug, Local, Opening, Shape } from "./shape.tsx";
import { actWord } from "./shape.tsx";

const NONE: Local = { aim: null, dug: [], raised: null, opening: null };

const KINDS: ReadonlySet<string> = new Set<CellKind>(["fight", "elite", "on"]);


/** Every event of a step's log, depth first. */
const events = (log: Committed<Shape>["shown"]): DelveEvent[] => log.flatMap((x) => ("children" in x ? events(x.children) : [x as DelveEvent]));

/**
 * The opening a step brings to a fight's stage: an act it began, by its number and its place ("Act two", "The King's
 * Stair"), or a boss's fight it opened, by the boss's name; null for any other step (T7 r3 fixer, 2026-12-09,
 * looker-rules 4, looker-first-timer F10: after the Great Tor the next act's first fight opened with nothing on the
 * screen to say Act 1 was over or where Wren was, and the Tor's own fight opened straight after a reward with no name).
 * The engine's log has the act (`actStarted`); its card's story line waits for the stage that rewrites it for the screen
 * (LN34).
 */
export function openingOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">): Omit<Opening, "n"> | null {
  const after = step.after.inner.screen;
  if (after.view !== "encounter") return null;
  const act = events(step.shown).find((e): e is Extract<DelveEvent, { readonly e: "actStarted" }> => e.e === "actStarted");
  if (act !== undefined) return { over: `Act ${actWord(act.act)}`, title: act.name };
  const was = step.before.inner.screen;
  const boss = after.enemies.find((e) => game.content.enemies[e.enemy]?.role === "boss");
  const fresh = was.view !== "encounter" || was.case.id !== after.case.id;
  // Over a boss's name, that this is the act's last fight (T7 r7 fixer, 2026-12-10, looker-first-timer F7: the Great Tor
  // opened like any fight, and nothing said it was the last of Act 1).
  if (fresh && boss !== undefined) return { over: `Act ${actWord(step.after.inner.run.act)}'s last fight`, title: boss.name };
  // LN117 (2) (2026-12-11, the maintainer): a fight the run went straight on to, with no run page before it (engine.tsx
  // `packStep`), opens with its name over its first frame, and a harder one says that it is.
  if (wentStraightOn(step)) return { over: game.content.cases[after.case.id]?.tier === "elite" ? "A harder fight" : null, title: after.case.name };
  return null;
}

/**
 * Whether a step went straight on to a fight of this act from a page that was not the run page: a day with one way on,
 * taken as the step came to it (engine.tsx `packStep`; LN117 (2)). An act's first fight and its boss open with no run
 * page by the pack's own rule, and are not these.
 */
export function wentStraightOn(step: Pick<Committed<Shape>, "before" | "after" | "shown">): boolean {
  const was = step.before.inner.screen;
  const after = step.after.inner.screen;
  if (after.view !== "encounter" || was.view === "board" || (was.view === "encounter" && was.case.id === after.case.id)) return false;
  if (step.before.inner.run.act !== step.after.inner.run.act) return false;
  return !after.enemies.some((e) => game.content.enemies[e.enemy]?.role === "boss");
}

/**
 * The row a step dug by going straight on: the one way's cell, which stood under the column Wren stood in (grid.tsx
 * `waysStart` of a single way), so the layer keeps a row for the day though no run page drew it (LN117 (2)).
 */
export function straightDug(step: Pick<Committed<Shape>, "before" | "after" | "shown">, dug: readonly Dug[]): Dug | null {
  const after = step.after.inner;
  if (!wentStraightOn(step) || after.screen.view !== "encounter") return null;
  return { col: hereOf(after.run.day, dug), what: game.content.cases[after.screen.case.id]?.tier === "elite" ? "elite" : "fight" };
}

/**
 * The health Wren got back as a fight ended (the heal after a fight won), kept while its reward stands, so the reward
 * can say it (T7 r6 fixer, 2026-12-09, looker-first-timer F10: the heal was said only in the screen reader's line, and the
 * top bar's health changed with no word).
 */
export function healedOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">, local: Pick<Local, "healed">): number {
  if (step.after.inner.screen.view !== "reward") return 0;
  if (step.before.inner.screen.view !== "encounter") return local.healed ?? 0;
  return events(step.shown).reduce((n, e) => (e.e === "hp" && e.cause === "heal" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
}

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/** The dug rows as a save keeps them: a list of a column and what its cell held. Anything else reads as none. */
function readDug(raw: unknown): Local | null {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { dug?: unknown }).dug)) return null;
  const dug = (raw as { dug: unknown[] }).dug.flatMap((d): Dug[] => {
    const x = (typeof d === "object" && d !== null ? d : {}) as Partial<Dug>;
    return typeof x.col === "number" && typeof x.what === "string" && KINDS.has(x.what) ? [{ col: x.col, what: x.what }] : [];
  });
  return { ...NONE, dug };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, dug: i.local.dug, raised: i.local.raised, opening: i.local.opening, healed: i.local.healed ?? 0, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
    }
  },
  // A cell of the run layer taken digs its row. A forge's raise is kept for its page, so the page shows the card raised
  // and keeps the forge's place (T7 r1 p1 fixer, 2026-12-09, looker-first-timer F11: after a raise the forge's row went
  // and the reward's cards jumped down, and nothing showed the card raised).
  onStep: (step, local) => {
    const dug = dugOf(step.before, step.key, local.dug) ?? straightDug(step, local.dug);
    const offers = forgeOffers(step.before, step.before.legal);
    const forged = offers.find((f) => f.key === step.key)?.card ?? null;
    const opened = openingOf(step);
    return { aim: null, dug: dug === null ? local.dug : [...local.dug, dug], raised: forged === null ? null : { uid: forged.uid as unknown as number, tier: forged.tier + 1, offers: Math.max(offers.length, local.raised?.offers ?? 0) }, opening: opened === null ? null : { ...opened, n: (local.opening?.n ?? 0) + 1 }, healed: healedOf(step, local) };
  },
  // A turn's `spots` hold every hand card not laid: a pick of any other card, or with no turn open, goes.
  onSettle: (obs, local) => (local.aim !== null && obs.turn?.spots[local.aim] !== undefined ? local : { ...local, aim: null }),
  cancel,
  kept: { write: (local) => ({ dug: local.dug }), read: readDug },
};

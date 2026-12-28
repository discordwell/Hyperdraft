// The signs a player sees in a fight, read off the page the game's client draws for it: the number beside the flame on
// the locomotive, and beside each foe the pictures of its next move and of its Strength, and what the turn leaves it. The proofs of the wiki's
// answers about a sign (test/questions/*.ts) hold what the sign says to what the engine then does.
//
// The pictures by their names in client/glyphs.tsx: `heat` is the flame, `grit` the fist, `car-hit` the arrow coming
// down on a flatcar, `build` the crane, `hit` the plain arrow of a hit on Daisy.

import { join } from "node:path";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ShellClient } from "../../../../packages/shell/node/load.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";

/** A picture and the number on it, or null for one with no number; `struck` where a line goes through it, for it will not come. */
export type Sign = { readonly glyph: string; readonly n: number | null; readonly struck?: true };
export type Signs = {
  /** The line of the tooltip a thing on the page opens, by the tooltip's title; null where nothing on it has that title. */
  readonly says: (title: string) => string | null;
  /** The number beside the flame, or null where no flame is drawn. */
  readonly flame: number | null;
  /** The pictures of a foe's next move, by the foe's place in the fight (from 1). */
  readonly next: (foe: number) => readonly Sign[];
  /** What the foes will do to a carriage, as it stands on that carriage, by its flatcar. */
  readonly struck: (flatcar: number) => readonly Sign[];
  /** The pictures by a foe's health. */
  readonly beside: (foe: number) => readonly Sign[];
  /** The number after a foe's health, what the turn leaves it, null where none is drawn; and whether a skull is drawn on its body. */
  readonly left: (foe: number) => { readonly n: number; readonly skull: boolean } | null;
};

/** client/test/page-at.tsx, as a test of the Node project reads it (its own types need the DOM's). */
type PageAt = {
  readonly closedAndOpened: (presses: number, pick: (legal: readonly string[]) => string) => { readonly left: unknown; readonly offered: boolean; readonly back: unknown };
  readonly drawnAt: (frame: string, size: { readonly w: number; readonly h: number }, form: "desk", kind: "mouse", then: (store: { loadFixture: (s: unknown) => void; settleNow: () => void }) => void) => { readonly markup: string };
};
let page: ReturnType<typeof loadClientWith<PageAt>> | undefined;
/** The client takes seconds to load, so every sign is read through one load of it. */
const loaded = () => (page ??= loadClientWith<PageAt>(readManifest("last-train"), join(import.meta.dirname, "../../client/test/page-at.tsx")));

/** The client's own engine, whose steps hold what the player has laid and not yet ended the turn on (client/engine.tsx). */
export const clientEngine = async (): Promise<ShellClient["engine"]> => (await loaded()).client.engine;
/** A run left after some presses and opened again (client/test/page-at.tsx `closedAndOpened`). */
export const closedAndOpened = async (...of: Parameters<PageAt["closedAndOpened"]>): Promise<ReturnType<PageAt["closedAndOpened"]>> => (await loaded()).other.closedAndOpened(...of);

const chipsIn = (markup: string): readonly Sign[] => [...markup.matchAll(/<[a-z][^>]*data-chip-glyph[^>]*>/g)].map(([tag]) => ({ glyph: attr(tag, "data-chip-glyph")!, n: attr(tag, "data-chip-n") === undefined ? null : Number(attr(tag, "data-chip-n")), ...(attr(tag, "data-chip-misses") === undefined ? {} : { struck: true as const }) }));
const attr = (tag: string, name: string): string | undefined => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];

/** The page at a wide window with this fight on it. */
export async function signsOf(state: GameState): Promise<Signs> {
  if (state.screen.screen !== "encounter") throw new Error(`test/helpers/signs.ts: no fight on ${state.screen.screen}`);
  const { enemies } = state.screen.enc;
  const at = (await loaded()).other;
  const { markup } = at.drawnAt("fight-town", { w: 1440, h: 900 }, "desk", "mouse", (store) => {
    store.loadFixture({ inner: state, lays: [], seam: [] });
    store.settleNow();
  });
  const tags = [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]);
  const flame = /data-glyph="heat"[\s\S]*?data-value-of="heat"[^>]*>(\d+)</.exec(markup)?.[1];
  const figure = (foe: number): string => `e${enemies[foe - 1]!.uid}`;
  /** What is drawn over a foe's plate: from the plate before it to its own (client/fight.tsx draws a foe's next move, then its plate). */
  const over = (foe: number): string => {
    const plates = markup.split(/(?=<div[^>]* data-plate-of=)/);
    const own = plates.findIndex((x) => attr(/^<[^>]*>/.exec(x)?.[0] ?? "", "data-plate-of") === figure(foe));
    if (own < 1) throw new Error(`test/helpers/signs.ts: no plate of ${figure(foe)} is drawn`);
    return plates[own - 1]!;
  };
  return {
    says: (title) => {
      const tag = tags.find((x) => attr(x, "data-tip") === title);
      return tag === undefined ? null : (attr(tag, "data-tip-line") ?? "").replace(/&#x27;/g, "'");
    },
    flame: flame === undefined ? null : Number(flame),
    next: (foe) => chipsIn(over(foe)),
    struck: (flatcar) => chipsIn(markup.split(/(?=<span[^>]* data-struck=)/).find((x) => attr(/^<[^>]*>/.exec(x)![0], "data-struck") === String(flatcar)) ?? ""),
    beside: (foe) => tags.filter((x) => attr(x, "data-status-of") === figure(foe)).map((tag) => ({ glyph: attr(tag, "data-status")!, n: Number(/\d+/.exec(attr(tag, "aria-label") ?? "")?.[0] ?? Number.NaN) })),
    left: (foe) => {
      const tag = tags.find((x) => attr(x, "data-after-of") === figure(foe));
      return tag === undefined ? null : { n: Number(attr(tag, "data-after")), skull: / data-falls="| data-chip-glyph="falls"/.test(over(foe)) };
    },
  };
}

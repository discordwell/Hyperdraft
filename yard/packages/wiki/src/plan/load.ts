// A game's plan, wherever it says it: a game with rules of its own exports `plan` from `games/<id>/wiki/plan.ts`; a game
// on core has it read from its pack. And the page of it, written beside a build.

import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "@yard/core";
import type { PlanLook, SkinOf } from "./look.ts";
import { lookOf } from "./look.ts";
import { planPage } from "./page.ts";
import type { RunPlan } from "./plan.ts";
import { planFaults } from "./plan.ts";

/** The file a game says its plan in, or what its pack leaves out of one, from the repository's root. */
export const planFileOf = (id: string): string => `yard/games/${id}/wiki/plan.ts`;

/** The page's name: beside the game's own page in its own colours, and in its hosted wiki, in the wiki's frame. */
export const PLAN_PATH = "plan.html";

export type GamePlan = {
  readonly plan: RunPlan;
  /** The colours and faces of the game's own page of it, where its skin's would not do, and any further rules of its look. */
  readonly look?: PlanLook;
  readonly css?: string;
};

/** The game's plan, or null for a game that has said none. */
export async function loadPlan(m: Manifest): Promise<GamePlan | null> {
  const at = join(m.root, planFileOf(m.id));
  if (!existsSync(at)) return null;
  const own = (await import(pathToFileURL(at).href)) as Partial<GamePlan>;
  return own.plan === undefined ? null : { plan: own.plan, ...(own.look === undefined ? {} : { look: own.look }), ...(own.css === undefined ? {} : { css: own.css }) };
}

/**
 * Writes `<dist>/plan.html` for a game that has a plan, in the colours of its skin. What is wrong with a plan is said, a
 * line each, and stops no build: a page that cannot be drawn is left out. The page's path, or null.
 */
export async function writePlanPage(m: Manifest, dist: string, skin: SkinOf | null, say: (line: string) => void = console.error): Promise<string | null> {
  try {
    const got = await loadPlan(m);
    if (got === null) return null;
    for (const f of planFaults(got.plan)) say(`${m.id}'s plan: ${f}`);
    const file = join(dist, PLAN_PATH);
    writeFileSync(file, planPage(got.plan, { look: { ...(skin === null ? {} : lookOf(skin)), ...got.look }, ...(got.css === undefined ? {} : { css: got.css }), back: { href: "index.html", name: m.title } }));
    return file;
  } catch (e) {
    say(`${m.id}'s plan has no page: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

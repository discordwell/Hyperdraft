// A game's plan, from the one file that turns its page on, `games/<id>/wiki/plan.ts`. A game with rules of its own exports
// `plan` there, whole. A game on core exports `own`: what its pack leaves out (core.ts `OwnPlan`; `{}` where that is
// nothing), and the rest is read from the pack. And the page of it, written beside a build.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "@yard/core";
import type { WikiGame } from "../build.ts";
import type { OwnPlan } from "./core.ts";
import type { PlanLook, SkinOf } from "./look.ts";
import { lookOf } from "./look.ts";
import { esc, planPage } from "./page.ts";
import type { RunPlan, Thing } from "./plan.ts";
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

type PlanFile = Partial<GamePlan> & { readonly own?: OwnPlan };

/** The plan of a game on core: its pack's, with what the game says itself. `wiki`: the game's wiki, where the caller has built it. */
async function planOfPack(m: Manifest, own: OwnPlan, wiki?: WikiGame): Promise<RunPlan> {
  const { corePlan, planPicture } = await import("./core.ts");
  const game = wiki ?? (await (await import("../../bin/which-game.ts")).wikiFrom(m, "a plan")).game;
  return corePlan({ ...game.source(), picture: planPicture(game) }, own);
}

/** The game's plan, or null for a game that has said none. */
export async function loadPlan(m: Manifest, wiki?: WikiGame): Promise<GamePlan | null> {
  const at = join(m.root, planFileOf(m.id));
  if (!existsSync(at)) return null;
  const { plan, own, look, css } = (await import(pathToFileURL(at).href)) as PlanFile;
  if (plan === undefined && own === undefined) return null;
  return { plan: plan ?? (await planOfPack(m, own!, wiki)), ...(look === undefined ? {} : { look }), ...(css === undefined ? {} : { css }) };
}

/** A thing's picture on the page beside the game: the one its hosted wiki shows, which the site keeps beside it. Where no wiki stands, none. */
const besideWiki = (t: Thing): string => (t.picture === undefined ? "" : `<img src="wiki/${esc(t.picture)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`);

/**
 * The faces the game's own page brings with it (packages/shell/node/early.ts `faceCss`), as that page names them: the plan
 * stands beside it, so their files are found from there too. Regression (2026-12-22): opened inside a game with letters
 * of its own, the plan was written in the browser's plain ones.
 */
export const facesBeside = (dist: string): string => {
  const page = join(dist, "index.html");
  return existsSync(page) ? (readFileSync(page, "utf8").match(/@font-face\s*\{[^}]*\}/g) ?? []).join("\n") : "";
};

/**
 * Writes `<dist>/plan.html` for a game that has a plan, in the colours of its skin and the letters of its page. What is
 * wrong with a plan is said, a line each, and stops no build: a page that cannot be drawn is left out. The page's path,
 * or null.
 */
export async function writePlanPage(m: Manifest, dist: string, skin: SkinOf | null, say: (line: string) => void = console.error): Promise<string | null> {
  try {
    const got = await loadPlan(m);
    if (got === null) return null;
    for (const f of planFaults(got.plan)) say(`${m.id}'s plan: ${f}`);
    const file = join(dist, PLAN_PATH);
    writeFileSync(file, planPage(got.plan, { look: { ...(skin === null ? {} : lookOf(skin)), ...got.look }, css: `${facesBeside(dist)}\n${got.css ?? ""}`, art: besideWiki, back: { href: "index.html", name: m.title } }));
    return file;
  } catch (e) {
    say(`${m.id}'s plan has no page: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

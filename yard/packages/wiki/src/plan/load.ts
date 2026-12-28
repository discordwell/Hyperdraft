// A game's plan, from the one file that turns its page on, `games/<id>/wiki/plan.ts`. A game with rules of its own exports
// `plan` there, whole. A game on core exports `own`: what its pack leaves out (core.ts `OwnPlan`; `{}` where that is
// nothing), and the rest is read from the pack. The decks to go for are its hints' (`games/<id>/wiki/hints.ts`). And the
// page of it, written beside a build.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "@yard/core";
import type { WikiGame } from "../build.ts";
import type { Hints } from "../hints.ts";
import { finalsIn } from "../pictures.ts";
import type { OwnPlan } from "./core.ts";
import { keepOddsOnDisk } from "./kept-odds.ts";
import type { PlanLook, SkinOf } from "./look.ts";
import { lookOf } from "./look.ts";
import { planPage } from "./page.ts";
import type { Aim, RunPlan, Thing } from "./plan.ts";
import { planFaults } from "./plan.ts";
import { esc } from "./strip.ts";

keepOddsOnDisk();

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

/** The decks its hints tell of; none for a game without hints. A name in brackets is one the wiki's own pages link (hints.ts). */
async function aimsOf(m: Manifest): Promise<readonly Aim[]> {
  const at = join(m.root, `yard/games/${m.id}/wiki/hints.ts`);
  if (!existsSync(at)) return [];
  const { hints } = (await import(pathToFileURL(at).href)) as { readonly hints?: Hints };
  return (hints?.ways ?? []).map((w) => ({ name: w.name, lines: w.lines.map((l) => l.replace(/\[([^\]]+)\]/g, "$1")), things: [...(w.cards ?? []).map((id) => `c:${id}`), ...(w.relics ?? []).map((id) => `r:${id}`)] }));
}

/** The game's plan, or null for a game that has said none. */
export async function loadPlan(m: Manifest, wiki?: WikiGame): Promise<GamePlan | null> {
  const at = join(m.root, planFileOf(m.id));
  if (!existsSync(at)) return null;
  const { plan, own, look, css } = (await import(pathToFileURL(at).href)) as PlanFile;
  if (plan === undefined && own === undefined) return null;
  const aims = await aimsOf(m);
  return { plan: { ...(plan ?? (await planOfPack(m, own!, wiki))), ...(aims.length === 0 ? {} : { aims }) }, ...(look === undefined ? {} : { look }), ...(css === undefined ? {} : { css }) };
}

/** A thing's picture on the page beside the game: the one its hosted wiki shows, which the site keeps beside it. Where no wiki stands, none. */
const besideWiki = (t: Thing): string => (t.picture === undefined ? "" : `<img src="wiki/${esc(t.picture)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`);

/**
 * Copies the art run's pictures a plan names to where the page beside the game looks for them, `<dist>/wiki/`. Regression
 * (a player's run, 2026-12-23): only a build for the site has the wiki's pages beside it, and in any other the plan drew
 * every card and fitting as an empty square.
 */
function layPictures(m: Manifest, plan: RunPlan, dist: string): void {
  if (m.art === undefined) return;
  const files = new Map([...finalsIn(join(m.root, m.art.run, "final", m.art.style)).values()].map((f) => [basename(f), f]));
  for (const { picture } of plan.things) {
    const from = picture === undefined ? undefined : files.get(basename(picture));
    if (from === undefined) continue;
    const to = join(dist, "wiki", picture!);
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}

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
 * wrong with a plan is said, a line each, and stops no build: a page that cannot be drawn is left out. The pictures it
 * shows are laid beside it. `art`: a thing's picture on the page, where the client writes those itself. The page's path,
 * or null.
 */
export async function writePlanPage(m: Manifest, dist: string, skin: SkinOf | null, say: (line: string) => void = console.error, art: (t: Thing) => string = besideWiki): Promise<string | null> {
  try {
    const got = await loadPlan(m);
    if (got === null) return null;
    for (const f of planFaults(got.plan)) say(`${m.id}'s plan: ${f}`);
    const file = join(dist, PLAN_PATH);
    writeFileSync(file, planPage(got.plan, { look: { ...(skin === null ? {} : lookOf(skin)), ...got.look }, css: `${facesBeside(dist)}\n${got.css ?? ""}`, art, back: { href: "index.html", name: m.title } }));
    layPictures(m, got.plan, dist);
    return file;
  } catch (e) {
    say(`${m.id}'s plan has no page: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

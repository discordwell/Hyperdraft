// What the cold read's plants share: a game's route on the shell page's base frames (the contract's fight and the page
// between fights), with lines laid in, read by the honest scripted readers in a planted root. The plants hand the route
// to the check in its context (checks/words/verdict.ts `WordsCtx`), as a game's own route would be read off its pages.

import type { Ctx } from "../../checks/types.ts";
import type { WordsCtx } from "../../checks/words/verdict.ts";
import { openFacts } from "../../checks/screen/facts.ts";
import type { Page } from "../../checks/screen/facts.ts";
import type { GameRoute } from "../../readers/words-stage.ts";
import { SCRIPTED_WORDS, wordsStage } from "../../readers/words-stage.ts";
import type { Route, Said } from "../../readers/words.ts";
import { pagesRoute } from "../../readers/words.ts";
import type { Voice } from "../../readers/voice.ts";
import { baseFrameV2, plantRoot } from "../screen/base.ts";

/** A story line as a scene would show it, told in words: what a plant lays among a route's lines. */
export const told = (key: string, text: string, by: string | null = "the landlady"): Said => ({
  key: `planted:${key}`,
  text,
  kind: "story",
  by,
  as: by === null ? "a line of the story, told" : "a line of the story, spoken",
  shown: { told: "A small rented room at night, searched and turned over; a woman in the doorway" },
  screen: "scene:planted",
});

/** A game's period and trade as a voice page states them: what a plant's route is told. */
export const PERIOD_VOICE: Voice = { told: "A port city on a lake in 1931: a private detective among hobos and railroad police.", words: ["yard bull", "bull", "fella"], from: "the plant's voice" };

/** The base's pages as a planted game's facts, and their route with `lines` laid in after the pages; `voice`, its period and trade. */
export async function plantedRoute(ctx: Ctx, plant: string, lines: readonly Said[], voice?: Voice): Promise<{ readonly ctx: Ctx; readonly g: GameRoute }> {
  const planted = plantRoot(ctx, plant, [baseFrameV2("fight"), baseFrameV2("between")]);
  const got = await openFacts(planted);
  if (!("set" in got)) throw new Error(`the planted facts did not open: ${got.why}`);
  const pages = pagesRoute(planted.gameId, got.set);
  const route: Route = { ...pages, lines: [...pages.lines, ...lines], ...(voice === undefined ? {} : { voice, names: lines.filter((l) => l.kind === "name").map((l) => l.text) }) };
  const byAt = new Map<string, Page>();
  for (const p of got.set.pages()) if (route.lines.some((l) => "page" in l.shown && l.shown.page === p.at)) byAt.set(p.at, p);
  return { ctx: planted, g: { route, pages: byAt, set: got.set } };
}

/** The honest scripted readers seated on a route and its lines answered, as the reader stage writes them. */
export async function readBy(ctx: Ctx, g: GameRoute): Promise<WordsCtx> {
  const r = await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool: SCRIPTED_WORDS.honest, route: g });
  if (r.trusted.length < 2) throw new Error(`the scripted readers were not seated on the planted route: ${r.replaced.map((x) => x.why).join("; ")}`);
  return { ...ctx, words: g };
}

// What a game takes from elsewhere is credited in the game and in its wiki (B5.26-licence; asks G5-shell-credits,
// T1-credits, T2-credit-3125, T2-credit-wiki). The sources are read from the game's own data: each line of its bible
// under `credits/` (yard/games/<id>/bible/story.ts, its `strings`), and each bed of its audio table (the table
// audio.report reads, yard/games/<id>/audio/table.ts) by its title, its author and its page. Each must be on the shell's
// credits page (drawn in Node from the game's client, packages/shell/src/ui/Credits.tsx), which the title and the settings
// must reach, and on the wiki's (packages/wiki credits.html, from the module the manifest's `wiki` names). A graphics
// stage reads the game's page, a words stage the wiki, a join both. A game that names no source passes, having nothing
// to credit. A line that names a share-alike licence (CC BY-SA) is credited with the words that what the game makes from
// it is shared under the same licence (the HV check, not held 2: a client that copied the bible's line as written said
// nothing of it).

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Check, Fault, Verdict } from "../types.ts";
import { manifestUnder } from "./pages.ts";
import { shareAlike } from "../../../packages/protocol/src/credits.ts";

const ROW = "B5.26-licence";

/** A source the game's data names: a credit line as written, or a bed by its title, author and page. */
type Source = { readonly kind: "line"; readonly text: string; readonly at: string } | { readonly kind: "bed"; readonly title: string; readonly author: string; readonly page: string; readonly at: string };

/** Stages whose lanes draw the game's page, and stages whose lanes write the wiki; a join (or no stage) reads both. */
const PAGE_STAGES = ["T7", "G4"];
const WIKI_STAGES = ["W1", "F5"];

/** A page's words as read, one space between them, its entities said. */
const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
const flat = (s: string): string => s.replace(/\s+/g, " ").trim();

async function sourcesOf(root: string, gameId: string): Promise<readonly Source[]> {
  const out: Source[] = [];
  const bible = join(root, "games", gameId, "bible", "story.ts");
  if (existsSync(bible)) {
    const mod = (await import(pathToFileURL(bible).href)) as { readonly story?: { readonly strings?: readonly { readonly path: string; readonly text: string }[] } };
    for (const s of mod.story?.strings ?? []) if (s.path.startsWith("credits/")) out.push({ kind: "line", text: flat(s.text), at: `the bible's ${s.path}` });
  }
  const table = join(root, "games", gameId, "audio", "table.ts");
  if (existsSync(table)) {
    const mod = (await import(pathToFileURL(table).href)) as { readonly audio?: { readonly beds?: readonly { readonly id: string; readonly title: string; readonly author: string; readonly evidence: string }[] } };
    for (const b of mod.audio?.beds ?? []) out.push({ kind: "bed", title: b.title, author: b.author, page: b.evidence, at: `the bed ${b.id}` });
  }
  return out;
}

/** The words that say what is made from a share-alike work is shared alike, as protocol creditOf says them. */
const SAID_ALIKE = /shared under the same licen[cs]e|shared alike/i;

/** Why a page does not credit a source, or null when it does. */
function uncredited(s: Source, html: string): string | null {
  const text = textOf(html);
  if (s.kind === "line") {
    if (!text.includes(s.text)) return `"${s.text}" is not on it`;
    if (!shareAlike(s.text)) return null;
    const lines = [...html.matchAll(/<p[^>]*data-credit[^>]*>([\s\S]*?)<\/p>/g)].map((m) => textOf(m[1]!)).filter((l) => l.includes(s.text));
    return (lines.length > 0 ? lines : [text]).some((l) => SAID_ALIKE.test(l)) ? null : `"${s.text}" names a share-alike licence, and its credit does not say that what the game makes from it is shared under the same licence`;
  }
  const lines = [...html.matchAll(/<p[^>]*data-credit[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]!);
  const line = lines.find((l) => textOf(l).includes(s.title) && textOf(l).includes(s.author));
  if (line === undefined) return `no line names "${s.title}" by ${s.author}`;
  return line.includes(`href="${s.page.replace(/&/g, "&amp;")}"`) ? null : `the line of "${s.title}" does not link its page, ${s.page}`;
}

const check: Check = {
  id: "page.credits-shown",
  rows: [ROW],
  level: "engine",
  cls: "gate",
  side: { is: "advice", why: "something the game uses and does not credit", beforeHosting: true },
  stages: ["T7", "G4", "W1", "J1", "F5", "F6"],
  plants: ["page.credit-missing", "page.share-alike-unsaid"],
  needs: "the client's `words.credits` and the wiki data's `credits` (packages/protocol credits.ts), each made from the game's data: a line for each of the bible's `credits/` strings and each bed of its audio table",
  async run(_game, ctx): Promise<Verdict> {
    const sources = await sourcesOf(existsSync(join(ctx.root, "games", ctx.gameId)) ? ctx.root : join(import.meta.dirname, "../../.."), ctx.gameId);
    if (sources.length === 0) return { check: check.id, state: "pass", examined: 0, stamp: ctx.stamp, evidence: `${ctx.gameId}'s bible and audio name no source to credit` };
    const stage = ctx.stage ?? null;
    const readPage = stage === null || !WIKI_STAGES.includes(stage);
    const readWiki = stage === null || !PAGE_STAGES.includes(stage);
    const m = manifestUnder(ctx);
    const faults: Fault[] = [];
    const fault = (code: string, path: string, message: string, fix: string) => faults.push({ code, path, message, row: ROW, fix });
    if (readPage) {
      const { clientOf } = await import("../../../packages/core/node/manifest.ts");
      const c = clientOf(m);
      if (c?.kind !== "shell") fault("credits.no-page", `yard/games/${m.id}/game.json`, `${m.id} has no client the shell draws, so no page credits its sources`, "name the game's client in its manifest");
      else {
        const { loadClientWith } = await import("../../../packages/shell/node/load.ts");
        const r = await loadClientWith<{ readonly creditsMarkup: (client: never) => { readonly page: string; readonly title: string; readonly settings: string } }>(m, join(import.meta.dirname, "credits-page.tsx"));
        const shown = r.other.creditsMarkup(r.client as never);
        if (!shown.title.includes('data-control="credits"')) fault("credits.unreached", c.module, "the title draws no CREDITS control, so the credits page is not reached from it", "give the client's `words.credits`, made from the game's data");
        if (!shown.settings.includes('data-control="credits"')) fault("credits.unreached", c.module, "the settings draw no CREDITS control, so the credits page is not reached from them", "give the client's `words.credits`, made from the game's data");
        for (const s of sources) {
          const why = uncredited(s, shown.page);
          if (why !== null) fault("credits.page-missing", `${s.at}`, `the game's credits page: ${why}`, "give it a line in the client's `words.credits` (packages/protocol creditOf makes one from a work's title, author, licence and page)");
        }
      }
    }
    if (readWiki) {
      if (m.wiki === undefined) fault("credits.no-wiki", `yard/games/${m.id}/game.json`, `${m.id} names no wiki, so the wiki credits none of its sources`, "write the game's wiki data (stage W1) and give it `credits`");
      else {
        const { wikiFrom } = await import("../../../packages/wiki/bin/which-game.ts");
        const { creditsPage } = await import("../../../packages/wiki/src/site/pages.ts");
        const w = await wikiFrom(m, "the credits check");
        const credits = w.game.credits ?? [];
        const html = credits.some((p) => p.lines.length > 0) ? creditsPage(credits) : "";
        for (const s of sources) {
          const why = html === "" ? "the wiki has no credits page" : uncredited(s, html);
          if (why !== null) fault("credits.wiki-missing", `${s.at}`, `the wiki: ${why}`, "give it a line in the wiki data's `credits`, the same list the client gives");
        }
      }
    }
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: sources.length,
      stamp: ctx.stamp,
      faults,
      evidence: `${sources.length} sources (${sources.filter((s) => s.kind === "line").length} of the bible's credit lines, ${sources.filter((s) => s.kind === "bed").length} beds), read on ${[readPage ? "the game's credits page" : null, readWiki ? "the wiki's" : null].filter((x) => x !== null).join(" and ")}`,
    };
  },
};

export default check;

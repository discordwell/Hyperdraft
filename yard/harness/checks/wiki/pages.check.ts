// Every game ships its wiki (the owner, 2026-12-03 and BRIEF 5.12: a manual and a hosted wiki of the cards, the enemies
// and the exact mechanics, with no strategy; "pictures first"; one page that shows every card). Built in memory from the
// game's wiki module, as `pnpm wiki:check --game <id>` builds it, and read:
//
// - **A wiki**: the game's manifest names its wiki module, and the module exports the game's wiki. A game whose manifest
//   names none is still read, on the wiki its pack alone builds (packages/wiki/src/pack.ts), so the stage sees every
//   fault at once; it fails for the module it lacks.
// - **Its own checks pass**: every check the wiki's build runs (the rules against the bible, every rule's player text and
//   example, the behaviour the pages state, card text against effects, the manual, every glossary term linked, player
//   text that says what is true now, every link).
// - **Pictures first**: every page of a card, a relic, an enemy and an encounter draws a picture.
// - **Every card on one page**: some page links to every card's page.
// - **How it differs**: the front page's "how this game differs" says at least one thing that is not standard (W1's
//   front page, from the game's wiki data).

import type { Check, Ctx, Fault, Verdict } from "../types.ts";

/** The built wiki as the check reads it: its files by path, and its own checks' results. */
export type BuiltWiki = { readonly files: ReadonlyMap<string, string>; readonly checks: readonly { readonly id: string; readonly title: string; readonly ok: boolean; readonly summary: string; readonly details: readonly string[] }[] };

/** What the check is given beside the context: a wiki already built, or none (a plant's). */
export type WikiCtx = Ctx & { readonly wiki?: BuiltWiki | null };

/** The folders whose pages each draw a picture. */
export const PICTURED = ["cards", "relics", "enemies", "cases"] as const;

const pagesIn = (files: ReadonlyMap<string, string>, folder: string): string[] => [...files.keys()].filter((p) => p.startsWith(`${folder}/`) && p.endsWith(".html") && p !== `${folder}/index.html`);

export function wikiFaults(w: BuiltWiki): Fault[] {
  const faults: Fault[] = [];
  for (const c of w.checks.filter((x) => !x.ok)) faults.push({ code: `wiki.${c.id}`, path: "wiki", message: `${c.title}: ${c.summary}${c.details.length > 0 ? `; ${c.details.slice(0, 3).join("; ")}` : ""}`, row: "L51", fix: "mend the wiki's data or the game's until its own check passes (pnpm wiki:check --game <game>)" });
  for (const folder of PICTURED)
    for (const p of pagesIn(w.files, folder)) if (!/<img\b/.test(w.files.get(p)!)) faults.push({ code: "wiki.no-picture", path: p, message: `${p} draws no picture`, row: "L101", fix: "lead the page with the thing's picture" });
  const cards = pagesIn(w.files, "cards");
  const listsAll = (text: string) => cards.every((c) => text.includes(`"${c.slice("cards/".length)}"`) || text.includes(`"${c}"`) || text.includes(`"../${c}"`) || text.includes(`"./${c.slice("cards/".length)}"`));
  if (cards.length > 0 && ![...w.files].some(([p, t]) => p.endsWith(".html") && listsAll(t))) faults.push({ code: "wiki.no-card-list", path: "wiki", message: `no page links to all ${cards.length} card pages`, row: "L104", fix: "give the wiki one page that shows every card with its picture and text" });
  if (!/class="diff"/.test(w.files.get("differ.html") ?? ""))
    faults.push({ code: "wiki.no-differ", path: "differ.html", message: "the front page says nothing of how this game differs from the genre", row: "L51", fix: "state the game's differ in its wiki module's data (packages/wiki/src/pack.ts PackWikiData.differ): what is standard, then each thing that is different with the rules that give it" });
  return faults;
}

const check: Check = {
  id: "wiki.pages",
  // L54 is read by the wiki's own behaviour check (stated odds within 5 points, every other statement exact) and L103
  // by its termsLinked check (every glossary term a link with its tooltip, data-tip), both run here.
  rows: ["L51", "L101", "L104", "L54", "L103"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "the wiki, not the game" },
  stages: ["W1", "F5"],
  plants: ["wiki.no-wiki", "wiki.card-unpictured"],
  needs:
    "the game's manifest (`yard/games/<game>/game.json`) names its wiki module (`wiki`), which builds the game's wiki from its pack and its data (`packWiki` in `yard/packages/wiki/src/pack.ts`, the scaffold's `yard/harness/scaffold/wiki/index.ts` to start from); every page of a card, relic, enemy and encounter leads with its picture, one page shows every card, and the front page says how the game differs.",
  async run(_game, ctx): Promise<Verdict> {
    const given = (ctx as WikiCtx).wiki;
    let w: BuiltWiki | null;
    let packOnly = false;
    if (given !== undefined) w = given;
    else {
      const { readManifest } = await import("../../../packages/core/node/manifest.ts");
      const { wikiFrom } = await import("../../../packages/wiki/bin/which-game.ts");
      const { buildWiki } = await import("../../../packages/wiki/src/build.ts");
      const got = await wikiFrom(readManifest(ctx.gameId), "the wiki gate");
      packOnly = got.from === "pack";
      w = buildWiki(got.game);
    }
    const none: Fault = {
      code: "wiki.none",
      path: `games/${ctx.gameId}/game.json`,
      message: packOnly ? `the game ships no wiki of its own: yard/games/${ctx.gameId}/game.json names no wiki module, so what is read here is its pack's wiki alone` : "the game ships no wiki",
      row: "L51",
      fix: "copy the scaffold's wiki module (yard/harness/scaffold/wiki/index.ts) to yard/games/<game>/wiki/index.ts, fill its data, and name it in game.json's wiki",
    };
    if (w === null) return { check: check.id, state: "fail", examined: 0, stamp: ctx.stamp, faults: [none], evidence: "no wiki" };
    const faults = [...(packOnly ? [none] : []), ...wikiFaults(w)];
    const html = [...w.files.keys()].filter((p) => p.endsWith(".html")).length;
    return { check: check.id, state: faults.length === 0 ? "pass" : "fail", examined: html, stamp: ctx.stamp, faults, evidence: `${packOnly ? "its pack's wiki alone: " : ""}${html} pages; ${w.checks.filter((c) => c.ok).length} of ${w.checks.length} of the wiki's own checks pass; ${faults.length === 0 ? "every page of a thing pictured, every card on one page, the front page says how it differs" : `${faults.length} faults`}` };
  },
};

export default check;

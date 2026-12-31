// Builds the wiki in memory and runs every check on it. `bin/build.ts` writes
// the files; `bin/check.ts` only reports. Both exit 1 when a check fails.

import type { CheckResult, Coverage } from "./checks.ts";
import type { Manual } from "./manual.ts";
import type { Model } from "./model.ts";
import { checkBehaviour, checkCoverage, checkExamples, checkFlagClauses, checkLeftOut, checkLinks, checkOnFill, checkPatterns, checkRulesCurrent, checkTextCollisions, checkWas, claimResults, coverage, raiseBaseline, readBaseline } from "./checks.ts";
import { checkPlayerRules, checkPlayerText, checkTermsLinked } from "./player.ts";
import type { Source } from "./game.ts";
import type { Credits } from "../../protocol/src/credits.ts";
import { buildManual, laterActMentions, manualMarkdown, rulesInForce, rulesLeftOut, wordCount } from "./manual.ts";
import { buildModel } from "./model.ts";
import type { RuleBook } from "./rules.ts";
import { loadNoExample, loadRules } from "./rules.ts";
import { SEEDS, simulateFights } from "./simulate.ts";
import { CSS, JS, searchIndexJs } from "./site/assets.ts";
import { lettersCss, lettersFiles } from "./site/letters.ts";
import { lookCss } from "./site/look.ts";
import type { BasedOn } from "./site/pages.ts";
import { buildPages, checksPage, tipsJs } from "./site/pages.ts";
import type { RunPlan } from "./plan/plan.ts";
import type { Draw, DrawSmall, Finals } from "./pictures.ts";
import { fillPictures, pointersNote } from "./pictures.ts";

/**
 * What a game's wiki is built from: the module the manifest's `wiki` names exports one as `wikiGame` (the first game's
 * is src/game.ts; any other game's is pack.ts `packWiki`, from what the game declares). Its source (the game under its
 * default tuning, its wiki data, its art keys, its own lines and every example), the rules as data (a file, or the book
 * itself for a game whose rules are its modules') and the bible they are read from (null when the data is the source),
 * the rules marked as having no example and the coverage floor the build may never drop below (files, or null for none).
 */
export type WikiGame = {
  source(): Source;
  readonly rules: string | RuleBook;
  readonly bible: string | null;
  readonly noExample: string | null;
  readonly baseline: string | null;
  /** What the game takes from elsewhere, credited on the wiki's credits page as on the game's (packages/protocol credits.ts). */
  readonly credits?: Credits;
  /** The line at the foot of every page, linking the credits page: the licence the wiki is shared under. Shown only with `credits`. */
  readonly licence?: string;
  /** A sentence on the page of each thing based on a credited work, by the thing's id, linking the credits page and, where it names one, the work's own (`BasedOn`). */
  readonly basedOn?: Readonly<Record<string, BasedOn>>;
  /** The game's art run's finals, which fill the pages' pictures that have one (pictures.ts); none: the client fills them. */
  readonly finals?: Finals;
  /** The names of the art run's finals that are Git LFS pointers, not pictures (pictures.ts `pointersIn`): the report names them. */
  readonly pointers?: readonly string[];
  /** The game's drawings made in code, which fill the pictures no final fills (pictures.ts); none: those stay empty. */
  readonly draw?: Draw;
  /** The small drawings its lists show in place of `draw`'s (pictures.ts); none: a list shows the large ones. */
  readonly drawSmall?: DrawSmall;
  /** The pictures its wiki's data draws one by one, by the key a page names, each an SVG document (pack.ts `PackWikiData.drawings`). */
  readonly drawings?: Readonly<Record<string, string>>;
  /** How wide its pictures are at most on the pages that list all of a kind, and its own rules after the stylesheet's (pack.ts `PackWikiData`). */
  readonly listed?: Readonly<Record<string, number>>;
  readonly sheet?: string;
};

export type BuildOptions = {
  /** Seeds per case for the behaviour check (default 400). */
  readonly seeds?: number;
  /** Whether the foes' sentences are held against fights played here (default true): it reads no page and writes none, and takes a minute of a big game. */
  readonly fights?: boolean;
  /** Record today's coverage as the new floor before checking. */
  readonly raiseBaseline?: boolean;
  /** What a run of the game gives (plan/load.ts `loadPlan`), for its page "Plan a run"; none, and the wiki has no such page. */
  readonly plan?: RunPlan;
};

export type BuildResult = {
  /** The player's site: every page and asset. */
  readonly files: ReadonlyMap<string, string>;
  /** The build's own report (checks.html), kept out of the player's site; it links into the site from beside it. */
  readonly report: string;
  readonly checks: readonly CheckResult[];
  readonly ok: boolean;
  readonly coverage: Coverage;
  /** Pages by folder ("cards", "enemies", "" for the root). */
  readonly pages: Readonly<Record<string, number>>;
  /** The files the site carries, by their path in it, each with the one to copy there: the art run's finals (pictures.ts) and the game's letters (site/letters.ts). */
  readonly art: ReadonlyMap<string, string>;
  /** What the report tells beside its checks, failing none: finals that are pointers and how to fetch them. */
  readonly notes: readonly string[];
};

export function buildWiki(game: WikiGame, opts: BuildOptions = {}): BuildResult {
  const seeds = opts.seeds ?? SEEDS;
  const source = game.source();
  const book = typeof game.rules === "string" ? loadRules(game.rules) : game.rules;
  const model = buildModel(source, book, source.examples, game.noExample === null ? new Map() : loadNoExample(game.noExample));
  const cov = coverage(model);
  const baseline = game.baseline === null ? [] : opts.raiseBaseline === true ? raiseBaseline(cov, game.baseline) : readBaseline(game.baseline);

  const checks: CheckResult[] = [checkRulesCurrent(book, game.bible), checkPlayerRules(model, book), checkCoverage(model, baseline), checkExamples(model)];
  if (opts.fights !== false) checks.push(checkBehaviour(model, claimResults(model, simulateFights(source.game, seeds, undefined, model.own.readings, model.own.strongDeck)), seeds));
  checks.push(checkTextCollisions(model), checkFlagClauses(model));

  const manual = buildManual(model);
  const md = manualMarkdown(manual);
  checks.push(checkManual(model, manual, md));
  const { files, search } = buildPages(model, manual, game.credits, { ...(game.licence === undefined ? {} : { licence: game.licence }), ...(game.basedOn === undefined ? {} : { basedOn: game.basedOn }), ...(opts.plan === undefined ? {} : { plan: opts.plan }) });
  checks.push(checkOnFill(model, files), checkPatterns(model, files), checkTermsLinked(model, files), checkPlayerText(model, files, md));
  const art = fillPictures(files, game.finals ?? new Map(), game.draw, game.drawings, game.drawSmall, game.listed);
  files.set("manual.md", md);
  files.set("assets/site.css", `${CSS}${model.look === null ? "" : lookCss(model.look)}${model.letters === null ? "" : lettersCss(model.letters)}${game.sheet ?? ""}`);
  files.set("assets/site.js", JS);
  files.set("assets/tips.js", tipsJs(model));
  files.set("assets/search-index.js", searchIndexJs(search));
  checks.push(checkLinks(files, new Set(art.keys())), ...(model.leftOut === null ? [] : [checkLeftOut(model.leftOut, files)]), ...(model.own.was === undefined ? [] : [checkWas(model, model.own.was)]));
  for (const [path, from] of model.letters === null ? [] : lettersFiles(model.letters)) art.set(path, from);
  const pointers = pointersNote(game.pointers ?? []);
  const notes = pointers === null ? [] : [pointers];
  const report = checksPage(model, checks, notes);

  const pages: Record<string, number> = {};
  for (const path of files.keys()) {
    if (!path.endsWith(".html")) continue;
    const folder = path.includes("/") ? path.slice(0, path.indexOf("/")) : "";
    pages[folder] = (pages[folder] ?? 0) + 1;
  }
  return { files, report, checks, ok: checks.every((c) => c.ok), coverage: cov, pages, art, notes };
}

/** The manual quotes every rule in force, stays under 12,000 words (owner, 2026-12-03), and names nothing met only after Act 1. */
function checkManual(model: Model, manual: Manual, md: string): CheckResult {
  const words = wordCount(md);
  const left = rulesLeftOut(manual, model);
  const later = laterActMentions(model, md);
  const details = [
    ...(words >= MANUAL_WORDS ? [`${words} words, over the ${MANUAL_WORDS} the owner asked for`] : []),
    ...left.map((n) => `rule ${n} is in no section of the manual`),
    ...later.map((n) => `the manual names ${n}, which is met only after Act 1`),
  ];
  return { id: "manual", title: "The manual holds every rule in force and nothing past Act 1", ok: details.length === 0, summary: `${words} words in ${manual.sections.length} sections; every one of the ${rulesInForce(model).length} rules in force quoted (${model.book.rules.length - rulesInForce(model).length} retired left out)`, details };
}

/** Owner, 2026-12-03: "Aim for under 12,000 words". */
const MANUAL_WORDS = 12000;

export function report(result: BuildResult): string {
  const lines = result.checks.map((c) => `${c.ok ? "ok  " : "FAIL"} ${c.title}: ${c.summary}${c.ok ? "" : `\n${c.details.map((d) => `       ${d}`).join("\n")}`}`);
  const total = Object.values(result.pages).reduce((s, n) => s + n, 0);
  const byFolder = Object.entries(result.pages)
    .map(([f, n]) => `${f === "" ? "top level" : f} ${n}`)
    .join(", ");
  lines.push(`${total} pages (${byFolder}); rule coverage ${result.coverage.covered.length} of ${result.coverage.total}`);
  for (const n of result.notes) lines.push(`note ${n}`);
  return lines.join("\n");
}

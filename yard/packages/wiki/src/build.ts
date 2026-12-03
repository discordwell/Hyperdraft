// Builds the wiki in memory and runs every check on it. `bin/build.ts` writes
// the files; `bin/check.ts` only reports. Both exit 1 when a check fails.

import type { CheckResult, Coverage } from "./checks.ts";
import { checkBehaviour, checkCoverage, checkExamples, checkLinks, checkRulesCurrent, checkTextCollisions, claimResults, coverage, raiseBaseline, readBaseline } from "./checks.ts";
import { loadSource } from "./game.ts";
import { buildModel } from "./model.ts";
import { loadRules } from "./rules.ts";
import { SEEDS, simulateFights } from "./simulate.ts";
import { CSS, JS, searchIndexJs } from "./site/assets.ts";
import { buildPages, checksPage } from "./site/pages.ts";

export type BuildOptions = {
  /** Seeds per case for the behaviour check (default 400). */
  readonly seeds?: number;
  /** Record today's coverage as the new floor before checking. */
  readonly raiseBaseline?: boolean;
};

export type BuildResult = {
  readonly files: ReadonlyMap<string, string>;
  readonly checks: readonly CheckResult[];
  readonly ok: boolean;
  readonly coverage: Coverage;
  /** Pages by folder ("cards", "enemies", "" for the root). */
  readonly pages: Readonly<Record<string, number>>;
};

export function buildWiki(opts: BuildOptions = {}): BuildResult {
  const seeds = opts.seeds ?? SEEDS;
  const source = loadSource();
  const book = loadRules();
  const model = buildModel(source.game, book, source.examples);
  const cov = coverage(model);
  const baseline = opts.raiseBaseline === true ? raiseBaseline(cov) : readBaseline();

  const checks: CheckResult[] = [checkRulesCurrent(book), checkCoverage(model, baseline), checkExamples(model)];
  const behaviours = new Map(model.enemies.map((e) => [e.def.id, e.behaviour] as const));
  const claims = claimResults(model, simulateFights(source.game, behaviours, seeds));
  checks.push(checkBehaviour(model, claims, seeds), checkTextCollisions(model));

  const { files, search } = buildPages(model, claims, seeds);
  files.set("assets/site.css", CSS);
  files.set("assets/site.js", JS);
  files.set("assets/search-index.js", searchIndexJs([...search, { t: "How this wiki is checked", k: "Report", u: "checks.html", x: "coverage examples odds links" }]));
  // The report shows the link check of every other page, then the whole site is checked again with it.
  files.set("checks.html", checksPage(model, [...checks, checkLinks(files)]));
  checks.push(checkLinks(files));

  const pages: Record<string, number> = {};
  for (const path of files.keys()) {
    if (!path.endsWith(".html")) continue;
    const folder = path.includes("/") ? path.slice(0, path.indexOf("/")) : "";
    pages[folder] = (pages[folder] ?? 0) + 1;
  }
  return { files, checks, ok: checks.every((c) => c.ok), coverage: cov, pages };
}

export function report(result: BuildResult): string {
  const lines = result.checks.map((c) => `${c.ok ? "ok  " : "FAIL"} ${c.title}: ${c.summary}${c.ok ? "" : `\n${c.details.map((d) => `       ${d}`).join("\n")}`}`);
  const total = Object.values(result.pages).reduce((s, n) => s + n, 0);
  const byFolder = Object.entries(result.pages)
    .map(([f, n]) => `${f === "" ? "top level" : f} ${n}`)
    .join(", ");
  lines.push(`${total} pages (${byFolder}); rule coverage ${result.coverage.covered.length} of ${result.coverage.total}`);
  return lines.join("\n");
}

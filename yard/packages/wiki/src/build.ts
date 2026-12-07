// Builds the wiki in memory and runs every check on it. `bin/build.ts` writes
// the files; `bin/check.ts` only reports. Both exit 1 when a check fails.

import type { CheckResult, Coverage } from "./checks.ts";
import type { Manual } from "./manual.ts";
import type { Model } from "./model.ts";
import { checkBehaviour, checkCoverage, checkExamples, checkLinks, checkOnFill, checkRulesCurrent, checkTextCollisions, claimResults, coverage, raiseBaseline, readBaseline } from "./checks.ts";
import { loadSource } from "./game.ts";
import { buildManual, laterActNames, manualMarkdown, rulesInForce, rulesLeftOut, wordCount } from "./manual.ts";
import { buildModel } from "./model.ts";
import { loadNoExample, loadRules } from "./rules.ts";
import { SEEDS, simulateFights } from "./simulate.ts";
import { CSS, JS, searchIndexJs } from "./site/assets.ts";
import { buildPages, checksPage } from "./site/pages.ts";

export type BuildOptions = {
  /** Seeds per case for the behaviour check (default 400). */
  readonly seeds?: number;
  /** Record today's coverage as the new floor before checking. */
  readonly raiseBaseline?: boolean;
  /** Build the wiki under one of the game's named tunings (BRIEF 5.11); default its own. Every page says which. */
  readonly tuning?: string;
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
  const source = loadSource(opts.tuning);
  const book = loadRules();
  const model = buildModel(source.game, book, source.examples, loadNoExample());
  const cov = coverage(model);
  const baseline = opts.raiseBaseline === true ? raiseBaseline(cov) : readBaseline();

  const checks: CheckResult[] = [checkRulesCurrent(book), checkCoverage(model, baseline), checkExamples(model)];
  const claims = claimResults(model, simulateFights(source.game, seeds));
  checks.push(checkBehaviour(model, claims, seeds), checkTextCollisions(model));

  const manual = buildManual(model);
  const md = manualMarkdown(manual);
  checks.push(checkManual(model, manual, md));
  const { files, search } = buildPages(model, claims, seeds, manual);
  checks.push(checkOnFill(model, files));
  files.set("manual.md", md);
  files.set("assets/site.css", CSS);
  files.set("assets/site.js", JS);
  files.set("assets/search-index.js", searchIndexJs([...search, { t: "How this wiki is checked", k: "Report", u: "checks.html", x: "coverage examples odds links" }]));
  // The report shows the link check of the whole site, itself included: a first report without the
  // link check gives the links other pages make into it something to resolve to, then it is rebuilt.
  files.set("checks.html", checksPage(model, checks));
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

/** The manual quotes every rule in force, stays under 12,000 words (owner, 2026-12-03), and names nothing met only after Act 1. */
function checkManual(model: Model, manual: Manual, md: string): CheckResult {
  const words = wordCount(md);
  const left = rulesLeftOut(manual, model);
  const later = laterActNames(model).filter((n) => md.includes(n));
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
  return lines.join("\n");
}

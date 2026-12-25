// The checks that fail the wiki build (bible part 3 section 3; lint 10):
// - the rules data matches the bible, with every number from 1 to the last;
// - rule coverage by examples never falls below the recorded baseline;
// - every example passes through the real core;
// - every "always", "never", "about N%" and swap ("once the step fills", "if
//   the flag is set") an enemy or Scene sentence states holds over 400 seeds
//   of simulated fights (odds within 5 points);
// - every step that does something when it fills says so on its case page,
//   in the sentence the screen prints;
// - every enemy's page and every acting Scene's case page names each move of
//   its pattern;
// - no two cards have the same text and different effects, or the same
//   effects and different text;
// - every link on every page points at a page (and anchor) that exists.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { ActionDef, ActionId, CardDef, CaseDef, CaseId, Content, Effect, EnemyDef, EnemyId, Op, PatternDef, StepDef, StepKey } from "@yard/core";
import type { Behaviour } from "./behaviour.ts";
import { withoutNone } from "./behaviour.ts";
import { actionText, cardText, caseSteps, conditionText, endsWith, enemiesOfCase, opsIn, standsAsClause, withVoice } from "@yard/core";
import { openingView } from "./cases.ts";
import { flagsSaid } from "./flag-words.ts";
import type { LeftOut } from "./left-out.ts";
import { nameSpotter } from "./left-out.ts";
import type { Model } from "./model.ts";
import { textCtx } from "./model.ts";
import type { Was } from "./own.ts";
import { placed } from "./own.ts";
import { openText } from "./plan/page.ts";
import type { RuleBook } from "./rules.ts";
import { BIBLE_PATH, extractFromBible, numberingProblems } from "./rules.ts";
import { moveDoes } from "./said.ts";
import type { ClaimResult, Track, Tracks } from "./simulate.ts";
import { TURN_CAP, checkClaim } from "./simulate.ts";
import { esc, visibleText } from "./site/html.ts";

export type CheckResult = {
  readonly id: string;
  readonly title: string;
  readonly ok: boolean;
  readonly summary: string;
  readonly details: readonly string[];
};

export const BASELINE_PATH = fileURLToPath(new URL("../data/coverage-baseline.json", import.meta.url));

/** The rules data is numbered in order and, where the game's rules come from a bible (`bible`, its path), matches it. */
export function checkRulesCurrent(book: RuleBook, bible: string | null = BIBLE_PATH): CheckResult {
  const details = numberingProblems(book);
  if (bible !== null && JSON.stringify(extractFromBible(bible)) !== JSON.stringify(book)) details.push("the rules data differs from the bible: run `node packages/wiki/bin/extract-rules.ts --game <id>`");
  return {
    id: "rules",
    title: "The rules data matches the bible",
    ok: details.length === 0,
    summary: `${book.rules.length} numbered rules in ${book.sections.length} sections`,
    details,
  };
}

export type Coverage = {
  readonly total: number;
  readonly covered: readonly number[];
  /** Marked as having no example, with a reason (data/no-example.json). */
  readonly exempt: readonly number[];
  /** Neither. */
  readonly uncovered: readonly number[];
};

export function coverage(model: Model): Coverage {
  const all = model.book.rules.map((r) => r.n);
  const covered = all.filter((n) => model.covers.has(n));
  const exempt = all.filter((n) => !model.covers.has(n) && model.noExample.has(n));
  return { total: all.length, covered, exempt, uncovered: all.filter((n) => !model.covers.has(n) && !model.noExample.has(n)) };
}

export function readBaseline(path = BASELINE_PATH): readonly number[] {
  try {
    return (JSON.parse(readFileSync(path, "utf8")) as { covered: number[] }).covered;
  } catch {
    return [];
  }
}

/** Raises the baseline to today's coverage. It only ever adds rules. */
export function raiseBaseline(cov: Coverage, path = BASELINE_PATH): readonly number[] {
  const merged = [...new Set([...readBaseline(path), ...cov.covered])].sort((a, b) => a - b);
  writeFileSync(path, `${JSON.stringify({ note: "Rules that have a worked example. The wiki build fails if any of these loses its example. Raise with `pnpm wiki:check --raise-baseline`.", covered: merged }, null, 2)}\n`);
  return merged;
}

export function checkCoverage(model: Model, baseline: readonly number[]): CheckResult {
  const cov = coverage(model);
  const lost = baseline.filter((n) => !model.covers.has(n));
  const unknown = [...model.covers.keys()].filter((n) => !model.book.rules.some((r) => r.n === n));
  const stale = [...model.noExample.keys()].filter((n) => model.covers.has(n) || !model.book.rules.some((r) => r.n === n));
  const details = [
    ...lost.map((n) => `rule ${n} had a worked example and has none now`),
    ...unknown.map((n) => `an example teaches rule ${n}, which does not exist (${model.covers.get(n)!.join(", ")})`),
    ...stale.map((n) => (model.covers.has(n) ? `rule ${n} has an example now: take it off data/no-example.json` : `data/no-example.json marks rule ${n}, which does not exist`)),
  ];
  const gained = cov.covered.filter((n) => !baseline.includes(n));
  return {
    id: "coverage",
    title: "Every rule has a worked example (ratchet)",
    ok: details.length === 0,
    summary: `${cov.covered.length} of ${cov.total} rules covered, ${cov.exempt.length} marked as having none (listed below with why), ${cov.uncovered.length} neither; the build fails if fewer than the ${baseline.length} in the baseline are covered${gained.length > 0 ? `; ${gained.length} newly covered, raise the baseline with --raise-baseline` : ""}`,
    details: [...details, `neither covered nor marked: ${cov.uncovered.join(", ") || "none"}`],
  };
}

export function checkExamples(model: Model): CheckResult {
  const failed = model.examples.filter((e) => !e.ok);
  return {
    id: "examples",
    title: "Every example passes",
    ok: failed.length === 0,
    summary: `${model.examples.length - failed.length} of ${model.examples.length} examples pass`,
    details: failed.flatMap((e) => e.failures.map((f) => `${e.example.id} at step ${f.at}: ${f.check === null ? "" : `${JSON.stringify(f.check)} -> `}${f.actual}`)),
  };
}

/** Each enemy's and each case Scene's claims, checked over the simulated tracks. */
export type ClaimResults = {
  readonly enemies: Map<EnemyId, ClaimResult[]>;
  readonly scenes: Map<CaseId, ClaimResult[]>;
  /** How often a foe's own rule put a move in where its page gives no sentence of when (`Track.ruled` with no "put" claim), by the foe. */
  readonly unsaid: ReadonlyMap<EnemyId, number>;
};

/** A pattern's swaps (rule 139) as action -> the actions that can show in its place. */
function swapsTo(b: Behaviour): Map<ActionId, ActionId[]> {
  const out = new Map<ActionId, ActionId[]>();
  for (const [to, from] of b.swapsBack) out.set(from, [...(out.get(from) ?? []), to]);
  return out;
}

export function claimResults(model: Model, tracks: Tracks): ClaimResults {
  // A second move (content ActionDef.second) stands in the first one's place once you do what he minds.
  const check = (b: Behaviour, ts: readonly Track[], own?: PatternDef) =>
    b.claims.map((c) => checkClaim(c, ts, swapsTo(b), swapsTo({ ...b, swapsBack: [...(b.caseSwaps ?? []), ...(own?.actions ?? []).flatMap((a): [ActionId, ActionId][] => (a.second === undefined ? [] : [[a.second.to, a.id]]))] }), b.setByFight));
  return {
    enemies: new Map(model.enemies.map((e) => [e.def.id, check(e.behaviour, tracks.enemies.get(e.def.id) ?? [], e.def.pattern)] as const)),
    unsaid: new Map(
      model.enemies.flatMap((e) => {
        const n = e.def.pattern.ruled === true || e.behaviour.claims.some((c) => c.kind === "put") ? 0 : (tracks.enemies.get(e.def.id) ?? []).reduce((sum, t) => sum + (t.ruled?.size ?? 0), 0);
        return n === 0 ? [] : [[e.def.id, n] as const];
      }),
    ),
    scenes: new Map(model.cases.flatMap((c) => (c.scene.behaviour === null ? [] : [[c.def.id, check(c.scene.behaviour, tracks.scenes.get(c.def.id) ?? [])] as const]))),
  };
}

export function checkBehaviour(model: Model, results: ClaimResults, seeds: number): CheckResult {
  const bad: string[] = [];
  let n = 0;
  let past = 0;
  const tally = (who: string, rs: readonly ClaimResult[]) => {
    for (const r of rs) {
      if (r.past === true) {
        past++;
        continue;
      }
      n++;
      const c = r.claim;
      if (!r.ok) bad.push(`${who}: ${c.kind} ${c.kind === "swap" ? `${c.swap.from} to ${c.swap.to}` : "action" in c ? c.action : ""} — ${r.detail}`);
    }
  };
  for (const e of model.enemies) tally(e.def.name, results.enemies.get(e.def.id) ?? []);
  for (const c of model.cases) tally(`${c.def.name} (Scene)`, results.scenes.get(c.def.id) ?? []);
  const unsaid = model.enemies.flatMap((e) => (results.unsaid.has(e.def.id) ? [`${e.def.name} (${results.unsaid.get(e.def.id)})`] : []));
  return {
    id: "behaviour",
    title: "Enemy and Scene sentences hold in simulated fights",
    ok: bad.length === 0,
    summary: `${n - bad.length} of ${n} statements hold over ${seeds} seeds of every case; stated odds within 5 points${past === 0 ? "" : `. ${past} more speak of turns after ${TURN_CAP}, the last these fights are played to`}${unsaid.length === 0 ? "" : `. Moves put in by a foe's own rule with no sentence on its page of when: ${unsaid.join(", ")}`}`,
    details: bad,
  };
}

/** Who swaps an action of their pattern the moment this step fills (rule 139): the Scene, and each kind of enemy the case can bring. A move that only Hard opens a case with is no part of a pattern (`hardAtIt`): the page says it as Hard's. */
function swappersOn(content: Content, def: CaseDef, step: StepKey): ("scene" | EnemyId)[] {
  const on = (p: PatternDef | null) => p?.swaps.some((s) => s.when.swap === "stepFilled" && s.when.step === step && (p.opener.includes(s.from) || (p.then.kind === "cycle" ? p.then.order : p.then.options.map((o) => o.action)).includes(s.from))) === true;
  return [...(on(def.scene.pattern) ? ["scene" as const] : []), ...[...enemiesOfCase(content, def)].filter((e) => on(content.enemies[e]?.pattern ?? null))];
}

/** The on-fill sentence a case page prints under the step, as plain text, or null for none. */
function onFillOnPage(html: string, step: StepKey): string | null {
  const start = html.indexOf(`<li data-step="${step}">`);
  const span = start < 0 ? undefined : html.slice(start, html.indexOf("</li>", start)).match(/<span class="on-fill">(.*?)<!--\/on-fill--><\/span>/s)?.[1];
  return span === undefined ? null : span.replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

/** The step whose filling ends the case with its man, and beside one who gets up again the only other step, which keeps him down. */
function stepsOfHisFall(content: Content, c: CaseDef): ReadonlySet<StepKey> {
  const beats = c.beats.map((b) => ({ steps: b.steps.map((def) => ({ key: def.key, def })) }));
  const ends = endsWith(content, c.id, beats, beats.length - 1);
  const steps = beats[beats.length - 1]?.steps ?? [];
  const goal = steps.find((s) => s.key === ends)?.def.goals[0];
  if (ends === null || goal?.goal !== "defeat") return new Set();
  const getsUp = typeof goal.enemy === "string" && content.enemies[goal.enemy]?.getsUp !== undefined;
  return new Set(getsUp && steps.length === 2 ? steps.map((s) => s.key) : [ends]);
}

/** The steps of a hard case that ask for somebody who gets up again while anything else is left to do: each says that of him (core observe.ts `risesSays`). */
function stepsHeRisesOn(content: Content, c: CaseDef): readonly StepKey[] {
  const steps = c.beats.flatMap((b) => b.steps), beaten = (s: StepDef) => s.goals.find((g) => g.goal === "defeat")?.enemy;
  if (c.tier === "normal" || steps.every((s) => beaten(s) !== undefined)) return [];
  const rises = (who: ReturnType<typeof beaten>): boolean => typeof who === "string" && content.enemies[who]?.getsUp !== undefined;
  return steps.filter((s) => rises(beaten(s))).map((s) => s.key);
}

/**
 * Rule 138 (R33): every step that does something the moment it fills says so
 * on its case page, in the sentence the screen prints for it, and no other
 * step says anything. Whether a step does something is read from the content
 * alone: its own effect, a swap on it in the Scene's pattern or the pattern of
 * an enemy the case can bring, or what its man does until it is the last.
 */
export function checkOnFill(model: Model, files: ReadonlyMap<string, string>): CheckResult {
  const details: string[] = [];
  let acting = 0;
  for (const c of model.cases) {
    const html = files.get(`cases/${c.slug}.html`) ?? "";
    const screen = openingView(model.game, c.def);
    const shown = screen.beats.flatMap((b) => b.steps);
    const onHisFall = new Set([...stepsOfHisFall(model.game.content, c.def), ...stepsHeRisesOn(model.game.content, c.def)]);
    caseSteps(c.def).forEach((step, i) => {
      const who = `${c.def.name}, step “${step.name}”`;
      const swappers = swappersOn(model.game.content, c.def, step.key);
      const acts = step.onFill.length > 0 || swappers.length > 0 || onHisFall.has(step.key);
      const printed = onFillOnPage(html, step.key);
      // A flag in the sentence is said as the screen says it, a link on the page (flag-words.ts).
      const said = shown[i]?.onFill === undefined || shown[i]?.onFill === null ? null : flagsSaid(model.game, shown[i]!.onFill!);
      if (acts) acting++;
      if (acts && printed === null) details.push(`${who}: it does something when it fills, and its page says nothing`);
      else if (!acts && printed !== null) details.push(`${who}: it does nothing when it fills, and its page says “${printed}”`);
      else if (printed !== said) details.push(`${who}: its page says “${printed}”, the screen “${said}”`);
      // The screen tells the swaps of the enemies on the board and of those in a wave or a beat still to come (core observe.ts).
      for (const e of swappers) {
        if (e === "scene" || screen.enemies.some((x) => x.enemy === e) || c.def.waves.some((w) => w.enemies.some((s) => s.enemy === e)) || c.def.beats.some((b) => opsIn(b.onOpen ?? []).some((op) => op.op === "summon" && op.enemy === e))) continue;
        details.push(`${who}: the ${(model.game.content.enemies[e]?.name ?? e).replace(/^The /, "")}'s swap when it fills is in no sentence, since none is on the board as the case opens nor comes in with a wave or a beat`);
      }
    });
  }
  return {
    id: "onFill",
    title: "Every step's on-fill effect is on its case page, as the screen prints it",
    ok: details.length === 0,
    summary: `${acting} steps do something when they fill; each case page says what, in the screen's words`,
    details,
  };
}

/**
 * A page's section from its heading to the next, as plain text; null when the page has no such heading. An inline tag
 * goes without a trace (a term linked inside a word, "case's", reads as the word), any other tag as a space.
 */
export function sectionText(html: string, heading: RegExp): string | null {
  const m = heading.exec(html);
  if (m === null) return null;
  const rest = html.slice(m.index + m[0].length);
  const end = rest.search(/<h2[\s>]/);
  return (end < 0 ? rest : rest.slice(0, end))
    .replace(/<svg\b[\s\S]*?<\/svg>/g, "")
    .replace(/<\/?(a|span|strong|em|b|i|abbr)\b[^>]*>/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** A page's heading of a title, as a page draws one. */
const headed = (title: string): RegExp => new RegExp(`<h2>${esc(title).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h2>`);

/** What a page shows with nothing pressed, and what stands behind its press; `behind` null for a page with no press. */
function pressed(html: string): { readonly open: string; readonly behind: string | null } {
  const at = html.indexOf('<details class="spoiler">');
  return at < 0 ? { open: html, behind: null } : { open: html.slice(0, at), behind: html.slice(at) };
}

/**
 * Every enemy in the content has a page whose "What it does" names every move of its pattern, and every case whose
 * Scene acts names every move of the Scene's on its page (the owner's late notes, 2026-12-06, item 10: "only some
 * enemies have the Wiki and the mouseover showing their attack patterns"). An enemy's move may stand there by its name
 * where its line under "Intents" says what it does. The client's tooltip has its own check (packages/client
 * test/encounter/patterns.test.ts).
 *
 * An enemy whose game writes its moves itself (own.ts `OwnPart.place` "moves": no order of moves holds for one that
 * answers the player) has every one of those lines on its page, one of them at least saying when it makes its moves, and
 * each move as its plate prints it or as a page says it (said.ts `moveDoes`: "Dive: 17 damage" for the plate's "Dive 17").
 * A part of a move that hangs on a flag may be told by itself, once for every move that has it, and a move that no order of
 * the foe comes to may be left out, unless the game's wiki says when it comes (own.ts `OwnLines.called`).
 *
 * An enemy held back until asked names its moves behind the press and nowhere before it, and so does each one that
 * another comes back as when it falls (pack.ts `ComesBack`), whose page must be held back.
 */
export function checkPatterns(model: Model, files: ReadonlyMap<string, string>): CheckResult {
  const details: string[] = [];
  const itc = withVoice({ game: model.game, combat: null }, "it");
  // Each move that does something, as the screen prints it; an enemy's every move by name too. A Scene's move that does
  // nothing is its quiet turn, which its page says as "it does nothing" (section 7.2 prints a room by what it does).
  const printed = (a: PatternDef["actions"][number], actor: "enemy" | "scene"): string | null => (a.effect.length === 0 ? (actor === "enemy" ? a.name : null) : withoutNone(a, actionText(itc, a, actor)));
  // `lines`: what the page says of each move in a line of its own, where the pattern may then give its name alone.
  const missing = (who: string, pattern: PatternDef, actor: "enemy" | "scene", text: string | null, lines = "", idle: ReadonlySet<string> = new Set()): void => {
    if (text === null || text === "") {
      details.push(`${who}: no pattern on its page`);
      return;
    }
    for (const a of pattern.actions) {
      if (idle.has(a.id)) continue;
      const said = printed(a, actor);
      const named = said !== null && said.startsWith(`${a.name}: `) && text.includes(a.name) && lines.includes(said.slice(`${a.name}: `.length));
      if (said !== null && !named && !text.includes(said) && !growsTo(text, said)) details.push(`${who}: its page does not print “${said}”`);
    }
  };
  const does = (a: ActionDef, effect: Effect): string => moveDoes(a.name, printed({ ...a, effect }, "enemy")!);
  /**
   * How a game's own part may tell a move: whole, or with what hangs on a flag told apart. Then it stands without its
   * condition ("10 damage. No damage if you have the shield"), or outside the move for good ("He mends 20 at each of his
   * moves, unless you have the bucket"). `beside`: the words that must then stand somewhere in the part.
   */
  const tellings = (a: ActionDef): readonly { readonly effect: Effect; readonly beside: readonly string[] }[] => {
    let all: { effect: readonly Op[]; beside: readonly string[] }[] = [{ effect: [], beside: [] }];
    for (const op of a.effect) {
      const ways: typeof all = [{ effect: [op], beside: [] }];
      if (op.op === "if" && op.cond.cond === "flag") {
        const when = conditionText(itc, op.cond).replace(/^(?:if|unless) /, "");
        for (const branch of [op.then, op.else].filter((b) => b.length > 0)) ways.push({ effect: branch, beside: [when] }, { effect: [], beside: [when, does(a, branch)] });
      }
      all = all.flatMap((x) => ways.map((w) => ({ effect: [...x.effect, ...w.effect], beside: [...x.beside, ...w.beside] })));
    }
    return all;
  };
  const { called } = model.own.lines;
  /** The moves no order of its comes to and the game's wiki says nothing of when: kept for the fights saved with them, or with none. */
  const idleOf = (e: EnemyDef, facts: { readonly behaviour: Behaviour }): ReadonlySet<string> => new Set(facts.behaviour.setByFight.filter((move) => (typeof called === "function" ? called(e.id, move) : called) == null));
  const untold = (e: EnemyDef, facts: { readonly behaviour: Behaviour }, text: string): readonly ActionDef[] => {
    const idle = idleOf(e, facts);
    const told = (a: ActionDef): boolean =>
      tellings(a).some(({ effect, beside }) => (effect.length === 0 && beside.length > 0 ? text.includes(a.name) : text.includes(printed({ ...a, effect }, "enemy")!) || text.includes(`${a.name}: ${does(a, effect)}`)) && beside.every((words) => text.includes(words)));
    return e.pattern.actions.filter((a) => !idle.has(a.id) && !told(a));
  };
  const enemies = Object.values(model.game.content.enemies);
  for (const e of enemies) {
    const facts = model.enemies.find((x) => x.def.id === e.id);
    const html = files.get(`enemies/${facts?.slug}.html`);
    if (html === undefined) {
      details.push(`${e.name}: no page`);
      continue;
    }
    const { open, behind } = pressed(html);
    const held = facts?.spoiler === true;
    if (held && behind === null) details.push(`${e.name}: its page is to be held back until asked, and stands open`);
    if (held && behind !== null) {
      const shown = visibleText(open);
      for (const said of e.pattern.actions.map((a) => printed(a, "enemy")!)) if (shown.includes(said)) details.push(`${e.name}: its page prints “${said}” before the press`);
    }
    const told = held ? (behind ?? html) : html;
    const { moves } = placed(model.own.enemyParts?.(e.id) ?? []);
    if (moves.length === 0) {
      // Regression (2026-12-24): a wind-up kept for the fights saved with it was asked of a page that rightly leaves it out.
      const idle = facts === undefined || typeof called !== "function" ? undefined : idleOf(e, facts);
      missing(e.name, e.pattern, "enemy", sectionText(told, /<h2>What it does<\/h2>/), sectionText(told, /<h2>Intents<\/h2>/) ?? "", idle);
      continue;
    }
    const text = moves.map((p) => sectionText(told, headed(p.title)) ?? "").join(" ").trim();
    // One told in the game's words alone (own.ts `foe`) prints no move as its plate does; the game's own tests hold what it says.
    if (model.own.foe === undefined && text === "") details.push(`${e.name}: no pattern on its page`);
    else if (model.own.foe === undefined) for (const a of untold(e, facts!, text)) details.push(`${e.name}: its page does not print “${printed(a, "enemy")}”`);
    const lines = moves.flatMap((p) => p.lines);
    for (const line of lines) if (!text.includes(line)) details.push(`${e.name}: its page does not print its own line “${line}”`);
    if (lines.every((line) => e.pattern.actions.some((a) => line.startsWith(`${a.name}: `)))) details.push(`${e.name}: its page lists its moves and says nothing of when it makes them`);
  }
  for (const [from, as] of Object.entries(model.comesBack ?? {})) {
    for (const id of new Set(as)) {
      const facts = model.enemies.find((x) => x.def.id === id);
      const who = model.enemies.find((x) => x.def.id === from)?.def.name ?? from;
      if (facts === undefined) details.push(`${who}: it comes back as ${id}, which has no page`);
      else if (!facts.spoiler) details.push(`${who}: it comes back as ${facts.def.name}, whose page is not held back until asked`);
    }
  }
  let scenes = 0;
  for (const c of model.cases) {
    const pattern = c.def.scene.pattern;
    if (pattern === null) continue;
    scenes++;
    missing(`${c.def.name}'s Scene`, pattern, "scene", sectionText(files.get(`cases/${c.slug}.html`) ?? "", /<h2 id="scene">[^<]*<\/h2>/));
  }
  return {
    id: "patterns",
    title: "Every enemy's and every acting Scene's pattern is on its page",
    ok: details.length === 0,
    summary: `${enemies.length} enemies and ${scenes} Scenes that act, every move of each named on its page`,
    details,
  };
}

/**
 * Whether a text that tells a move by how it grows ("Pistol 10 (3 more each time it comes, up to 37)", behaviour.ts
 * `moveText`) tells this size of it: the first, or so many steps past it, and no further than the last.
 */
export function growsTo(text: string, said: string): boolean {
  for (const [grows, by, way, last] of text.matchAll(/(\d+) (more|less) each (?:time it comes|round), (?:up|down) to (\d+)/g)) {
    const step = way === "more" ? Number(by) : -Number(by);
    for (const m of said.matchAll(/\d+/g)) {
      const left = (Number(last) - Number(m[0])) / step;
      if (!Number.isInteger(left) || left < 0) continue;
      for (let first = Number(m[0]), k = 0; first >= 0 && k < 99; first -= step, k++) {
        const told = `${said.slice(0, m.index)}${first}${said.slice(m.index + m[0].length)}`;
        if (text.includes(told.endsWith(")") ? `${told.slice(0, -1)}; ${grows})` : `${told} (${grows})`)) return true;
      }
    }
  }
  return false;
}

/** A card face's behaviour as data: all it holds but what it costs and shows, so whatever a face learns to do is in it. */
export function effectKey(def: CardDef, upgraded: boolean): string {
  if (def.type === "junk") return JSON.stringify({ junk: def.leaves, lastBossAsks: def.lastBossAsks, says: def.says });
  const { cost: _cost, symbols: _symbols, keywords, ...does } = upgraded ? def.upgraded : def.base;
  return JSON.stringify([def.type, [...keywords].sort(), Object.entries({ spent: [], ...does }).sort(([a], [b]) => (a < b ? -1 : 1))]);
}

export type Face = { readonly who: string; readonly text: string; readonly effect: string };

/** Pairs of faces whose text is the same and effects differ, or whose effects are the same and text differs. */
export function collisions(faces: readonly Face[]): string[] {
  const byText = new Map<string, Map<string, string[]>>();
  const byEffect = new Map<string, Map<string, string[]>>();
  const add = (m: Map<string, Map<string, string[]>>, k: string, v: string, who: string) => {
    const inner = m.get(k) ?? new Map<string, string[]>();
    inner.set(v, [...(inner.get(v) ?? []), who]);
    m.set(k, inner);
  };
  for (const f of faces) {
    add(byText, f.text, f.effect, f.who);
    add(byEffect, f.effect, f.text, f.who);
  }
  const out: string[] = [];
  for (const [text, effects] of byText) {
    if (effects.size > 1) out.push(`same text, different effects: “${text}” on ${[...effects.values()].map((w) => w.join(", ")).join(" / ")}`);
  }
  for (const [, texts] of byEffect) {
    if (texts.size > 1) out.push(`same effects, different text: ${[...texts].map(([t, w]) => `“${t}” (${w.join(", ")})`).join(" vs ")}`);
  }
  return out;
}

/**
 * The faces the text check reads: a card the chassis words, its face and its upgraded face; a card a module words (X4b),
 * the module's words at every tier to the game's top tier (X4c), each named as screens name it. A module's card does
 * what its module says, not what its face's operations say: its words are its effect.
 */
export function cardFaces(model: Model): Face[] {
  const tc = textCtx(model.game);
  return model.cards.flatMap((c): Face[] =>
    c.tiers !== null
      ? c.tiers.map((t) => ({ who: t.name, text: t.text, effect: `module: ${t.text}` }))
      : (c.def.type === "junk" ? [false] : [false, true]).map((up) => ({ who: `${c.def.name}${up ? "+" : ""}`, text: cardText(tc, c.def, up), effect: effectKey(c.def, up) })),
  );
}

export function checkTextCollisions(model: Model): CheckResult {
  const faces = cardFaces(model);
  const details = collisions(faces);
  return {
    id: "text",
    title: "Card text and effects match one to one",
    ok: details.length === 0,
    summary: `${new Set(faces.map((f) => f.text)).size} distinct card texts over ${model.cards.length} cards and their upgrades`,
    details,
  };
}

/** Every flag a condition reads anywhere in the content: `{ cond: "flag" }` and a swap `{ swap: "flag" }`, by id. */
function flagsReadIn(content: Content): ReadonlySet<string> {
  const out = new Set<string>();
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === "object" && v !== null) {
      const o = v as Readonly<Record<string, unknown>>;
      if ((o["cond"] === "flag" || o["swap"] === "flag") && typeof o["flag"] === "string") out.add(o["flag"]);
      Object.values(o).forEach(walk);
    }
  };
  walk(content);
  return out;
}

/**
 * Every flag a condition reads has a meaning that stands as a clause after "if" or "unless" (Her Mark 4c's notes: the
 * first game's wiki printed "If Mr. Ashworth's letter when the fight starts", from a meaning that names a thing). The
 * builder writes no sentence from such a meaning, and this check fails the build, so no game ships one.
 */
export function checkFlagClauses(model: Model): CheckResult {
  const flags = model.game.content.flags as Readonly<Record<string, { readonly meaning: string } | undefined>>;
  const read = [...flagsReadIn(model.game.content)].sort();
  const details = read.flatMap((id) => {
    const meaning = flags[id]?.meaning;
    return meaning === undefined || standsAsClause(meaning) ? [] : [`${id}: its meaning "${meaning}" names a thing, and a condition reads it as "if ${meaning}"; give it a sentence ("You have ${meaning}."), and the thing's name in its \`name\``];
  });
  return {
    id: "flag-clauses",
    title: "Every flag a condition reads means a sentence",
    ok: details.length === 0,
    summary: `${read.length} flags read in conditions; ${details.length} whose meaning is no clause`,
    details,
  };
}

/**
 * A wiki that leaves the last act out (left-out.ts) names none of its foes or fights in any file: its pages, tips, search
 * and manual. The page a run is planned from says who stands there behind a press (plan/core.ts `actOf`), and nowhere else.
 */
export function checkLeftOut(out: LeftOut, files: ReadonlyMap<string, string>): CheckResult {
  const { act, names } = out;
  const spotters = names.map((n) => [n, nameSpotter(n)] as const);
  const details = [...files].flatMap(([path, text]) => {
    const open = openText(text);
    return spotters.flatMap(([n, re]) => (re.test(open) ? [`${path} names ${n}`] : []));
  });
  return { id: "left-out", title: `Act ${act}'s own foes and fights are named nowhere, but behind a press on the page a run is planned from`, ok: details.length === 0, summary: `${names.length} names looked for in ${files.size} files`, details };
}

/** The old names the search answers (own.ts `Was`): each is of a thing the game has, and of no other thing by its name of today. */
export function checkWas(model: Model, was: Was): CheckResult {
  const today = { cards: model.cards.map((c) => c.def), relics: model.relics.map((r) => r.def), terms: model.terms };
  const names = new Set([...Object.values(today).flat(), ...model.enemies.map((e) => e.def)].map((x) => x.name.toLowerCase()));
  const olds = (["cards", "relics", "terms"] as const).flatMap((kind) => Object.entries(was[kind] ?? {}).map(([id, old]) => ({ kind, id, old })));
  const details = olds.flatMap(({ kind, id, old }) => [
    ...(today[kind].some((x) => x.id === id) ? [] : [`${old} was the name of ${id}, which is none of the ${kind}`]),
    ...(names.has(old.toLowerCase()) ? [`${old}, the old name of ${id}, is the name of something today`] : []),
  ]);
  return { id: "was", title: "Every old name the search finds is of a thing the game has, and of nothing else today", ok: details.length === 0, summary: `${olds.length} old names`, details };
}

/** An address's part with its %-escapes read; as it stands where they are none a browser could read. */
function decodedOr(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * Every href and src in the site resolves to a file it holds, and every #anchor to an id on that page. A link a page's script
 * writes later is none yet. Regression (2026-12-24): the plan's script draws its strip itself, and every build of a game with a
 * plan failed on `#pl-m-${...}`.
 */
export function checkLinks(files: ReadonlyMap<string, string>, carried: ReadonlySet<string> = new Set()): CheckResult {
  const details: string[] = [];
  let n = 0;
  const ids = new Map<string, Set<string>>();
  const idsOf = (path: string) => {
    let s = ids.get(path);
    if (s === undefined) {
      s = new Set([...(files.get(path) ?? "").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!));
      ids.set(path, s);
    }
    return s;
  };
  for (const [path, html] of files) {
    if (!path.endsWith(".html")) continue;
    for (const m of html.replace(/(<script\b[^>]*>)[\s\S]*?(?=<\/script>)/g, "$1").matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const raw = m[1]!.replace(/&amp;/g, "&");
      if (/^(https?:|mailto:|data:)/.test(raw)) continue;
      n++;
      const [withQuery, frag] = raw.split("#") as [string, string | undefined];
      const target = withQuery.split("?")[0]!;
      let resolved = path;
      if (target !== "") {
        const parts = path.split("/").slice(0, -1);
        for (const seg of target.split("/")) {
          if (seg === "..") parts.pop();
          else if (seg !== ".") parts.push(seg);
        }
        resolved = parts.join("/");
      }
      if (!files.has(resolved) && !carried.has(resolved)) {
        details.push(`${path}: link to ${raw}, which does not exist`);
        continue;
      }
      // As a browser finds it: an id with a colon in it may be written "c%3Apick" in an address.
      if (frag !== undefined && frag !== "" && !idsOf(resolved).has(frag) && !idsOf(resolved).has(decodedOr(frag))) details.push(`${path}: link to ${raw}, whose anchor does not exist`);
    }
  }
  return { id: "links", title: "Every link points to a page that exists", ok: details.length === 0, summary: `${n} links checked`, details };
}

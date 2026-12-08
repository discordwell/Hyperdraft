// The report as Markdown: what was found, each claim with its paired numbers and interval.

import { describe } from "./arms.ts";
import type { Finding, Report } from "./discover.ts";
import type { ArmEst } from "./runs.ts";
import type { Est } from "./stats.ts";
import { wrongWay } from "./pilot.ts";
import type { ModeRow } from "./stages.ts";
import { COPIES, bestUse } from "./stages.ts";

const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "?");
const est = (e: Est | null): string => (e === null ? "" : `${e.mean >= 0 ? "+" : ""}${f1(e.mean)} [${f1(e.lo)}, ${f1(e.hi)}]`);
const pct = (x: number): string => `${Math.round(100 * x)}%`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const arm = (a: ArmEst | null): string[] => (a === null ? ["", "", ""] : [est(a.survive), est(a.hp), est(a.later)]);
const use = (m: ModeRow | null): string => (m === null ? "" : bestUse(m).use);

/** The line under a mode table: its "used the wrong way" list (DESIGN.md 4.1, a gate at zero; pilot.ts wrongWay). */
export function wrongWayLine(rows: readonly ModeRow[]): string {
  const w = wrongWay(rows);
  return `Used the wrong way: ${w.length === 0 ? "none" : w.map((x) => `${x.card} (best ${x.best} ${est(x.est)}; the pilot ${x.taken === "play" ? "plays" : "spends"} it ${pct(x.share)} of draws against ${pct(x.bestShare)})`).join("; ")}.`;
}

function findingLine(f: Finding): string {
  const bar = f.bar === null ? "" : `${f1(f.bar)}${f.kind === "upgrade" ? " a copy" : ""}`;
  return `| ${f.kind} | ${f.subject.join(" + ")} | ${f.claim} | ${est(f.est)} | ${bar} | ${est(f.confirm)} | ${est(f.second)} | ${f.holds ? "yes" : "no"} | ${f.failed ?? ""} |`;
}

/** The line every single run's report carries: one seed is one run, and a claim of it is not yet a finding. */
export const ONE_RUN = "one run, not a finding";

export function renderReport(r: Report): string {
  const out: string[] = [];
  const g = r.gauntlet;
  const n = g.fights.length * g.shuffles;
  out.push(`# What a strong player would learn: ${r.game}, act ${r.act}, ${r.difficulty}`);
  out.push("");
  out.push(`**Seed ${r.seed}: ${ONE_RUN}.** A claim below counts when it holds at a second seed too (the pass, \`pass.md\`).`);
  out.push("");
  const from = r.gauntletFrom === "given" ? "the fights given" : "every boss of the act and the cases where the reference's runs died most, chosen from runs on seeds of their own, the same at every seed";
  const second = r.second === null ? "No second pilot read the claims." : `Every lab claim that held there was read again by a second pilot, ${JSON.stringify(r.second.pilot.bot)}, on ${r.second.gauntlet.shuffles} shuffles of its own (${g.fights.length * r.second.gauntlet.shuffles} fights); it tests the claim's direction.`;
  out.push(`Unit: HP left as a gauntlet fight ends; a lost fight counts ${-g.death}. Every difference is paired on the same fights and shuffles, with its 95% interval. Working gauntlet (${from}): ${g.fights.map((f) => `${f.case} (entered at ${f.hp} HP)`).join(", ")}, ${g.shuffles} shuffles each (${n} fights an arm). Claims are read again on ${r.confirmGauntlet.shuffles} other shuffles of the same fights (${g.fights.length * r.confirmGauntlet.shuffles} fights); a claim that a thing is worth far more than its peers must reach its bar there (the peers' median plus 3 robust standard deviations), not only keep its sign. ${second}${r.stress === 1 ? "" : ` Every enemy's HP is times ${r.stress}.`} Pilot: ${JSON.stringify(r.pilot.bot)}${r.pilot.rules.length > 0 ? ` with rules ${r.pilot.rules.map((m) => `${m.card} ${m.mode}`).join(", ")}` : ""}.`);
  out.push("");
  out.push("What a run can hold, by how its days are spent (the 90th percentile over the runs played that way). A build is reachable when it fits inside one row:");
  out.push("");
  out.push(table(["runs", "cards added", "start cards removed", "upgrades", "relics", "copies of a card"], r.bounds.map((b) => [b.label, String(b.bounds.adds), String(b.bounds.removals), String(b.bounds.upgrades), String(b.bounds.relics), String(b.bounds.copies)])));
  out.push("");

  if (r.skipped.length > 0) {
    out.push(`**Not run** (past the deadline; their sections below are empty, and a later run from the same folder adds them): ${r.skipped.join("; ")}.`);
    out.push("");
  }
  out.push("## Findings");
  out.push("");
  if (r.findings.length === 0) out.push("Nothing stands far from its peers.");
  else {
    out.push("| kind | subject | claim | working | bar | held-out | second pilot | holds | failed by |");
    out.push("|---|---|---|---|---|---|---|---|---|");
    for (const f of [...r.findings].sort((a, b) => Number(b.holds) - Number(a.holds) || a.kind.localeCompare(b.kind))) out.push(findingLine(f));
  }
  out.push("");

  out.push("## (a) The strongest builds");
  out.push("");
  out.push(`Start deck: ${describe(r.start.build)}. On the confirm fights it is worth ${f1(r.start.confirm.value.mean)} and wins ${pct(r.start.confirm.wins)}. The search looked at ${r.searched} builds in full.`);
  out.push("");
  if (r.blind) {
    out.push(`**Blind by HP left at the top.** The best build keeps ${pct(r.builds[0]?.confirm.kept ?? 0)} of the HP it entered its fights with: HP left cannot rank anything above it, so the builds at that ceiling were ranked by damage a turn, then by turns to win. The act's fights can be outlasted; what a later act needs is not read here.`);
    out.push("");
  }
  out.push(table(["build", "search value", "confirm value", "wins", "turns", "damage a turn", "HP kept", "reachable by"], r.builds.map((b) => [b.text, f1(b.search.mean), `${f1(b.confirm.value.mean)} [${f1(b.confirm.value.lo)}, ${f1(b.confirm.value.hi)}]`, pct(b.confirm.wins), f1(b.confirm.turns), f1(b.confirm.dealt), pct(b.confirm.kept), b.reachedBy.join("; ")])));
  out.push("");
  const bestRow = r.builds.find((b) => b.build === r.best.build) ?? r.builds[0]!;
  out.push(`What the best build is made of (cards carrying each tag): ${Object.entries(bestRow.tags).sort((a, b) => b[1] - a[1]).map(([t, k]) => `${t} ${k}`).join("; ")}.`);
  out.push("");
  out.push("In the best tenth of the builds searched, against all of them (share of builds holding a card or relic; cards carrying a tag):");
  out.push("");
  out.push(table(["what", "best tenth", "all"], r.enriched.map((e) => [e.what, e.top.toFixed(2), e.all.toFixed(2)])));
  out.push("");
  if (r.best.curve.length > 0) {
    out.push(`Damage dealt by turn, best build: ${r.best.curve.map((x) => x.toFixed(0)).join(", ")}. Start deck: ${r.best.startCurve.map((x) => x.toFixed(0)).join(", ")}.`);
    out.push("");
  }
  if (r.best.out.length > 0) {
    out.push("The best build, one copy of each card taken out:");
    out.push("");
    out.push(table(["card out", "the copy is worth"], [...r.best.out].sort((a, b) => b.est.mean - a.est.mean).map((v) => [v.card, est(v.est)])));
    out.push("");
  }

  if (r.later !== null) {
    const l = r.later;
    const top = (tags: Readonly<Record<string, number>>): string => Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, k]) => `${t} ${k}`).join("; ");
    out.push(`### The horizon: the same fights with every enemy's HP and every hit times ${l.stress}`);
    out.push("");
    out.push(`An act's own fights say what wins that act. With no later act to play, enemies with more HP that hit harder stand in for one. The search was run again under that stress (${l.searched} builds in full), from the builds above and from the mechanics that gained most. Values are on the held-out fights.`);
    out.push("");
    const row = (b: (typeof l.builds)[number], name: string): string[] => [name, b.text, `${f1(b.now.value.mean)} (${pct(b.now.wins)}, ${f1(b.now.turns)} turns)`, `${f1(b.later.value.mean)} [${f1(b.later.value.lo)}, ${f1(b.later.value.hi)}] (${pct(b.later.wins)}, ${f1(b.later.turns)} turns)`, top(b.tags)];
    out.push(table(["", "build", "as the act stands", `HP and hits x ${l.stress}`, "made of"], [row(l.first, "best as the act stands"), ...l.builds.map((b, i) => row(b, `under stress, ${i + 1}`))]));
    out.push("");
    out.push(`Mechanics: for each thing cards do, the shell with ${COPIES} copies of the two best cards that do it, against the shell.`);
    out.push("");
    out.push(table(["cards that", "the two", "as the act stands", `HP and hits x ${l.stress}`, "damage a turn then"], l.mechanics.map((m) => [m.tag, m.cards.join(", "), est(m.now), est(m.later), est(m.dealtLater)])));
    out.push("");
  }

  out.push("## (b) Every card");
  out.push("");
  out.push(`The shell (the deck each card is first read in): ${describe(r.shell.build)}; worth ${f1(r.shell.working.value.mean)}, wins ${pct(r.shell.working.wins)}.`);
  out.push("");
  out.push(`In: ${COPIES} copies added to the shell. By copy: 1, 2, 3 ... copies added to the shell, each against the shell; last copy: the last of them against the one fewer. Best build: one copy added to the search's best build (or, in brackets, one copy taken out of it). Upgrade: ${COPIES} copies upgraded against not. Uses, each switched off in turn: play (as printed against never playable), spent text (against the card without its text on being spent), marks (against the card placing nothing when spent). Best use: the largest of the three. Played and spent: shares of the times it was drawn; the rest it was let go.`);
  out.push("");
  out.push(
    table(
      ["card", "in", "by copy", "last copy", "best build", "upgrade", "play", "spent text", "marks", "best use", "played", "spent", "does"],
      [...r.cards].sort((a, b) => b.weak.mean - a.weak.mean).map((c) => [
        c.card,
        est(c.weak),
        c.copies === null ? "" : c.copies.at.map((e) => `${e.mean >= 0 ? "+" : ""}${f1(e.mean)}`).join(" / "),
        c.copies === null ? "" : est(c.copies.marginal[c.copies.marginal.length - 1] ?? null),
        c.strongIn !== null ? est(c.strongIn) : c.strongOut !== null ? `(${est(c.strongOut)})` : "",
        est(c.upgrade),
        c.mode === null ? "" : est(c.mode.play),
        c.mode === null ? "" : est(c.mode.spent),
        c.mode === null ? "" : est(c.mode.marks),
        use(c.mode),
        c.mode === null ? "" : pct(c.mode.played),
        c.mode === null ? "" : pct(c.mode.spentShare),
        c.tags.join(", "),
      ]),
    ),
  );
  out.push("");
  const modeTable = (rows: readonly ModeRow[]): string => `${table(["card", "play", "spent text", "marks", "best use", "played", "spent"], rows.map((m) => [m.card, est(m.play), est(m.spent), est(m.marks), use(m), pct(m.played), pct(m.spentShare)]))}\n\n${wrongWayLine(rows)}`;
  if (r.best.modes.length > 0) {
    out.push("Uses inside the best build:");
    out.push("");
    out.push(modeTable(r.best.modes));
    out.push("");
  }
  if (r.refitModes.shell.length + r.refitModes.best.length > 0) {
    out.push("Uses of the cards with a text on being spent, read again by the refit pilot, in the shell:");
    out.push("");
    out.push(modeTable(r.refitModes.shell));
    out.push("");
    out.push("And in the best build:");
    out.push("");
    out.push(modeTable(r.refitModes.best));
    out.push("");
  }
  out.push(`Pairs (${COPIES} copies of each in the shell): what the two add together, and how much of it is beyond their two values, in HP left and in damage a turn. ${r.pairs.length} pairs were read on the working fights; the 12 that multiply most:`);
  out.push("");
  out.push(table(["pair", "together, HP left", "beyond their sum", "together, damage a turn", "beyond their sum"], r.pairs.slice(0, 12).map((p) => [`${p.a} + ${p.b}`, est(p.together), est(p.beyond), est(p.dealtTogether), est(p.dealtBeyond)])));
  out.push("");
  if (r.relics.length > 0) {
    out.push("Relics (added to the shell; to the best build):");
    out.push("");
    out.push(table(["relic", "shell", "best build", "does"], [...r.relics].sort((a, b) => b.weak.mean - a.weak.mean).map((x) => [x.relic, est(x.weak), est(x.strong), x.tags.join(", ")])));
    out.push("");
  }

  out.push("## (c) Between fights");
  out.push("");
  if (r.best.upgradeAll !== null && r.best.hp10 !== null) {
    out.push(`In the lab, on the best build with no upgrades: every card upgraded is worth ${est(r.best.upgradeAll)} a fight; 10 more HP going into each fight is worth ${est(r.best.hp10)}.`);
    out.push("");
    out.push(table(["one upgrade of", "worth a fight"], [...r.best.upgradeEach].sort((a, b) => b.est.mean - a.est.mean).map((u) => [u.card, est(u.est)])));
    out.push("");
    const ups = [...r.best.upgradeEach].sort((a, b) => b.est.mean - a.est.mean);
    const strong = r.relics.filter((x) => x.strong !== null).sort((a, b) => b.strong!.mean - a.strong!.mean);
    const mid = <T>(xs: readonly T[]): T | undefined => xs[xs.length >> 1];
    const parts: string[] = [];
    if (ups.length > 0) parts.push(`the best single upgrade (${ups[0]!.card}) ${est(ups[0]!.est)} in every later fight, the median upgrade ${est(mid(ups)!.est)}`);
    if (strong.length > 0) parts.push(`the best relic (${strong[0]!.relic}) ${est(strong[0]!.strong)} in every later fight, the median relic ${est(mid(strong)!.strong)}`);
    parts.push(`10 HP ${est(r.best.hp10)} in the one fight it is spent in`);
    out.push(`In one unit, on the best build: ${parts.join("; ")}.`);
    out.push("");
  }
  {
    const ups = r.cards.filter((c) => c.upgrade !== null).sort((a, b) => b.upgrade!.mean - a.upgrade!.mean);
    if (ups.length > 0) {
      const mean = ups.reduce((a, c) => a + c.upgrade!.mean, 0) / ups.length;
      out.push(`In the shell (${COPIES} copies of a card upgraded against not, table in (b)): the mean upgrade is worth ${mean >= 0 ? "+" : ""}${f1(mean)} a fight, the best (${ups[0]!.card}) ${est(ups[0]!.upgrade)}, the median (${ups[ups.length >> 1]!.card}) ${est(ups[ups.length >> 1]!.upgrade)}, and ${ups.filter((c) => c.upgrade!.hi < 0).length} of ${ups.length} are worth less than nothing with their interval below zero.`);
      out.push("");
    }
  }
  out.push("Start cards upgraded (every copy) in the shell:");
  out.push("");
  out.push(table(["card", "copies", "worth a fight"], [...r.startUpgrades].sort((a, b) => b.est.mean - a.est.mean).map((u) => [u.card, String(u.copies), est(u.est)])));
  out.push("");
  if (r.runs !== null) {
    const ru = r.runs;
    out.push(`Whole runs. The reference player survives the act in ${pct(ru.reference.survive)} of ${ru.reference.runs} runs (deaths: ${Object.entries(ru.reference.deaths).map(([c, k]) => `${c} ${k}`).join(", ") || "none"}). Each kind of action below was forced on the same seeds, against the reference's own choices: on (always when it is legal, or instead of its sibling choices whenever the reference picked one of them) and never. Survival is in points. Later value: the build the run leaves, on ${ru.later.fights.join(", ")} with every enemy's HP times ${ru.later.stress}; a dead run counts ${-g.death}.`);
    out.push("");
    out.push(
      table(
        ["action", "on offer", "reference takes", "forced on", "survival", "HP at the end", "later value", "never: survival", "HP at the end", "later value"],
        ru.actions.map((a) => [a.kind, String(a.offered), pct(a.taken), a.on === null ? "" : a.on.mode, ...arm(a.on === null ? null : a.on.est), ...arm(a.never)]),
      ),
    );
    out.push("");
  }

  if (r.runs !== null) {
    const ru = r.runs;
    out.push("## (e) The reference player against the strongest line");
    out.push("");
    out.push(`In the lab the reference player's median build (of ${ru.reference.builds.n}, as it enters its last fight) is worth ${f1(ru.reference.builds.median)} a fight; the best build found is worth ${f1(ru.reference.builds.best)}.`);
    out.push("");
    if (ru.guided !== null) {
      const gd = ru.guided;
      out.push(`The tool's line as a whole-run player (its card, relic and upgrade values in place of the reference's draft; pilot: ${JSON.stringify(gd.pilot.bot)}; rules: ${gd.pilot.rules.map((m) => `${m.card} ${m.mode}`).join(", ") || "none"}; forced: ${gd.force.map((x) => `${x.mode} ${x.kind}`).join(", ") || "nothing"}) on ${gd.est.runs} seeds neither saw: survival ${pct(gd.survive)} against ${pct(gd.referenceSurvive)} (${est(gd.est.survive)} points), HP at the end ${est(gd.est.hp)}, later value ${est(gd.est.later)}.`);
      out.push("");
    }
    out.push(table(["decision", "the reference", "the strongest line", "worth"], ru.gap.map((x) => [x.where, x.reference, x.strongest, x.worth])));
    out.push("");
  }

  if (r.refit !== null) {
    const p = r.refit;
    out.push("## The pilot");
    out.push("");
    out.push(`Every number of the pilot's leaf was doubled and halved on a few fights of ${r.pilotOnBest ? "the best build and the shell" : "the shell"}; the third that moved the result most were then stepped up to four times each way on the working fights (${p.tried} arms in all). ${p.moves.length} moves won on the working fights${p.together === null ? "" : `; together ${est(p.together)}, on the held-out fights ${est(p.confirm)}: ${p.adopted ? "adopted" : "not adopted"}`}.`);
    out.push("");
    if (p.moves.length > 0) {
      out.push(table(["number", "from", "to", "worth a fight"], p.moves.map((m) => [m.path, String(m.from), String(m.to), est(m.est)])));
      out.push("");
    }
    out.push(`The ladder, on the held-out fights (${r.pilotOnBest ? "best build and shell" : "the shell"}):`);
    out.push("");
    out.push(table(["pilot", "value", "wins", "against the pilot before", "ms a fight"], p.ladder.map((l) => [l.name, f1(l.value), pct(l.wins), est(l.est), Number.isFinite(l.msAFight) ? l.msAFight.toFixed(0) : ""])));
    out.push("");
  }

  for (const [x, who] of [[r.regretBefore, "the pilot before its refit"], [r.regret, "the pilot"]] as const) {
    if (x === null) continue;
    out.push(`## Regret of ${who}`);
    out.push("");
    out.push(`${x.positions} turn-start positions from the gauntlet fights of ${r.pilotOnBest ? "the best build" : "the shell"}. Judge: the pilot's search with ${x.judge.beamTimes} times the beam and ${x.judge.nodesTimes} times the nodes; its ${x.judge.candidates} best different plans, the pilot's own, and the pilot's plays ended with up to ${x.judge.spends} other spends, each played to the end of the fight on ${x.judge.rollouts} re-drawn worlds with the pilot carrying on; the best is chosen on half of the worlds and its lead read on the other half. Mean regret ${est(x.mean)} HP a turn; the judge chose another plan at ${x.changed} positions; ${x.over3} positions over 3.`);
    out.push("");
    out.push(table(["cards in hand carry", "mean regret"], x.byTag.slice(0, 10).map((t) => [t.tag, est(t.est)])));
    out.push("");
    if (x.differs.length > 0) {
      out.push(table(["the better plan", "positions", "mean lead"], x.differs.map((d) => [d.what, String(d.positions), f1(d.mean)])));
      out.push("");
    }
  }

  out.push("## Cost");
  out.push("");
  out.push(`${f1(r.cost.wallSeconds / 60)} minutes on ${r.cost.workers} workers; ${f1(r.cost.threadSeconds / 60)} thread-minutes; ${r.cost.fights} lab fights played${r.cost.cachedFights > 0 ? ` (and ${r.cost.cachedFights} read from an earlier, stopped run's results, in none of these times${(r.cost.cachedSeconds ?? 0) > 0 ? `; what was read from disk took ${f1(r.cost.cachedSeconds / 60)} thread-minutes when it was played` : ""})` : ""}. By stage (thread-minutes): ${Object.entries(r.cost.byStage).map(([k, v]) => `${k} ${f1(v / 60)}`).join("; ")}.`);
  out.push("");
  return out.join("\n");
}

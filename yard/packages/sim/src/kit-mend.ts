// Mends to a hosted build's own sim, made in its scratch copy as the kit is laid (kit.ts `layKit`). The kit plays a build
// by its own search, so a fault there that hides plays from the search must be mended there too. A mend is made once, by
// text the build must hold; a build that holds neither the fault nor the mend is refused by name, never played as it is.

import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const KEYS = ["nodeKey", "outcomeKey"] as const;

type Mended = { readonly text: string } | { readonly why: string };

/** The text of a build's model.ts with the rest of a position in its keys (rest-key.ts), or why it cannot be. */
export function withRestKeys(model: string): Mended {
  const kept = withKeptMech(model);
  if ("why" in kept || kept.text.includes("deckKey(es")) return kept;
  // A won fight is told apart by the deck it leaves the run, too.
  const text = kept.text.replace(/(if \(enc\.outcome === "victory"\) return `won\|[^`]*`);/, "$1 + deckKey(es, true);");
  if (text === kept.text) return { why: "its outcomeKey of a won fight is not written as the mend expects" };
  return { text: `import { deckKey } from "./deck-change.ts";\n${text}` };
}

function withKeptMech(model: string): Mended {
  if (model.includes("restKey(es")) return { text: model };
  let text = model;
  for (const name of KEYS) {
    const made = text.replace(new RegExp(`(export function ${name}\\(es: EncSim\\): string \\{\\n(?:(?!^\\}$).*\\n)*?)  return k;\\n\\}`, "m"), (_all, head: string) => `${head}  return k + restKey(es${name === "outcomeKey" ? ", true" : ""});\n}`);
    if (made === text) return { why: `its ${name} is not written as the mend expects` };
    text = made;
  }
  // A won fight is told apart by what it leaves the run, a module's part of the run included.
  text = text.replace(/(if \(enc\.outcome === "victory"\) return `won\|[^`]*)`;/, "$1|${JSON.stringify((es.run as { mech?: unknown }).mech) ?? \"\"}`;");
  return { text: `import { restKey } from "./rest-key.ts";\n${text}` };
}

const EVALUATE = "export function evaluate(es: EncSim, w: EvalWeights = EVAL_WEIGHTS, ctx: LeafContext = NO_CONTEXT): number {\n";

/** The text of a build's eval.ts that charges at every leaf for what a fight does to the run's deck (lasting.ts), or why it cannot be. */
export function withLasting(text: string): Mended {
  if (text.includes("lastingValue(es)")) return { text };
  if (!text.includes(EVALUATE)) return { why: "its evaluate is not written as the mend expects" };
  const inner = "function fightValue(es: EncSim, w: EvalWeights, ctx: LeafContext): number {\n";
  const outer = `${EVALUATE}  const v = fightValue(es, w, ctx);\n  return es.enc.outcome === "loss" || es.run.hp <= 0 ? v : v + lastingValue(es);\n}\n\n`;
  return { text: `import { lastingValue } from "./lasting.ts";\n${text.replace(EVALUATE, () => outer + inner)}` };
}

/** The lines of a build's eval.ts, `withLasting` made, that the clock changes: each as the build has it, and what stands in its place. */
const CLOCKED = [
  ["readonly dues: readonly WaveDue[] | null };", "readonly dues: readonly WaveDue[] | null; readonly clock?: Clock };"],
  ["  return underTheWin(v, ", "  v += cameAnyway(ctx.clock, es, w);\n  return underTheWin(v, "],
  ["v + lastingValue(es)", "v + lastingValue(es) - timeCost(ctx.clock, es)"],
] as const;

/** What a won fight's modules are worth, as an open leaf is held under it: before, read of the open fight where a module states none; now lasting.ts's. */
const OPEN_WORTH = "(mechWonValue(es) ?? mechValue(es))";
const WON_WORTH = "wonWorth(es)";

/** And where a won leaf pays for being hounded: an open one pays it too, and is held under the win as it is. */
const HOUNDED_AT_THE_WIN = "(hounded(es) ? HOUNDED : 0)";
const hounded = (worth: string) =>
  [
    `  return underTheWin(v, w.win + w.hp * hp + ${worth} + owed - paid);\n`,
    `  const dogged = hounded(es) ? HOUNDED : 0;\n  return underTheWin(v - dogged, w.win + w.hp * hp + ${worth} + owed - paid - dogged);\n`,
  ] as const;

const once = (text: string, part: string): boolean => text.split(part).length === 2;

/** The text of a build's eval.ts, `withLasting` made, in which a long fight pays for its time (clock.ts) and an open one for being hounded, or why it cannot be. */
export function withClock(text: string): Mended {
  if (text.includes("timeCost(")) return { text };
  const lines = text.includes(HOUNDED_AT_THE_WIN) ? [...CLOCKED, hounded(once(text, OPEN_WORTH) ? OPEN_WORTH : WON_WORTH)] : CLOCKED;
  if (!lines.every(([was]) => once(text, was))) return { why: "its leaf is not written as the mend expects" };
  return { text: `import type { Clock } from "./clock.ts";\nimport { cameAnyway, timeCost } from "./clock.ts";\n${lines.reduce((t, [was, is]) => t.replace(was, () => is), text)}` };
}

/**
 * The text of a build's eval.ts, `withLasting` made, in which an open fight is held under what a win now would hold (lasting.ts
 * `wonWorth`). One from before open fights were held under the win has nothing of it to mend.
 */
export const withWonWorth = (text: string): string =>
  once(text, OPEN_WORTH) ? text.replace(OPEN_WORTH, WON_WORTH).replace('import { lastingValue } from "./lasting.ts";', 'import { lastingValue, wonWorth } from "./lasting.ts";') : text;

const LIVES = /(return es\.enc\.outcome === "loss" \|\| es\.run\.hp <= 0 \? v : )(v \+ lastingValue\(es\)(?: - timeCost\(ctx\.clock, es\))?);/;

/** The text of a build's eval.ts, `withLasting` made, in which a state the run lives in is worth more than a death (loss.ts), or why it cannot be. */
export function withLossUnder(text: string): Mended {
  if (text.includes("aboveTheLoss(")) return { text };
  if (!LIVES.test(text)) return { why: "its leaf is not written as the mend expects" };
  return { text: `import { aboveTheLoss } from "./loss.ts";\n${text.replace(LIVES, "$1aboveTheLoss($2, w.loss);")}` };
}

/** The lines of a build's bots.ts where its turn searches begin, and what stands in their place: a death priced under the fight as it stands (loss.ts). */
const BEGINS = [
  [
    "    const result = searchTurn(this.game, sample, this.params, counter);\n    const { ahead } = this.params;\n",
    "    const params = lossUnder(this.params, (w) => evaluate(es, w));\n    const result = searchTurn(this.game, sample, params, counter);\n    const { ahead } = params;\n",
  ],
  ["lookOn(this.game, model, result, this.params, ahead, counter)", "lookOn(this.game, model, result, params, ahead, counter)"],
  ["takeChoice(es, this.params, counter)", "takeChoice(es, lossUnder(this.params, (w) => evaluate(es, w)), counter)"],
] as const;

/** The text of a build's bots.ts whose turn searches begin so, or why it cannot be. */
export function withLossAtRoot(text: string): Mended {
  if (text.includes("lossUnder(")) return { text };
  if (!BEGINS.every(([was]) => once(text, was))) return { why: "its turn player is not written as the mend expects" };
  return { text: `import { evaluate } from "./eval.ts";\nimport { lossUnder } from "./loss.ts";\n${BEGINS.reduce((t, [was, is]) => t.replace(was, () => is), text)}` };
}

const ROOT = "ctx ?? rootContext(game, root, params, counter);";

/** The text of a build's turn-search.ts whose searches begin with the fight's clock (clock.ts), or why it cannot be. */
export function withClockAtRoot(text: string): Mended {
  if (text.includes("clocked(")) return { text };
  // The clock ends a turn to see what the next one brings. An engine from before a game's modules had payloads ends it by other arguments.
  if (!text.includes("payloadsOf")) return { why: "its engine ends a turn another way" };
  if (!once(text, ROOT)) return { why: "its searchTurn is not written as the mend expects" };
  return { text: `import { clocked } from "./clock.ts";\n${text.replace(ROOT, () => "ctx ?? clocked(rootContext(game, root, params, counter), simIn(game, root));")}` };
}

const PLAYS_ALONE = "if (!listsMoves(es.game)) return plays.map((move) => ({ move, rank: 0 }));";

/**
 * The text of a build's moves.ts in which a game that lists acts and no ways of playing a card has its acts searched beside
 * the plays (moves.ts `rankedMoves`). One from before there were acts has nothing of it to mend.
 */
export const withActs = (text: string): string => text.replace(PLAYS_ALONE, () => 'if (!listsMoves(es.game)) return [...plays, ...mechActs(es, "rest")].map((move) => ({ move, rank: 0 }));');

/** Where the look one turn on prices the end of a line, in a build from before 2026-12-25: a death now and one a turn on cost the same. */
const ANY_DEATH = "  return es.enc.outcome === null ? search().value : evaluate(es, small.weights);\n";

/** The text of a build's next-turn.ts in which a fight lost sooner is worth less (next-turn.ts `nextTurn`). One that looks on another way has nothing of it to mend. */
export const withSoonerWorse = (text: string): string =>
  once(text, ANY_DEATH)
    ? text.replace(
        ANY_DEATH,
        () =>
          '  if (es.enc.outcome === null) return search().value;\n  const sooner = es.enc.outcome === "loss" ? (turn + turns - es.enc.turn) / turns : 0;\n  return evaluate(es, small.weights) + small.weights.loss * sooner;\n',
      )
    : text;

/** Files a mend brings that are this checkout's, whatever the build holds; and those the build may have of its own. */
const LAID = ["rest-key.ts", "deck-change.ts", "fingerprint.ts", "lasting.ts", "health-left.ts", "clock.ts", "loss.ts"] as const;
const LAID_WHERE_MISSING = ["own-table.ts", "trials.ts", "honest-sample.ts"] as const;

/** The files a mend is made of: a row's kit names them too (kit.ts `kitHash`), since they decide what the search sees. */
export const MENDS = ["kit-mend.ts", ...LAID, ...LAID_WHERE_MISSING] as const;

/**
 * Makes the mends in the build whose yard folder is `yard`. Two commands may do it at once: each file is put in place whole.
 * A copy mended by an older checkout gets this one's files. Says whether the build's search took the clock: one it does not
 * fit plays without, and may stand still in a long fight.
 */
export function mendBuild(yard: string, from: string = import.meta.dirname): { readonly clock: boolean } {
  const src = join(yard, "packages/sim/src");
  const put = (name: string, text: string): void => {
    const to = join(src, name);
    if (existsSync(to) && readFileSync(to, "utf8") === text) return;
    const part = `${to}.${process.pid}-${randomBytes(3).toString("hex")}`;
    writeFileSync(part, text);
    renameSync(part, to);
  };
  const text = (name: string): string => readFileSync(join(src, name), "utf8");
  const must = (name: string, made: Mended): string => {
    if ("why" in made) throw new Error(`this build's search cannot be mended (packages/sim/src/${name}): ${made.why}`);
    return made.text;
  };
  const [model, leaf] = [must("model.ts", withRestKeys(text("model.ts"))), must("eval.ts", withLasting(text("eval.ts")))];
  const [timed, root] = [withClock(leaf), withClockAtRoot(text("turn-search.ts"))];
  const clock = "text" in timed && "text" in root;
  for (const name of LAID) put(name, readFileSync(join(from, name), "utf8"));
  for (const name of LAID_WHERE_MISSING) if (!existsSync(join(src, name))) put(name, readFileSync(join(from, name), "utf8"));
  put("model.ts", model);
  put("eval.ts", must("eval.ts", withLossUnder(withWonWorth(clock ? timed.text : leaf))));
  const bots = withLossAtRoot(text("bots.ts"));
  if ("text" in bots) put("bots.ts", bots.text);
  if (clock) put("turn-search.ts", root.text);
  if (existsSync(join(src, "moves.ts"))) put("moves.ts", withActs(text("moves.ts")));
  if (existsSync(join(src, "next-turn.ts"))) put("next-turn.ts", withSoonerWorse(text("next-turn.ts")));
  return { clock };
}

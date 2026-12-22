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

/** Where eval.ts reads the foes the player faces: from the first line to the one the second begins. */
const FACED = ["  for (const e of enc.enemies) {\n    const target = named.some(", "  // The player's Bleeding is priced"] as const;
const CHARGED = `  return es.enc.outcome === "loss" || es.run.hp <= 0 ? v : v + lastingValue(es);\n`;
const UNDER_THE_WIN = "  return underTheWin(v, w.win + w.hp * hp + (mechWonValue(es) ?? mechValue(es)) + owed - paid);\n";

/**
 * The text of a build's eval.ts, the mend before made, in which a fight past its ordinary length pays for its time
 * (clock.ts) and an open leaf pays for being hounded as a won one does, or why it cannot be.
 */
export function withClock(text: string): Mended {
  if (text.includes("timeCost(")) return { text };
  const at = text.indexOf(FACED[0]);
  const end = text.indexOf(FACED[1], at);
  const start = text.indexOf("function fightValue(");
  if (start < 0 || at < start || end < 0 || !text.includes(CHARGED)) return { why: "its leaf is not written as the mend expects" };
  const faced = `function facing(v: number, es: EncSim, w: EvalWeights, ctx: LeafContext, pace: Pace, named: readonly DefeatTarget[]): number {\n  const enc = es.enc;\n${text.slice(at, end)}  return v;\n}\n\n`;
  const left = `export function leftToDo(es: EncSim, w: EvalWeights = EVAL_WEIGHTS, ctx: LeafContext = NO_CONTEXT): number {\n  const steps = progressSteps(es.enc.progress).filter((s) => s.filled || s.def.goals.some((g) => g.goal === "symbols")).length;\n  return w.stepFilled * steps - facing(caseValue(es, w), es, w, ctx, paceOf(es, w), []);\n}\n\n`;
  let made = text.slice(0, start) + faced + left + text.slice(start, at) + "  v = facing(v, es, w, ctx, pace, named);\n" + text.slice(end);
  made = made.replace(CHARGED, () => `  if (es.enc.outcome === "loss" || es.run.hp <= 0) return v;\n  const clock = (ctx as { clock?: Clock }).clock;\n  return v + lastingValue(es) - (clock === undefined || es.enc.outcome !== null ? 0 : timeCost(clock, leftToDo(es, w, ctx)));\n`);
  if (text.includes("(hounded(es) ? HOUNDED : 0)")) {
    if (!text.includes(UNDER_THE_WIN)) return { why: "its open leaf is not held under the win as the mend expects" };
    made = made.replace(UNDER_THE_WIN, () => `  const dogged = hounded(es) ? HOUNDED : 0;\n${UNDER_THE_WIN.replace("(v,", "(v - dogged,").replace("- paid)", "- paid - dogged)")}`);
  }
  return { text: `import type { Clock } from "./clock.ts";\nimport { timeCost } from "./clock.ts";\n${made}` };
}

/** Both mends of the leaf. */
const withLeaf = (text: string): Mended => {
  const kept = withLasting(text);
  return "why" in kept ? kept : withClock(kept.text);
};

const ROOT = "export function rootContext(game: Game, root: GameState, params: T2Params, counter: SearchCounter): LeafContext {\n";

/** The text of a build's turn-search.ts whose searches begin with the fight's clock (clock.ts), or why it cannot be. */
export function withClockAtRoot(text: string): Mended {
  if (text.includes("clockAt(")) return { text };
  if (!text.includes(ROOT)) return { why: "its rootContext is not written as the mend expects" };
  const outer = `${ROOT}  const ctx = knownAtRoot(game, root, params, counter);\n  const es = simIn(game, root);\n  const clock = clockAt(es.enc.turn, () => leftToDo(es, params.weights, ctx));\n  return clock === undefined ? ctx : ({ ...ctx, clock } as LeafContext);\n}\n\n`;
  return { text: `import { clockAt } from "./clock.ts";\nimport { leftToDo } from "./eval.ts";\n${text.replace(ROOT, () => outer + ROOT.replace("export function rootContext", "function knownAtRoot"))}` };
}

/** Files a mend brings that are this checkout's, whatever the build holds; and one the build may have of its own. */
const LAID = ["rest-key.ts", "deck-change.ts", "lasting.ts", "clock.ts"] as const;
const LAID_WHERE_MISSING = "own-table.ts";

/** The files a mend is made of: a row's kit names them too (kit.ts `kitHash`), since they decide what the search sees. */
export const MENDS = ["kit-mend.ts", ...LAID, LAID_WHERE_MISSING] as const;

/**
 * Makes the mends in the build whose yard folder is `yard`. Two commands may do it at once: each file is put in place whole.
 * A copy mended by an older checkout gets this one's files.
 */
export function mendBuild(yard: string, from: string = import.meta.dirname): void {
  const src = join(yard, "packages/sim/src");
  const put = (name: string, text: string): void => {
    const to = join(src, name);
    if (existsSync(to) && readFileSync(to, "utf8") === text) return;
    const part = `${to}.${process.pid}-${randomBytes(3).toString("hex")}`;
    writeFileSync(part, text);
    renameSync(part, to);
  };
  const mended = ([["model.ts", withRestKeys], ["eval.ts", withLeaf], ["turn-search.ts", withClockAtRoot]] as const).map(([name, mend]) => {
    const made = mend(readFileSync(join(src, name), "utf8"));
    if ("why" in made) throw new Error(`this build's search cannot be mended (packages/sim/src/${name}): ${made.why}`);
    return [name, made.text] as const;
  });
  for (const name of LAID) put(name, readFileSync(join(from, name), "utf8"));
  if (!existsSync(join(src, LAID_WHERE_MISSING))) put(LAID_WHERE_MISSING, readFileSync(join(from, LAID_WHERE_MISSING), "utf8"));
  for (const [name, text] of mended) put(name, text);
}

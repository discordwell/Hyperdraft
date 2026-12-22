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

/** Where a build's eval.ts reads the foes the player faces: from the first text to where the second begins. */
const FACED = ["  for (const e of enc.enemies) {\n    const target = named.some(", "  // The player's Bleeding is priced"] as const;
const FACING = "function facing(v: number, es: EncSim, w: EvalWeights, ctx: LeafContext, pace: Pace, named: readonly DefeatTarget[]): number {\n  const enc = es.enc;\n";
const LEFT = `export function leftToDo(es: EncSim, w: EvalWeights, ctx: LeafContext, last: Clock["last"]): number {
  const pace = paceOf(es, w);
  const alone = es.enc.enemies.filter((e) => last.includes(e.uid)).map((e) => w.enemyHp * (e.hp + e.block * 0.5) - enemyStatusValue(e, w.enemyStatus, pace));
  if (last.length > 0) return alone.length === last.length ? Math.min(...alone) : 0;
  const asked = progressSteps(es.enc.progress).filter((s) => s.filled || s.def.goals.some((g) => g.goal === "symbols"));
  const steps = asked.reduce((n, s) => n + (s.lost === true ? 0.5 : 1), 0);
  return w.stepFilled * steps - facing(caseValue(es, w), es, w, ctx, pace, []);
}
`;

/** The other lines the clock changes there, each with what stands in its place. */
const CLOCKED = [
  ["readonly dues: readonly WaveDue[] | null };", "readonly dues: readonly WaveDue[] | null; readonly clock?: Clock };"],
  [
    `  return es.enc.outcome === "loss" || es.run.hp <= 0 ? v : v + lastingValue(es);\n`,
    `  if (es.enc.outcome === "loss" || es.run.hp <= 0) return v;
  const late = ctx.clock === undefined || es.enc.outcome !== null ? 0 : timeCost(ctx.clock, leftToDo(es, w, ctx, ctx.clock.last));
  return v + lastingValue(es) - late;\n`,
  ],
] as const;

/** And where a won leaf pays for being hounded: an open one pays it too, and is held under the win as it is. */
const HOUNDED_AT_THE_WIN = "(hounded(es) ? HOUNDED : 0)";
const HOUNDED = [
  "  return underTheWin(v, w.win + w.hp * hp + (mechWonValue(es) ?? mechValue(es)) + owed - paid);\n",
  "  const dogged = hounded(es) ? HOUNDED : 0;\n  return underTheWin(v - dogged, w.win + w.hp * hp + (mechWonValue(es) ?? mechValue(es)) + owed - paid - dogged);\n",
] as const;

/** The text of a build's eval.ts, `withLasting` made, in which a long fight pays for its time (clock.ts) and an open one for being hounded, or why it cannot be. */
export function withClock(text: string): Mended {
  if (text.includes("timeCost(")) return { text };
  const lines = text.includes(HOUNDED_AT_THE_WIN) ? [...CLOCKED, HOUNDED] : CLOCKED;
  const [leaf, from] = [text.indexOf("function fightValue("), text.indexOf(FACED[0])];
  const to = text.indexOf(FACED[1], from);
  if (leaf < 0 || from < leaf || to < 0 || lines.some(([was]) => text.split(was).length !== 2)) return { why: "its leaf is not written as the mend expects" };
  const faced = `${FACING}${text.slice(from, to)}  return v;\n}\n\n${LEFT}\n`;
  const split = `${text.slice(0, leaf)}${faced}${text.slice(leaf, from)}  v = facing(v, es, w, ctx, pace, named);\n${text.slice(to)}`;
  return { text: `import type { Clock } from "./clock.ts";\nimport { timeCost } from "./clock.ts";\n${lines.reduce((t, [was, is]) => t.replace(was, () => is), split)}` };
}

const ROOT = "function rootContext(game: Game, root: GameState, params: T2Params, counter: SearchCounter): LeafContext {\n";

/** The text of a build's turn-search.ts whose searches begin with the fight's clock (clock.ts), or why it cannot be. */
export function withClockAtRoot(text: string): Mended {
  if (text.includes("clockAt(")) return { text };
  if (!text.includes(`export ${ROOT}`)) return { why: "its rootContext is not written as the mend expects" };
  const outer = `${ROOT}  const ctx = knownAtRoot(game, root, params, counter);
  const es = simIn(game, root);
  const clock = clockAt(es, (last) => leftToDo(es, params.weights, ctx, last));
  return clock === undefined ? ctx : { ...ctx, clock };
}
`;
  return { text: `import { clockAt } from "./clock.ts";\nimport { leftToDo } from "./eval.ts";\n${text.replace(ROOT, () => `${outer}\n${ROOT.replace("rootContext", "knownAtRoot")}`)}` };
}

/** Both mends of the leaf. */
const withLeaf = (text: string): Mended => {
  const kept = withLasting(text);
  return "why" in kept ? kept : withClock(kept.text);
};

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

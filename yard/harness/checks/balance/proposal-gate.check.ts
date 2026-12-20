// The proposal gate, read from the change list (the owner, BRIEF 5.2 and 5.11: tune against the strongest player; an easy
// result is a finding whose cause is named before any number moves; answers are buffed before threats are cut; a
// difference is trusted only on paired seeds with its interval; options need not be picked equally; and 5.19: a card
// strong by itself, far over its rarity's spread, is trimmed). Every row of the run's `changes.tsv` (`runs/<game>/`,
// which the tuning stages write and the stop page shows) is a change kept, and each must say, in its columns:
//
// - `target`: the check or band it moves toward (targets.ts or the registry);
// - `cause`: why the number moved, and `probe`: the cheap probe that tried it first;
// - `rung`: who it was read on, the reference (the strongest player), never a rung below it;
// - `confirm`: the paired-seed difference with its interval, as `+3.1 [0.8, 5.4]`, the interval excluding zero;
// - `power`: up, down or none for the player, and `effect`: eases or hardens the reference's win rate.
//
// A cut (`power` down) also needs its `grounds`, one of: `growth-failed` (enemy growth was tried and the win rate is still
// over its band), `infinite` (the loop finder shows a true infinite), `rarity-spread` (5.19: the card is far over its
// rarity's spread by itself). Never toward a target targets.ts classes advisory or invented, and never to even out pick
// rates or answer an always-pick: those buff the rivals. A change that undoes another of the same stage on the same
// path is an offset, and fails. A run that has changed nothing passes with nothing examined.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { TARGETS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "L64";

/** The grounds a cut may stand on. */
export const CUT_GROUNDS = ["growth-failed", "infinite", "rarity-spread"] as const;

export type ChangeRow = Readonly<Record<string, string>>;

/** A change list: a header row of column names, then one change a line, tab-separated. */
export function readChanges(text: string): ChangeRow[] {
  const [head, ...lines] = text.split("\n");
  const cols = (head ?? "").split("\t").map((c) => c.trim().toLowerCase());
  return lines.filter((l) => l.trim() !== "").map((l) => Object.fromEntries(l.split("\t").map((v, i) => [cols[i] ?? `col${i}`, v.trim()])));
}

/** A paired-seed interval as written, `[lo, hi]`, or null. */
export function intervalOf(s: string): readonly [number, number] | null {
  const m = /\[\s*([+-]?\d+(?:\.\d+)?)\s*[,;]\s*([+-]?\d+(?:\.\d+)?)\s*\]/.exec(s);
  return m === null ? null : [Number(m[1]), Number(m[2])];
}

/** What the change list fails of the proposal gate, row by row. `known`: the target ids a change may name. */
export function proposalFaults(rows: readonly ChangeRow[], known: ReadonlySet<string>, file: string): Fault[] {
  const faults: Fault[] = [];
  rows.forEach((r, i) => {
    const at = `${file}:${i + 2}`;
    const name = `the change to ${r["path"] || "(no path)"}${r["stage"] ? ` at ${r["stage"]}` : ""}`;
    const fault = (code: string, message: string, fix: string) => faults.push({ code, path: at, message: `${name} ${message}`, row: ROW, fix });
    const target = r["target"] ?? "";
    if (target === "") fault("balance.no-target", "names no target check or band", "name the check or band the change moves toward (target)");
    else if (!known.has(target)) fault("balance.unknown-target", `names ${target}, which is no target or check`, "name a target of targets.ts or a registered check");
    if ((r["cause"] ?? "") === "") fault("balance.no-cause", "names no cause", "name the cause before any number moves (cause)");
    if ((r["probe"] ?? "") === "") fault("balance.no-probe", "names no probe that tried it first", "try the change as an override on paired dev seeds first, and name that probe (probe)");
    if ((r["rung"] ?? "").toLowerCase() !== "reference") fault("balance.below-reference", `was read on ${r["rung"] ? `the ${r["rung"]}` : "no player named"}, not the reference`, "read every change on the reference, the strongest player (rung)");
    const iv = intervalOf(r["confirm"] ?? "");
    if (iv === null) fault("balance.no-interval", "has no paired-seed interval", "confirm it on paired seeds and write the difference with its interval (confirm: +3.1 [0.8, 5.4])");
    else if (iv[0] <= 0 && iv[1] >= 0) fault("balance.interval-zero", `has an interval that holds zero (${iv[0]} to ${iv[1]})`, "keep a change only when its interval excludes zero");
    const effect = (r["effect"] ?? "").toLowerCase();
    if (effect !== "eases" && effect !== "hardens") fault("balance.no-effect", "is marked neither eases nor hardens", "mark what it did to the reference's win rate (effect)");
    const power = (r["power"] ?? "").toLowerCase();
    if (!["up", "down", "none"].includes(power)) fault("balance.no-power", "says not whether the player's power went up, down or neither", "write power: up, down or none");
    if (power === "down") {
      const grounds = (r["grounds"] ?? "").toLowerCase();
      if (!(CUT_GROUNDS as readonly string[]).includes(grounds)) fault("balance.cut-ungrounded", `is a cut on ${grounds === "" ? "no grounds" : `"${grounds}"`}`, `cut only on ${CUT_GROUNDS.join(", ")}; an always-pick or uneven pick rates are answered by buffing the rivals`);
      const t = (TARGETS as Readonly<Record<string, { readonly cls: string; readonly source: string }>>)[target];
      if (t !== undefined && (t.cls === "advisory" || t.source === "invented")) fault("balance.cut-to-advisory", `is a cut toward ${target}, which targets.ts classes ${t.source === "invented" ? "invented" : "advisory"}`, "make no cut toward an advisory or invented target");
    }
  });
  // An offset: a later change of the same stage on the same path that puts back the value an earlier one moved.
  rows.forEach((b, j) =>
    rows.slice(0, j).forEach((a) => {
      if (a["path"] && a["path"] === b["path"] && a["stage"] === b["stage"] && a["before"] !== undefined && a["before"] === b["after"])
        faults.push({ code: "balance.offset", path: `${file}:${j + 2}`, message: `the change to ${b["path"]} at ${b["stage"]} puts back ${b["after"]}, which an earlier change of the stage moved`, row: ROW, fix: "keep one change, or neither" });
    }),
  );
  return faults;
}

const check: Check = {
  id: "balance.proposal-gate",
  // L70 and L115, the first game's tuning verdicts, are every game's; a game's own row bound to it joins.
  rows: ["L64", "L66", "L128", "P2", "P4", "P9", "L70", "L115"],
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a tuning change's record; tuning takes it" },
  stages: ["A6", "A7", "F3"],
  plants: ["balance.cut-ungrounded"],
  needs:
    "every change kept is a line of `run/changes.tsv` (tab-separated, under a header row of its column names): `at`, `stage`, `path`, `before`, `after`, `target` (the check or band it moves toward), `cause`, `probe` (the override on paired dev seeds that tried it first), `rung` (`reference`), `confirm` (the paired-seed difference with its interval, as `<difference> [<low>, <high>]`, the interval excluding zero), `power` (`up`, `down` or `none`), `effect` (`eases` or `hardens`) and `why`; a cut (`power` down) also gives `grounds`: `growth-failed`, `infinite` or `rarity-spread`.",
  async run(_game, ctx): Promise<Verdict> {
    const runs = ctx.runs ?? join(ctx.root, "runs");
    const file = join(runs, ctx.gameId, "changes.tsv");
    const rows = existsSync(file) ? readChanges(readFileSync(file, "utf8")) : [];
    // The targets and checks a change may name: this harness's own.
    const { openHarness } = await import("../registry.ts");
    const h = await openHarness(join(import.meta.dirname, "..", ".."));
    const known = new Set([...Object.keys(h.targets), ...h.registry.checks.keys()]);
    const faults = proposalFaults(rows, known, `runs/${ctx.gameId}/changes.tsv`);
    const cuts = rows.filter((r) => (r["power"] ?? "").toLowerCase() === "down").length;
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: rows.length,
      stamp: ctx.stamp,
      faults,
      evidence: rows.length === 0 ? `no change kept (runs/${ctx.gameId}/changes.tsv ${existsSync(file) ? "is empty" : "is not there"})` : `${rows.length} changes kept, ${cuts} of them cuts; ${faults.length === 0 ? "each through the gate" : `${faults.length} faults`}`,
    };
  },
};

export default check;

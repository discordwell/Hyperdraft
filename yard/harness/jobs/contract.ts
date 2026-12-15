// What the slice stage follows of the mechanic (brief 5.46, LN381): the plan's promises and the modules' contract, as one
// stamp, so a round of the mechanic in text (T4) that changes neither sends no slice round, and one that changes either
// does (graph.ts `onContract`; cmd/advance.ts `contractFollows`). Tuning moves no part of it: a module's numbers, its
// rules' words and the content's cards are not read.
//
//   node harness/jobs/contract.ts --game <id>
// prints `{ "stamp": "<12 hex>", "parts": { ... } }` for the game as the yard/ it runs in holds it, or exits 1 with
// what failed (a game that does not load has no stamp, and its slice follows as it did before).

import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

export type ContractParts = {
  readonly promises: readonly string[];
  readonly mechanics: { readonly defining: string; readonly risk?: string } | null;
  readonly modules: Readonly<Record<string, ModuleShape | null>>;
};

/** A module's contract: what the engine and the screen reach it by, never its numbers or its rules' words. */
export type ModuleShape = { readonly id: string; readonly role: string; readonly secondWay: boolean; readonly writes: readonly string[]; readonly members: readonly string[]; readonly hooks: readonly string[]; readonly rules: readonly string[]; readonly parts: Readonly<Record<string, readonly string[]>> };

const keys = (o: unknown): readonly string[] => (typeof o === "object" && o !== null ? Object.keys(o).sort() : []);

/** A module's shape: its id, role, writes, its members and the members of each part it gives (hooks, run, hub, endTurn, ...). */
export function moduleShape(m: unknown): ModuleShape | null {
  if (typeof m !== "object" || m === null) return null;
  const x = m as Record<string, unknown>;
  const parts: Record<string, readonly string[]> = {};
  for (const k of keys(x)) if (k !== "hooks" && k !== "tuning" && k !== "rules" && typeof x[k] === "object" && x[k] !== null && !Array.isArray(x[k])) parts[k] = keys(x[k]);
  return {
    id: String(x["id"]),
    role: String(x["role"]),
    secondWay: x["secondWay"] === true,
    writes: Array.isArray(x["writes"]) ? [...(x["writes"] as unknown[]).map(String)].sort() : [],
    members: keys(x).filter((k) => k !== "tuning"),
    hooks: keys(x["hooks"]),
    rules: Array.isArray(x["rules"]) ? (x["rules"] as { id?: unknown }[]).map((r) => String(r.id)).sort() : [],
    parts,
  };
}

export const contractStamp = (parts: ContractParts): string => createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 12);

/** What changed between two contracts' parts, in words: the promises, the plan's modules, or a module's members. */
export function contractChanges(before: ContractParts, after: ContractParts): readonly string[] {
  const out: string[] = [];
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(before.promises, after.promises)) out.push("the plan's promises");
  if (!same(before.mechanics, after.mechanics)) out.push("the plan's modules");
  for (const role of new Set([...Object.keys(before.modules), ...Object.keys(after.modules)])) if (!same(before.modules[role], after.modules[role])) out.push(`the ${role} module's contract`);
  return out;
}

/** The contract of game `id` as the yard/ this process runs in holds it. */
export async function contractOf(id: string): Promise<ContractParts> {
  const { gameRefOf, loadGame } = await import("../../packages/discover/src/index.ts");
  const { loadPlan } = await import("../cmd/check.ts");
  const game = await loadGame(gameRefOf(id));
  const plan = await loadPlan(id, game);
  const mech = (game as { rules?: { mechanics?: { defining?: unknown; risk?: unknown } } }).rules?.mechanics ?? {};
  return { promises: [...(plan.promises ?? [])], mechanics: plan.mechanics ?? null, modules: { defining: moduleShape(mech.defining), risk: moduleShape(mech.risk) } };
}

async function main(argv: readonly string[]): Promise<number> {
  const i = argv.indexOf("--game");
  const id = i < 0 ? undefined : argv[i + 1];
  if (id === undefined) {
    console.error("usage: node harness/jobs/contract.ts --game <id>");
    return 2;
  }
  try {
    const parts = await contractOf(id);
    console.log(JSON.stringify({ stamp: contractStamp(parts), parts }));
    return 0;
  } catch (e) {
    console.error(`the contract of ${id} could not be read: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(await main(process.argv.slice(2)));

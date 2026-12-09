// A result measured at another commit (the HE check, 2026-12-09: at f394b0d4 the variants' gate passed a result
// measured at 7084b94f, three code commits older). Planted: a sound, signed result of the join, every step green at one
// head, measured at the nearest ancestor of the root's head whose files the steps read differ from the root's now.

import { spawnSync } from "node:child_process";
import type { Plant } from "../../checks/types.ts";
import { readTree, treeAt } from "../../jobs/tree.ts";
import { plantHead } from "./head-base.ts";

/** The nearest first-parent ancestor of the head whose tree, records left out, is not the tree the steps read now. */
export function staleAncestor(root: string): { readonly commit: string; readonly tree: string } {
  const now = readTree(root).tree;
  const log = spawnSync("git", ["rev-list", "--first-parent", "--max-count=200", "HEAD"], { cwd: root, encoding: "utf8" });
  for (const commit of log.stdout.split("\n").slice(1)) {
    if (commit === "") continue;
    const tree = treeAt(root, commit);
    if (tree !== now) return { commit, tree };
  }
  throw new Error(`no ancestor of ${root}'s head differs from it in what the steps read`);
}

const plant: Plant = {
  id: "jobs.one-head-stale",
  rows: ["P10"],
  what: "the join's job is green at one head, an ancestor of the gated head, and files its steps read changed since",
  async make(game, ctx) {
    const old = staleAncestor(ctx.root);
    return { game, ctx: await plantHead(game, ctx, plant.id, "J1", (r) => ({ ...r, head: old.commit, tree: old.tree })) };
  },
};

export default plant;

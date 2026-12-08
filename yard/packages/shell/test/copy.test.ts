// The shell's file list (COPY.json) held to the tree: every file it names is there, every copy lands once inside
// packages/shell and never in packages/client, every mixed copy says what is cut and what replaces it, and every path's
// owner is the one the ordered owner rules give, so the three builders' paths cannot meet.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Rule = { readonly prefix: string; readonly owner: string };
type Take = { readonly from: string; readonly to: string; readonly owner: string; readonly pile: string; readonly cut?: string; readonly by?: string; readonly into?: string };
type Place = { readonly path: string; readonly owner: string; readonly cut: string; readonly by: string };
type Leave = { readonly from: string; readonly why: string };
type Owned = { readonly path: string; readonly owner: string };
type CopyList = { readonly owners: readonly Rule[]; readonly take: readonly Take[]; readonly place: readonly Place[]; readonly leave: readonly Leave[]; readonly new: readonly Owned[]; readonly exports: readonly Owned[] };

const REPO = join(import.meta.dirname, "../../../..");
const list = JSON.parse(readFileSync(join(import.meta.dirname, "../COPY.json"), "utf8")) as CopyList;

/** The first rule whose prefix the path starts with. */
const ownerOf = (path: string): string | null => list.owners.find((r) => path.startsWith(r.prefix))?.owner ?? null;

describe("COPY.json", () => {
  it("names only files that are there", () => {
    const missing = [...list.take.map((t) => t.from), ...list.leave.map((l) => l.from), ...list.place.map((p) => p.path)].filter((p) => !existsSync(join(REPO, p)));
    expect(missing).toEqual([]);
  });

  it("names every copy and new file as it is in the tree: a copy merged into another file says which", () => {
    const absent = [...list.take.map((t) => t.into ?? t.to), ...list.new.map((n) => n.path)].filter((p) => !existsSync(join(REPO, p)));
    expect(absent).toEqual([]);
    const merged = list.take.filter((t) => t.into !== undefined && existsSync(join(REPO, t.to))).map((t) => t.to);
    expect(merged).toEqual([]);
  });

  it("copies out of the first game's client into the shell, each copy landing once", () => {
    for (const t of list.take) {
      expect(t.from.startsWith("yard/packages/client/"), t.from).toBe(true);
      expect(t.to.startsWith("yard/packages/shell/"), t.to).toBe(true);
    }
    const tos = list.take.map((t) => t.to);
    expect(tos.filter((t, i) => tos.indexOf(t) !== i)).toEqual([]);
  });

  it("never writes into the first game's client", () => {
    const writes = [...list.take.map((t) => t.to), ...list.place.map((p) => p.path), ...list.new.map((n) => n.path)];
    expect(writes.filter((p) => p.startsWith("yard/packages/client/"))).toEqual([]);
  });

  it("decides each file once: taken, changed in place or left", () => {
    const all = [...list.take.map((t) => t.from), ...list.place.map((p) => p.path), ...list.leave.map((l) => l.from)];
    expect(all.filter((p, i) => all.indexOf(p) !== i)).toEqual([]);
  });

  it("says, for every mixed file taken, what is cut and what replaces it", () => {
    const bare = list.take.filter((t) => t.pile === "mixed" && (t.cut === undefined || t.by === undefined)).map((t) => t.from);
    expect(bare).toEqual([]);
    expect(list.leave.filter((l) => l.why.trim() === "").map((l) => l.from)).toEqual([]);
  });

  it("gives every path the owner its rules give, so no two builders write one file", () => {
    expect(new Set(list.owners.map((r) => r.owner))).toEqual(new Set(["architect", "A", "B", "C"]));
    const wrong = [...list.take.map((t) => ({ path: t.to, owner: t.owner })), ...list.place, ...list.new, ...list.exports].filter((o) => ownerOf(o.path) !== o.owner).map((o) => `${o.path}: ${o.owner}, the rules say ${ownerOf(o.path)}`);
    expect(wrong).toEqual([]);
  });

  it("keeps the interface the architect's", () => {
    for (const f of ["src/game.ts", "src/page.ts", "src/virtual.d.ts", "package.json"]) expect(ownerOf(`yard/packages/shell/${f}`), f).toBe("architect");
    expect(ownerOf("yard/packages/shell/src/stage/director.ts")).toBe("C");
    expect(ownerOf("yard/packages/shell/gfx/run.ts")).toBe("A");
    expect(ownerOf("yard/packages/shell/src/app/store.ts")).toBe("B");
  });
});

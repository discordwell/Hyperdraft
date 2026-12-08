// Default 6 of this story's method: a collectible makes the path the right one (B 5.14: "whatever track the players
// went on ends up being the right one"; the ritual's "3 or 4"). The dealing rule is played over many sampled routes:
// every run ends inside the promised count with the fixed piece held, an elite's find is never sold, and two routes meet
// two different finales.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded } from "./rule.ts";
import type { Run } from "./runs.ts";
import { rng, sampleRuns } from "./runs.ts";
import type { Collectible, Story } from "./types.ts";

export const ROUTES = 1000;

type Piece = { readonly kind: string; readonly name: string; readonly elite: boolean; readonly at: number };

/** One route's kit at the finale: the fixed piece and the others, and anything an elite found that the kit sold. */
export function deal(c: Collectible, run: Run, bossScene: string, take: () => boolean): { readonly fixed: boolean; readonly kit: readonly Piece[]; readonly soldElite: readonly string[] } {
  let kit: Piece[] = [];
  let fixed = false;
  const soldElite: string[] = [];
  let at = 0;
  const keys = new Set(run.scenes.map((s) => s.key));
  for (const carried of c.carried) if (keys.has(carried.scene) && take() && !kit.some((p) => p.kind === carried.kind) && kit.length < c.cap) kit.push({ kind: carried.kind, name: carried.name, elite: false, at: at++ });
  for (const s of run.scenes.filter((x) => x.act === c.act)) {
    if (s.key === c.fixed.scene) fixed = true;
    for (const f of c.finds.filter((x) => x.scene === s.key)) {
      const piece = { kind: f.kind, name: f.name, elite: f.elite, at: at++ };
      if (f.elite) {
        const same = kit.findIndex((p) => p.kind === f.kind);
        if (same >= 0) kit[same] = piece;
        else if (kit.length < c.cap) kit.push(piece);
        else {
          const oldest = kit.filter((p) => !p.elite).sort((a, b) => a.at - b.at)[0];
          if (oldest === undefined) soldElite.push(f.name);
          else kit = [...kit.filter((p) => p !== oldest), piece];
        }
      } else if (!kit.some((p) => p.kind === f.kind) && kit.length < c.cap) kit.push(piece);
    }
    if (s.key === bossScene)
      for (const kind of c.kinds.filter((k) => k !== c.fixed.kind)) if (kit.length < c.floor && !kit.some((p) => p.kind === kind)) kit.push({ kind, name: `${kind}, found on the way down`, elite: false, at: at++ });
  }
  return { fixed, kit, soldElite };
}

export const collectible: StoryRule = {
  id: "collectible",
  rule: "default 6",
  kind: "method",
  method: "6",
  needs: ["collectible", "spine"],
  what: "The dealing rule played over many routes: every run ends inside the promised count with the fixed piece held, no elite's find is sold, and two routes meet two finales.",
  read(story: Story) {
    return guarded(this, story, () => {
      const c = story.collectible;
      if (c === null) return { read: true, examined: 0, found: [{ code: "story.no-collectible", path: "collectible", message: "the bible takes default 6 and has no collectible" }], printed: [] };
      const boss = story.spine.bosses.find((b) => b.act === c.act);
      const found: Finding[] = [];
      if (boss === undefined) return { read: true, examined: 0, found: [{ code: "story.no-boss-for-kit", path: "collectible", message: `act ${c.act} has no boss to spend the kit` }], printed: [] };
      const counts = new Map<number, number>();
      const finales = new Set<string>();
      const bad = new Map<string, { n: number; seed: number }>();
      const note = (code: string, seed: number) => bad.set(code, { n: (bad.get(code)?.n ?? 0) + 1, seed: bad.get(code)?.seed ?? seed });
      for (const run of sampleRuns(story, ROUTES, 7)) {
        const take = rng(run.seed * 31 + 3);
        const r = deal(c, run, boss.scene, () => take() < 0.5);
        const n = r.kit.length + (r.fixed ? 1 : 0);
        counts.set(n, (counts.get(n) ?? 0) + 1);
        finales.add(r.kit.map((p) => p.kind).sort().join("+"));
        if (!r.fixed) note("fixed", run.seed);
        if (n < c.promised[0] || n > c.promised[1]) note(`count ${n}`, run.seed);
        if (r.soldElite.length > 0) note("sold", run.seed);
      }
      for (const [code, { n, seed }] of bad) {
        const message = code === "fixed" ? `the ${c.fixed.kind} every finale needs is not held` : code === "sold" ? "an elite's find is sold" : `the finale holds ${code.slice(6)} pieces, outside the promised ${c.promised[0]} to ${c.promised[1]}`;
        found.push({ code: `story.kit-${code === "fixed" || code === "sold" ? code : "count"}`, path: "collectible", message: `${message}, in ${n} of ${ROUTES} routes (the first at seed ${seed})` });
      }
      if (finales.size < 2) found.push({ code: "story.one-finale", path: "collectible", message: `every route meets the same finale (${[...finales][0] ?? "none"})` });
      const dist = [...counts].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}: ${v}`).join(", ");
      return { read: true, examined: ROUTES, found, printed: [`pieces at the finale over ${ROUTES} routes: ${dist}; ${finales.size} different finales`] };
    });
  },
};

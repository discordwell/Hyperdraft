// Summons counted, never sized (BRIEF 5.10 and 5.13, the owner: "there was one guy who was calling two dudes and that
// felt broken", then "Honestly being able to call in one guy is fine", "it doesn't have to be a test-enforced rule", and a
// weak caller who brings a hard person is a good fight). A census, as he asked, from the game's content:
//
// - **Calls at once**: for every enemy action and every encounter's own step that calls someone in (the `summon`
//   operation), how many it calls in one go, the larger branch of a condition read. Listed: one that calls two or more.
// - Printed, never listed: a call with no cap on how many of the called stand at once (`upTo`) that an enemy makes again
//   and again (a crowd is no fault: BRIEF 5.24, "if he summoned a fuck ton of dudes, that would be kind of cool"), the
//   encounters with callers, and each encounter's most heads at once by its waves. No summon is sized against its
//   caller here or anywhere: a weak caller with a strong friend is a good fight.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Check, Verdict } from "../types.ts";

type Op = { readonly op: string; readonly count?: number; readonly upTo?: number | null; readonly enemy?: string; readonly then?: readonly Op[]; readonly else?: readonly Op[] };

/** The most an effect calls in one go, the larger branch of a condition taken, and whether any call has no cap. */
export function callsOf(effect: readonly Op[]): { readonly calls: number; readonly uncapped: boolean } {
  let calls = 0;
  let uncapped = false;
  for (const o of effect) {
    if (o.op === "summon") {
      calls += o.count ?? 1;
      if (o.upTo === null || o.upTo === undefined) uncapped = true;
    } else if (o.op === "if") {
      const a = callsOf(o.then ?? []);
      const b = callsOf(o.else ?? []);
      calls += Math.max(a.calls, b.calls);
      uncapped ||= a.uncapped || b.uncapped;
    }
  }
  return { calls, uncapped };
}

export type SummonCensus = { readonly entries: readonly string[]; readonly said: readonly string[]; readonly callers: number };

export function summonsCensus(game: Game): SummonCensus {
  const c = game.content as unknown as {
    readonly enemies: Readonly<Record<string, { readonly id: string; readonly name: string; readonly pattern?: { readonly actions: readonly { readonly id: string; readonly name: string; readonly effect: readonly Op[] }[]; readonly opener: readonly string[]; readonly then: { readonly kind: string; readonly order?: readonly string[]; readonly options?: readonly { readonly action: string }[] } } }>>;
    readonly cases: Readonly<Record<string, { readonly id: string; readonly name: string; readonly enemies: readonly { readonly enemy?: string }[]; readonly waves: readonly { readonly enemies?: readonly unknown[] }[]; readonly beats?: unknown }>>;
  };
  const entries: string[] = [];
  const said: string[] = [];
  const callers = new Set<string>();
  for (const e of Object.values(c.enemies)) {
    const p = e.pattern;
    if (p === undefined) continue;
    const again = new Set(p.then.kind === "cycle" ? (p.then.order ?? []) : (p.then.options ?? []).map((o) => o.action));
    for (const a of p.actions) {
      const { calls, uncapped } = callsOf(a.effect);
      if (calls === 0) continue;
      callers.add(e.id);
      said.push(`${e.name}, ${a.name}: calls ${calls}${uncapped ? ", no cap on heads" : ""}${again.has(a.id) ? ", again and again" : ", once"}`);
      if (calls >= 2) entries.push(`${e.name} (${e.id}), ${a.name}: calls ${calls} at once`);
    }
  }
  // An encounter's own steps that call someone in (a beat, a case effect): counted the same way.
  const walk = (v: unknown, out: Op[][]): void => {
    if (Array.isArray(v)) {
      if (v.some((x) => typeof x === "object" && x !== null && (x as Op).op === "summon")) out.push(v as Op[]);
      v.forEach((x) => walk(x, out));
    } else if (typeof v === "object" && v !== null) Object.values(v).forEach((x) => walk(x, out));
  };
  for (const k of Object.values(c.cases)) {
    const effects: Op[][] = [];
    walk(k.beats ?? [], effects);
    const most = Math.max(k.enemies.length, ...k.waves.map((w) => w.enemies?.length ?? 0));
    const theirs = [...new Set(k.enemies.map((s) => s.enemy).filter((x): x is string => x !== undefined && callers.has(x)))];
    if (theirs.length > 0 || effects.length > 0) said.push(`${k.name}: ${most} heads at most by its waves; callers ${theirs.map((id) => c.enemies[id]?.name ?? id).join(", ") || "none"}${effects.length > 0 ? `; its steps call ${effects.map((x) => callsOf(x).calls).join(", ")}` : ""}`);
    for (const x of effects) if (callsOf(x).calls >= 2) entries.push(`${k.name} (${k.id}): a step calls ${callsOf(x).calls} at once`);
  }
  return { entries, said, callers: callers.size };
}

const check: Check = {
  id: "content.summons-census",
  // The summons rows, every game's; a game's own row bound to it joins.
  rows: ["L126", "B5.13-summons"],
  gameRows: true,
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a census" },
  stages: ["A4", "F1"],
  plants: ["content.two-called-at-once"],
  async run(game, ctx): Promise<Verdict> {
    const r = summonsCensus(game);
    return {
      check: check.id,
      // An advisory lists; it is not `pass` while its list has entries, so a plant shows.
      state: r.entries.length === 0 ? "pass" : "fail",
      examined: Object.keys(game.content.enemies).length,
      stamp: ctx.stamp,
      entries: r.entries.map((path) => ({ path })),
      evidence: [`${r.callers} enemies call someone in`, ...r.said].join("\n"),
    };
  },
};

export default check;

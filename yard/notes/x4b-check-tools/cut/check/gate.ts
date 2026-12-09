// X4b check: `mechanic.contract` on the cut and on planted copies of it, run as the gate runs it, without `yard check`
// (which writes a verdict under yard/runs). Each plant is one fault in a module, a card or an enemy of the cut.
import type { Ctx, Plan } from "../../../harness/checks/types.ts";
import check from "../../../harness/checks/mechanic/contract.check.ts";
import type { ActionCardDef, CardUid, Game, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import type { CourseRun, CourseState } from "../mechanics/course.ts";
import { course } from "../mechanics/course.ts";
import { noise } from "../mechanics/noise.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx = (p: Plan = plan): Ctx => ({ gameId: "x4bcut", plan: p, root: YARD, stamp, workers: 1, plant: null });
const withModules = (defining: Mechanic, risk: Mechanic, g: Game = game): Game => ({ ...g, rules: { ...g.rules, mechanics: { defining, risk } } });
const cs = (s: Json): CourseState => s as unknown as CourseState;
const card = (key: string): ActionCardDef => game.content.cards[`cut_${key}` as never]! as ActionCardDef;

export const PLANTS: Readonly<Record<string, () => Game>> = {
  // value
  "value writes its state at every leaf": () => withModules({ ...course, value: (es, s) => ((cs(s).dug += 1), course.value!(es, s)) }, noise),
  "value writes its state only at a won leaf": () => withModules({ ...course, value: (es, s) => (es.enc.outcome === "victory" && (cs(s).dug += 1), course.value!(es, s)) }, noise),
  "value is not a number at a won leaf": () => withModules({ ...course, value: (es, s) => (es.enc.outcome === "victory" ? Number.NaN : course.value!(es, s)) }, noise),
  "risk value writes the defining state": () => withModules(course, { ...noise, value: (es, s) => ((cs(es.enc.mech!["course"]!).dug += 1), noise.value!(es, s)) }),
  "value writes the run's HP": () => withModules({ ...course, value: (es, s) => ((es.run.hp -= 0.5), course.value!(es, s)) }, noise),
  // hub
  "risk hub writes the defining run state, listed always": () => withModules(course, { ...noise, hub: { menu: () => [{ payload: "hush", name: "hush", price: "nothing" }], apply: (sim, r) => ((sim.state.run.mech!["course"] as { ore: number }).ore += 1, r ?? null) } }),
  "risk hub writes the defining run state, listed once something was heard": () =>
    withModules(course, {
      ...noise,
      hub: {
        menu: (_g, _run, r) => ((r as { count?: number } | null)?.count ?? 0) > 0 ? [{ payload: "hush", name: "hush the act", price: "1 ore" }] : [],
        apply: (sim, r) => {
          (sim.state.run.mech!["course"] as { ore: number }).ore -= 1;
          return { ...(r as object), count: 0 } as Json;
        },
      },
    }),
  "forge listed forever once it can pay (apply does nothing)": () => withModules({ ...course, hub: { menu: course.hub!.menu, apply: (_sim, r) => r as Json } }, noise),
  "forge forgets its price (raises free up to the metal)": () =>
    withModules({ ...course, hub: { menu: course.hub!.menu, apply: (sim, r, payload) => (course.hub!.apply(sim, r, payload), r as Json) } }, noise),
  // card words
  "a card with no words at one tier": () => withModules({ ...course, cardText: (g, def, tier) => (def.id === card("muffle").id && tier === 3 ? "" : course.cardText!(g, def, tier)) }, noise),
  "a card the module leaves to an empty face": () => withModules({ ...course, cardText: (g, def, tier) => (def.id === card("hone").id ? null : course.cardText!(g, def, tier)) }, noise),
  // the opening
  "an opening that drops a card": () => withModules({ ...course, init: (es, run) => { const s = course.init!(es, run); es.enc.piles.unseen.pop(); return s; } }, noise),
  "an opening that moves a card to the discard": () => withModules({ ...course, init: (es, run) => { const s = course.init!(es, run); es.enc.piles.discard.push(es.enc.piles.unseen.pop()!); return s; } }, noise),
  "an opening that turns a Pick into a Mattock": () =>
    withModules({ ...course, init: (es, run) => {
      const s = course.init!(es, run);
      const uid = es.enc.piles.unseen.find((u) => es.run.deck[u]!.card === card("pick").id);
      if (uid !== undefined) es.run.deck[uid as CardUid] = { ...es.run.deck[uid as CardUid]!, card: card("mattock").id };
      return s;
    } }, noise),
  // an enemy's word
  "an enemy's rime names the noise": () => {
    const crow = game.content.enemies["cut_crow" as never]!;
    const deaf = { ...crow, pattern: { ...crow.pattern, actions: crow.pattern.actions.map((a) => ({ ...a, effect: a.effect.map((op) => (op.op === "mech" ? { ...op, id: "noise" } : op)) })) } };
    return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [crow.id]: deaf } } };
  },
  "an enemy's rime inside an if names the noise": () => {
    const crow = game.content.enemies["cut_crow" as never]!;
    const act = { ...crow.pattern.actions[1]!, effect: [{ op: "if" as const, cond: { cond: "always" }, then: [{ op: "mech" as const, id: "noise", ev: "rime", n: 2 }], else: [] }] } as never;
    const deaf = { ...crow, pattern: { ...crow.pattern, actions: [crow.pattern.actions[0]!, act, crow.pattern.actions[2]!] } };
    return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [crow.id]: deaf } } };
  },
  // the document's two deliberate breaks of round 2 on the cut (section 16.3)
  "break 1: the noise freezes a block when it bills": () =>
    withModules(course, { ...noise, hooks: { ...noise.hooks, turnStart: (es, s) => { const before = (s as { told: unknown[] }).told.length; noise.hooks.turnStart!(es, s); if ((s as { told: unknown[] }).told.length < before) cs(es.enc.mech!["course"]!).frozen = 1; } } }),
  "break 2: progress counts built things standing": () => withModules({ ...course, progress: (_es, s) => cs(s).built.filter((b) => b !== null && !b.flat).length / cs(s).len }, noise),
};

export async function gate(g: Game): Promise<string> {
  const v = await check.run(g, ctx());
  return `${v.state}${v.faults === undefined ? "" : ` ${v.faults.map((f) => `${f.code}${f.row === null ? "" : `/${f.row}`}`).join(", ")}`}`;
}

if (import.meta.main) {
  console.log(`the cut: ${await gate(game)}`);
  const only = process.argv.slice(2);
  for (const [name, make] of Object.entries(PLANTS)) {
    if (only.length > 0 && !only.some((o) => name.includes(o))) continue;
    let out: string;
    try {
      out = await gate(make());
    } catch (e) {
      out = `THREW ${String(e).slice(0, 200)}`;
    }
    console.log(`${out.startsWith("pass") ? "GREEN " : "caught"}  ${name}: ${out}`);
  }
}
export type { CourseRun };

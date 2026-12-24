import { observe } from "../../../packages/core/src/index.ts";
import { morningsOf, noir, act } from "../../../packages/content-noir/test/callers-kit.ts";
const k = (...ks: string[]) => ks.map((kind) => ({ kind, name: kind, tier: "normal" }));
for (const [id, way] of [["the_morning_after", "marks"], ["big_sal_on_the_landing", "coat"], ["dot_wants_to_come", "no"]] as const) for (const kit of [k(), k("chalk"), k("bell"), k("candle"), k("chalk", "candle"), k("bell", "candle"), k("candle", "chant")]) {
  const s = morningsOf(3, "a3_65_the_client_wants_to_go" as never)(id, { kit } as never); const t = act(s, `:${id}:${way}`);
  console.log(id, kit.map((x) => x.kind).join("+") || "empty", "=>", (t.run.kit ?? []).map((x: any) => x.name).filter((x: string) => !kit.some((y) => y.name === x)).join() || "nothing", "gold", t.run.gold - s.run.gold);
}
const s = morningsOf(2, "a2_44_bread_over_the_wall" as never)("docs_table", { hp: 20 }); console.log((observe(noir, s).screen as any).caller.ways[2]);

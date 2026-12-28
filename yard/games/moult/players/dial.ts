// A number changed for one measure, without touching the content: `--dial corpse_carrier.hp=22,corpse_carrier.bodies.n=3,all.hits*0.9`.
// `foe.hp`, `foe.hits` (every blow), `foe.<move>` (that move's blow), `foe.<rule>.<number>`, `foe.grows.<move>`, `foe.grows` for all of them; `all`, `normal`, `elite`,
// `boss` for every foe of that kind, `act2` for all of an act, `act2normal` and so on for its kinds; `=` sets, `*` multiplies. Cards and rules: `card.<id>.cost=1`, `card.<id>.shell=7`, `rule.per=4`.
// A shell she can begin in: `shell.stag.throws=4`, `shell.wallfish.swells.hard=4`. What one relic does to a run: `relic.<id>.gone=1` and nobody finds it, `relic.<id>.given=2` and everybody has it as act 2 begins.

import type { EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { opsIn } from "../../../packages/core/src/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { TUNING } from "../mechanics/moult.ts";
import { KINDS } from "../mechanics/shells.ts";

type Loose = Record<string, any>;
/** The relics handed out as an act begins, by act. */
export const GIVEN = new Map<number, string[]>();
/** Everybody met in the fights of an act, and what comes out of them. */
function meets(game: Game, act: number): ReadonlySet<string> {
  const met = new Set((Object.values(game.content.cases) as unknown as Loose[]).filter((c) => c["act"] === act).flatMap((c) => (c["enemies"] as Loose[]).map((e) => String(e["enemy"] ?? e))));
  for (const id of met) for (const r of ((game.content.enemies[id as never] as Loose | undefined)?.["mech"]?.[MOULT]?.["rules"] ?? []) as Loose[]) for (const v of Object.values(r).flat()) if (typeof v === "string" && game.content.enemies[v as never] !== undefined) met.add(v);
  return met;
}
export function dial(game: Game, said: string): void {
  for (const one of said.split(",").filter(Boolean)) {
    const m = /^([\w.-]+)([=*])([\d.]+)$/.exec(one);
    if (m === null) throw new Error(`no dial reads ${one}`);
    const [who, ...path] = m[1]!.split("."), by = Number(m[3]);
    const to = (n: number): number => (m[2] === "*" ? Math.round(n * by) : by);
    if (who === "rule") { (TUNING as Loose)[path[0]!] = to((TUNING as Loose)[path[0]!]); continue; }
    if (who === "shell") {
      const last = path.pop()!, at = path.reduce((o: Loose | undefined, k) => o?.[k], KINDS as Loose);
      if (typeof at?.[last] !== "number") throw new Error(`no dial reads ${one}`);
      at[last] = to(at[last]);
      continue;
    }
    if (who === "relic") {
      const def = game.content.relics[path[0] as never] as Loose | undefined;
      if (def === undefined || !["gone", "given"].includes(path[1]!)) throw new Error(`no dial reads ${one}`);
      // Out of every pool either way: given, it is not found a second time.
      def["rarity"] = "special";
      if (path[1] === "given") GIVEN.set(by, [...(GIVEN.get(by) ?? []), path[0]!]);
      continue;
    }
    if (who === "card") {
      const def = game.content.cards[path[0] as never] as Loose;
      if (path[1] === "shell") { for (const face of [def["base"], def["upgraded"]]) { const ops = (opsIn(face.effect) as Loose[]).filter((op) => op["op"] === "block" && typeof op["amount"] === "number"); if (ops.length === 0) throw new Error(`${path[0]} gives no plain Shell`); for (const op of ops) op["amount"] = to(op["amount"]); } continue; }
      for (const face of path[1] === "up" ? [def["upgraded"]] : [def["base"], def["upgraded"]]) face.cost = to(face.cost);
      continue;
    }
    const act = /^act(\d)(normal|elite|boss)?$/.exec(who!), met = act === null ? null : meets(game, Number(act[1]));
    const foes = (Object.values(game.content.enemies) as EnemyDef[]).filter((e) => (met !== null ? met.has(e.id) && (act![2] === undefined || e.role === (act![2] === "normal" ? "regular" : act![2])) : who === "all" || e.id === who || (who === "normal" ? e.role === "regular" : e.role === who)));
    if (foes.length === 0) throw new Error(`nobody is called ${who}`);
    for (const e of foes as unknown as Loose[]) {
      const [what, field] = path;
      if (what === "hp") { e["hardBaseHp"] = to(e["hardBaseHp"]); e["hp"] = Math.round(e["hardBaseHp"] * (e["role"] === "regular" ? 0.85 : 1)); continue; }
      const data = e["mech"][MOULT] as Loose;
      if (what === "grows" && field === undefined) { for (const k of Object.keys(data["grows"])) data["grows"][k] = to(data["grows"][k]); continue; }
      if (what === "grows") { data["grows"][field!] = to(data["grows"][field!] ?? 0); continue; }
      const rule = (data["rules"] as Loose[]).find((r) => r["is"] === what);
      if (rule !== undefined && field !== undefined) { rule[field] = to(rule[field]); continue; }
      for (const a of e["pattern"].actions) if (what === "hits" || a.id === what) for (const op of opsIn(a.effect) as Loose[]) if (op["op"] === "attack" || op["op"] === "gainBlock") if (op["op"] === "attack" ? what !== "digs" : what !== "hits") op["amount"] = to(op["amount"]);
    }
  }
}

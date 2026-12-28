// dealt.ts: what whole runs are dealt, without fighting: each fight is closed as won as it starts, so a thousand runs take
// a minute. It says what can be met by when, and how often somebody who goes for a pair holds both halves. Run in yard/:
//
//   node tools/pairs/dealt.ts any|goes FROM N ACTS [LIST] > ROWS     a line a run; ACTS: how many acts it goes on for
//   node tools/pairs/dealt.ts late ROWS...                           what never came in Act 1, or not before its boss
//
// `any` answers everything by lot. `goes` follows the hard cases first, takes whichever half of a pair of LIST (as for
// pairs.ts) is laid before it, the half that completes one before any other, and buys it where the gold is there. The rows
// are read by held.ts as those of runs.ts are. Health plays no part.

import { readFileSync } from "node:fs";
import type { Action, GameState, RewardChoice, Sim } from "../../packages/core/src/index.ts";
import { caseDef, createLog, finishEndedEncounters, leadDef, legalActions, newRun, seed, step } from "../../packages/core/src/index.ts";
import { seedsOf } from "../../packages/sim/src/seeds.ts";
import { noir } from "./fight.ts";
import { listIn, nameOf } from "./pairs.ts";

const { content } = noir;
/** What came in, or was first laid before him: at which act, day and how many fights were behind him, and where. */
type Got = { readonly is: string; readonly id: string; readonly act: number; readonly day: number; readonly fights: number; readonly at: string };
type Row = { readonly row: string; readonly s: number; readonly end: "won" | "lost"; readonly act: number; readonly hp: number; readonly fights: number; readonly got: readonly Got[]; readonly met: readonly Got[]; readonly most: number };

/** A small lot of its own for each run, so that the same seed answers alike. */
const lots = (s: number): ((n: number) => number) => { let x = (s * 2654435761 + 12345) >>> 0; return (n) => { x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return ((x ^ (x >>> 13)) >>> 0) % n; }; };

/** The fight on the screen closed as won by the engine's own close: its heal, its gold and its reward screen. */
function closed(state: GameState): GameState {
  const sim = { game: noir, state: structuredClone(state), log: createLog(false) } as Sim;
  (sim.state.screen as unknown as { enc: { outcome: string } }).enc.outcome = "victory";
  finishEndedEncounters(sim);
  return sim.state;
}

function played(row: "any" | "goes", s: number, acts: number, pairs: readonly (readonly [string, string])[]): Row {
  let state = newRun(noir, { seed: seed(s), difficulty: "hard" });
  const lot = lots(s); const got: Got[] = [], met: Got[] = []; const seen = new Set<string>();
  let fights = 0, most = 0;
  const here = (at: string): Omit<Got, "is" | "id"> => ({ act: state.run.act, day: state.run.day, fights, at });
  const meets = (is: string, ids: readonly string[], at: string): void => { for (const id of ids) if (!seen.has(`${is}/${id}`)) { seen.add(`${is}/${id}`); met.push({ is, id, ...here(at) }); } };
  const holds = (id: string): boolean => (state.run.relics as readonly string[]).includes(id) || Object.values(state.run.deck).some((c) => c.card === id);
  /** What a thing is worth to somebody who goes for a pair: the halves it is of, and far more where the other is in hand. */
  const worth = (id: string): number => holds(id) ? 0 : pairs.reduce((n, [a, b]) => n + (a === id ? (holds(b) ? 100 : 1) : b === id ? (holds(a) ? 100 : 1) : 0), 0);
  const best = <T>(of: readonly T[], value: (x: T) => number): T | undefined => { const top = Math.max(0, ...of.map(value)); return top <= 0 ? undefined : of.find((x) => value(x) === top); };

  const chosen = (legal: readonly Action[]): Action => {
    const any = legal[lot(legal.length)]!;
    if (row === "any") return any;
    const sc = state.screen, gold = state.run.gold;
    if (sc.screen === "reward") {
      const take = best(legal, (a) => (a.t === "takeCard" ? worth(a.card) : a.t === "takeRelic" ? worth(a.relic) : 0));
      return take ?? legal.find((a) => a.t === "takeRelic") ?? any;
    }
    if (sc.screen === "fence") return best(legal, (a) => (a.t === "buyCard" ? worth(a.card) : a.t === "buyRelic" ? worth(a.relic) : 0)) ?? legal.find((a) => a.t === "leaveFence") ?? any;
    if (sc.screen !== "board") return any;
    const gift = state.run.door?.now?.gift;
    const id = gift === undefined ? null : "relic" in gift ? String(gift.relic) : "card" in gift ? String(gift.card) : null;
    const mech = legal.filter((a) => a.t === "mech");
    if (mech.length > 0 && legal.length === mech.length) return any;
    if (mech.length > 0 && id !== null && worth(id) > 0) return mech[0]!;
    const rest = legal.filter((a) => a.t !== "mech");
    const hard = rest.find((a) => a.t === "follow" && ((t) => t.kind === "case" && caseDef(content, t.case).tier === "elite")(leadDef(content, a.lead).target));
    if (hard !== undefined) return hard;
    const shop = rest.find((a) => a.t === "offDuty" && a.what === "fence");
    if (shop !== undefined && gold >= 150 && lot(2) === 0) return shop;
    const lead = rest.filter((a) => a.t === "follow");
    return lead.length > 0 ? lead[lot(lead.length)]! : (rest[0] ?? any);
  };

  const look = (): void => {
    const { run, screen: sc } = state;
    most = Math.max(most, run.act === 1 ? run.gold : 0);
    if (sc.screen === "reward") for (const c of sc.queue.slice(0, 1) as readonly RewardChoice[]) {
      if (c.choice === "card") meets("card", c.options.map((o) => o.card), "reward");
      else if (c.choice !== "thing") meets("relic", c.options, c.choice);
      else meets("thing", c.options.map((o) => ("relic" in o ? `relic ${o.relic}` : "card" in o ? "card" : o.gives)), "thing");
    }
    if (sc.screen === "fence") {
      meets("card", sc.stock.cards.map((c) => c.offer.card), "fence");
      meets("relic", sc.stock.relics.filter((r) => r.price <= run.gold).map((r) => r.relic), "fence");
      meets("dear", sc.stock.relics.filter((r) => r.price > run.gold).map((r) => r.relic), "fence");
    }
    const now = run.door?.now;
    if (now !== undefined) { meets("door", [now.id], "door"); if ("relic" in now.gift && run.gold >= now.price) meets("relic", [now.gift.relic], "door"); if ("card" in now.gift) meets("card", [now.gift.card], "door"); }
    meets("relic", run.relics, "given"); meets("favor", run.favors ?? [], "given"); meets("flag", run.flags, "set"); meets("caller", (run.called ?? []).map((c) => c.id), "office");
    meets("piece", (run.kit ?? []).map((p) => p.kind), "kit"); meets("card", Object.values(run.deck).map((c) => c.card), "deck");
    for (const l of run.leads) { meets("lead", [l.lead], "board"); if (l.job !== undefined) meets("job", [l.job.id], "board"); }
  };

  for (let i = 0; i < 6000 && state.screen.screen !== "over" && state.run.act <= acts; i++) {
    look();
    const was = state;
    if (state.screen.screen === "encounter") {
      meets("case", [state.screen.enc.caseId], "case"); meets("foe", state.screen.enc.enemies.map((e) => e.enemy), "case");
      state = closed(state); fights++;
      // Somebody who answers by lot comes out of a case as hurt as may be: who heals calls on nobody else.
      if (row === "any" && state.screen.screen !== "over") state.run.hp = 1 + lot(state.run.maxHp);
    } else {
      const r = step(noir, state, chosen(legalActions(noir, state).map((l) => l.action)), { events: false });
      if (!r.ok) throw new Error("rejected");
      state = r.state;
    }
    const at: Omit<Got, "is" | "id"> = { act: was.run.act, day: was.run.day, fights, at: was.screen.screen };
    for (const id of state.run.relics) if (!was.run.relics.includes(id)) got.push({ is: "relic", id, ...at });
    if (state.screen.screen !== "encounter") for (const c of Object.values(state.run.deck)) if (was.run.deck[c.uid] === undefined) got.push({ is: "card", id: c.card, ...at });
  }
  return { row, s, end: "won", act: Math.min(acts, state.run.act), hp: state.run.hp, fights, got, met, most };
}

/** What the content has, by what a run meets it as. */
const ALL: Readonly<Record<string, readonly string[]>> = {
  card: Object.values(content.cards).filter((c) => ["common", "uncommon", "rare"].includes(c.rarity) && content.notOffered?.includes(c.id) !== true).map((c) => c.id),
  relic: Object.keys(content.relics), favor: Object.keys(content.favors ?? {}), caller: (content.callers?.list ?? []).map((c) => c.id),
  door: (content.door?.list ?? []).map((d) => d.id), job: Object.keys(content.jobs?.kinds ?? {}), case: Object.keys(content.cases), foe: Object.keys(content.enemies), flag: Object.keys(content.flags),
};

function late(files: readonly string[]): void {
  const rows = files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Row));
  const named = (is: string, id: string): string => (is === "card" || is === "relic" ? nameOf(id) : id);
  console.log(`${rows.length} runs; the most gold any held in Act 1: ${Math.max(...rows.map((r) => r.most))}; 350 or more in ${rows.filter((r) => r.most >= 350).length}`);
  for (const [is, ids] of Object.entries(ALL)) {
    const in1 = new Map<string, number>(), before = new Map<string, number>(), ever = new Map<string, string>();
    for (const r of rows) for (const g of r.met) if (g.is === is) {
      if (g.act === 1) in1.set(g.id, (in1.get(g.id) ?? 0) + 1);
      if (g.act === 1 && g.at !== "bossRelic") before.set(g.id, (before.get(g.id) ?? 0) + 1);
      const w = `Act ${g.act}, ${g.at}`; if (!ever.has(g.id) || w < ever.get(g.id)!) ever.set(g.id, w);
    }
    const share = (id: string): string => `${((100 * (before.get(id) ?? 0)) / rows.length).toFixed(1)}%`;
    const never = ids.filter((id) => !in1.has(id)), boss = ids.filter((id) => in1.has(id) && !before.has(id));
    console.log(`\n# ${is}: ${ids.length}, in Act 1 ${in1.size}\n  never in Act 1 (${never.length}): ${never.map((id) => `${named(is, id)} [${ever.get(id) ?? "nowhere"}]`).join("; ") || "none"}`);
    if (boss.length > 0) console.log(`  only from Act 1's boss (${boss.length}): ${boss.map((id) => named(is, id)).join("; ")}`);
    if (is === "relic" || is === "card") { const few = ids.filter((id) => before.has(id)).sort((a, b) => before.get(a)! - before.get(b)!); console.log(`  met before the boss, the rarest: ${few.slice(0, 16).map((id) => `${named(is, id)} ${share(id)}`).join("; ")}\n  and the commonest: ${few.slice(-6).map((id) => `${named(is, id)} ${share(id)}`).join("; ")}`); }
  }
  const dear = new Map<string, number>(); for (const r of rows) for (const g of r.met) if (g.is === "dear" && g.act === 1) dear.set(g.id, (dear.get(g.id) ?? 0) + 1);
  console.log(`\n# seen in Act 1's shop and never within reach of the gold: ${[...dear].filter(([id]) => !rows.some((r) => r.met.some((g) => g.is === "relic" && g.act === 1 && g.id === id))).map(([id, n]) => `${nameOf(id)} (${n})`).join("; ") || "none"}`);
}

const [how, ...rest] = process.argv.slice(2);
if (how === "late") late(rest);
else {
  const [from, n, acts, list] = rest;
  const pairs = list === undefined ? [] : listIn(list);
  for (const s of seedsOf("dev", Number(n), Number(from))) console.log(JSON.stringify(played(how as "any" | "goes", s, Number(acts), pairs)));
}

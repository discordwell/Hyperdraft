// Decks as a careful player has them at the start of Act 3, through the rooms of Acts 2 and 3, and what waiting with the
// moult is worth there. `knows` plays each room as he likes, `first` must moult on turn 1 if he can, `later` may not.
//
//   node games/moult/players/careful.ts play --deals 4 > rooms.jsonl
//   node games/moult/players/careful.ts read rooms.jsonl [before.jsonl]
//
// `--runs file.json [--decks 17,31]`: runs as they stood when an act began, `{ runs: [{ seed, act, run }] }`, in place of the three; `--jars 1` lets them keep their jars.
// `--from 1 --deals 2`: the second deal alone. `--tiers normal,elite`: hard fights as well. `--cases a3_loy`: these fights and no others. `--decks cord,bed`: these decks. `--deck "name=cards|relics|hard fights won"`: one more.

import { spawn } from "node:child_process";
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { GameState } from "../../../packages/core/src/index.ts";
import { actionKey, createLog, giveRelic, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { dial } from "./dial.ts";
import { PILOTS } from "./run.ts";

type Deck = { readonly cards: string; readonly relics: string; /** Hard fights won since she has the Trophy Cord. */ readonly hard: number; /** A run as it stood when each act began, in place of the rest. */ readonly runs?: Record<number, GameState["run"]> };
const DECKS: Record<string, Deck> = {
  // Round the pieces two decks stood on that won whole runs on Hard, the rest filled in, and one thought out round the Bed to Grow Strong In.
  cuirass: { cards: "crusher+,eyes+,plate+,plate+,plate,plate,cut+,cut,straps,brace+,rap+,four+,under+,slip,topple+,spall,tryon,wait", relics: "wedge,cuirass,steel,stone,gauge,peg,moss,horn,hinge,shirt", hard: 0 },
  cord: { cards: "pickin+,four+,four,crusher+,rap+,cut+,cut,cut,first+,same+,swing+,arm,nut,dead,plate,split,eyes,wait", relics: "wedge,cord,aniseed,rasp,trap,steel,peg,shirt,couple,oil", hard: 5 },
  bed: { cards: "straps,plate+,plate+,plate,plate,buckram,eyes,brace+,crusher+,four+,four,rap+,cut,spall+,twogrew,paper,isthat,swing", relics: "wedge,bed,aniseed,steel,stone,peg,blanket,moss,couple,oil", hard: 0 },
};
type Row = { readonly deck: string; readonly who: string; readonly id: string; readonly act: number; readonly tier: string; /** What `--wear` put on her. */ readonly wear: string; readonly deal: number; readonly from: number; readonly to: number; readonly turns: number; /** The turn of her first own moult, or 0. */ readonly first: number };

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };
const FROM = 60;

function fight(deck: Deck, who: string, id: string, act: number, deal: number, wear: string): Pick<Row, "from" | "to" | "turns" | "first"> {
  const cards = deck.cards.split(",").map((c) => ({ card: c.replace("+", ""), upgraded: c.endsWith("+") }));
  let state: GameState = newRun(game, { seed: seed(7000 + deal), difficulty: "hard", ...(deck.runs === undefined ? { relics: deck.relics.split(","), deck: cards } : {}) } as never);
  if (deck.runs === undefined) Object.assign(state.run, { act, hp: Math.min(FROM, state.run.maxHp) });
  else state = { ...state, run: { ...structuredClone(deck.runs[act]!), seed: state.run.seed, ...(flag("jars", "") === "" ? { favors: [] } : {}) } };
  // `--wear own,none,cord,cuirass,cord+cuirass`: each of the two put on or taken off, the Cord with two hard fights won an act.
  if (wear !== "own") {
    const run = state.run as unknown as { relics: string[]; mech: Record<string, { trophies?: number }> };
    run.relics.splice(0, run.relics.length, ...run.relics.filter((r) => r !== "cord" && r !== "cuirass"));
    for (const r of wear.split("+")) if (r !== "none") giveRelic({ game, state, log: createLog(false) }, r as never);
    if (wear.includes("cord")) run.mech[MOULT]!.trophies = 2 * (act - 1);
  }
  // `--health 2`: so much more of it, and room for it.
  state.run.maxHp += Number(flag("health", "0"));
  state.run.hp += Number(flag("health", "0"));
  const from = state.run.hp;
  if (deck.hard > 0) Object.assign((state.run.mech ??= {} as never), { [MOULT]: { ...((state.run.mech as Record<string, object>)[MOULT] ?? {}), trophies: deck.hard } });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
  const p = PILOTS[who]!();
  let turns = 1, first = 0;
  while (state.screen.screen === "encounter" && turns <= 60) {
    turns = state.screen.enc.turn;
    const o = observe(game, state), m = p.fight(game, state, o, () => 0), key = typeof m === "string" ? m : actionKey(m);
    if (first === 0 && key.startsWith("mech:moult:moult")) first = turns;
    const went = step(game, state, legalAction(game, state, key as never)!.action);
    if (!went.ok) throw new Error(key);
    state = went.state;
  }
  const lost = state.screen.screen === "encounter" || (state.screen.screen === "over" && state.screen.result === "lost");
  return { from, to: lost ? 0 : state.run.hp, turns, first };
}

if (mode === "play") {
  const taken = flag("taken", "");
  if (taken === "") {
    const dir = mkdtempSync(join(tmpdir(), "careful-"));
    const n = Number(flag("workers", "7"));
    await Promise.all(Array.from({ length: n }, () => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), "play", ...argv, "--taken", dir], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
    rmSync(dir, { recursive: true });
  } else {
    /** Whoever comes first plays it: fights are of very different length. */
    const mine = (i: number): boolean => { try { closeSync(openSync(join(taken, String(i)), "wx")); return true; } catch { return false; } };
    dial(game, flag("dial", ""));
    for (const more of flag("deck", "").split(";").filter(Boolean)) { const [name, how] = more.split("=") as [string, string], [cards, relics, hard] = how.split("|") as [string, string, string?]; DECKS[name] = { cards, relics, hard: Number(hard ?? 0) }; }
    if (flag("runs", "") !== "") {
      for (const name of Object.keys(DECKS)) delete DECKS[name];
      for (const e of (JSON.parse(readFileSync(flag("runs", ""), "utf8")) as { readonly runs: readonly { readonly seed: number; readonly act: number; readonly run: GameState["run"] }[] }).runs) { const name = String(e.seed % 100); DECKS[name] = { cards: "", relics: "", hard: 0, runs: { ...DECKS[name]?.runs, [e.act]: e.run } }; }
    }
    const decks = flag("decks", Object.keys(DECKS).join()).split(","), only = flag("cases", "");
    const cases = (Object.values(game.content.cases) as unknown as { readonly id: string; readonly act: number; readonly tier: string }[]).filter((c) => (only === "" ? c.act >= 2 && flag("tiers", "normal").split(",").includes(c.tier) : only.split(",").includes(c.id)));
    let i = 0;
    for (let deal = Number(flag("from", "0")); deal < Number(flag("deals", "4")); deal++) for (const c of cases) for (const deck of decks) for (const wear of flag("wear", "own").split(",")) for (const who of flag("who", "knows,first,later").split(",")) {
      if (!mine(i++)) continue;
      process.stdout.write(`${JSON.stringify({ deck, who, id: c.id, act: c.act, tier: c.tier, wear, deal, ...fight(DECKS[deck]!, who, c.id, c.act, deal, wear) } satisfies Row)}\n`);
    }
  }
} else {
  // What a room comes to: the health left, and a fight lost is 20 worse than none left.
  const worth = (r: Row): number => (r.to > 0 ? r.to : -20);
  const mean = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0) / Math.max(1, ns.length), pc = (n: number, of: number): string => String(Math.round((100 * n) / Math.max(1, of)));
  console.log("| rooms | deck | rooms played | lost | health a room | over by turn 1 | by turn 2 | first moult on turn 1 | rooms where waiting is better / the same / worse | waiting costs, health a room |\n|---|---|---|---|---|---|---|---|---|---|");
  for (const file of argv.filter((a) => a.endsWith(".jsonl"))) {
    const all = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row);
    const name = file.replace(/.*\/|\.jsonl$/g, "");
    for (const act of [...new Set(all.map((r) => r.act))].sort()) for (const deck of [...new Set(all.map((r) => r.deck)), "all"]) {
      const of = all.filter((r) => r.act === act && (deck === "all" || r.deck === deck)), own = of.filter((r) => r.who === "knows"), went = own.filter((r) => r.first > 0);
      const by = new Map<string, { first: number[]; later: number[] }>();
      for (const r of of) if (r.who === "first" || r.who === "later") { const k = `${r.deck}|${r.id}`, x = by.get(k) ?? { first: [], later: [] }; x[r.who].push(worth(r)); by.set(k, x); }
      const gaps = [...by.values()].filter((x) => x.first.length > 0 && x.later.length > 0).map((x) => mean(x.first) - mean(x.later));
      console.log(`| ${name}, Act ${act} | ${deck} | ${own.length} | ${pc(own.filter((r) => r.to <= 0).length, own.length)}% | ${mean(own.map((r) => r.from - r.to)).toFixed(1)} | ${pc(own.filter((r) => r.to > 0 && r.turns <= 1).length, own.length)}% | ${pc(own.filter((r) => r.to > 0 && r.turns <= 2).length, own.length)}% | ${pc(went.filter((r) => r.first === 1).length, went.length)}% | ${pc(gaps.filter((g) => g <= -2).length, gaps.length)} / ${pc(gaps.filter((g) => Math.abs(g) < 2).length, gaps.length)} / ${pc(gaps.filter((g) => g >= 2).length, gaps.length)} | ${mean(gaps).toFixed(1)} |`);
    }
  }
}

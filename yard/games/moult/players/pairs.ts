// Which two things break the game together, and how early both can be hers: the first deck with a relic and a relic, a
// relic and a card, or two cards in it, against a boss of Act 1 at full health (`relics`: two relics, `cards`: a relic and a card, `decks`: two cards). A pair stands out where the boss is dead
// turns sooner than with either half alone.
//
//   node games/moult/players/pairs.ts play --what relics,cards,decks --deals 1-1 --bosses a1_stag --procs 3 > a.jsonl
//   node games/moult/players/pairs.ts play --pairs stone+already,oil+lot --deals 6 > b.jsonl       these alone
//   ... --from at.jsonl          in the decks of runs kept by prizes.ts, one a deal, and not in the first deck
//   node games/moult/players/pairs.ts read a.jsonl b.jsonl [--most 40]

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createLog, legalAction, actionKey, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Action, CardId, CaseId, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { cards } from "../content/cards/index.ts";
import { game } from "../content/index.ts";
import { QUICK, think } from "./think.ts";

const [mode, ...argv] = process.argv.slice(2);
const flag = (name: string, or: string): string => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1]!; };

/** What only changes the road or the purse is no half of anything in a fight. */
const ROAD = new Set(["wedge", "token", "grindstone", "irons", "ticket", "creel", "funnel", "cord", "shirt"]);
const RELICS = Object.values(game.content.relics).filter((r) => r.rarity !== "boss" && !ROAD.has(r.id)).map((r) => r.id as string);
const CARDS = cards.filter((c) => c.type !== "junk" && c.rarity !== "starter").map((c) => c.id as string);
const BOSSES = ["a1_hornet", "a1_stag", "a1_wallfish"];

const kept = flag("from", "") === "" ? [] : readFileSync(flag("from", ""), "utf8").split("\n").filter(Boolean).map((l) => (JSON.parse(l) as { at: GameState }).at.run);

type Row = { readonly pair: string; readonly boss: string; readonly deal: number; readonly turns: number; readonly hp: number };

function fight(things: readonly string[], boss: string, deal: number): Row {
  let state: GameState = newRun(game, { seed: seed(deal), difficulty: "hard" });
  const run = kept.length > 0 ? kept[deal % kept.length]! : state.run;
  const had = Object.values(run.deck).filter((c) => !("favor" in game.content.cards[c.card]!)).map((c) => ({ card: c.card, upgraded: c.tier > 0 }));
  const deck = [...had, ...things.filter((t) => CARDS.includes(t)).map((card) => ({ card: card as CardId, upgraded: false }))];
  state = newRun(game, { seed: seed(deal), difficulty: "hard", deck });
  state.run.relics = [...state.run.relics, ...things.filter((t) => !CARDS.includes(t)).map((t) => t as RelicId)];
  startEncounter({ game, state, log: createLog(false) }, { caseId: boss as CaseId, soured: false, street: null });
  let turns = 1, line: Action[] = [];
  while (state.screen.screen === "encounter" && turns < 25) {
    turns = state.screen.enc.turn;
    const { legal } = observe(game, state), pending = state.screen.enc.pending !== null;
    let act = pending ? undefined : line.shift();
    if (act === undefined || !legal.some((l) => l.key === actionKey(act!))) {
      const [first, ...rest] = think(game, publicModel(game, state), QUICK);
      act = first!;
      if (!pending) line = rest;
    }
    const done = step(game, state, legalAction(game, state, actionKey(act) as never)!.action);
    if (!done.ok) throw new Error(`refused: ${actionKey(act)}`);
    state = done.state;
  }
  const over = state.screen.screen as string;
  return { pair: things.join("+"), boss, deal, turns, hp: over === "over" || over === "encounter" ? 0 : state.run.hp };
}

if (mode === "play") {
  const part = flag("part", "");
  if (part === "") {
    const n = Number(flag("procs", "3"));
    await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), "play", ...argv, "--part", `${k}/${n}`], { stdio: ["ignore", "inherit", "inherit"] }).on("close", () => ok()))));
  } else {
    const [k, n] = part.split("/").map(Number) as [number, number];
    const what = flag("what", "relics,cards").split(","), named = flag("pairs", "");
    const own = named !== "" ? named.split(",").map((p) => p.split("+")) : [
      ...(what.includes("relics") ? RELICS.flatMap((a, i) => RELICS.slice(i + 1).map((b) => [a, b])) : []),
      ...(what.includes("cards") ? RELICS.flatMap((a) => CARDS.map((b) => [a, b])) : []),
      ...(what.includes("decks") ? CARDS.flatMap((a, i) => CARDS.slice(i + 1).map((b) => [a, b])) : []),
    ];
    const alone = [...new Set(own.flat())].map((x) => [x]);
    const [from, to] = flag("deals", "1-1").split("-").map(Number) as [number, number];
    const bosses = flag("bosses", BOSSES[0]!).split(",");
    let i = 0;
    for (let deal = from; deal <= to; deal++) for (const boss of bosses) for (const things of [[], ...alone, ...own]) {
      if (i++ % n !== k) continue;
      try { process.stdout.write(`${JSON.stringify(fight(things, boss, deal))}\n`); } catch (e) { process.stderr.write(`${things.join("+")}: ${(e as Error).message}\n`); }
    }
  }
} else {
  const rows = argv.filter((a) => a.endsWith(".jsonl")).flatMap((f) => readFileSync(f, "utf8").split("\n").flatMap((l) => { try { return [JSON.parse(l) as Row]; } catch { return []; } }));
  const by = new Map<string, Row[]>();
  for (const r of rows) by.set(r.pair, [...(by.get(r.pair) ?? []), r]);
  const mean = (p: string, f: (r: Row) => number): number => { const rs = by.get(p) ?? []; return rs.reduce((a, r) => a + f(r), 0) / Math.max(1, rs.length); };
  /** Turns to a dead boss; one that killed her counts as 14. */
  const slow = (r: Row): number => (r.hp > 0 ? r.turns : 14);
  console.log(`alone: nothing ${mean("", slow).toFixed(1)} turns, ${mean("", (r) => r.hp).toFixed(0)} health`);
  const list = [...by.keys()].filter((p) => p.includes("+")).map((p) => {
    const [a, b] = p.split("+") as [string, string];
    const t = mean(p, slow), best = Math.min(mean(a, slow), mean(b, slow));
    return { p, n: by.get(p)!.length, t, hp: mean(p, (r) => r.hp), a: mean(a, slow), b: mean(b, slow), more: best - t };
  }).sort((x, y) => x.t - y.t).slice(0, Number(flag("most", "40")));
  console.log("pair\tfights\tturns\thealth\tfirst alone\tsecond alone\tsooner than the better");
  for (const x of list) console.log([x.p, x.n, x.t.toFixed(1), x.hp.toFixed(0), x.a.toFixed(1), x.b.toFixed(1), x.more.toFixed(1)].join("\t"));
}

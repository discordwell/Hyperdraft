// Does the one line matter? Dull players, each with one lazy answer to "do I climb out now?", go through the same fights
// as one that looks a turn ahead and may moult as it likes. All of them play the rest of the turn as well as it does.
//
//   node games/moult/players/dull.ts [--samples 24] [--workers 8] [--act 1] [--fights a1_stag] [--decks start,shell]
//
// For each deck and fight it prints how often each player won and the health it had left; `into`: of the moults the
// looking player made, how many were on a turn a blow was coming.

import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { CardId, Game, GameState, Mechanic, RelicId } from "../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { TUNING, viewOf } from "../mechanics/moult.ts";

const DECKS: Readonly<Record<string, string>> = {
  start: "",
  shell: "brace brace claw",
  arms: "arm arm makedo holding",
  quick: "split spall eyes",
  butter: "slip slip breath teneral",
  suits: "stand topple eat",
  plain: "joint flurry sweep",
};
const PLANS = ["looks", "never", "always", "quiet", "full"] as const;
type Plan = (typeof PLANS)[number];

const argv = process.argv.slice(2);
const flag = (name: string): string | null => { const i = argv.indexOf(`--${name}`); return i < 0 ? null : argv[i + 1]!; };
const samples = Number(flag("samples") ?? 24), workers = Number(flag("workers") ?? 8), act = Number(flag("act") ?? 1);
const decks = (flag("decks") ?? Object.keys(DECKS).join(",")).split(",");
const plans = (flag("plans")?.split(",") as Plan[] | undefined) ?? PLANS;

// The dials: --set per=4,holds=30 for the rule's own numbers; --hp 1.4 and --hits 1.2 for the foes' health and blows; --from 50 for hers.
for (const pair of (flag("set") ?? "").split(",").filter(Boolean)) { const [k, v] = pair.split("="); (TUNING as Record<string, number>)[k!] = Number(v); }
const hpBy = Number(flag("hp") ?? 1), hitsBy = Number(flag("hits") ?? 1), from = Number(flag("from") ?? 70);
type Loose = { [k: string]: any };
for (const e of Object.values(game.content.enemies) as Loose[]) {
  e["hardBaseHp"] = Math.round(e["hardBaseHp"] * hpBy);
  for (const a of e["pattern"].actions) for (const op of a.effect) if (op.op === "attack" && typeof op.amount === "number") op.amount = Math.round(op.amount * hitsBy);
}

/** The game with the moult out of a player's own hands. */
const noMoult: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...game.rules.mechanics.defining, acts: { ...game.rules.mechanics.defining.acts!, menu: () => [] } } as Mechanic } } };

function start(deck: string, sample: number): GameState {
  const cards = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  for (const w of (DECKS[deck] ?? deck).split(" ").filter(Boolean)) cards.push({ card: w.replace("+", "") as CardId, upgraded: w.endsWith("+") });
  return newRun(game, { seed: seed(4000 + sample), difficulty: "hard", relics: ["wedge" as RelicId], deck: cards });
}

type Row = { readonly deck: string; readonly fight: string; readonly plan: Plan; readonly hp: number; readonly turns: number; readonly moults: number; readonly into: number };

function play(deck: string, fight: string, plan: Plan, sample: number): Row {
  let state = start(deck, sample);
  state.run.hp = from;
  state.run.act = act as GameState["run"]["act"];
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  const g = plan === "looks" ? game : noMoult;
  const bot = makeBot(g, parseFlags(["--bot", "t2"]).spec);
  let moults = 0, into = 0, turns = 0;
  for (let guard = 0; state.screen.screen === "encounter" && guard < 900; guard++) {
    const obs = observe(game, state);
    const enc = obs.screen.view === "encounter" ? obs.screen : null;
    turns = enc?.turn ?? turns;
    const v = enc === null ? null : viewOf(enc);
    const act = obs.legal.find((l) => l.action.t === "mech");
    let key: string | null = null;
    if (act !== undefined && v !== null) {
      if (plan === "always" && v.shell >= 5) key = act.key;
      if (plan === "quiet" && v.shell >= 5 && (enc?.incoming.total ?? 0) === 0) key = act.key;
    }
    if (plan === "full" && v !== null && v.shell < v.holds) key = obs.legal.find((l) => l.action.t === "play" && ["plate", "brace", "claw"].includes(obs.run.deck.find((c) => c.uid === (l.action as { card: number }).card as never)?.card ?? ""))?.key ?? null;
    key ??= bot.decide(observe(g, state), publicModel(g, state)).key;
    const chosen = legalAction(game, state, key)!.action;
    if (chosen.t === "mech") {
      moults++;
      if ((enc?.incoming.total ?? 0) > 0) into++;
    }
    const next = step(game, state, chosen);
    if (!next.ok) throw new Error(`${deck} ${fight} ${plan}: ${key}`);
    state = next.state;
  }
  return { deck, fight, plan, hp: Math.max(0, state.run.hp), turns, moults, into };
}

const fights = flag("fights")?.split(",") ?? Object.values(game.content.cases).filter((c) => c.act === act).map((c) => c.id as string);
const part = flag("shard");
if (part !== null) {
  const [k, n] = part.split("/").map(Number);
  let i = 0;
  for (const deck of decks) for (const fight of fights) for (const plan of plans) for (let s = 1; s <= samples; s++) if (i++ % n! === k) process.stdout.write(`${JSON.stringify(play(deck, fight, plan, s))}\n`);
} else {
  const rows = (await Promise.all(Array.from({ length: workers }, (_, k) => new Promise<Row[]>((ok, no) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv, "--shard", `${k}/${workers}`], { stdio: ["ignore", "pipe", "inherit"] });
    let said = "";
    child.stdout.on("data", (x) => (said += x));
    child.on("close", (code) => (code === 0 ? ok(said.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row)) : no(new Error(`worker ${k} stopped`))));
  })))).flat();
  const of = (f: (r: Row) => boolean): string => {
    const x = rows.filter(f);
    const won = x.filter((r) => r.hp > 0);
    return x.length === 0 ? "" : `${Math.round((100 * won.length) / x.length)}% ${Math.round(x.reduce((n, r) => n + r.hp, 0) / x.length)}`.padStart(8);
  };
  console.log(`${"".padEnd(22)}${plans.map((p) => p.padStart(9)).join("")}   turns moults into`);
  const line = (name: string, f: (r: Row) => boolean): void => {
    const mine = rows.filter((r) => f(r) && r.plan === "looks");
    const m = mine.reduce((n, r) => n + r.moults, 0);
    console.log(`${name.padEnd(22)}${plans.map((p) => of((r) => f(r) && r.plan === p).padStart(9)).join("")}   ${(mine.reduce((n, r) => n + r.turns, 0) / Math.max(1, mine.length)).toFixed(1).padStart(5)} ${(m / Math.max(1, mine.length)).toFixed(1).padStart(5)} ${m === 0 ? "" : `${Math.round((100 * mine.reduce((n, r) => n + r.into, 0)) / m)}%`}`);
  };
  for (const fight of fights) line(fight, (r) => r.fight === fight);
  for (const deck of decks) line(`deck ${deck}`, (r) => r.deck === deck);
  line("all", () => true);
}

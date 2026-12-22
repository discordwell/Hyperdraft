// An act's fights, each played by the act's fixed decks (act-builds.ts) on the same seeds. Prints, for each fight and deck,
// the share won, the health it cost, the turns it took, the share over by the end of turns 1 to 4, and the pulls of the
// lever: so a foe's numbers are read against what good decks can answer, before and after a change.
//
//   node games/last-train/players/act-fights.ts --set act2|act3 [--builds firebox,...] [--fights a2_repo,...] [--seeds 24] [--from 0]
//        [--bot t2|c3|quick] [--threads 7] [--regular] [--foes hp=80,hits=75,grow=0] [--with 'enemies.coyote.hardBaseHp=90'] [--out rows.jsonl]
//
// - The player: `t2` searches the turn; `quick` is it with a narrow search; `c3` also plays the next four turns out for its
//   four best lines, ten times as slow. On the same 45 fights of Act 2 `t2` and `c3` read each deck's cost within 2.
// - --foes plays every foe at a share, in hundredths, of its health, of each hit and of the Strength its moves give it (the
//   Company Town's models aside), so what a fight's cost comes from shows. --with puts one content value (JSON) in place of the game's.
// - A fight lost costs the health the deck came with. Rows go to --out, one a fight.

import { appendFileSync } from "node:fs";
import { cpus } from "node:os";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Amount, Game, Json, Op } from "../../../packages/core/src/index.ts";
import { C3_DEFAULTS, EncounterSearchBot, defaultsFor, makeBot, mix, mixString } from "../../../packages/sim/src/index.ts";
import { EAR_TAG } from "../content/words.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { applySets, loadPack } from "./forks.ts";
import { ACT_SETS } from "./act-builds.ts";
import { fightStart, playFight } from "./record.ts";

type Unit = { readonly set: string; readonly build: string; readonly fight: FightKey; readonly nth: number };
type Row = Unit & { readonly won: boolean; readonly lost: number; readonly turns: number; readonly capped: boolean; readonly wide: number; readonly highballs: number };

const { values: o } = parseArgs({
  args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv,
  options: {
    set: { type: "string", default: "act2" }, builds: { type: "string" }, fights: { type: "string" }, seeds: { type: "string", default: "24" }, from: { type: "string", default: "0" },
    bot: { type: "string", default: "t2" }, threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) }, regular: { type: "boolean", default: false }, foes: { type: "string", default: "" }, with: { type: "string", multiple: true, default: [] }, out: { type: "string" },
  },
});

/** A build's deck: "ash_hopper+" is the upgraded card. */
const entry = (k: string): { card: ReturnType<typeof card>; tier: number } => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 });

/** The foes at a share of their health (`hp`), of each hit (`hits`) and of the Strength a move gives them (`grow`), in hundredths: which of the three a fight's cost comes from. */
function scaled(game: Game, how: string): Game {
  if (how === "") return game;
  const by = { hp: 100, hits: 100, grow: 100, ...Object.fromEntries(how.split(",").map((x) => [x.split("=")[0]!, Number(x.split("=")[1])])) };
  const share = (n: number, pct: number): number => Math.round((n * pct) / 100);
  const less = (n: Amount): Amount => (typeof n === "number" ? share(n, by.grow) : { ...n, base: share(n.base, by.grow), per: by.grow === 0 ? 0 : n.per });
  const effect = (ops: readonly Op[]): Op[] => ops.map((x) => (x.op === "attack" ? { ...x, amount: share(x.amount as number, by.hits) } : x.op === "applyStatus" ? { ...x, stacks: less(x.stacks) } : x) as Op);
  const enemies = Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, {
    ...e, hp: share(e.hp, by.hp), hardBaseHp: share(e.hardBaseHp ?? e.hp, by.hp),
    pattern: { ...e.pattern, actions: e.pattern.actions.map((a) => ({ ...a, effect: effect(a.effect), ...(a.hardEffect === undefined ? {} : { hardEffect: effect(a.hardEffect) }) })) },
  }]));
  return { ...game, content: { ...game.content, enemies: enemies as unknown as Game["content"]["enemies"] } };
}

/** The player that plays the next four turns out six times for each of its four best lines: the expert's at a boss, here in every fight. */
function ahead(game: Game): EncounterSearchBot {
  const d = defaultsFor(game);
  return new EncounterSearchBot(game, d, { ...C3_DEFAULTS(d.t2), width: 4, rollouts: 6, horizon: 4 });
}

async function play(units: readonly Unit[], tell: (r: Row) => void): Promise<void> {
  const sets = Object.fromEntries(o.with.map((w): [string, Json] => [w.slice(0, w.indexOf("=")), JSON.parse(w.slice(w.indexOf("=") + 1)) as Json]));
  const game = scaled(applySets(await loadPack(), sets, "--with"), o.foes);
  const bot = o.bot === "c3" ? ahead(game) : makeBot(game, o.bot === "t2" ? { bot: "t2" } : { bot: "t2", t2: { beam: 5, maxNodes: 30, chanceSamples: 1 } });
  for (const u of units) {
    const set = ACT_SETS[u.set]!;
    const b = set.builds[u.build]!;
    const deck = [...b.deck.map(entry), ...(o.regular ? [] : [{ card: EAR_TAG.id, tier: 0 }])];
    const start = fightStart(game, {
      caseId: fight(u.fight), deck, hp: set.hp, maxHp: 80, flatcars: b.flatcars, relics: (b.fittings ?? []).map((f: FittingKey) => fitting(f)),
      seed: mix(mixString(u.fight), u.nth) >>> 0, difficulty: o.regular ? "regular" : "hard",
    });
    const { record: r } = playFight({ game, bot }, start, { tag: u.set, deck: u.build, player: o.bot, seed: u.nth }, { probe: false });
    const levers = r.turns.map((t) => t.lever);
    tell({ ...u, won: r.won, lost: set.hp - Math.max(0, r.hpEnd), turns: r.turns.length, capped: r.capped, wide: levers.filter((l) => l === "wide").length, highballs: levers.filter((l) => l === "highball").length });
  }
}

if (isMainThread) {
  const set = ACT_SETS[o.set];
  if (set === undefined) throw new Error(`no set ${o.set}: ${Object.keys(ACT_SETS).join(", ")}`);
  const builds = o.builds?.split(",") ?? Object.keys(set.builds);
  const fights = (o.fights?.split(",") as FightKey[] | undefined) ?? set.fights;
  const units = Array.from({ length: Number(o.seeds) }, (_, i) => i + Number(o.from)).flatMap((nth) => fights.flatMap((f) => builds.map((build): Unit => ({ set: o.set, build, fight: f, nth }))));
  const rows: Row[] = [];
  const next = units[Symbol.iterator]();
  const t0 = performance.now();
  await Promise.all(
    Array.from({ length: Math.min(units.length, Number(o.threads)) }, () => new Promise<void>((done, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
      const give = (): void => {
        const n = next.next();
        w.postMessage(n.done === true ? null : n.value);
      };
      w.on("message", (r: Row | "ready") => {
        if (r !== "ready") {
          rows.push(r);
          if (o.out !== undefined) appendFileSync(o.out, `${JSON.stringify(r)}\n`);
        }
        give();
      });
      w.on("error", fail);
      w.on("exit", () => done());
    })),
  );
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const by = (n: number, xs: readonly Row[]): string => String(Math.round(100 * mean(xs.map((r) => (r.won && r.turns <= n ? 1 : 0))))).padStart(4);
  for (const f of [...fights, ...(fights.length > 1 ? ["all"] : [])]) {
    console.log(`\n${f}${" ".repeat(Math.max(1, 22 - f.length))}won%  hp lost  turns | over by turn 1   2   3   4 | highballs wide (a fight)`);
    for (const b of builds) {
      const xs = rows.filter((r) => r.build === b && (f === "all" || r.fight === f));
      const n1 = (g: (r: Row) => number): string => mean(xs.map(g)).toFixed(1);
      console.log(`  ${b.padEnd(20)}${String(Math.round(100 * mean(xs.map((r) => (r.won ? 1 : 0))))).padStart(4)}  ${n1((r) => r.lost).padStart(7)}  ${n1((r) => r.turns).padStart(5)} |            ${by(1, xs)}${by(2, xs)}${by(3, xs)}${by(4, xs)} | ${n1((r) => r.highballs).padStart(6)} ${n1((r) => r.wide).padStart(6)}`);
    }
  }
  console.log(`\n${rows.length} fights, ${o.seeds} seeds, ${o.regular ? "Regular" : "Hard"}, ${o.bot}, ${Math.round((performance.now() - t0) / 1000)} s${o.foes === "" ? "" : `, foes at ${o.foes}`}${o.with.length === 0 ? "" : `, with ${o.with.join(" ; ")}`}`);
} else {
  parentPort!.on("message", (u: Unit | null) => {
    if (u === null) parentPort!.close();
    else void play([u], (r) => parentPort!.postMessage(r));
  });
  parentPort!.postMessage("ready");
}

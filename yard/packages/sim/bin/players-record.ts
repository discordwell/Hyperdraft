// Reads a batch of model players' runs into the record the newcomer is
// calibrated to (src/players.ts PlayerRun): every fight's HP, turns and plays,
// off-duty days, leads followed, each card reward with its offer and the pick,
// and each Fence visit. A log can only be replayed on the build it was played
// on (rule changes move every roll), so the replay runs on that build's own
// engine, loaded from `--root`:
//
//   git archive <the batch's FROZEN commit> yard/packages | tar -x -C DIR
//   (link each package's node_modules/@yard/<pkg> to ../../../<pkg>)
//   node packages/sim/bin/players-record.ts --root DIR/yard --runs playtests/pilot-1 --out packages/sim/players/pilot-1.json
//
// The game's content is loaded from that tree at the path this tree's manifest names (`--game`, default
// four-dollars).
//
// Every line's state hash is checked against the log, so the record is the
// game the players played. `--discount a,b` marks runs that do not count
// (pilot-1: codex-1, tier2-pilot-1.md "Process").

import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { gameArg, readManifest } from "../../core/node/manifest.ts";
import type { BoardPick, CardPick, FenceVisit, PlayedFight, PlayerRun } from "../src/players.ts";
import { visitCards } from "../src/players.ts";

/** The batch's build is another commit's engine, loaded at run time, so its values are untyped here. */
type Any = any;

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const root = flag("--root");
const runsDir = flag("--runs");
const out = flag("--out");
const discount = new Set((flag("--discount") ?? "").split(",").filter((s) => s !== ""));
if (root === undefined || runsDir === undefined || out === undefined) {
  console.error("usage: players-record.ts --root <yard tree at the batch's build> --runs <batch dir> --out <file> [--discount run,run]");
  process.exit(2);
}

const load = async (pkg: string): Promise<Any> => import(pathToFileURL(join(root, "packages", pkg, "src", "index.ts")).href);
const core = await load("core");
const manifest = readManifest(gameArg(argv));
// The tree's yard folder is `root`; the manifest's paths start at the repository's root, one above it.
const game = (await import(pathToFileURL(join(root, "..", manifest.pack.module)).href))[manifest.pack.export];
if (game === undefined) throw new Error(`${join(root, "..", manifest.pack.module)} has no export ${manifest.pack.export}`);
const players = await load("players");

/** Every event in a step's log, blocks flattened. */
function flatten(entries: readonly Any[], out: Any[] = []): Any[] {
  for (const x of entries) {
    if ("block" in x) flatten(x.children, out);
    else out.push(x);
  }
  return out;
}

type Counts = { plays: number; spent: number; habits: number; drinks: number; kills: Record<string, number> };

const deckOf = (run: Any): [string, boolean][] => Object.values(run.deck).map((c: Any) => [c.card, c.upgraded] as [string, boolean]);

function record(dir: string, name: string): PlayerRun {
  const meta = players.readMeta(dir);
  const lines = players.readLog(dir);
  const fights: PlayedFight[] = [];
  const picks: CardPick[] = [];
  const fence: FenceVisit[] = [];
  const board: BoardPick[] = [];
  const offDuty = { rest: 0, study: 0, fence: 0 };
  let follows = 0;
  let bossHp: number | null = null;
  let open: { f: Omit<PlayedFight, "hpEnd" | "result" | "turns" | "play">; play: Counts } | null = null;
  let lastTier: string | null = null;
  let visit: FenceVisit | null = null;
  const uidDef = new Map<string, string>();
  const startEncounter = (caseId: string, day: number, hp: number) => {
    const tier = game.content.cases[caseId].tier;
    open = { f: { case: caseId, tier, day, hpStart: hp }, play: { plays: 0, spent: 0, habits: 0, drinks: 0, kills: {} } };
    if (tier === "boss" && bossHp === null) bossHp = hp;
  };
  // The run's first encounter starts in newRun.
  const first = core.newRun(game, { seed: core.seed(meta.seed), difficulty: meta.difficulty, coldOpen: meta.coldOpen });
  if (first.screen.screen === "encounter") startEncounter(first.screen.enc.caseId, first.run.day, first.run.hp);
  const final = players.replay(game, meta, lines, {
    visit: ({ line, before, after, events }: Any) => {
      // The engine takes more than it lists (any answer to a scry): asked for by its key where the build can.
      const action = (core.legalAction?.(game, before, line.key) ?? core.legalActions(game, before).find((a: Any) => a.key === line.key)).action;
      const s = before.screen;
      if (action.t === "offDuty") offDuty[action.what as "rest" | "study" | "fence"]++;
      if (s.screen === "board") {
        // The board as the player's screen showed it (its observation), and the actions it offered.
        const obs = core.observe(game, before);
        const legal = core.legalActions(game, before);
        const options = legal.map((l: Any) => l.action);
        board.push({
          day: before.run.day, hp: before.run.hp, maxHp: before.run.maxHp, gold: before.run.gold, deck: deckOf(before.run), relics: [...before.run.relics],
          offDutyLeft: obs.screen.offDutyLeft, leads: obs.screen.leads.map((l: Any) => ({ lead: l.lead, hints: l.hints, lastDay: l.lastDay, soured: l.soured, redPencil: l.redPencil })),
          options, pick: legal.findIndex((l: Any) => l.key === line.key),
        });
      }
      if (action.t === "follow") follows++;
      if (s.screen === "reward" && s.queue[0]?.choice === "card" && (action.t === "takeCard" || action.t === "skipCard")) {
        const options = s.queue[0].options.map((o: Any) => [o.card, o.upgraded] as [string, boolean]);
        picks.push({ day: before.run.day, hp: before.run.hp, after: lastTier, deck: deckOf(before.run), options, pick: action.t === "skipCard" ? null : options.findIndex(([c]: [string]) => c === action.card) });
      }
      if (s.screen === "fence") {
        if (visit === null) {
          visit = { day: before.run.day, gold: before.run.gold, cards: visitCards(s.stock, (c: Any) => c.offer.upgraded), relics: s.stock.relics.map((r: Any) => [r.relic, r.price]), removalPrice: s.stock.removalPrice, bought: [], removed: [] };
          fence.push(visit);
        }
        if (action.t === "buyCard") visit.bought.push(action.card);
        if (action.t === "buyRelic") visit.bought.push(action.relic);
        if (action.t === "tradeCard") visit.bought.push(action.card);
        if (action.t === "removeCard" || action.t === "tradeCard") visit.removed.push(before.run.deck[action.t === "tradeCard" ? action.give : action.card].card);
      } else visit = null;
      if (action.t === "play" && open !== null) {
        const o = open as NonNullable<typeof open>;
        const def = game.content.cards[before.run.deck[action.card].card];
        o.play.plays++;
        if (def.type === "habit") o.play.habits++;
        if (def.archetype === "drink") o.play.drinks++;
      }
      // HP as each event leaves it: a fight ends at the HP before the case's heal (rule 96), and one that starts inside a step (a Rest's day ending at the boss) starts at the HP it met.
      let hp = before.run.hp;
      for (const e of flatten(events)) {
        if (e.e === "hp" && e.unit.unit === "player") hp = e.after;
        if (e.e === "arrived") uidDef.set(e.enemy, e.def);
        if (e.e === "encounterStarted") startEncounter(e.case, after.run.day, hp);
        if (open === null) continue;
        const o = open as NonNullable<typeof open>;
        if (e.e === "spent") o.play.spent += e.cards.length;
        if (e.e === "defeated" && e.how === "killed") {
          // An enemy of the run's first fight arrived in newRun, so it is read off the board the step began on.
          const def = uidDef.get(e.enemy) ?? before.screen.enc?.enemies.find((x: Any) => x.uid === e.enemy)?.enemy ?? "?";
          if (o.play.kills[def] === undefined) o.play.kills[def] = before.screen.enc?.turn ?? 0;
        }
        if (e.e === "encounterEnded") {
          const hpEnd = e.result === "loss" ? 0 : hp;
          fights.push({ ...o.f, hpEnd, result: e.result === "victory" ? "won" : "lost", turns: e.turn, play: o.play });
          lastTier = o.f.tier;
          open = null;
        }
      }
    },
  });
  const result = final.screen.screen === "over" ? final.screen.result : "unfinished";
  if (result !== "won" && result !== "lost") throw new Error(`${name}: the run did not end (${result})`);
  return { run: name, seed: meta.seed, counted: !discount.has(name), result, fights, offDuty, follows, bossHp, picks, fence, board };
}

const runs: PlayerRun[] = [];
for (const name of readdirSync(runsDir).sort()) {
  const dir = join(runsDir, name);
  if (!existsSync(join(dir, "log.jsonl"))) continue;
  runs.push(record(dir, name));
  const r = runs[runs.length - 1]!;
  console.log(`${name} seed ${r.seed} ${r.result}${r.counted ? "" : " (not counted)"}: ${r.fights.length} fights, ${r.picks.length} card rewards, ${r.fence.length} Fence visits`);
}
const commit = existsSync(join(runsDir, "FROZEN")) ? readFileSync(join(runsDir, "FROZEN"), "utf8").split("\n")[0]!.replace(/^commit /, "") : null;
writeFileSync(out, JSON.stringify({ version: 1, batch: runsDir.replace(/\/$/, "").split("/").pop(), build: commit, runs }, null, 1) + "\n");
console.log(`wrote ${out}`);

// The one-tuning check (2026-12-08): replays the owner's run log action by action on whatever game this tree has (no
// hash check), until an action is not legal, and prints each fight it got through: HP in and out, turns, the biggest
// turn's damage (enemy HP lost in one player turn), and where and why the replay stopped. Run it on the parent commit
// (extra loose, a variant there) and on the one tuning, and compare.
//
//   node notes/one-tuning-check-lab/owner-replay.ts RUNLOG.jsonl [--tuning NAME] [--json OUT]
//
// --tuning plays the log under that named tuning (the parent's extra-loose); without it, the game as written.
import { readFileSync, writeFileSync } from "node:fs";
import { noir } from "../../packages/content-noir/src/index.ts";
import * as core from "../../packages/core/src/index.ts";
import type { GameState } from "../../packages/core/src/index.ts";
import { readRunLog, setupOf } from "../../packages/protocol/src/index.ts";

const argv = process.argv.slice(2);
const opt = (name: string): string | null => {
  const i = argv.indexOf(name);
  return i < 0 ? null : argv[i + 1]!;
};
const file = argv.find((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1]!.startsWith("--")))!;
const tuning = opt("--tuning");
const log = readRunLog(readFileSync(file, "utf8")).log;
const withNamed = (core as unknown as { withNamedTuning?: (g: core.Game, n: string) => core.Game }).withNamedTuning;
const game = tuning === null ? noir : withNamed!(noir, tuning);
const { tuning: _t, ...setup } = log.header.setup as typeof log.header.setup & { tuning?: string };
let state: GameState = core.newRun(game, setupOf(tuning === null ? setup : { ...setup, tuning }));

type Fight = { case: string; tier: string; act: number; day: number; hpIn: number; hpOut: number; turns: number; won: boolean; biggest: number; dealt: number; firstAction: number };
const fights: Fight[] = [];
let cur: (Fight & { hp: Map<number, number>; turnDealt: number }) | null = null;
const picks: { n: number; key: string; act: number; day: number }[] = [];
let stop: { n: number; key: string; reason: string; act: number; day: number; screen: string; detail: Record<string, unknown> } | null = null;

const enemyHp = (s: GameState): Map<number, number> => {
  const m = new Map<number, number>();
  if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) m.set(e.uid as unknown as number, e.hp);
  return m;
};

for (const entry of log.actions) {
  const legal = core.legalAction(game, state, entry.key);
  const where = { act: state.run.act, day: state.run.day, screen: state.screen.screen };
  if (legal === null) {
    const detail: Record<string, unknown> = {};
    if (state.screen.screen === "encounter") {
      const enc = state.screen.enc;
      detail.case = enc.caseId;
      detail.turn = enc.turn;
      detail.hp = state.run.hp;
      detail.enemies = enc.enemies.map((e) => `${e.enemy} ${e.hp}/${e.maxHp}`);
      detail.hand = enc.piles.hand.map((u) => {
        const c = state.run.deck[u as keyof typeof state.run.deck] as { card: string; upgraded: boolean } | undefined;
        return c === undefined ? String(u) : `${String(u)}:${c.card}${c.upgraded ? "+" : ""}`;
      });
      detail.energy = enc.player.energy;
    }
    if (state.screen.screen === "reward") detail.reward = (state.screen as unknown as { now?: unknown }).now ?? state.screen;
    detail.legal = core.legalActions(game, state).map((l) => l.key).slice(0, 40);
    stop = { n: entry.n, key: entry.key, reason: "not legal", ...where, detail };
    break;
  }
  const before = state;
  const r = core.step(game, state, legal.action, { events: false });
  if (!r.ok) {
    stop = { n: entry.n, key: entry.key, reason: `rejected: ${r.rejected.reason}`, ...where, detail: {} };
    break;
  }
  state = r.state;
  if (before.screen.screen !== "encounter" && state.screen.screen === "encounter") {
    const enc = state.screen.enc;
    cur = { case: enc.caseId, tier: enc.tier, act: state.run.act, day: state.run.day, hpIn: before.run.hp, hpOut: 0, turns: 0, won: false, biggest: 0, dealt: 0, firstAction: entry.n, hp: enemyHp(state), turnDealt: 0 };
  } else if (cur !== null && before.screen.screen === "encounter") {
    const now = enemyHp(state);
    for (const [uid, hp] of cur.hp) cur.turnDealt += Math.max(0, hp - (now.get(uid) ?? 0));
    cur.hp = now;
    const turnOver = state.screen.screen !== "encounter" || state.screen.enc.turn !== before.screen.enc.turn;
    if (turnOver) {
      cur.biggest = Math.max(cur.biggest, cur.turnDealt);
      cur.dealt += cur.turnDealt;
      cur.turnDealt = 0;
    }
    if (state.screen.screen !== "encounter") {
      cur.turns = before.screen.enc.turn;
      cur.won = state.screen.screen !== "over" || state.screen.result === "won";
      cur.hpOut = state.run.hp;
      const { hp: _h, turnDealt: _d, ...f } = cur;
      fights.push(f);
      cur = null;
    }
  }
  if (/^(takeCard|skip|upgrade|follow|buy|remove|rest|study|fence|takeRelic)/.test(entry.key)) picks.push({ n: entry.n, key: entry.key, ...where });
}

const out = { file, tuning, actions: log.actions.length, replayed: stop === null ? log.actions.length : stop.n - 1, final: { act: state.run.act, day: state.run.day, hp: state.run.hp, screen: state.screen.screen }, stop, fights, picks };
for (const f of fights) console.log(`${f.act}.${f.day} ${f.case} (${f.tier}) turns ${f.turns} HP ${f.hpIn}->${f.hpOut} biggest ${f.biggest} dealt ${f.dealt}${f.won ? "" : " LOST"}`);
console.log(`replayed ${out.replayed} of ${out.actions} actions; ${stop === null ? "the whole log" : `stopped at action ${stop.n} (${stop.key}, ${stop.reason}) at ${stop.act}.${stop.day} on ${stop.screen}: ${JSON.stringify(stop.detail)}`}`);
const json = opt("--json");
if (json !== null) writeFileSync(json, JSON.stringify(out, null, 1));

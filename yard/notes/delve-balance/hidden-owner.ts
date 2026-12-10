// The owner's recorded runs of delve, read for the dark (notes/delve-balance/hidden.md):
//
//   node notes/delve-balance/hidden-owner.ts <run log files> --out <file.json>
//
// From yard/. Each run is replayed key by key as the delve client's engine steps it (client/engine.tsx: a lay and a lift
// stage the row, the Work is the pack's end of the turn with the row's payload, every other key is the pack's own), and
// every state hash the log carries is checked, so a replay that drifts is refused. At each Work the commit is recorded
// (hidden-lib.ts); on each card reward, what was offered and what was taken; on each step, what he looked at.

import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import type { GameState, Profile } from "../../packages/core/src/index.ts";
import { gameForRun, legalAction, newRun, observe, seed, step } from "../../packages/core/src/index.ts";
import { stateHash } from "../../packages/protocol/src/runlog/hash.ts";
import { game } from "../../games/delve/content/index.ts";
import { payloadOf } from "../../games/delve/mechanics/course/row.ts";
import type { Laid } from "../../games/delve/mechanics/types.ts";
import type { Commit } from "./hidden-lib.ts";
import { commitRecord, courseData, holdsLight } from "./hidden-lib.ts";

type Offer = { readonly at: number; readonly act: number; readonly offered: readonly string[]; readonly taken: string | null };
type OwnerRun = {
  readonly file: string;
  readonly runId: string;
  readonly seed: number;
  readonly difficulty: string;
  readonly result: string;
  readonly hashChecked: number;
  readonly commits: readonly (Commit & { readonly n: number; readonly looks: readonly string[]; readonly ms: number | null })[];
  readonly offers: readonly Offer[];
  /** Every look at a light card's tip, and at the dark's words, over the run. */
  readonly looks: Readonly<Record<string, number>>;
  readonly fights: readonly { readonly caseId: string; readonly hpStart: number; readonly hpEnd: number; readonly won: boolean | null }[];
};

const { values, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: "string" } } });

const played = (s: GameState) => gameForRun(game, s.run);
const withCard = (row: readonly Laid[], laid: Laid): Laid[] => [...row, laid].sort((a, b) => a.at - b.at);
const LAY = /^lay:([1-9][0-9]*)@(0|[1-9][0-9]*)$/;
const LIFT = /^lift:([1-9][0-9]*)$/;

function readRun(file: string): OwnerRun {
  const lines = readFileSync(file, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => JSON.parse(l) as Record<string, unknown>);
  const head = lines.find((l) => l["t"] === "head") as { runId: string; setup: { seed: number; difficulty: "regular" | "hard"; tuning?: string; profile?: Partial<Profile> }; start: string; game: string };
  if (head.game !== "delve") throw new Error(`${file} is a run of ${head.game}`);
  const end = lines.find((l) => l["t"] === "end") as { summary?: { result?: string } } | undefined;
  const p = head.setup.profile ?? {};
  const profile: Profile = { runsPlayed: typeof p.runsPlayed === "number" ? p.runsPlayed : 0, coldOpensSeen: Array.isArray(p.coldOpensSeen) ? p.coldOpensSeen : [] };
  let inner = newRun(game, { seed: seed(head.setup.seed >>> 0), difficulty: head.setup.difficulty, profile, ...(head.setup.tuning === undefined ? {} : { tuning: head.setup.tuning }) });
  let row: Laid[] = [];
  if (stateHash({ inner, row }) !== head.start) throw new Error(`${file}: this build starts the run in another state`);
  let checked = 1;
  const commits: OwnerRun["commits"][number][] = [];
  const offers: Offer[] = [];
  const looks: Record<string, number> = {};
  const fights: { caseId: string; hpStart: number; hpEnd: number; won: boolean | null }[] = [];
  const fightOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.caseId : null);
  // Every run of delve opens in a fight (Wolves at the Fold): no step opens it.
  let open: { caseId: string; hpStart: number } | null = fightOf(inner) === null ? null : { caseId: fightOf(inner)!, hpStart: inner.run.hp };
  for (const l of lines) {
    if (l["t"] !== "act") continue;
    const key = l["key"] as string;
    const n = l["n"] as number;
    const look = (l["look"] as string[] | undefined) ?? [];
    for (const x of look) if (/Lampstone|Light the Room|Pail of Daylight|dark|Dark|glare|Glare|unread|Unread|intent/i.test(x)) looks[x] = (looks[x] ?? 0) + 1;
    const g = played(inner);
    const before = inner;
    const lay = LAY.exec(key);
    const lift = LIFT.exec(key);
    if (lay !== null) row = withCard(row, { uid: Number(lay[1]), at: Number(lay[2]) });
    else if (lift !== null) row = row.filter((x) => x.uid !== Number(lift[1]));
    else if (key === "work") {
      const payload = payloadOf(row);
      const rec = commitRecord(g, inner, payload);
      const ms = typeof l["ms"] === "number" ? Math.max(0, (l["ms"] as number) - ((l["wait"] as number | undefined) ?? 0)) : null;
      commits.push({ ...rec, n, looks: look, ms });
      const r = step(g, inner, { t: "endTurn", payload });
      if (!r.ok) throw new Error(`${file}: the Work at ${n} was refused`);
      inner = r.state;
      row = [];
    } else {
      const o = observe(g, inner);
      if (o.screen.view === "reward") {
        const offered = o.legal.filter((x) => x.action.t === "takeCard").map((x) => (x.action as { card: string }).card);
        const a = legalAction(g, inner, key);
        if (offered.length > 0 && (a?.action.t === "takeCard" || a?.action.t === "skipCard")) {
          offers.push({ at: n, act: inner.run.act, offered, taken: a?.action.t === "takeCard" ? (a.action as { card: string }).card : null });
        }
      }
      const a = legalAction(g, inner, key);
      if (a === null) throw new Error(`${file}: ${key} at ${n} is not legal`);
      const r = step(g, inner, a.action);
      if (!r.ok) throw new Error(`${file}: ${key} at ${n} was refused`);
      inner = r.state;
      row = [];
    }
    const h = l["hash"];
    if (typeof h === "string") {
      if (stateHash({ inner, row }) !== h) throw new Error(`${file}: the state after ${n} (${key}) differs from the one recorded`);
      checked++;
    }
    // Fights opened and closed.
    const was = fightOf(before);
    const now = fightOf(inner);
    if (was === null && now !== null) open = { caseId: now, hpStart: inner.run.hp };
    if (open !== null && (now === null || inner.screen.screen !== "encounter" || (inner.screen.enc.outcome !== null))) {
      if (now === null || inner.screen.screen !== "encounter" || inner.screen.enc.outcome !== null) {
        const won = inner.screen.screen === "encounter" ? inner.screen.enc.outcome === "victory" : inner.run.hp > 0;
        fights.push({ caseId: open.caseId, hpStart: open.hpStart, hpEnd: inner.run.hp, won });
        open = null;
      }
    }
  }
  if (open !== null) fights.push({ caseId: open.caseId, hpStart: open.hpStart, hpEnd: inner.run.hp, won: null });
  const endHash = (lines.find((l) => l["t"] === "end") as { hash?: string } | undefined)?.hash;
  if (endHash !== undefined) {
    if (stateHash({ inner, row }) !== endHash) throw new Error(`${file}: the final state differs from the one recorded`);
    checked++;
  }
  return { file, runId: head.runId, seed: head.setup.seed, difficulty: head.setup.difficulty, result: end?.summary?.result ?? "unfinished", hashChecked: checked, commits, offers, looks, fights };
}

const runs = positionals.map(readRun);
for (const r of runs) {
  const lightOffers = r.offers.filter((o) => o.offered.some((c) => holdsLight(courseData(game, c)) || c === "delve_pail"));
  console.log(`${r.runId} ${r.result}: ${r.commits.length} Works, ${r.hashChecked} hashes checked, ${r.offers.length} card rewards (${lightOffers.length} offered a light or a pail)`);
}
if (values.out !== undefined) writeFileSync(values.out, JSON.stringify(runs, null, 1));

// Runs to try the cards of the day with (2026-12-24, asked for so), on Hard, with a small pack that holds them. Each is one of
// the shell's starts (`Engine.starts`), as a boss's is: it counts in no row of wins and is written nowhere, and the run she
// has under way stays as it was.
//   - `?start=where-it-lies`: the eight that go by where they lie, as she would find them on the first morning.
//   - `?start=what-a-block-holds`: the four that leave something on a block, past the first choice of cards. With ten cards
//     they all come in the first two hands.
//   - `?start=laid-on-things`: the three that lie on something that stands, and One Last Job, with what they are laid on
//     and what counts it, past the first choice of cards.
//   - `?start=new-ones`: the six that came into the pool last (Is That All? to See You Downstairs), all in the first two hands, in
//     Act 3 against the Miner, Hound and Mender.
//   - `?start=one-last-job`: One Last Job, a Cairn of level 2, a second Cairn and Drive Home in the first hand, against the
//     Adder.

import type { ActNo, CaseId, EncounterState, GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, cardId, legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { IDS as ACT_ONE } from "../content/act1/index.ts";
import { act3FightId } from "../content/act3/fights.ts";
import { game } from "../content/index.ts";
import type { Came } from "./boss-start.ts";
import { cardOf, standsBefore } from "./boss-start.ts";
import type { DelveState } from "./shape.tsx";

const WHERE_IT_LIES = ["digin", "counterweight", "drawedge", "counting", "foot", "kit", "hurdle", "weakspot", "pick", "pick", "hammer", "mattock", "chisel", "brace", "brace", "wall", "cairn"];
const WHAT_A_BLOCK_HOLDS = ["mark", "drillline", "flaws", "freezethaw", "pick", "hammer", "hatchet", "featherplug", "brace", "brace"];
const LAID_ON_THINGS = ["heaped", "capstone", "anvil", "lastjob", "cairn", "drive", "pick", "pick", "mattock", "brace", "brace"];
/** As Act 3 deals its cards, at levels 3 and 4: the six at the lower. All sixteen come in the first two hands, on its longer row. */
const NEW_ONES: Came = {
  cards: ["isthatall++", "putback++", "bridge++", "runaway++", "bone++", "downstairs++", "wall+++", "hurdle++", "pick+++", "pick+++", "hammer+++", "mattock+++", "cairn++", "chisel++", "brace++", "brace++"],
  keepsakes: ["hobnails"],
  kit: [],
  fought: [],
  gold: 100,
  health: 65,
};
/**
 * Eight cards, so that One Last Job and Drive Home are in hand again once the two Cairns stand. Drive Home is at level 1: at 2
 * it takes 104 of the Adder's 119 health behind the two Cairns alone, and One Last Job has nothing left to show.
 */
const ONE_LAST_JOB: Came = {
  cards: ["lastjob", "cairn+", "cairn", "drive", "pick+", "mattock+", "wall+", "brace+"],
  keepsakes: ["hobnails"],
  kit: [],
  fought: [],
  gold: 60,
  health: 70,
};

const withPack = (pack: readonly string[], n: number): GameState =>
  newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck: pack.map((k) => ({ card: cardId(`delve_${k}`), upgraded: false })), relics: [], flags: [] });

function pastFirst(s: GameState): GameState {
  const r = step(game, s, { t: "skipCard" });
  if (!r.ok) throw new Error(`the first choice is not passed: ${JSON.stringify(r.rejected)}`);
  return r.state;
}

/** In the fight itself, from the stop before it; null while something else there comes first. */
function inTo(s: GameState, fight: CaseId): { readonly state: GameState; readonly enc: EncounterState } | null {
  for (const { action } of legalActions(game, s)) {
    if (action.t !== "travel") continue;
    const r = step(game, s, action);
    if (r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.caseId === fight) return { state: r.state, enc: r.state.screen.enc };
  }
  return null;
}

/** This fight with this pack and these cards in the first hand, by the first seed that has both of those `n` leads to: not every map holds every fight. */
function withFirst(n: number, name: string, act: ActNo, fight: CaseId, d: Came, first: readonly string[]): DelveState {
  const want = first.map(cardOf);
  for (let i = 0; i < 1000; i++) {
    const before = standsBefore(n + i * 7919, name, act, fight, d), at = before && inTo(before.inner, fight);
    if (at === null) continue;
    const hand = at.enc.piles.hand.map((h) => at.state.run.deck[h.uid]!);
    if (want.every((w) => hand.some((c) => c.card === w.id && c.tier === w.tier))) return { inner: at.state, row: [] };
  }
  throw new Error(`no seed from ${n} opens ${name}`);
}

export const TRY_STARTS: Readonly<Record<string, (n: number) => DelveState>> = {
  "where-it-lies": (n) => ({ inner: withPack(WHERE_IT_LIES, n), row: [] }),
  "what-a-block-holds": (n) => ({ inner: pastFirst(withPack(WHAT_A_BLOCK_HOLDS, n)), row: [] }),
  "laid-on-things": (n) => ({ inner: pastFirst(withPack(LAID_ON_THINGS, n)), row: [] }),
  "new-ones": (n) => withFirst(n, "new-ones", 3, act3FightId(301), NEW_ONES, []),
  "one-last-job": (n) => withFirst(n, "one-last-job", 1, ACT_ONE.adder, ONE_LAST_JOB, ["lastjob", "cairn+", "cairn", "drive"]),
};

// The game a page reads, and the set-ups the frames and tests stand on (A4 r1, the integrator, 2026-12-19): the pack
// holds the three acts (content/fights.ts joins them), so a page reads the pack under its run's tuning, and a state is
// moved to the start of Act 2 or 3 as the core starts an act (`atAct`) for a page that needs no act before it played.
// This file stands where G2's three-act fixture stood (fixtures.ts, gone with A4's acts in the pack).

import type { ActNo, CaseId, Difficulty, EnemyId, Game, GameState, Profile, RelicId, RunSetup } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, actKeepsKit, adjusted, createLog, economyValue, gameForRun, newRun, seed, startDay, startKit } from "../../../packages/core/src/index.ts";
import { ACT_TWO, RUTH_HELD } from "../content/act2/index.ts";
import { actTwoThingId } from "../content/act2/things.ts";
import { ACT_THREE, GATES, SCP_3125_FIGHTS, RISEN } from "../content/act3/index.ts";
import { actThreeThingId } from "../content/act3/things.ts";
import { DRAWN } from "../content/act3/ways.ts";
import { HARD, LOOSE } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { GateWay } from "../mechanics/types.ts";
import { GATE_WAYS } from "../mechanics/types.ts";
import { videoFlags } from "./video-wish.ts";

export { RUTH_HELD };

/**
 * The later acts' bosses a frame asks for by name: the Director's room, the front gate and SCP-3125's two fights after it
 * (`last`, the first and the second), and the bosses' things.
 */
export const BOSSES_LATER: {
  readonly cases: { readonly director: CaseId; readonly gate: CaseId; /** The front gate's case for each way the Doorman fights there, `gate` the first (2026-12-24). */ readonly gates: Readonly<Record<GateWay, CaseId>>; readonly last: readonly [CaseId, CaseId] };
  readonly enemies: { readonly director: EnemyId; readonly doorman: EnemyId; readonly unlocked: EnemyId; readonly scp3125: EnemyId; readonly terminal: EnemyId; readonly portal: EnemyId; readonly spider: EnemyId };
} = {
  cases: { director: ACT_TWO.act.boss.fallback, gate: ACT_THREE.act.boss.fallback, gates: GATES, last: [SCP_3125_FIGHTS[0].id, SCP_3125_FIGHTS[1].id] },
  enemies: { director: actTwoThingId("director"), doorman: actThreeThingId("gate_one"), unlocked: actThreeThingId("gate_two"), scp3125: actThreeThingId("scp_3125"), terminal: actThreeThingId("terminal"), portal: actThreeThingId("portal"), spider: actThreeThingId("spider") },
};

/** Whether this is the Doorman's second form, whichever way he comes back (content/act3/ways.ts). */
export const isRisen = (enemy: string): boolean => Object.values(RISEN).some((x) => x === enemy);

/**
 * The game a state is observed and stepped against: the pack under the run's tuning (core `gameForRun`, one Game object
 * for each tuning). The engine (engine.tsx) and the frames (facts.tsx) read every state's game here.
 */
export function gameOf(s: Pick<GameState, "run">): Game {
  return gameUnder(s.run.tuning);
}

/** The pack under a tuning (absent: the game's default). */
const gameUnder = (tuning: string | undefined): Game => gameForRun(game, tuning === undefined ? {} : { tuning });

/** The same game for a page, read off an observation's run (its tuning). Null (no run): the pack. */
export function gameAt(o: { readonly run: { readonly tuning?: string | { readonly name: string } | null } } | null): Game {
  if (o === null) return game;
  const t = o.run.tuning;
  // An observation names its run's tuning as an object (core `RunView.tuning`); a state's run by its name.
  return gameUnder(t === undefined || t === null ? undefined : typeof t === "string" ? t : t.name);
}

/**
 * How many cards Read makes better in this run: the pack's, with what the trophies held change (Reading Glasses: one
 * more), as the engine counts it (core `economyValue`, which reads only the run's trophies). Regression (beast-wiki,
 * 2026-12-20): the Rest room's choice and the plan's tooltip said the pack's number with Reading Glasses held.
 */
export function studyCount(o: { readonly run: { readonly tuning?: string | { readonly name: string } | null; readonly relics: readonly { readonly relic: RelicId }[] } }): number {
  const g = gameAt(o);
  return adjusted(g, { relics: o.run.relics.map((r) => r.relic) } as unknown as GameState["run"], "studyUpgrades", g.content.economy.studyUpgrades);
}

/** Whether Ruth is held now (story 6.4): the run is in Act 2 and holds `RUTH_HELD`, set as its middle room closes. */
export function ruthHeld(o: { readonly run: { readonly act: number; readonly flags: readonly string[] } } | null): boolean {
  return o !== null && o.run.act === 2 && o.run.flags.includes(RUTH_HELD);
}

/** The ways the Doorman does not come yet stand under every other in the pile a run's last fight is dealt from. */
const NOT_YET = Object.fromEntries(GATE_WAYS.filter((w) => !DRAWN.includes(w)).map((w) => [BOSSES_LATER.cases.gates[w], Number.MAX_SAFE_INTEGER]));
type Setup = { readonly seed: number; readonly difficulty: Difficulty; readonly variant: string | null };
/** What a new run of a player's starts from, in the core's words. */
export const runOf = (setup: Setup, profile: Profile): RunSetup => ({
  seed: seed(setup.seed >>> 0),
  difficulty: setup.difficulty,
  profile: { ...profile, met: { ...profile.met, ...NOT_YET } },
  ...(setup.variant === null ? {} : { tuning: setup.variant }),
  ...videoFlags(profile),
});

/** A new run of the pack (the engine's, with a fresh profile); the same setup gives the same state. */
export const packRun = (setup: Setup): GameState => newRun(game, runOf(setup, NEW_PROFILE));

/** Has an act of a run end on this boss, whatever it was dealt. */
export function endsOn(run: GameState["run"], act: ActNo, boss: CaseId): void {
  const deal = run.deal ?? { places: {}, last: [] };
  Object.assign(run, { deal: { ...deal, places: { ...deal.places, [act]: { ...deal.places[act], boss } } } });
}

/** Has the Doorman fight a run's last fight this way. */
export const comesBy = (run: GameState["run"], way: GateWay): void => endsOn(run, ACT_THREE.act.act, BOSSES_LATER.cases.gates[way]);

/** The Hard rooms of the acts before `act`, in act order: those `atAct`'s `walked` counts from. */
const hardBefore = (act: ActNo): CaseId[] => HARD.filter((c) => game.content.cases[c]!.act < act);

/**
 * `s` moved to the start of `act` as the core starts an act, with no seam told: the act's plan made from the run's seed
 * (core `makeMap`), its day 1, its first row open; health, deck, prize money, trophies and flags kept. For a page of Act
 * 2 or 3 that no frame needs the acts before it played for. `walked`: Hard rooms walked past in the acts before, the
 * first `walked` of them in order, whose things then wait at the front gate (their flags set). `way`: how the Doorman
 * fights there, whatever the run was dealt; Act 2 ends on O5 as well, unless `endsOn` says another after this.
 *
 * The act starts as core's `endDay` starts the next act, less the seam and its heal (core run/days.ts): the act's own
 * counts reset, a card that lasts an act gone, and day 1 started, whose row scenes then show and whose one stop (the
 * cold open) is gone straight on to.
 */
export function atAct(s: GameState, act: 2 | 3, walked = 0, way: GateWay = "queue"): GameState {
  const before = hardBefore(act);
  if (!Number.isInteger(walked) || walked < 0 || walked > before.length) throw new Error(`acts.ts: Act ${act} has 0 to ${before.length} Hard rooms behind it, not ${walked}`);
  const g = gameOf(s);
  const def = g.content.acts.find((a) => a.act === act)!;
  const out = structuredClone(s);
  const run = out.run;
  for (const c of before.slice(0, walked)) if (!run.flags.includes(LOOSE[c]!)) run.flags.push(LOOSE[c]!);
  comesBy(run, way);
  endsOn(run, 2, BOSSES_LATER.cases.director);
  run.act = act;
  run.day = 1;
  delete run.map;
  run.leads = [];
  run.offDutyLeft = economyValue(g, run, "offDutyPerAct");
  run.actLog = { followed: 0, lastOffDuty: 0 };
  run.fenceVisits = 0;
  for (const card of Object.values(run.deck)) if (card.lifetime === "act") delete run.deck[card.uid];
  out.screen = { screen: "board" };
  const sim = { game: g, state: out, log: createLog(false) };
  if (actKeepsKit(g, run)) startKit(sim, def);
  startDay(sim);
  return out;
}

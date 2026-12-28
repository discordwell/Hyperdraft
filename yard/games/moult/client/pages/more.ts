// What the pages tell that the engine leaves out of what it says of a run, read from the run itself: the jars on the
// dealer's shelf, the sold ones and those she cannot buy too, each in its place (core lists only what can be done); what
// the road has left waiting; what the run adds up to, and how its last fight ended.

import type { EnemyId, GameState, Observation, RunState } from "../../../../packages/core/src/index.ts";
import { favorsOf, gameForRun } from "../../../../packages/core/src/index.ts";
import type { Engine } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { LEFT } from "../../content/story.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import type { CameAt, Owed, Told } from "../../mechanics/road.ts";
import type { Kind } from "../../mechanics/shells.ts";
import { holdsIn, kindOf, swellsBy } from "../../mechanics/shells.ts";
import type { As, Tally } from "../../mechanics/tally.ts";
import { tallyOf } from "../../mechanics/tally.ts";
import type { JarOnShelf } from "../../mechanics/things.ts";
import { ONCE, jarShelf } from "../../mechanics/things.ts";
import type { Model, Shape } from "../engine.tsx";
import { waits } from "../stage/scene.ts";
import { SAME } from "../stage/told.ts";
import { CUTS, TRADES } from "./times.ts";

type Jar = JarOnShelf & { readonly sold: boolean };
/** The fight a run ended in: its name, the turn it was, who it is fought against, whether she let him go, and who took the last of her health with what, how hard it landed and how much of it her Shell stopped; who stood there as she died, that one first; and whether she wore any Shell. */
export type Last = { readonly fight: string; readonly turn: number; readonly went: boolean; readonly foes: readonly string[]; readonly by: { readonly foe: string; readonly name: string; readonly move: string | null; readonly blow: { readonly n: number; readonly shell: number } | null } | null; readonly stood: readonly { readonly foe: string; /** How many of its kind stood before it. */ readonly kin: number; /** As which of its pictures it stood (stage/scene.ts `waits`); "" at rest. */ readonly pose: string }[]; /** Whoever killed her where that blow was its last, too: it lies there. */ readonly fell: { readonly foe: string; readonly kin: number } | null; readonly worn: boolean };
export type Paid = { readonly gold: number; readonly jars: readonly string[]; /** The health a won fight gave back. */ readonly healed: number; /** What her shell holds more for good (the Wallfish's). */ readonly swelled: number };
export type More = {
  readonly jars: readonly Jar[];
  /** None in a fight: there they are on her already. */
  readonly owed: readonly Owed[];
  /** Null for a run begun before the rules kept one: nobody knows then, and the page leaves its numbers out. */
  readonly tally: Tally | null;
  readonly last: Last | null;
  /** What the fight at this stop paid beside its choice, while the choice is on the page: pearls, the jars left in its litter, by id, and health. */
  readonly paid: Paid | null;
  /** The last fight, by its id, while the page after it is open: it stands on the same ground. */
  readonly fought: string | null;
  /** What her shell holds, where that is another number from fight to fight (the Wallfish's). */
  readonly holds: number | null;
};
const NOTHING: More = { jars: [], owed: [], tally: null, last: null, paid: null, fought: null, holds: null };

export const moreOf = (o: Observation | null): More => (o as { readonly more?: More } | null)?.more ?? NOTHING;

/** The run as it came to the stall, with no jar of it sold. */
const unsold = (run: RunState): RunState => ({ ...run, mech: { ...run.mech, [MOULT]: { ...(run.mech?.[MOULT] as object | undefined), sold: [] } } });

function stocked(run: RunState): readonly Jar[] {
  const g = gameForRun(game, run);
  const left = new Map(jarShelf(g, run).map((j) => [j.id, j]));
  return jarShelf(g, unsold(run)).map((j) => ({ ...(left.get(j.id) ?? { ...j, key: null, not: null }), sold: !left.has(j.id) }));
}

function poseOf(foe: string, as: As | undefined): string {
  const pose = as === undefined ? "" : waits({ enemy: foe as EnemyId, block: as.block, intent: as.move === null ? null : { action: as.move }, traits: as.signs });
  return pose === SAME ? "" : pose;
}

function lastOf(run: RunState): Last | null {
  const at = run.lastEncounter;
  const fight = at === null ? undefined : game.content.cases[at.case];
  if (at === null || fight === undefined) return null;
  const by = at.result === "victory" ? undefined : tallyOf(run)?.by;
  const foe = by === undefined ? undefined : game.content.enemies[by.foe as never];
  const { stood: left, kin = [], as = [] } = tallyOf(run) ?? {}, killer = by === undefined || foe === undefined ? null : { foe: by.foe, kin: by.kin ?? 0 };
  const stood = at.result === "victory" ? [] : (left?.map((f, i) => ({ foe: f, kin: kin[i] ?? 0, pose: poseOf(f, as[i]) })) ?? (killer === null ? [] : [{ ...killer, pose: "" }])), struck = stood.findIndex((x) => x.foe === killer?.foe && x.kin === killer.kin);
  return {
    fight: fight.name, turn: at.turns, went: run.flags.includes(LEFT.alive), foes: fight.enemies.map((e) => e.enemy as string),
    stood: struck < 0 ? stood : [stood[struck]!, ...stood.filter((_, i) => i !== struck)], fell: struck < 0 ? killer : null, worn: (((run.mech?.[MOULT] ?? {}) as { readonly wore?: number }).wore ?? 0) > 0,
    by: by === undefined || foe === undefined ? null : { foe: by.foe, name: foe.name, move: by.move === null ? null : (foe.pattern.actions.find((a) => a.id === by.move)?.name ?? null), blow: by.blow ?? null },
  };
}

const inShell = (run: RunState): Kind => kindOf(gameForRun(game, run));
function paidBy(run: RunState): Paid | null {
  const had = tallyOf(run)?.had;
  return had === undefined || had.stop !== (run.map?.at ?? null) ? null : { gold: run.gold - had.gold, jars: favorsOf(run).slice(had.jars), healed: Math.max(0, run.hp - (had.hp ?? run.hp)), swelled: run.lastEncounter === null ? 0 : swellsBy(inShell(run), game.content.cases[run.lastEncounter.case]!.tier) };
}

/** With Everything Must Go her cards cost nothing, and say so wherever one is seen: core prints what a card costs in anybody's hand. */
const free = <T>(seen: T): T =>
  (Array.isArray(seen) ? seen.map(free) : seen === null || typeof seen !== "object" ? seen : Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, k === "cost" && typeof v === "number" && "text" in seen ? 0 : free(v)]))) as T;

export const withMore = (inner: Engine<Shape>): Engine<Shape> => ({
  ...inner,
  observe: (state: GameState) => {
    const { run, screen: { screen } } = state;
    const more: More = {
      jars: screen === "fence" ? stocked(run) : [],
      owed: screen === "encounter" ? [] : (((run.mech?.[MOULT] ?? {}) as { readonly owed?: readonly Owed[] }).owed ?? []),
      tally: tallyOf(run),
      last: screen === "over" ? lastOf(run) : null,
      paid: screen === "reward" ? paidBy(run) : null,
      fought: screen === "reward" ? (run.lastEncounter?.case ?? null) : null,
      holds: inShell(run).swells === null ? null : holdsIn(inShell(run), run),
    };
    const seen = inner.observe(state);
    return { ...(run.relics.includes(ONCE) ? free(seen) : seen), more } as Observation;
  },
});

/** The deck is open to take a card out of, and there is one to be had for the pearls she has. */
export function takesOut(m: Model): boolean {
  const o = m.shown ?? m.obs, f = o?.screen;
  return m.taking && f?.view === "fence" && !f.removalUsed && o!.run.gold >= f.removalPrice;
}

/** Whether this, of what an answer at an event does, is a card that is cut out of her deck. */
export const isCut = (x: Told, paid: boolean): boolean => x.card !== undefined && (x.glyph === "remove" || (paid && game.content.cards[x.card.id]?.type !== "junk"));
/** How long what an answer takes, or what it gives, is on its way. */
export const sideMs = (t: Partial<Pick<CameAt, "pays" | "gets">>, side: "pays" | "gets"): number => ((t[side]?.length ?? 0) === 0 ? 0 : t[side]!.some((x) => isCut(x, side === "pays")) ? CUTS.cut + CUTS.falls : TRADES[side]);

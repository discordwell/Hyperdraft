// A door to each boss: `?start=NAME` ("royce", "vault") opens the morning of an act's last day on Hard, with what a run
// brings there (brought.ts), and the office's door goes to him. One for every case of a boss the acts list, so a new boss
// has his with no line here. For whoever tries one: nothing on the page leads to it, and it is nobody's run, never saved
// or counted (shared/app/store.ts `openStart`). The owner, 2026-12-24: each boss can be opened by a door of his own.

import type { ActNo, BossDef, CaseDef, CaseId, Game, GameState, RunState } from "@yard/core";
import { SCHEMA, bossCase, bossesOf, cardId, caseDef, caseId, casesOfBoss, cloneState, contentHash, createLog, enemyId, favorId, flagId, initialRun, relicId, seed, startDay } from "@yard/core";
import type { Opens, Store } from "../shared/app/store.ts";
import { BROUGHT } from "./brought.ts";

/** `cases`: the forms one case is played in (the Ashworth House, by its kit): what the run brings says which. */
export type BossDoor = { readonly name: string; readonly act: ActNo; readonly boss: BossDef; readonly cases: readonly CaseId[] };

/** The doors whose case's last word does not say which it is. */
const SAID: Readonly<Record<string, string>> = { election_night: "election", sluice_gate_nine: "sluice", pruitt_against_the_ashworth_trust: "court" };
const nameOf = (c: CaseDef): string => SAID[c.id] ?? c.name.toLowerCase().split(/[^a-z0-9]+/).at(-1)!;

export function bossDoors(game: Game): readonly BossDoor[] {
  return game.content.acts.flatMap((act) =>
    bossesOf(act).flatMap((boss) => {
      const cases = [...new Set(casesOfBoss(boss))].map((id) => caseDef(game.content, id));
      return [...new Set(cases.map(nameOf))].map((name) => ({ name, act: act.act, boss, cases: cases.filter((c) => nameOf(c) === name).map((c) => c.id) }));
    }),
  );
}

const words = (s: string | undefined): readonly string[] => (s === undefined ? [] : s.split(" "));

/** The run on the eve of the door's case: `of` says which of the act's three it is, and is its seed. */
function runTo(game: Game, door: BossDoor, of: number): RunState {
  const all = BROUGHT[door.act];
  if (all === undefined) throw new Error(`no run is kept for act ${door.act}`);
  const b = all[of % all.length]!;
  const closed = words(b.closed).map(caseId);
  const start = initialRun(game, {
    seed: seed(of),
    difficulty: "hard",
    coldOpen: closed[0]!,
    deck: words(b.cards).map((c) => ({ card: cardId(c.replace("+", "")), upgraded: c.endsWith("+"), tier: c.endsWith("+") ? 1 : 0 })),
    relics: words(b.relics).map(relicId),
    flags: words(b.flags).map(flagId),
    hp: b.hp,
    gold: b.gold,
  });
  const places = start.deal?.places ?? {};
  const run: RunState = {
    ...start,
    deal: { last: [], ...start.deal, places: { ...places, [door.act]: { ...places[door.act], boss: door.boss.fallback } } },
    act: door.act,
    day: game.content.economy.daysPerAct,
    maxHp: b.maxHp,
    closed,
    offDutyLeft: 0,
    favors: words(b.favors).map(favorId),
    ...(b.sent === undefined ? {} : { sent: { act: door.act, enemy: enemyId(b.sent) } }),
    ...(b.worn === undefined ? {} : { worn: b.worn }),
    ...(b.byFists === undefined ? {} : { byFists: b.byFists }),
    ...(b.kit === undefined ? {} : { kit: b.kit.map((p) => ({ ...p, from: caseId(p.from) })) }),
  };
  if (!door.cases.includes(bossCase(game, run))) {
    // The flags that send a run to this one of the boss's cases, and none that send it to another.
    const asks = (v: BossDef["variants"][number]) => v.when.flatMap((c) => (c.cond === "flag" && c.set ? [c.flag] : []));
    const mine = door.boss.variants.find((v) => door.cases.includes(v.case));
    const others = new Set(door.boss.variants.flatMap(asks));
    run.flags = [...run.flags.filter((f) => !others.has(f)), ...(mine === undefined ? [] : asks(mine))];
  }
  return run;
}

/** The boss's day begun by the engine, as after the night before it. */
export function openDoor(game: Game, door: BossDoor, of: number): Opens {
  const from: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run: runTo(game, door, of), screen: { screen: "board" } };
  const state = cloneState(from);
  const log = createLog(true);
  startDay({ game, state, log });
  return { from, state, events: log.take() };
}

/** Opens the door of this name on the page; false for a name that is none of theirs. */
export function openAt(store: Store, name: string): boolean {
  const game = store.pageGame;
  const door = bossDoors(game).find((d) => d.name === name);
  if (door === undefined) return false;
  store.openStart({ name, open: (of) => openDoor(game, door, of) });
  return true;
}

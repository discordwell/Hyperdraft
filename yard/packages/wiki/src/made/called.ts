// Who else a fight can bring: those that come in only once the room is clear, as something in it fills, on Hard, or for a
// run that has done something, and that a fight nobody plays (turns.ts) does not show in its eight turns.

import type { CaseDef, EnemyId, EnemySlot, Game } from "@yard/core";
import { capitalize, caseEffects, caseSteps, enemiesOfCase, opsIn, orList } from "@yard/core";
import { slotOnly } from "../cases.ts";
import type { WikiOwn } from "../own.ts";

/** A foe that comes in, what brings it, and whether only Hard has it. */
export type Called = { readonly foe: EnemyId; readonly when: string; readonly onHard: boolean };

const quoted = (names: readonly string[]): string => orList(names.map((n) => `“${n}”`));

/**
 * Everybody the pack sends into this fight, each kind once, beside `there`: the ones a run played shows by itself. More of a
 * kind that stands there already are told too, if nothing but an empty room or Hard brings them (`onHard`: whom Hard's own run showed).
 * `nextLot`: when the game says a later lot comes, if not once the room is clear (own.ts).
 */
export function calledIn(game: Game, f: CaseDef, there: ReadonlySet<string>, onHard: ReadonlySet<string>, nextLot: WikiOwn["nextLot"] = () => null): readonly Called[] {
  const out = new Map<EnemyId, Called>();
  const add = (foe: EnemyId, when: string, { hard = false, more = false } = {}): void => { if ((more || !there.has(foe)) && !out.has(foe) && game.content.enemies[foe] !== undefined) out.set(foe, { foe, when, onHard: hard }); };
  const only = (slot: EnemySlot, when: string | null): string => capitalize([slotOnly(game, slot), when].filter((x) => x !== null).join(", ")) || "Now and then";
  const calls = caseSteps(f).filter((s) => opsIn(s.onFill).some((op) => op.op === "call")).map((s) => s.name);
  const [regular, hard] = (["regular", "hard"] as const).map((on) => nextLot(f.id, on) ?? "once nobody else is standing") as [string, string];
  const soon = calls.length === 0 ? "" : `, or when ${quoted(calls)} fills`, cleared = `${regular}${hard === regular ? "" : `, on Hard ${hard}`}${soon}`;
  const at = (turn: CaseDef["waves"][number]["turn"], next = cleared): string => (turn === null ? next : `on turn ${typeof turn === "number" ? turn : turn.join(" or ")}`);
  /** How many of one kind come together, where that is more than one. */
  const many = (slots: readonly EnemySlot[], foe: EnemyId): string => ((n) => (n > 1 ? `: ${n} of them` : ""))(slots.filter((s) => s.enemy === foe).length);
  for (const slot of f.enemies) add(slot.enemy, `${only(slot, null)}${many(f.enemies, slot.enemy)}`);
  for (const w of f.waves) for (const slot of w.enemies) add(slot.enemy, `${only(slot, at(w.turn))}${many(w.enemies, slot.enemy)}`, { more: w.turn === null });
  for (const w of f.hardWaves ?? []) for (const slot of w.enemies) add(slot.enemy, `Only on Hard, ${w.hardFromTheStart === true ? "from the start" : at(w.turn, `${hard}${soon}`)}${many(w.enemies, slot.enemy)}`, { hard: true, more: !onHard.has(slot.enemy) });
  const brings = (effect: Parameters<typeof opsIn>[0]): readonly EnemyId[] => opsIn(effect).flatMap((op) => (op.op === "summon" ? [op.enemy] : []));
  for (const [i, b] of f.beats.entries()) {
    const before = f.beats[i - 1]?.steps.map((s) => `“${s.name}”`) ?? [];
    for (const id of brings(b.onOpen ?? [])) add(id, before.length > 2 ? `When the ${before.length} steps before are done` : `When ${before.join(" and ")} ${before.length === 1 ? "is" : "are"} done`);
    for (const s of b.steps) for (const id of brings(s.onFill)) add(id, `When “${s.name}” fills`);
  }
  for (const id of brings(f.rival?.result ?? [])) add(id, `When all ${f.rival!.meter} boxes of “${f.rival!.name}” are full`);
  for (const id of caseEffects(f).flatMap(brings)) add(id, "Later in the fight");
  for (const id of enemiesOfCase(game.content, f)) add(id, "When somebody here calls for it");
  return [...out.values()];
}

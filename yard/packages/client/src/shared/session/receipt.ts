// The last case receipt (SPEC §7.3): what closing a case paid, read from the
// step's `encounterEnd` block. Saved in the envelope, so a reload on the
// reward screen still shows it.

import type { EncounterWay, EventBlock, LogEntry, Observation, RelicId } from "@yard/core";

export type CaseReceipt = {
  readonly caseName: string;
  /** How the case ended: every step filled ("cracked"), or everyone beaten with a step left ("passed", rule 181); never when. */
  readonly way: EncounterWay;
  /** HP healed by the case's rewards, and HP after. Zero heal at full HP. */
  readonly heal: number;
  readonly hpAfter: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly relics: readonly RelicId[];
};

function find(entries: readonly LogEntry[], kind: EventBlock["block"]): EventBlock | null {
  for (const x of entries) {
    if (!("block" in x)) continue;
    if (x.block === kind) return x;
    const inner = find(x.children, kind);
    if (inner !== null) return inner;
  }
  return null;
}

function* walk(entries: readonly LogEntry[]): Generator<LogEntry> {
  for (const x of entries) {
    yield x;
    if ("block" in x) yield* walk(x.children);
  }
}

/** The receipt of a step that closed a case with a victory, or null. */
export function receiptOf(events: readonly EventBlock[], before: Observation, after: Observation): CaseReceipt | null {
  const end = find(events, "encounterEnd");
  if (end === null) return null;
  let way: EncounterWay = "cracked";
  let victory = false;
  let heal = 0;
  let gold = 0;
  const relics: RelicId[] = [];
  for (const x of walk(end.children)) {
    if ("block" in x) continue;
    if (x.e === "encounterEnded") {
      way = x.way ?? "cracked";
      victory = x.result === "victory";
    } else if (x.e === "hp" && x.unit.unit === "player" && x.cause === "heal") heal += x.delta;
    else if (x.e === "gold" && x.delta > 0) gold += x.delta;
    else if (x.e === "relic") relics.push(x.relic);
  }
  if (!victory) return null;
  const caseName = before.screen.view === "encounter" ? before.screen.case.name : end.label;
  return { caseName, way, heal, hpAfter: after.run.hp, maxHp: after.run.maxHp, gold, relics };
}

// The last case receipt (SPEC §7.3): what closing a case paid, read from the
// step's `encounterEnd` block. Saved in the envelope, so a reload on the
// reward screen still shows it.

import type { EncounterWay, EventBlock, FindDef, KitPiece, LogEntry, Observation, PartView, RelicId } from "@yard/core";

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
  /**
   * The optional step, when it filled, and what it paid (story v3 10.3), as its band showed it. Absent in a receipt saved
   * before it was kept. Regression (Her Mark 4a's look, finding 9): the step's pay showed during the fight only, so
   * Learn the marks' card came as a second offer with nothing to say why, and the night wire's 15 gold never showed.
   */
  readonly optional?: { readonly name: string; readonly parts: readonly PartView[] };
  /**
   * The case's find (rules 190, 191; Her Mark 4c, K4): the piece it put in the kit and the one that went out for it, or
   * the find the kit did not take and the gold paid for it (counted apart from `gold`). Absent for a case with none.
   */
  readonly find?: { readonly took: KitPiece; readonly replaced: KitPiece | null } | { readonly refused: FindDef; readonly gold: number };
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
  let found: CaseReceipt["find"];
  // A refused find's gold follows it as its own gold event (rule 190): it is the find's, not the case's.
  let refusedGold = false;
  for (const x of walk(end.children)) {
    if ("block" in x) continue;
    if (x.e === "encounterEnded") {
      way = x.way ?? "cracked";
      victory = x.result === "victory";
    } else if (x.e === "hp" && x.unit.unit === "player" && x.cause === "heal") heal += x.delta;
    else if (x.e === "gold" && x.delta > 0) {
      if (refusedGold && found !== undefined && "refused" in found) {
        found = { refused: found.refused, gold: x.delta };
        refusedGold = false;
      } else gold += x.delta;
    } else if (x.e === "relic") relics.push(x.relic);
    else if (x.e === "piece") found = { took: x.piece, replaced: x.replaced };
    else if (x.e === "pieceRefused") {
      found = { refused: x.find, gold: 0 };
      refusedGold = true;
    }
  }
  if (!victory) return null;
  const caseName = before.screen.view === "encounter" ? before.screen.case.name : end.label;
  // Filled on an earlier turn, or by this step (its pay as the band showed it before the fill).
  const opt = before.screen.view === "encounter" ? before.screen.optional : null;
  const filledNow = events.some((b) => [...walk([b])].some((x) => !("block" in x) && x.e === "stepFilled" && x.optional));
  const optional = opt !== null && (opt.filled || filledNow) ? { optional: { name: opt.name, parts: opt.rewardParts } } : {};
  return { caseName, way, heal, hpAfter: after.run.hp, maxHp: after.run.maxHp, gold, relics, ...optional, ...(found === undefined ? {} : { find: found }) };
}

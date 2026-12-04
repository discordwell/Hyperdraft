// What ending the turn now will do (SPEC §5.8, §6.4), read from the spend
// preview: the core's own step run on a public sample, cut at the first
// reveal. The client counts the events; it computes no rule. Anything past
// the cut is unknown and says so ("then draws", "shown threats only").

import type { CardUid, EncounterView, StatusId, StepKey } from "@yard/core";
import { STATUSES } from "@yard/core";
import type { Preview, SpendSummary } from "../shared/preview/preview.ts";
import { eventsOf } from "../shared/preview/preview.ts";
import { stepsOf } from "./beats.ts";

export type Forecast = {
  readonly summary: SpendSummary;
  /** Main steps that fill, by name, in order. */
  readonly fills: readonly string[];
  /** Each step that takes symbols and how many, by name ("2 THE LOOSE FLOORBOARD"). */
  readonly placed: readonly { readonly name: string; readonly n: number; readonly fills: boolean }[];
  /** Hand cards the end of turn sends to the discard pile, by name. */
  readonly discards: readonly string[];
  /** Hand cards that stay in hand (Pocket), by name. */
  readonly keeps: readonly string[];
  /** Statuses the enemy turn puts on you, as "SHAKEN +2". */
  readonly statuses: readonly string[];
  /** Cards the enemy turn adds to your piles (Junk). */
  readonly added: number;
  /** HP the enemy turn takes, or null when hidden intents or a reveal make it unknown. */
  readonly hp: number | null;
  /** Block the enemy turn's hits use up. */
  readonly blocked: number;
  /** Something the preview could not show comes before the enemy turn ends. */
  readonly then: "draws" | "scries" | "someone arrives" | "shuffles" | "new intents" | null;
};

const THEN: Readonly<Record<NonNullable<Preview["cut"]>, Forecast["then"]>> = {
  draw: "draws",
  scry: "scries",
  arrival: "someone arrives",
  shuffle: "shuffles",
  intent: "new intents",
};

export function forecast(summary: SpendSummary & { readonly preview: Preview }, enc: EncounterView, staged: readonly CardUid[]): Forecast {
  const name = (key: StepKey): string => {
    const steps = stepsOf(enc.beats);
    const i = steps.findIndex((s) => s.key === key);
    if (i !== -1) return `${i + 1} ${steps[i]!.name}`;
    return enc.optional?.key === key ? enc.optional.name : key;
  };
  const placed = new Map<StepKey, number>();
  const fills: string[] = [];
  const gone = new Set<number>();
  const statuses = new Map<StatusId, number>();
  let added = 0;
  let blocked = 0;
  for (const { e, within } of eventsOf(summary.preview.events)) {
    const inSpend = within.includes("spend");
    if (e.e === "placed" && inSpend) placed.set(e.step, (placed.get(e.step) ?? 0) + e.n);
    if (e.e === "stepFilled" && inSpend && !e.optional) fills.push(name(e.step));
    if (e.e === "cardMoved" && e.from === "hand" && !inSpend && within.includes("endTurn")) gone.add(e.card);
    if (within.includes("enemyTurn")) {
      if (e.e === "status" && e.unit.unit === "player" && e.delta > 0) statuses.set(e.status, (statuses.get(e.status) ?? 0) + e.delta);
      if (e.e === "cardMoved" && e.from === "deck") added++;
      if (e.e === "hit" && e.target.unit === "player") blocked += e.absorbed;
    }
  }
  const stagedSet = new Set<number>(staged);
  const rest = enc.hand.filter((h) => !stagedSet.has(h.uid));
  // A card the preview never moved stays in hand only when the end of turn ran to its end in the sample.
  const ranOut = summary.preview.cut === null || summary.preview.cutWithin?.includes("endTurn") !== true;
  return {
    summary,
    fills,
    placed: [...placed].map(([key, n]) => ({ name: name(key), n, fills: summary.filled.has(key) })),
    discards: rest.filter((h) => gone.has(h.uid)).map((h) => h.name),
    keeps: ranOut ? rest.filter((h) => !gone.has(h.uid)).map((h) => h.name) : [],
    statuses: STATUSES.filter((s) => (statuses.get(s) ?? 0) > 0).map((s) => `${s.toUpperCase()} +${statuses.get(s)}`),
    added,
    hp: summary.hpLoss,
    blocked,
    then: summary.preview.cut === null ? null : THEN[summary.preview.cut],
  };
}

/** END TURN's line (SPEC §5.8): "fills 2 steps · -5 HP", or without the HP when the spend closes the case. */
export function endTurnLine(f: Forecast, enc: EncounterView): string {
  const s = f.summary;
  const fills = `fills ${s.fills} step${s.fills === 1 ? "" : "s"}`;
  if (s.closes) return fills;
  // One wording for no loss, known or shown (VERIFY-client defect 14 read "-0 HP · SHOWN THREATS ONLY" beside "no HP lost").
  const hp = f.hp === null ? `${enc.incoming.afterBlock === 0 ? "no HP lost" : `-${enc.incoming.afterBlock} HP`} · SHOWN THREATS ONLY` : f.hp === 0 ? "no HP lost" : `-${f.hp} HP`;
  // SPEC §6.5: END TURN's line carries the next turn's chances while either is above 0 (rule 172).
  const next = enc.drinking.next;
  const drunk = next !== null && (next.miss > 0 || next.dead > 0) ? ` · DRUNK ${next.drunk}` : "";
  return `${fills} · ${hp}${drunk}`;
}

/** The rest of what ending the turn does, as short badges: what lands on you, and what leaves your hand. */
export function endTurnExtras(f: Forecast): string[] {
  // Closing the case ends the encounter at once (rule 39): nothing lands and the hand does not matter.
  if (f.summary.closes) return [];
  const out: string[] = [...f.statuses];
  if (f.added > 0) out.push(`+${f.added} CARD${f.added === 1 ? "" : "S"} ADDED`);
  if (f.discards.length > 0) out.push(`${f.discards.length} DISCARDED`);
  if (f.keeps.length > 0) out.push(`${f.keeps.length} KEPT`);
  return out;
}

// The last case receipt (SPEC §7.3): what closing a case paid, read from the
// step's `encounterEnd` block. Saved in the envelope, so a reload on the
// reward screen still shows it.

import type { EncounterWay, EventBlock, FavorId, FindDef, FlagId, KitPiece, LogEntry, Observation, PartView, RelicId, Screen } from "@yard/core";
import type { Finding } from "./found.ts";

export type CaseReceipt = {
  readonly caseName: string;
  /** How the case ended: every step filled ("cracked"), or everyone beaten with a step left ("passed", rule 181); never when. */
  readonly way: EncounterWay;
  /** HP healed by the case's rewards, and HP after. Zero heal at full HP. */
  readonly heal: number;
  readonly hpAfter: number;
  readonly maxHp: number;
  readonly gold: number;
  /** What the gold would have been without the things he held that change what a fight pays, and which they are; absent where none did. */
  readonly usual?: { readonly gold: number; readonly by: readonly RelicId[] };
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
  /**
   * The flags the fight wrote in the Casebook: its close's, and its optional step's when it filled (Her Mark 5). The
   * receipt names those that are exhibits, by their names. Absent for a case that wrote none. Regression (the owner of a
   * fight, BRIEF 5.24: "does that give you any reward?"): an exhibit a fight gave showed in the Casebook and on the
   * Ball's tile, never on that fight's receipt.
   */
  readonly flags?: readonly FlagId[];
  /** Who owes him one for it (Two Undertakers' Mr. Plumb), come now or as the choices are made. Absent where nobody does. */
  readonly favors?: readonly FavorId[];
  /** The case itself paid with a hot tip, which is on the map tomorrow (an optional step's stands with that step). Regression (a newcomer, 2026-12-28): he kept the cups that pay it, and the slip had the money alone. */
  readonly tip?: true;
  /** Closed with his fists: how many ordinary cases of the run now are, who all remember it (Grudge Night, fights.md 67). */
  readonly grudges?: number;
  /** What the case told him, in the order he found it, then the questions left open (found.ts). Absent for a case that asks nothing. */
  readonly findings?: readonly Finding[];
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

/** Every entry, depth first; `but`, a block to leave out whole. */
function* walk(entries: readonly LogEntry[], but: EventBlock | null = null): Generator<LogEntry> {
  for (const x of entries) {
    if (x === but) continue;
    yield x;
    if ("block" in x) yield* walk(x.children, but);
  }
}

/** What became of the case's find once a full kit's piece to leave was picked, after the case closed (rule 191); null where the step put no piece in or out. */
export function findSettled(events: readonly EventBlock[]): NonNullable<CaseReceipt["find"]> | null {
  let refused: FindDef | null = null;
  for (const x of walk(events)) {
    if ("block" in x) continue;
    if (x.e === "piece") return { took: x.piece, replaced: x.replaced };
    if (x.e === "pieceRefused") refused = x.find;
    else if (x.e === "gold" && refused !== null) return { refused, gold: x.delta };
  }
  return null;
}

/** Who owes him one from a step that closed a case: told in it, or still behind the choices of the reward it opened. */
export function owedBy(events: readonly EventBlock[], screen: Screen): readonly FavorId[] {
  const told = [...walk(events)].flatMap((x) => (!("block" in x) && x.e === "favor" && x.how === "owed" ? [x.favor] : []));
  return [...told, ...(screen.screen === "reward" ? screen.later.flatMap((r) => (r.choice === "favor" ? [r.favor] : [])) : [])];
}

/** The receipt of a step that closed a case with a victory, or null. */
export function receiptOf(events: readonly EventBlock[], before: Observation, after: Observation): CaseReceipt | null {
  const end = find(events, "encounterEnd");
  if (end === null) return null;
  let way: EncounterWay = "cracked";
  let victory = false;
  let heal = 0;
  let gold = 0;
  let more: { readonly gold: number; readonly by: readonly RelicId[] } | null = null;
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
      } else {
        gold += x.delta;
        if (x.usual !== undefined) more = { gold: x.delta - x.usual.gold, by: x.usual.by };
      }
    } else if (x.e === "relic") relics.push(x.relic);
    else if (x.e === "piece") found = { took: x.piece, replaced: x.replaced };
    else if (x.e === "pieceRefused") {
      found = { refused: x.find, gold: 0 };
      refusedGold = true;
    }
  }
  if (!victory) return null;
  // What the closing step paid as it filled, before the close: the Tin Derby's odds are all it pays, and its slip said
  // nothing of them. An optional step's pay has a place of its own on the slip.
  let ofOptional = false;
  for (const x of walk(events, end)) {
    if ("block" in x) continue;
    if (x.e === "stepFilled") ofOptional = x.optional;
    else if (x.e === "gold" && x.delta > 0 && !ofOptional) gold += x.delta;
  }
  // And what its steps paid as they filled on the turns before. Regression (six fights on Hard, 2026-12-25): the Night
  // Exchange's slip said +12, and the calls he had taken had paid 44 more.
  const steps = before.screen.view === "encounter" ? before.screen.beats.flatMap((b) => b.steps) : [];
  for (const s of steps) if (s.filled && s.over !== true) for (const p of s.onFillParts) if (p.part === "reward" && p.grant.grant === "gold") gold += p.grant.amount;
  const caseName = before.screen.view === "encounter" ? before.screen.case.name : end.label;
  // Filled on an earlier turn, or by this step (its pay as the band showed it before the fill).
  const opt = before.screen.view === "encounter" ? before.screen.optional : null;
  const filledNow = events.some((b) => [...walk([b])].some((x) => !("block" in x) && x.e === "stepFilled" && x.optional));
  // What it did in the room (20 more in the pot, which the case then paid) is no pay of its own: the slip adds up.
  const optional = opt !== null && (opt.filled || filledNow) ? { optional: { name: opt.name, parts: opt.rewardParts.filter((p) => p.part !== "mech") } } : {};
  // Written by this step (the close's, or the optional step filled by it), or by the optional step on an earlier turn.
  const flags = new Set<FlagId>();
  for (const x of walk(events)) if (!("block" in x) && x.e === "flag") flags.add(x.flag);
  if (opt !== null && opt.filled) for (const p of opt.rewardParts) if (p.part === "flag") flags.add(p.flag);
  const tip = after.run.tip === true && before.run.tip !== true && optional.optional?.parts.some((p) => p.part === "tip") !== true;
  return { caseName, way, heal, hpAfter: after.run.hp, maxHp: after.run.maxHp, gold, ...(more === null ? {} : { usual: { gold: gold - more.gold, by: more.by } }), relics, ...optional, ...(tip ? { tip: true as const } : {}), ...(found === undefined ? {} : { find: found }), ...(flags.size === 0 ? {} : { flags: [...flags] }), ...(after.run.byFists === undefined || after.run.byFists === before.run.byFists ? {} : { grudges: after.run.byFists }) };
}

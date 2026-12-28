// An enemy's or a Scene's action as the fight screen shows it (rule 155): a
// glyph and a number for each part, the numbers as printed, before any
// status changes them (rule 47). Read from the action's operations; which
// glyph draws each part is the game's (GameArt.partGlyph).

import type { ActionDef, Amount, Content, Effect, EnemyId, HowDone, MechOp, StatusId } from "@yard/core";

/**
 * What a chip shows: a hit on you, Block, a status and on whom, an arrival, the rest of an intent's kinds, and a part of
 * a game's own mechanic by the glyph its fight screen draws it with (`MechChips`).
 */
export type ChipPart =
  | { readonly part: "hit"; readonly how: HowDone | null }
  | { readonly part: "block" }
  | { readonly part: "status"; readonly status: StatusId; readonly on: "you" | "self" | "enemies" }
  | { readonly part: "mech"; readonly glyph: string }
  | { readonly part: "harm"; readonly how: HowDone | null }
  | { readonly part: "grows" }
  /** `himself`: he gets up where he lay, and nobody comes in by a door (core `SummonOp.inPlace`). */
  | { readonly part: "arrives"; readonly himself?: true }
  /** `empties`: the step stays as it was, and what lies on it goes. */
  | { readonly part: "rewrite"; readonly empties?: true }
  | { readonly part: "call" | "flees" | "junk" | "card" | "drinks" | "advance" | "fill" | "drain" | "swap" | "flag" | "heal" | "gold" | "tip" | "hesitate" | "cuff" | "energy" | "tag" | "trade" };

/** The chip's colour family, as the fight screen colours them: harm costs you, self hardens the enemy, board moves people, case touches the case. */
export type ChipFamily = "harm" | "self" | "board" | "case" | "hurt" | "help";

/**
 * The chips a game's fight screen draws for an enemy's operation of its own mechanic (`{ op: "mech" }`): each a glyph
 * by name, its number as printed ("" for none) and its family; none for an operation the screen draws no chip for. A
 * game that gives none shows no chip for such an operation (W1 r2, looker-rules F3: a boss's call showed "hesitate").
 */
export type MechChips = (op: MechOp) => readonly { readonly glyph: string; readonly n: string; readonly family: ChipFamily }[];

/** The glyph a game's fight screen draws a hit with, by the flags the game puts on it (a hit on something of yours, not on you) and by whose hit it is (absent for a Scene's); null for the plain hit's. */
export type HitGlyph = (flags: readonly string[], foe?: EnemyId) => string | null;

export type Chip = {
  readonly part: ChipPart;
  readonly family: ChipFamily;
  /** The number, "2×" before it for two hits as over a foe's head ("2×7"), "X" for a number the fight works out, or "" for none. */
  readonly n: string;
  /** Who arrives or what card, for the chip's label. */
  readonly note: string;
};

/** An amount as a chip writes it: "3+" for one that starts at 3 and grows with a count, "X" for one that is the count alone. */
function num(a: Amount): string {
  return typeof a === "number" ? String(a) : a.base > 0 ? `${a.base}+` : "X";
}

function chipsOf(content: Content, effect: Effect, how: HowDone | null, mech: MechChips | undefined, hitGlyph: HitGlyph | undefined, foe: EnemyId | undefined): Chip[] {
  const out: Chip[] = [];
  for (const op of effect) {
    switch (op.op) {
      case "if":
        // What it does when its condition holds; where that is nothing, what it does otherwise: the Deep King's moves do
        // their parts unless a piece of the kit stops them, `{ if: holds(piece), then: [], else: parts }` (W1 r1 p1,
        // looker-rules F12: Call the Rows showed Rise alone, its two blows and its call left out).
        out.push(...chipsOf(content, op.then.length === 0 ? op.else : op.then, how, mech, hitGlyph, foe));
        break;
      case "mech":
        out.push(...(mech?.(op) ?? []).map((c) => ({ part: { part: "mech" as const, glyph: c.glyph }, family: c.family, n: c.n, note: "" })));
        break;
      case "attack":
      case "damage": {
        // Rule 60's water: a Scene's damage to every enemy of a kind it names, the kind beside the number.
        if (op.op === "damage" && op.target.sel === "named") {
          out.push({ part: { part: "harm", how }, family: "board", n: num(op.amount), note: op.target.cast ?? content.enemies[op.target.enemy]?.name ?? "" });
          break;
        }
        if (op.op === "damage" && op.target.sel !== "player") break;
        const times = typeof op.times === "number" ? op.times : null;
        const flags = op.op === "attack" ? (op.flags ?? []) : [];
        const own = op.op === "attack" ? (hitGlyph?.(flags, foe) ?? null) : null;
        // What a hit of nothing takes that the game has flagged is the game's to work out, as much as the Shell she wears: its words say it.
        const n = flags.length > 0 && op.amount === 0 ? "" : `${times === null ? "X×" : times > 1 ? `${times}×` : ""}${num(op.amount)}`;
        out.push({ part: own === null ? { part: "hit", how } : { part: "mech", glyph: own }, family: "harm", n, note: "" });
        break;
      }
      case "gainBlock":
        out.push({ part: { part: "block" }, family: "self", n: String(op.amount), note: "" });
        break;
      case "mend":
        out.push({ part: { part: "heal" }, family: "self", n: num(op.amount), note: op.target.sel === "self" ? "" : (content.enemies[op.target.enemy]?.name ?? "") });
        break;
      case "applyStatus": {
        const on = op.target.sel === "player" ? "you" : op.target.sel === "self" ? "self" : "enemies";
        out.push({ part: { part: "status", status: op.status, on }, family: on === "you" ? "hurt" : "help", n: num(op.stacks), note: "" });
        break;
      }
      case "gainGrit":
        out.push({ part: { part: "status", status: "grit", on: "self" }, family: "help", n: num(op.n), note: "" });
        break;
      case "summon":
        out.push({ part: { part: "arrives", ...(op.inPlace === true ? { himself: true } : {}) }, family: "board", n: String(op.count), note: content.enemies[op.enemy]?.name ?? "" });
        break;
      case "call":
        out.push({ part: { part: "call" }, family: "board", n: "", note: op.waves !== undefined ? `next ${op.waves} waves` : op.upTo === undefined ? "next wave" : `the next one waiting, up to ${op.upTo} in the room` });
        break;
      case "flee":
        out.push({ part: { part: "flees" }, family: "board", n: "", note: "" });
        break;
      case "addJunk":
        out.push({ part: { part: "junk" }, family: "board", n: "", note: content.cards[op.card]?.name ?? "" });
        break;
      case "addCard":
        out.push({ part: { part: "card" }, family: "board", n: "", note: `${content.cards[op.card]?.name ?? ""}${op.upgraded ? "+" : ""}` });
        break;
      case "addDrunk":
        out.push({ part: { part: "drinks" }, family: "harm", n: String(op.n), note: "" });
        break;
      case "advance":
        out.push({ part: { part: "advance" }, family: "case", n: String(op.n), note: "" });
        break;
      case "fill":
        out.push({ part: { part: "fill" }, family: "case", n: `+${num(op.n)}`, note: "" });
        break;
      case "meter":
        // Rule 60: a Scene that drains takes boxes off the rival's meter.
        out.push({ part: { part: "drain" }, family: "case", n: `−${op.n}`, note: "" });
        break;
      case "rewriteStep":
        out.push({ part: { part: "rewrite", ...("grow" in op.to && op.to.back !== undefined ? { empties: true } : {}) }, family: "case", n: "", note: "" });
        break;
      case "swapAction":
        out.push({ part: { part: "swap" }, family: "case", n: "", note: "" });
        break;
      case "setFlag":
        out.push({ part: { part: "flag" }, family: "case", n: "", note: "" });
        break;
      case "reward":
        out.push({ part: { part: op.grant.grant === "gold" ? "gold" : "flag" }, family: "case", n: "", note: "" });
        break;
      case "heal":
        out.push({ part: { part: "heal" }, family: "self", n: num(op.amount), note: "" });
        break;
      case "nextEnergy":
        out.push({ part: { part: "energy" }, family: "self", n: num(op.n), note: "" });
        break;
      case "playsYours":
        out.push({ part: { part: "hit", how }, family: "harm", n: "", note: `what your next ${op.n === 1 ? "card says" : `${op.n} cards say`}` });
        break;
      case "tag":
      case "untag":
        out.push({ part: { part: "tag" }, family: op.op === "tag" ? "harm" : "self", n: "", note: op.op === "tag" ? "your newest relic" : "every tag comes off" });
        break;
      case "trade":
        out.push({ part: { part: "trade" }, family: "board", n: "", note: "your health for his" });
        break;
      case "giveBack":
        out.push({ part: { part: "card" }, family: "self", n: "", note: "every card he holds comes back" });
        break;
      case "cuff":
        out.push({ part: { part: "cuff" }, family: "harm", n: "", note: "" });
        break;
      case "tip":
        out.push({ part: { part: "tip" }, family: "case", n: "", note: "" });
        break;
      default:
        break;
    }
  }
  return out;
}

/** Beside a hit that is more each round (behaviour.ts `growsBy`): how much more. */
export const growsChip = (by: number): Chip => ({ part: { part: "grows" }, family: "harm", n: `+${by}`, note: "" });

/** The chips of one action, its own mechanic's parts as the game draws them; an action that does nothing shows Hesitate's (rule 57). */
export function actionChips(content: Content, action: ActionDef, mech?: MechChips, hitGlyph?: HitGlyph, foe?: EnemyId): Chip[] {
  const chips = chipsOf(content, action.effect, action.how ?? null, mech, hitGlyph, foe);
  return chips.length === 0 ? [{ part: { part: "hesitate" }, family: "board", n: "", note: "" }] : chips;
}

// Scalers, read from content as data (BRIEF 5.24: "you need to look at how you are getting scaling"). A scaler is a card
// or relic whose effect grows with a count the game keeps: cards played before it, a status's stacks, scries made,
// turns passed. A route is a scaler with what feeds it (routes.ts measures that). Nothing here is a list a designer
// wrote: core's operations name what they read (an amount `per` a count, a hit repeated per a count), a status's
// behaviour says whether its stacks pay on every hit, and a lasting trigger that adds to a kept count reads the turns
// that pass. A module's own card (its effects are the module's data, which core does not read) is a scaler only when its
// module states what the card reads; with no statement the card is listed as unread, never guessed.

import type { CardDef, Count, Game, Mechanic, RelicDef, StatusTable, Trigger } from "@yard/core";
import { statusKit } from "@yard/core";

type Json = null | boolean | number | string | readonly Json[] | { readonly [k: string]: Json };
type Rec = { readonly [k: string]: Json };
const isRec = (x: Json | undefined): x is Rec => typeof x === "object" && x !== null && !Array.isArray(x);

/** A count a scaler reads, by name: a core count ("playedThisTurn", "statusStacks:<status>"), "turns", "on:<event>", or a module's word. */
export type CountName = string;

export type Scaler = {
  /** The card's or relic's id. */
  readonly id: string;
  readonly kind: "card" | "relic";
  /** What its effect grows with. */
  readonly reads: readonly CountName[];
  /** The counts its effect adds to, where it adds to one another card reads (what a lasting trigger feeds). */
  readonly adds: readonly CountName[];
  /** Read from core's operations, or stated by a module. */
  readonly by: "ops" | "module";
  /** In a line: what in its data reads the count. */
  readonly how: string;
};

/**
 * What a module states of one of its cards (the contract member `Mechanic.scales`): the counts the card's effect grows
 * with, each in the module's words, or none. It comes from the game's defining module, or from a stand-in handed to the
 * tool (`--scales`) for a module that states none yet.
 */
export type ModuleScales = NonNullable<Mechanic["scales"]>;

/**
 * The modules' statement, where the game's defining or risk module states one: what each says of a card, the defining
 * module's first (a card may carry both modules' operations, ask T3-card-mech).
 */
export function moduleScalesOf(game: Game): ModuleScales | null {
  const { defining, risk } = game.rules.mechanics;
  const said = [defining.scales, risk?.scales].filter((f): f is ModuleScales => f !== undefined);
  if (said.length === 0) return null;
  return said.length === 1 ? said[0]! : (g, c) => [...new Set(said.flatMap((f) => f(g, c)))];
}

/** Whether a card carries a module's data: its `mech` table, or a `mech` operation on a face (ask T3-card-mech). */
export function moduleData(def: CardDef): boolean {
  if (def.type === "junk") return false;
  return def.mech !== undefined || [def.base, def.upgraded].some((face) => holdsMechOp(face as unknown as Json));
}

function holdsMechOp(x: Json | undefined): boolean {
  if (Array.isArray(x)) return (x as readonly Json[]).some(holdsMechOp);
  if (!isRec(x)) return false;
  return x["op"] === "mech" || Object.values(x).some(holdsMechOp);
}

/** The name of a core count: its kind, and the status, the pile or the filter it narrows to. */
export function countName(c: Count): CountName {
  const r = c as unknown as Rec;
  const parts = [String(r["count"])];
  if (typeof r["status"] === "string") parts.push(r["status"]);
  if (typeof r["in"] === "string") parts.push(r["in"]);
  if (typeof r["only"] === "string") parts.push(r["only"]);
  if (typeof r["enemy"] === "string") parts.push(r["enemy"]);
  return parts.join(":");
}

/** Hooks that fire every turn with no act by the player: a lasting effect on one grows with the turns that pass. */
const EVERY_TURN = new Set<Trigger["on"]>(["turnStart", "turnEnd", "hunch", "floor"]);

/** Hooks a fight fires once: a trigger on one adds once, and grows with nothing. */
const ONCE = new Set<Trigger["on"]>(["encounterStart", "firstHit", "caseClosed", "meterFull"]);

/** The counts an operation adds to that the game keeps through a fight: a status's stacks, the piles and tallies it keeps. */
function addsOf(op: Rec, table: StatusTable): CountName[] {
  const kit = statusKit(table);
  switch (op["op"]) {
    case "gainGrit": {
      const id = kit.byBehaviour.hitBonus[0];
      return id === undefined ? [] : [`statusStacks:${id}`];
    }
    case "applyStatus":
      return typeof op["status"] === "string" ? [`statusStacks:${op["status"]}`] : [];
    case "scry":
      return ["scriedThisEncounter"];
    case "exhaustFromHand":
      return ["exhausted"];
    case "fill":
      return ["filledSteps"];
    case "drink":
      return ["drunk"];
    case "addDrunk":
      return typeof op["n"] === "number" && op["n"] > 0 ? ["drunk"] : [];
    case "setPaired":
      return ["pairedInHand"];
    case "spendLimit":
      return op["lasts"] === "encounter" ? ["spendLimit"] : [];
    default:
      return [];
  }
}

/**
 * What an operation feeds, for finding a scaler's partners: what it adds to a kept count, and the counts of a turn it
 * raises (a scry fills the window, more energy and more cards are more cards played, a status is one more kind on its
 * unit). A turn's counts start again each turn, so a lasting trigger that raises one grows nothing.
 */
function feedsOf(op: Rec, table: StatusTable): CountName[] {
  const kept = addsOf(op, table);
  switch (op["op"]) {
    case "scry":
      return [...kept, "windowSize"];
    case "gainEnergy":
    case "changePlaces":
      return ["energy", "playedThisTurn"];
    case "block":
      return ["block"];
    case "draw":
      return ["playedThisTurn"];
    case "applyStatus":
      return [...kept, "differentStatusesOn"];
    default:
      return kept;
  }
}

/** Every count an amount or a hit count reads, with its multiplier. */
function amountReads(a: Json | undefined): { readonly name: CountName; readonly per: number }[] {
  if (!isRec(a) || !isRec(a["of"])) return [];
  const per = typeof a["per"] === "number" ? a["per"] : 0;
  return per === 0 ? [] : [{ name: countName(a["of"] as unknown as Count), per }];
}

type Found = { reads: Set<CountName>; adds: Set<CountName>; how: Set<string> };

/**
 * Walks one effect (an operation list, or anything holding one). `lasting` is the hook it hangs on when it is a lasting
 * effect, so what it adds is read again every time the hook fires; `attack` is whether a hit here is an attack (a card's
 * face of an attack card), whose every hit also adds each hit-bonus status's stacks.
 */
function walk(x: Json | undefined, ctx: { readonly table: StatusTable; readonly lasting: string | null; readonly attack: boolean }, out: Found): void {
  if (Array.isArray(x)) {
    for (const item of x as readonly Json[]) walk(item, ctx, out);
    return;
  }
  if (!isRec(x)) return;
  if (typeof x["on"] === "string" && x["effect"] !== undefined) {
    // A trigger: what it does happens each time its hook fires; one held to a turn's number, or on a hook a fight
    // fires once, does it once.
    const once = ONCE.has(x["on"] as Trigger["on"]) || (isRec(x["when"]) && x["when"]["cond"] === "turnIs");
    walk(x["effect"], { ...ctx, lasting: once ? null : x["on"] }, out);
    return;
  }
  if (typeof x["op"] === "string") {
    const op = x["op"];
    for (const field of ["amount", "n", "stacks", "times"] as const)
      for (const r of amountReads(x[field])) {
        out.reads.add(r.name);
        out.how.add(`${op} ${field} ${r.per > 0 ? "+" : ""}${r.per} per ${r.name}`);
      }
    // A hit repeated: each repeat adds every hit-bonus status's stacks again (rule 65). A single hit's one reading is
    // the status's own rule, held by every attack alike, so it does not make a scaler.
    const times = x["times"];
    const hits = typeof times === "number" ? times : isRec(times) ? 2 : 1;
    if ((op === "damage" && ctx.attack) || op === "attack")
      if (hits > 1)
        for (const id of statusKit(ctx.table).byBehaviour.hitBonus) {
          out.reads.add(`statusStacks:${id}`);
          out.how.add(`${op} ${typeof times === "number" ? `${times} hits` : "hits per a count"}, each adding ${id}`);
        }
    if (ctx.lasting !== null)
      for (const a of addsOf(x, ctx.table)) {
        const tally = EVERY_TURN.has(ctx.lasting as Trigger["on"]) ? "turns" : `on:${ctx.lasting}`;
        out.adds.add(a);
        out.reads.add(tally);
        out.how.add(`on ${ctx.lasting}: ${op} adds to ${a}`);
      }
  }
  for (const [k, v] of Object.entries(x)) if (k !== "on") walk(v, ctx, out);
}

function found(): Found {
  return { reads: new Set(), adds: new Set(), how: new Set() };
}

function scalerOf(id: string, kind: Scaler["kind"], f: Found, by: Scaler["by"]): Scaler | null {
  if (f.reads.size === 0) return null;
  return { id, kind, reads: [...f.reads].sort(), adds: [...f.adds].sort(), by, how: [...f.how].sort().join("; ") };
}

/** A card's scaler record, from its faces (both: an upgrade can add the reading) and, for a module's card, the module's statement. */
export function cardScaler(game: Game, def: CardDef, scales: ModuleScales | null): Scaler | null {
  if (def.type === "junk") return null;
  const table = game.statuses ?? [];
  const f = found();
  const attack = def.type === "attack";
  for (const face of [def.base, def.upgraded] as unknown as Json[]) walk(face, { table, lasting: null, attack }, f);
  if (f.reads.size > 0) return scalerOf(def.id, "card", f, "ops");
  if (!moduleData(def) || scales === null) return null;
  const said = scales(game, def);
  if (said.length === 0) return null;
  return { id: def.id, kind: "card", reads: [...new Set(said)].sort(), adds: [], by: "module", how: `its module states it reads ${said.join(", ")}` };
}

export function relicScaler(game: Game, def: RelicDef): Scaler | null {
  const f = found();
  walk(def.passives as unknown as Json, { table: game.statuses ?? [], lasting: null, attack: false }, f);
  return scalerOf(def.id, "relic", f, "ops");
}

/** What the content says about scaling: every scaler, and the module cards no statement reads. */
export type ScalerCensus = {
  readonly scalers: readonly Scaler[];
  /** Cards that carry a module's data, whose effects core cannot read, and that no module statement reached. */
  readonly unread: readonly string[];
};

/** Every scaler among the cards a reward can offer, the starter's cards, and the relics. */
export function scalersOf(game: Game, cards: readonly string[], scales: ModuleScales | null = moduleScalesOf(game)): ScalerCensus {
  const defs = game.content.cards as Readonly<Record<string, CardDef>>;
  const out: Scaler[] = [];
  const unread: string[] = [];
  for (const id of [...new Set(cards)].sort()) {
    const def = defs[id];
    if (def === undefined) continue;
    const s = cardScaler(game, def, scales);
    if (s !== null) out.push(s);
    else if (moduleData(def) && scales === null) unread.push(id);
  }
  for (const def of Object.values(game.content.relics as Readonly<Record<string, RelicDef>>).sort((a, b) => a.id.localeCompare(b.id))) {
    const s = relicScaler(game, def);
    if (s !== null) out.push(s);
  }
  return { scalers: out, unread };
}

/**
 * The cards whose data touches a count: those that add to it (by an operation, or a lasting trigger), and those that
 * read it too (two cards reading one stat multiply it). A module's count is touched by what its module states; with no
 * statement nothing is known, and the caller searches the whole pool.
 */
export function touching(game: Game, cards: readonly string[], counts: readonly CountName[], scales: ModuleScales | null): string[] {
  const want = new Set(counts);
  const defs = game.content.cards as Readonly<Record<string, CardDef>>;
  const table = game.statuses ?? [];
  const out: string[] = [];
  for (const id of cards) {
    const def = defs[id];
    if (def === undefined || def.type === "junk") continue;
    const f = found();
    for (const face of [def.base, def.upgraded] as unknown as Json[]) {
      walk(face, { table, lasting: null, attack: def.type === "attack" }, f);
      collectAdds(face, table, f.adds);
    }
    // A card that exhausts itself adds to the exhausted pile.
    if ([def.base, def.upgraded].some((face) => face.keywords.includes("exhaust" as never))) f.adds.add("exhausted");
    const said = moduleData(def) && scales !== null ? scales(game, def) : [];
    if ([...f.reads, ...f.adds, ...said].some((c) => want.has(c))) out.push(id);
  }
  return out;
}

/** Every count any operation in `x` feeds, lasting or not. */
function collectAdds(x: Json | undefined, table: StatusTable, out: Set<CountName>): void {
  if (Array.isArray(x)) return (x as readonly Json[]).forEach((i) => collectAdds(i, table, out));
  if (!isRec(x)) return;
  if (typeof x["op"] === "string") for (const a of feedsOf(x, table)) out.add(a);
  for (const v of Object.values(x)) collectAdds(v, table, out);
}

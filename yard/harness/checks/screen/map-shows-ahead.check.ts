// The golden rule of a map of branching paths (BRIEF 5.27, the owner: "Remember the golden rule for branching paths is
// that you can see roughly what's ahead. You can see normal encounter, elite encounter, shop?, whatever your encounter
// types are. You can see that in advance and you can see the paths in advance so you can basically plot your way out
// through the act."). Read from the frame facts of every run page that declares the act's map (packages/shell/src/page.ts
// `MapFacts`, from the game's run layer), at every size of the grid:
//
// - **Ahead** is every stop reached from where the player stands along the paths, and every path between them; before
//   the act's first stop, the whole map. It is read on the run page, and on any other page that draws the map (a map
//   opened over a fight).
// - **Drawn and seen**: each stop and path ahead has an element on the page (`data-stop`, `data-path`) that is shown,
//   and stands inside the window and every box that clips it, or inside a box that scrolls to it.
// - **Its kind said**: each stop ahead draws its own kind (`data-stop-kind`), and the game's word for that kind is in its
//   label or its tooltip, so a player who looks or points learns it before choosing. A kind drawn as a picture alone
//   is not read: the check cannot see pictures, and the owner asked that the kinds be seen.
//
// - **Hidden on purpose**: a stop whose kind the game hides on purpose (core content.ts `StopKindDef.hidden`) shows the
//   kind "unknown" (page.ts `UNKNOWN_KIND`) with the game's word for it, and is counted; one the map shows as unknown
//   where the game hides no kind fails: nothing of the map is hidden but on purpose.
//
// - **What a route left behind**: a stop walked past that left something a later fight reads (core content
//   `MapRules.passed`: the flag its case sets, which a later fight's enemies wait on) is marked as such on the map
//   (`MapStopFacts.left`, drawn with `data-stop-mark="left"`), and the act's last fight, where it waits, shows how many
//   (`MapStopFacts.waits`, `data-stop-mark="waits"` with the count). Read against the game's content as well as the
//   page's own word: a stop walked past whose case leaves a flag a fight reads is marked, whatever the client declares.
//
// A page that draws a map's stops and declares no map fails: its map cannot be read. A game whose run pages declare no
// map and draw none has no such map, and the rule asks nothing of it. The shell's map (packages/shell/src/ui/RunMap.tsx)
// draws a declared map whole, with these attributes, so a game that draws its map with it holds the rule by default.

import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { UNKNOWN_KIND } from "../../../packages/shell/src/page.ts";
import type { CaseDef, Game } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseSlots } from "../../../packages/core/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import type { FrameFactsV2, Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";

const ROW = "LN22";

type Part = NonNullable<FrameFactsV2["map"]>["stops"][number];

/** The stops and paths ahead of where the player stands: reached along the paths, or the whole map before the first. */
export function aheadOf(m: MapFacts): { readonly stops: readonly string[]; readonly paths: readonly (readonly [string, string])[] } {
  if (m.at === null) return { stops: m.stops.map((s) => s.id), paths: m.paths };
  const reached = new Set<string>();
  const todo = [m.at];
  while (todo.length > 0) {
    const from = todo.pop()!;
    for (const [a, b] of m.paths)
      if (a === from && !reached.has(b)) {
        reached.add(b);
        todo.push(b);
      }
  }
  return { stops: m.stops.map((s) => s.id).filter((id) => reached.has(id)), paths: m.paths.filter(([a]) => a === m.at || reached.has(a)) };
}

/** Seen: shown, and inside the window and every box that clips it, or inside a box that scrolls to it. */
const seen = (p: Part): boolean => p.shown && (p.clip === "none" || (p.clip === "ancestor" && p.scrolls));

const wordsOf = (s: string): string[] => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((x) => x !== "");

/** Whether the game hides a kind of stop on purpose (core content.ts `StopKindDef.hidden`). */
const hidesAKind = (game: Game | null): boolean => game === null || Object.values(game.content.map?.kinds ?? {}).some((k) => k.hidden === true);

/**
 * What the game's content says a route left behind on a declared map: each stop walked past whose case (by the name the
 * map gives it) sets a flag when walked past (`MapRules.passed`) that a fight of the game reads (an enemy there only
 * with the flag), and whether the act's last fight reads one of them.
 */
export function leftByContent(m: MapFacts, game: Game | null): { readonly left: ReadonlySet<string>; readonly atLast: boolean } {
  const content = (game as Partial<Game> | null)?.content;
  const passed = content?.map?.passed ?? {};
  if (content === undefined || Object.keys(passed).length === 0) return { left: new Set(), atLast: false };
  const cases = Object.values(content.cases) as CaseDef[];
  const reads = (c: CaseDef, flag: string) => caseSlots(c).some((slot) => slot.ifFlag === flag);
  const left = new Set<string>();
  const flags = new Set<string>();
  const acts = new Set<number>();
  for (const s of m.stops) {
    if (s.been !== "passed" || s.name === undefined) continue;
    for (const c of cases.filter((x) => x.name === s.name)) {
      const flag = passed[c.id];
      if (flag === undefined || !cases.some((x) => reads(x, flag))) continue;
      left.add(s.id);
      flags.add(flag);
      acts.add(c.act);
    }
  }
  const bosses = content.acts.filter((a) => acts.has(a.act)).flatMap((a) => [...a.boss.variants.map((v) => v.case), a.boss.fallback]);
  const atLast = bosses.some((id) => [...flags].some((f) => content.cases[id] !== undefined && reads(content.cases[id]!, f)));
  return { left, atLast };
}

/** What one page fails of the golden rule: its declared map against what it draws. Empty for a page with no map. */
export function mapFaults(page: Page, game: Game | null = null): Fault[] {
  const f = page.facts;
  if (!isV2(f)) return [];
  const declared = f.game?.map;
  const drawn = f.map ?? { stops: [], paths: [] };
  const out: Fault[] = [];
  const fault = (code: string, message: string, fix: string) => out.push(pageFault(code, page, message, ROW, fix));
  if (declared === undefined) {
    if (drawn.stops.length > 0) fault("screen.map-undeclared", `the page draws ${drawn.stops.length} stops of a map and its game declares no map`, "declare the act's map in the run layer (RunLayer.map: its stops, kinds, paths and where the player stands)");
    return out;
  }
  // The run page draws the act's map; another page (a drawer open over a fight) is read where it draws the map at all.
  if (f.page.kind !== "run" && drawn.stops.length === 0) return out;
  const kindOf = new Map(declared.stops.map((s) => [s.id, s.kind]));
  for (const [a, b] of declared.paths) if (!kindOf.has(a) || !kindOf.has(b)) fault("screen.map-broken", `the declared path ${a}>${b} names a stop the map does not hold`, "declare every stop a path names");
  for (const k of new Set(kindOf.values())) if ((declared.kinds[k] ?? "").trim() === "") fault("screen.map-kind-unnamed", `the map's kind ${k} has no word a player reads`, "name every kind of stop in the map's kinds, in the game's words");
  const ahead = aheadOf(declared);
  for (const id of ahead.stops) {
    const mine = drawn.stops.filter((s) => s.id === id);
    const kind = kindOf.get(id)!;
    if (kind === UNKNOWN_KIND && !hidesAKind(game)) fault("screen.map-kind-hidden", `stop ${id} is ahead and its kind is not shown, and the game hides no kind of stop on purpose`, "show every stop's kind; hide one only where the game's map rules mark its kind hidden");
    if (mine.length === 0) {
      fault("screen.map-stop-unseen", `stop ${id} (${kind}) is ahead and not drawn`, "draw every stop ahead, so a route through the act can be planned");
      continue;
    }
    if (!mine.some(seen)) fault("screen.map-stop-unseen", `stop ${id} (${kind}) is ahead and drawn where it cannot be seen (${mine.map((s) => (s.shown ? `cut by ${s.clip}` : "hidden")).join(", ")})`, "draw the map whole at this size, or in a box that scrolls to every stop");
    if (!mine.some((s) => s.kind === kind)) fault("screen.map-kind-wrong", `stop ${id} is a ${kind} and draws ${mine.map((s) => s.kind ?? "no kind").join(", ")}`, "draw each stop as its own kind");
    const word = wordsOf(declared.kinds[kind] ?? kind);
    if (!mine.some((s) => word.every((w) => wordsOf(s.words).includes(w)))) fault("screen.map-kind-unsaid", `stop ${id} does not say its kind ("${declared.kinds[kind] ?? kind}") in its label or tooltip`, "give each stop its kind's word as its label and its tooltip");
  }
  for (const [a, b] of ahead.paths) {
    const mine = drawn.paths.filter((p) => p.id === `${a}>${b}`);
    if (mine.length === 0) fault("screen.map-path-unseen", `the path ${a}>${b} is ahead and not drawn`, "draw every path ahead, so the ways through the act can be read");
    else if (!mine.some(seen)) fault("screen.map-path-unseen", `the path ${a}>${b} is ahead and drawn where it cannot be seen`, "draw the map whole at this size, or in a box that scrolls to every path");
  }
  // What a route left behind: marked on the stop walked past, and counted where it waits.
  const marks = (id: string) => drawn.stops.filter((s) => s.id === id).flatMap((s) => s.marks ?? []);
  const byContent = leftByContent(declared, game);
  const markFix = "mark each stop walked past that left something a later fight reads, and show how many wait at the fight that reads it (MapStopFacts.left and .waits, drawn by the shell's RunMap; the client template's layerOf fills them from the run's map and flags)";
  for (const s of declared.stops) {
    if (byContent.left.has(s.id) && s.left === undefined) fault("screen.map-left-unsaid", `stop ${s.id} (${s.name ?? s.kind}) was walked past and left something a later fight reads, and the map does not say so`, markFix);
    if (s.left !== undefined && !marks(s.id).some((k) => k.mark === "left" && k.seen)) fault("screen.map-left-unmarked", `stop ${s.id} was walked past and left something a later fight reads ("${s.left.says}"), and no mark of it is seen on the map`, markFix);
    if (s.kind === LAST_STOP && byContent.atLast && s.waits === undefined && s.been === undefined) fault("screen.map-waits-unsaid", `what the stops walked past left waits at stop ${s.id}, the act's last fight, and the map does not say so`, markFix);
    if (s.waits !== undefined && !marks(s.id).some((k) => k.mark === "waits" && k.seen && k.n === s.waits!.n)) fault("screen.map-waits-unshown", `${s.waits.n} more wait at stop ${s.id} ("${s.waits.says}"), and the map shows no mark with that count there`, markFix);
  }
  return out;
}

const check: Check = {
  id: "screen.map-shows-ahead",
  // L20 (a choice on the map says what it will ask for) is every game's, as LN22 is; a game's own row bound to it joins.
  rows: [ROW, "L20"],
  gameRows: true,
  level: "data",
  cls: "gate",
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.map-next-row-only", "screen.map-kind-unsaid", "screen.map-left-unmarked"],
  needs:
    "a run travelled on a map of branching paths declares it in its content (`map`, core `yard/packages/core/src/content.ts` `MapRules`: the game's kinds of stop with their words, its rows, widths and spacing; the worked example is `yard/games/stub-map/content/index.ts`), hands the run's map to its run layer as the engine shows it (`RunLayer.map` = the observation's `run.map`, as the client template's `layerOf` does) and draws it with the shell's `RunMap` (`yard/packages/shell/src/ui/RunMap.tsx`) or with its `data-stop`, `data-stop-kind` and `data-path` attributes; a map drawn without them is not read, and its golden rule goes unchecked.",
  reads: ["facts"],
  async run(game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let maps = 0;
    let stops = 0;
    let hidden = 0;
    for (const page of got.set.pages()) {
      const f = page.facts;
      const declared = isV2(f) ? f.game?.map : undefined;
      if (declared !== undefined && isV2(f) && (f.page.kind === "run" || (f.map?.stops.length ?? 0) > 0)) {
        maps++;
        const ahead = new Set(aheadOf(declared).stops);
        stops += ahead.size;
        hidden += declared.stops.filter((s) => ahead.has(s.id) && s.kind === UNKNOWN_KIND).length;
      }
      faults.push(...mapFaults(page, game));
    }
    // A game whose content declares its map (core content.ts `MapRules`) and whose pages declare none drew it where the
    // rule cannot read it (its own markup), or not at all: a game cannot pass the rule by leaving its map unread.
    const travelled = (game as Partial<Game> | null)?.content?.map !== undefined;
    if (maps === 0 && travelled) faults.push({ code: "screen.map-undeclared", path: "frames", message: "the game's run is travelled on a map (its content's map) and no recorded page declares it: the client draws it where the rule cannot read it, or not at all", row: ROW, fix: "hand the run's map to the run layer (RunLayer.map = the observation's run.map) and draw it with the shell's RunMap, or with its data-stop, data-stop-kind and data-path attributes; record the run page" });
    const said = [maps === 0 ? (travelled ? "the game's content declares a map and no run page declares it" : "no run page declares a map of branching paths: the rule asks nothing of this run") : `${maps} run pages declare the act's map; ${stops} stops ahead read, ${hidden} of them hidden on purpose (shown as unknown)`];
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: maps };
  },
};

export default check;

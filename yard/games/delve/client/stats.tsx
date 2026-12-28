// The statistics drawer (the G2 architect, 2026-12-12; screens.json, Pause and statistics: "Pause, and the run's counts:
// blocks dug, fights, nights held, keepers beaten, the deepest row"). The pause is the shell's settings drawer, on the
// frame; this drawer is the game's (`DRAWER.stats`), opened at the rock's edge (`CONTROL.stats`, frame/frame.tsx), and holds
// the run's counts, each a glyph and its number (`VALUE.count`) with its words a tooltip, and the run's seed to share
// once the shell can start a run from one (ask G2-seed). Every count is read off the observation (`runCounts`); the
// page keeps none.
//
// The frame reads its depth (the act and the row) and the keepers' things from here too, so the frame, the drawer and
// the facts' truth (facts.tsx) say one number each.

import type { ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { RunDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { DIFFICULTY_NAME } from "../../../packages/shell/src/session/past.ts";
import { HE_COMES } from "../content/act3/ways.ts";
import { KIT_FLAGS } from "../content/kit.ts";
import type { COUNTS, DelveObs, GlyphName, PANEL_COUNTS, RunCounts, Shape } from "./shape.tsx";
import { VALUE, actWord } from "./shape.tsx";
import { LIGHTS_TITLE, courseOf, lightsChip, playedGame } from "./table.tsx";
import { kingsPage } from "./things.tsx";

/**
 * The deepest row of the act's map the run has stood on, from 1: the stop it stands on and every stop taken before it
 * (core MapView: a stop's `row` counts from 0, the boss's row is `rows`); 0 before the act's first row and on a run
 * with no map.
 */
function deepestRow(map: Observation["run"]["map"]): number {
  if (map === undefined) return 0;
  return map.stops.reduce((n, s) => (s.been === "taken" || s.id === map.at ? Math.max(n, s.row + 1) : n), 0);
}

/** The keepers' things the kit holds (content/kit.ts `KIT_FLAGS`), in the kit's order, read off the run's flags. */
export function keepersHeld(o: DelveObs): readonly (typeof KIT_FLAGS)[number][] {
  const flags = new Set<string>(o.inner.run.flags);
  return KIT_FLAGS.filter((f) => flags.has(f.id));
}

/** The run's counts as the observation holds them (shape.tsx `RunCounts`). */
export function runCounts(o: DelveObs): RunCounts {
  const run = o.inner.run;
  const lights = o.inner.screen.view === "encounter" ? (courseOf(o)?.lights ?? null) : null;
  return { fights: null, harder: null, keepers: keepersHeld(o).length, act: run.act, row: deepestRow(run.map), dug: null, health: run.hp, maxHealth: run.maxHp, deck: run.deck.length, lights, keepsakes: run.relics.length };
}

/** The keepsakes' words while Wren carries none: where one comes from. */
const EMPTY_KEEPSAKES = "You carry no keepsake yet. You get them from hard fights, bosses, stalls and some events.";

/** The keepsakes carried, in words: which, by name. */
export function keepsakesWords(o: DelveObs): TipWords {
  const names = o.inner.run.relics.map((r) => r.name);
  // A4 r4 fixer (2026-12-20; L102): a plain fight gives no keepsake; a hard fight, a boss, the Trader and events do.
  if (names.length === 0) return { title: "Keepsakes", line: EMPTY_KEEPSAKES };
  return { title: `Keepsakes: ${names.length}`, line: `You carry ${andList(names)}.` };
}

/**
 * Whether the run is in the act whose boss the keepers' things are for (the last act: the King's), or holds one: only
 * there are the keepers met, so only there are they counted (WORDS.md rule 3: no term before the game has shown it).
 */
export function keepersShown(o: DelveObs): boolean {
  const acts = playedGame(o.inner).content.acts;
  return o.inner.run.act === acts[acts.length - 1]!.act || keepersHeld(o).length > 0;
}

const lowerThe = (name: string): string => name.replace(/^The /, "the ");
const andList = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * The keepers' things the kit holds, in words: which. A4 r3 (2026-12-19; LN470, LN481): no count of how many there are
 * ("of 4" read as a list to finish, where a run meets one or two).
 */
export function keepersWords(o: DelveObs): TipWords {
  const held = keepersHeld(o);
  const title = held.length === 0 ? "Taken from the King" : `Taken from the King: ${held.length}`;
  if (held.length === 0) return { title, line: "Some fights in this act give a thing of the King's, and the map says which. Each thing you carry takes away some of his help in his fight." };
  return { title, line: `You carry ${andList(held.flatMap((f) => (f.name === undefined ? [] : [lowerThe(f.name)])))}. Each one takes away some of the King's help in his fight.` };
}

/** The act's place, as the act's opening names it ("Where the Houses Go"), or null for an act the content does not name. */
function placeOf(o: DelveObs): string | null {
  return playedGame(o.inner).content.acts.find((a) => a.act === o.inner.run.act)?.name ?? null;
}

/** Whether the run is won and she is up again by her house. */
export const isHome = (o: DelveObs): boolean => o.inner.screen.view === "over" && o.inner.screen.result === "won";

/** The depth in words: the act and its place; how far down the act's map the run has come, and how far its boss is. */
export function depthWords(o: DelveObs): TipWords {
  if (isHome(o)) return { title: "Home", line: "You went all the way down, and you're home again." };
  const { act, row } = runCounts(o);
  const place = placeOf(o);
  const title = place === null ? `Act ${actWord(act)}` : `Act ${actWord(act)}: ${place}`;
  const map = o.inner.run.map;
  // Before the act's map is first offered (the run's first choice, the first fight) she has gone down no row.
  if (map === undefined) return { title, line: row === 0 ? "You haven't gone down yet." : `You're ${row} ${row === 1 ? "row" : "rows"} down.` };
  const boss = `The boss is ${map.rows + 1} rows down.`;
  return { title, line: row === 0 ? `You're at the top of this act's map. ${boss}` : `You're ${row} ${row === 1 ? "row" : "rows"} down. ${boss}` };
}

/** One line of the drawer: its glyph, what it is in a word or two (`label`), its number under its field or a word (`said`), and its tooltip's words. */
type Line = { readonly id: string; readonly glyph: GlyphName; readonly label: string; readonly n?: { readonly n: number; readonly field: string; readonly of?: number }; readonly said?: string; readonly words: TipWords; /** Its page, where its words' title does not name one. */ readonly page?: string | null };

/** What each difficulty is, in a line. */
const DIFFICULTY_LINE = { regular: "On Hard most foes have more health, and some hit harder.", hard: "Most foes have more health than on Regular, and some hit harder." } as const;

/**
 * The drawer's lines, in order: who waits at the end of the run (2026-12-24, as asked), the difficulty, the act, the deepest row, Wren's health, the deck, the lights lit (in a
 * fight), the keepsakes, then each count the observation holds that is not null: fights won (every fight is a night held, story 5.1), the hard ones among them, the keepers beaten (in the
 * act that has them), the ore dug. A null count is not drawn.
 */
function statLines(o: DelveObs): readonly Line[] {
  const c = runCounts(o);
  const depth = depthWords(o);
  const hard = o.inner.run.difficulty;
  const count = (id: (typeof COUNTS)[number] | (typeof PANEL_COUNTS)[number], glyph: GlyphName, label: string, n: number, words: TipWords, of?: number): Line => ({ id, glyph, label, n: { n, field: VALUE.count(id), ...(of === undefined ? {} : { of }) }, words });
  const lines: Line[] = [
    ...(o.king === undefined ? [] : [{ id: "king", glyph: "boss", label: "At the end", said: `The King ${HE_COMES[o.king.way]}`, words: { title: "The King", line: o.king.says }, page: kingsPage(o.king) } as const]),
    { id: "difficulty", glyph: "fight", label: "Difficulty", said: DIFFICULTY_NAME[hard], words: { title: DIFFICULTY_NAME[hard], line: DIFFICULTY_LINE[hard] } },
    count("act", "signpost", "Act", c.act, depth),
    count("row", "depth", "Rows down", c.row, depth),
    // A4 carry (2026-12-19; ADDENDUM 10 item 6c): Wren's health, the deck, the lights lit in a fight, the keepsakes.
    count("health", "health", "Health", c.health, { title: "Health", line: `You have ${c.health} of ${c.maxHealth} health.` }, c.maxHealth),
    count("deck", "deck", "Cards in your deck", c.deck, { title: "Deck", line: `Your deck holds ${c.deck === 1 ? "1 card" : `${c.deck} cards`}.` }),
  ];
  if (c.lights !== null) lines.push(count("lights", "lamp", LIGHTS_TITLE, c.lights, { title: LIGHTS_TITLE, line: lightsChip(c.lights).tip }));
  lines.push(count("keepsakes", "relic", "Keepsakes", c.keepsakes, keepsakesWords(o)));
  if (c.fights !== null) lines.push(count("fights", "fight", "Fights won", c.fights, { title: `${c.fights} fights won`, line: "Every fight you won was a night you lived through." }));
  if (c.harder !== null) lines.push(count("harder", "elite", "Hard fights won", c.harder, { title: `${c.harder} hard fights won`, line: "The hard fights on the map, the ones that pay a keepsake." }));
  if (keepersShown(o)) lines.push(count("keepers", "kit", "Taken from the King", c.keepers, keepersWords(o)));
  if (c.dug !== null) lines.push(count("dug", "ore", "Ore dug", c.dug, { title: `${c.dug} ore dug`, line: "All the ore you've dug this run." }));
  return lines;
}

/** A count's line: its glyph, what it is, and its number at the right, its words a tooltip, never a control. */
function StatLine(props: { readonly line: Line }) {
  const { line } = props;
  const tip = useTip(line.words, { page: line.page ?? null });
  // Where the player has the words larger, what is said stands under its label if the two have no room side by side: the label broke into three lines beside the King's name.
  const under = useTextFactor() > 1 && line.said !== undefined;
  return (
    <div {...tip} role="group" data-stat={line.id} style={{ ...(line.id === "king" ? { gridColumn: "1 / -1" } : {}), display: "flex", alignItems: "center", gap: 12, lineHeight: 1, ...(under ? { flexWrap: "wrap", justifyContent: "flex-end", rowGap: 4 } : {}) }}>
      <Glyph name={line.glyph} size={28} />
      <span style={{ fontSize: "var(--fs-md)", flex: 1, ...(under ? { whiteSpace: "nowrap" } : {}) }}>{line.label}</span>
      <span className="display" style={{ fontSize: "var(--fs-xl)" }}>
        {line.said}
        {line.n !== undefined && <span data-value-of={line.n.field}>{line.n.n}</span>}
        {line.n?.of !== undefined && <span style={{ fontSize: "var(--fs-md)" }}>{`/${line.n.of}`}</span>}
      </span>
    </div>
  );
}

/**
 * The statistics drawer's body (Views.drawers.stats): the run's counts, each said in a word or two beside its glyph.
 * Regression (a fresh player, 2026-12-22): it was four glyphs with numbers and no words, and never said the difficulty.
 */
export function Stats(props: ViewProps<Shape>): ReactNode {
  const o = props.model.shown ?? props.model.obs;
  if (o === null) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 16, paddingLeft: 4 }}>
      <RunDeal />
      <div data-stats="" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px 28px" }}>
        {statLines(o).map((l) => (
          <StatLine key={l.id} line={l} />
        ))}
      </div>
    </div>
  );
}

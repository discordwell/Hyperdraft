// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page, one
// at a time, so a fight on a slow line does not open on empty frames; BRIEF of 2026-12-22): before a run the
// introduction's; then the act's place; the trophies a win or the shop may offer; the act's story pictures; the rooms of
// its other fights, the boss's last; and at the end every other picture of the game. A card's picture is no file: the game
// draws it as the card is first shown (skin/stills.ts), and so are the figures, in 3D or as their outlines.
//
// The 3D stage (skin/theatre.tsx) builds its places in code and loads none of these, so on a page it draws the stage's
// pictures come after everything the page itself shows.

import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import type { EndingSlot } from "../../../packages/core/src/index.ts";
import { BEFORE_LAST } from "../content/act3/index.ts";
import { AFTER_THE_DOORMAN } from "../content/act3/script.ts";
import { game } from "../content/index.ts";
import { FINAL_URLS, art, deepOf, look } from "./art.tsx";
import { INTRO } from "./intro.tsx";
import type { BeastObs } from "./shape.tsx";

type Picture = string | null;

const placeOf = (fight: string): Picture => art.picture(look.backdrop(fight));

/** An act's fights as its days come: the first day's, the others, the hard ones, the boss's. */
function fightsOf(act: number): { readonly first: readonly string[]; readonly later: readonly string[] } {
  const first = game.content.acts[act - 1]?.coldOpens.map(String) ?? [];
  const at = { normal: 0, elite: 1, boss: 2 } as Readonly<Record<string, number>>;
  const later = Object.values(game.content.cases).filter((c) => c.act === act && !first.includes(String(c.id)));
  return { first, later: later.sort((a, b) => (at[a.tier] ?? 0) - (at[b.tier] ?? 0)).map((c) => String(c.id)) };
}

/** A picture's files, kept: a story picture drawn in code is read for the figures it stands in it, and the list is asked for before each fetch. */
const files = new Map<string, readonly string[]>();
const filesIn = (key: string): readonly string[] => {
  const kept = files.get(key) ?? filesOf(art, key);
  files.set(key, kept);
  return kept;
};

/** A story page's files: its painting, and how far away each point of it is, which its film waits for (film/pages.tsx). */
const pageOf = (key: string): readonly string[] => [...filesIn(key), ...[deepOf(key)].filter((x) => x !== null)];
const pagesOf = (slots: readonly EndingSlot[] | undefined): readonly string[] => (slots ?? []).flatMap((slot) => slot.flatMap((c) => pageOf(c.panel)));

/** The pictures the story shows in an act: its opening's, its rooms' in their order, and what follows its boss. */
function storyOf(act: number): readonly string[] {
  const def = game.content.acts[act - 1];
  return [...pagesOf(def?.opening), ...(game.content.map?.scenes ?? []).filter((r) => r.act === act).flatMap((r) => pagesOf(r.panels)), ...closeOf(act)];
}

/** What the story shows once an act's boss is beaten: its close, and the next one's opening; after the Doorman the scene there, the pages before the last two fights, and the ending either way comes to. */
function closeOf(act: number): readonly string[] {
  const def = game.content.acts[act - 1];
  if (def?.ending == null) return [...pagesOf(def?.closing), ...pagesOf(game.content.acts[act]?.opening)];
  return [...pagesOf(def.closing), ...AFTER_THE_DOORMAN.flatMap((p) => pageOf(`scene/${p.picture}`)), ...Object.values(BEFORE_LAST).flatMap(pagesOf), ...pagesOf(def.ending)];
}

/** Whether what follows the act's boss is next: his fight is under way, or he is beaten and the run is asked how it goes on. */
const atItsBoss = (o: BeastObs | null): boolean => o !== null && (o.run.onward !== undefined || (o.screen.view === "encounter" && game.content.cases[o.screen.case.id]?.tier === "boss"));

export function nextPictures(o: BeastObs | null, painted: boolean = unavailable()): readonly Picture[] {
  const run = o?.run;
  const act = run?.act ?? 1;
  const { first, later } = fightsOf(act);
  const opens = first.map(placeOf), others = later.map(placeOf);
  return [
    // While he fights the act's boss, what comes after him, before anything else (asked for so, 2026-12-25).
    ...(atItsBoss(o) ? closeOf(act) : []),
    ...(run === undefined ? (INTRO.screens ?? []).flatMap((s) => pageOf(s.picture)) : []),
    ...(painted ? opens : []),
    ...Object.keys(game.content.relics).map((id) => art.picture(`relic/${id}`)),
    ...storyOf(act),
    ...(painted ? others : [...opens, ...others]),
    ...FINAL_URLS,
  ];
}

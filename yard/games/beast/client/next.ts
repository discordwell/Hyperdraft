// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page, one
// at a time, so a fight on a slow line does not open on empty frames; BRIEF of 2026-12-22): before a run the
// introduction's; then the act's place, him and its first day's things; the trophies a win or the shop may offer; the
// act's story pictures; its other things, each with its room, the boss last; and at the end every other picture of the
// game. A card's picture is no file: the game draws it as the card is first shown (skin/stills.ts).
//
// The 3D stage (skin/theatre.tsx) builds its places and figures in code and loads none of these, so on a page it draws
// the stage's pictures come after everything the page itself shows.

import type { CaseId } from "../../../packages/core/src/index.ts";
import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import { game } from "../content/index.ts";
import { roomOf } from "../mechanics/cage/data.ts";
import { FINAL_URLS, art, look, stage } from "./art.tsx";
import { INTRO } from "./intro.ts";
import type { BeastObs } from "./shape.tsx";

type Picture = string | null;

const poses = (key: string): readonly Picture[] => stage.poses(key).map((pose) => art.figure(key, pose));

/** An act's fights as its days come: the first day's, the others, the hard ones, the boss's. */
function fightsOf(act: number): { readonly first: readonly string[]; readonly later: readonly string[] } {
  const first = game.content.acts[act - 1]?.coldOpens.map(String) ?? [];
  const at = { normal: 0, elite: 1, boss: 2 } as Readonly<Record<string, number>>;
  const later = Object.values(game.content.cases).filter((c) => c.act === act && !first.includes(String(c.id)));
  return { first, later: later.sort((a, b) => (at[a.tier] ?? 0) - (at[b.tier] ?? 0)).map((c) => String(c.id)) };
}

/** The figures of a room's things, those that run in later among them. Regression (2026-12-22): the first fight's guard runs in after the moth, and his pictures were fetched behind the whole act's story. */
const thingsOf = (id: string): readonly string[] => {
  const room = game.content.cases[id as CaseId];
  return room === undefined ? [] : [...new Set(roomOf(game, room).map((e) => look.figureArt(e)))];
};

/** A picture's files, kept: a story picture drawn in code is read for the figures it stands in it, and the list is asked for before each fetch. */
const files = new Map<string, readonly string[]>();
const filesIn = (key: string): readonly string[] => {
  const kept = files.get(key) ?? filesOf(art, key);
  files.set(key, kept);
  return kept;
};

/** The pictures the story shows in an act: its opening's, its rooms' in their order, its close's and the run's end's. */
function storyOf(act: number): readonly string[] {
  const def = game.content.acts[act - 1];
  const rows = (game.content.map?.scenes ?? []).filter((r) => r.act === act).map((r) => r.panels);
  return [def?.opening, ...rows, def?.closing, def?.ending].flatMap((slots) => (slots ?? []).flatMap((slot) => slot.flatMap((c) => filesIn(c.panel))));
}

export function nextPictures(o: BeastObs | null, painted: boolean = unavailable()): readonly Picture[] {
  const run = o?.run;
  const act = run?.act ?? 1;
  const { first, later } = fightsOf(act);
  const opens = [...first.map((id) => art.picture(look.backdrop(id))), ...["hero", ...first.flatMap(thingsOf)].flatMap(poses)];
  const others = later.flatMap((id) => [art.picture(look.backdrop(id)), ...thingsOf(id).flatMap(poses)]);
  return [
    ...(run === undefined ? (INTRO.screens ?? []).flatMap((s) => filesIn(s.picture)) : []),
    ...(painted ? opens : []),
    ...Object.keys(game.content.relics).map((id) => art.picture(`relic/${id}`)),
    ...storyOf(act),
    ...(painted ? others : [...opens, ...others]),
    ...FINAL_URLS,
  ];
}

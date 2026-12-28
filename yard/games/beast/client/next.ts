// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page, one
// at a time, so a fight on a slow line does not open on empty frames; BRIEF of 2026-12-22): before a run the
// introduction's; then the act's place; the trophies a win or the shop may offer; the act's story pictures; the rooms of
// its other fights, the boss's last; and at the end every other picture of the game. A card's picture is no file: the game
// draws it as the card is first shown (skin/stills.ts), and so are the figures, in 3D or as their outlines.
//
// On the 3D stage (skin/theatre.tsx) a fight is drawn with photographs instead (skin/photo-files.ts): those of the fight he is in and of the
// ones he can go to next come before all of that, and the painted places not at all.

import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import type { EndingSlot } from "../../../packages/core/src/index.ts";
import { BEFORE_LAST } from "../content/act3/index.ts";
import { AFTER_THE_DOORMAN } from "../content/act3/script.ts";
import { game } from "../content/index.ts";
import { FINAL_URLS, art, look } from "./art.tsx";
import { engine, fightsNext, type Meets } from "./engine.tsx";
import { INTRO } from "./intro.tsx";
import { ruthComesTo } from "./ruth-there.ts";
import type { BeastObs } from "./shape.tsx";
import { BAYS } from "./skin/back_in.ts";
import { HIM, photo, photosOf } from "./skin/photo-files.ts";
import { WHOLE } from "./script-stage.tsx";
import { RUTH_ART } from "./table.tsx";
import { DAY_ONE } from "./whole.ts";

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

/** A story page's files: its painting, which its film waits for (film/pages.tsx). */
const pageOf = filesIn;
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
  return [...pagesOf(def.closing), ...AFTER_THE_DOORMAN.flatMap((p) => pageOf(`scene/${p.picture}`)), ...Object.values(BEFORE_LAST).flatMap(pagesOf), ...pageOf(WHOLE), ...pagesOf(def.ending), ...pageOf(DAY_ONE), ...BAYS];
}

/** Whether what follows the act's boss is next: his fight is under way, or he is beaten and the run is asked how it goes on. */
const atItsBoss = (o: BeastObs | null): boolean => o !== null && (o.run.onward !== undefined || (o.screen.view === "encounter" && game.content.cases[o.screen.case.id]?.tier === "boss"));

/** What a fight is drawn with on the 3D stage, Ruth with it where she comes along. */
const photosIn = (o: BeastObs, { fight, stand }: Meets): ReturnType<typeof photosOf> => photosOf(look.backdrop(fight), fight, [...stand.map(look.figureArt), ...(ruthComesTo(fight, o) ? [RUTH_ART] : [])]);

/** Has what the fight he comes into is drawn with come at once, the Beast before all others. */
export function photosNow(o: BeastObs | null): void {
  if (unavailable() || HIM === null) return;
  void photo(HIM);
  if (o === null) return;
  const { now } = fightsNext(o);
  if (now !== null) for (const url of photosIn(o, now).first) void photo(url);
}

/** The engine as the page plays by it: as a run is dealt, what its first fight is drawn with comes, while the story stands and the stage's part of the script is on its way. */
export const dealing: typeof engine = {
  ...engine,
  newRun: (setup, profile) => {
    const state = engine.newRun(setup, profile);
    if (!unavailable()) setTimeout(() => photosNow(engine.observe(state) as BeastObs));
    return state;
  },
};

/** The same for what he meets next, in its turn: him, who is in every fight; what those in the room turn into; and each fight he can go to from here. */
function photosNext(o: BeastObs | null): readonly Picture[] {
  if (o === null) return [HIM];
  const { now, ahead } = fightsNext(o), next = ahead.map((f) => photosIn(o, f));
  return [HIM, ...(now === null ? [] : [photosIn(o, now)].flatMap((p) => [...p.first, ...p.then])), ...next.flatMap((p) => p.first), ...next.flatMap((p) => p.then)];
}

export function nextPictures(o: BeastObs | null, painted: boolean = unavailable()): readonly Picture[] {
  const run = o?.run;
  const act = run?.act ?? 1;
  // While he fights the act's boss, what comes after him, before anything else (asked for so, 2026-12-25).
  const close = atItsBoss(o) ? closeOf(act) : [], intro = run === undefined ? (INTRO.screens ?? []).flatMap((s) => pageOf(s.picture)) : [];
  const relics = Object.keys(game.content.relics).map((id) => art.picture(`relic/${id}`));
  // On the 3D stage nothing comes that this run may not meet: no other act's story, and no plate of a place that stage never shows.
  if (!painted) return [...photosNext(o), ...close, ...intro, ...relics, ...storyOf(act)];
  const { first, later } = fightsOf(act);
  return [...close, ...intro, ...first.map(placeOf), ...relics, ...storyOf(act), ...later.map(placeOf), ...FINAL_URLS];
}

// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page, one
// at a time, so a story picture is there as its scene opens on a line of 60 to 90 KB a second; 2026-12-22): before a run
// the introduction's; the kerb every page stands on; the cards of the deck; who stands on the act's map; the act's scenes in the order the map plays
// them, with the plate its pages stand on; the cards a win or the shop may offer; each later act's scenes; and at the end
// every other picture a page draws. A figure's poses beside its idle are the flat stage's alone (`?nowebgl`), so they are
// never fetched ahead.

import type { ShellState } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { CUT_OUTS, FINAL_NAMES, art } from "./art.tsx";
import { INTRO } from "./intro.ts";
import { KERB_PIECES } from "./kerb.tsx";
import type { SkateObs } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { standsAt } from "./stop-figure.tsx";

type Picture = string | null;

/** An act's scenes as its map comes to them (content/map.ts), by the part of their key after the act. */
const SCENES = ["open", "home", "rest", "mid", "late", "close"] as const;
/** The rarities a win offers, the commonest first. */
const OFFERED = ["common", "uncommon", "rare"] as const;

const card = (id: string): Picture => art.picture(ART.card(id));
const final = (name: string): Picture => art.picture(name);

/** The pictures of an act's story, in the order it is played, and its plate. */
const storyOf = (act: number): readonly Picture[] => [
  ...SCENES.slice(0, 2).map((s) => final(`scene.a${act}-${s}`)),
  art.picture(ART.plate(act)),
  ...SCENES.slice(2).map((s) => final(`scene.a${act}-${s}`)),
  ...FINAL_NAMES.filter((n) => n.startsWith(`scene.a${act}-`)).map(final),
];

/** Whoever stands on an act's map, and what its other stops are. */
const mapOf = (act: number): readonly Picture[] => [
  ...["shop", "rest", "stash"].map((kind) => standsAt({}, kind)),
  ...Object.values(game.content.cases).filter((c) => c.act === act).map((c) => standsAt(c, "fight")),
].map((who) => (who === null ? null : art.picture(who.art)));

/** What the page's store says of the story: whether it was told here before, and where the page stands (app/store.ts). */
type Told = { readonly story: boolean; getSnapshot(): { readonly shell: Pick<ShellState, "intro" | "introAt" | "screen"> } };
let told: Told | null = null;
/** The title gives its store (cover.tsx): a run opens with the story only for somebody who has not had it. Null: a page with no title. */
export const storyFrom = (store: Told | null): void => void (told = store);

/** The pictures of the introduction still before her, in its order: the one that stands there now is the page's own. */
function storyLeft(before: boolean): readonly Picture[] {
  const pictures = INTRO.screens!.map((s) => art.picture(s.picture));
  if (told === null) return before ? pictures : [];
  const { shell } = told.getSnapshot();
  if (shell.intro) return pictures.slice(shell.introAt + 1);
  return shell.screen === "game" || told.story ? [] : pictures;
}

const cardsOf = (o: SkateObs | null): readonly Picture[] => [...new Set(o === null ? game.content.starterDeck.map(String) : o.run.deck.map((c) => String(c.card)))].map(card);

/** The pictures of these cards, each once. */
export const picturesOf = (cards: readonly { readonly card: string }[]): readonly string[] => [...new Set(cards.map((c) => card(String(c.card))))].filter((url): url is string => url !== null);

/** The kerb at the foot of a fight and of every page after it, half of what a first fight brings: it came in under the cards. */
const kerb = (): readonly Picture[] => KERB_PIECES.map((name) => art.picture(name));

/** The pictures of a new run's first minute as she comes to them: what of the story is before her, and what her first fight is drawn with. */
export const firstPictures = (): { readonly story: readonly Picture[]; readonly fight: readonly Picture[] } => ({ story: storyLeft(true), fight: [...kerb(), ...cardsOf(null)] });

export function nextPictures(o: SkateObs | null): readonly Picture[] {
  const act = o?.run.act ?? 1;
  const cards = Object.values(game.content.cards);
  const later = game.content.acts.map((a) => a.act).filter((a) => a > act);
  const list = [
    ...storyLeft(o === null),
    ...kerb(),
    ...cardsOf(o),
    ...mapOf(act),
    ...storyOf(act),
    ...OFFERED.flatMap((r) => cards.filter((c) => c.rarity === r).map((c) => card(String(c.id)))),
    ...Object.keys(game.content.relics).map((id) => art.picture(ART.part(id))),
    ...later.flatMap(storyOf),
    ...FINAL_NAMES.filter((n) => !n.startsWith("char.") || n.endsWith(".idle")).map(final),
    ...CUT_OUTS.map(final),
  ];
  return [...new Set(list)];
}

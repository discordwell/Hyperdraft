// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page, one
// at a time, so a story picture is there as its scene opens on a line of 60 to 90 KB a second; 2026-12-22): before a run
// the introduction's; the cards of the deck; who stands on the act's map; the act's scenes in the order the map plays them, with the plate its pages
// stand on; the cards a win or the shop may offer; each later act's scenes; and at the end every other picture a page
// draws. A figure's poses beside its idle are the flat stage's alone (`?nowebgl`), so they are never fetched ahead.

import { game } from "../content/index.ts";
import { CUT_OUTS, FINAL_NAMES, art } from "./art.tsx";
import { INTRO } from "./intro.ts";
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

export function nextPictures(o: SkateObs | null): readonly Picture[] {
  const act = o?.run.act ?? 1;
  const deck = [...new Set(o === null ? game.content.starterDeck.map(String) : o.run.deck.map((c) => String(c.card)))];
  const cards = Object.values(game.content.cards);
  const later = game.content.acts.map((a) => a.act).filter((a) => a > act);
  const list = [
    ...(o === null ? INTRO.screens!.map((s) => art.picture(s.picture)) : []),
    ...deck.map(card),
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

// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page,
// one at a time, so a fight does not open on empty frames on a slow line; ADDENDUM of 2026-12-22): the opening's until
// it is behind the player (telling.ts), and the cab a run begins in; then the act's fight, its place, the land going by it, the train with its wheels
// and the foes of its first day; the cards of the deck, each with its car; the cards and fittings a win or the shop may offer; the act's other foes, its boss last; and at the end
// every other picture of the game.

import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { STARTS } from "../content/starts.ts";
import { FINAL_NAMES, art, figureUrl, finalUrl, stage } from "./art.tsx";
import { INTRO } from "./intro.ts";
import { backdropOf } from "./scene.tsx";
import type { LtObs } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { AFTER, JAW, tells } from "./telling.ts";

type Picture = string | null;

// The land and the wheels, which the train's motion draws itself (rail/land.ts, rail/gear.ts) from files of their own.
const LAND = import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/land/*.webp", { eager: true, query: "?url", import: "default" });
const GEAR = import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/gear/*.webp", { eager: true, query: "?url", import: "default" });
/** An act's land: its files are named `<act>-<part>`. */
const landOf = (act: number): readonly Picture[] => Object.entries(LAND).flatMap(([file, url]) => (file.includes(`/land/${act}-`) ? [url] : []));

/** The rarities a win offers, the commonest first. */
const OFFERED = ["common", "uncommon", "rare"] as const;

const poses = (key: string): readonly Picture[] => stage.poses(key).map((pose) => figureUrl(key, pose));
/** The drawings a foe runs in (rail/strides.ts), and all else that rolls and gallops. */
const isStride = (file: string): boolean => file.includes("/gear/stride-");
/** The sheet a foe runs by, where it has one: the one with its rope apart before the other (rail/gear.ts `strideName`). */
const strideOf = (foe: string): Picture => {
  const [apart, whole] = ["-rope", ""].map((end) => Object.keys(GEAR).find((file) => file.endsWith(`/${foe.replace("enemy/", "stride-")}${end}.webp`)));
  return GEAR[apart ?? whole ?? ""] ?? null;
};
const foePoses = (kind: string): readonly Picture[] => {
  const foe = ART.foe(kind);
  return [...poses(foe), strideOf(foe)];
};
const card = (kind: string): Picture => art.picture(`card/${kind}`);
/** The car a card stands as on the train, and at work. */
const car = (kind: string): readonly Picture[] => [figureUrl(ART.car(kind), "idle"), figureUrl(ART.car(kind), "attack")];

/** The foes of an act's fights as its days come: those the first day may bring (or `now`'s, a start's own fight), then the other fights', the hard ones' and the boss's. */
function foesOf(act: number, now?: string): { readonly first: readonly string[]; readonly later: readonly string[] } {
  const first = now === undefined ? (game.content.acts[act - 1]?.coldOpens.map(String) ?? []) : [now];
  const at = { normal: 1, elite: 2, boss: 3 } as Readonly<Record<string, number>>;
  const order = (c: { readonly id: unknown; readonly tier: string }) => (first.includes(String(c.id)) ? 0 : (at[c.tier] ?? 1));
  const cases = Object.values(game.content.cases).filter((c) => c.act === act).sort((a, b) => order(a) - order(b));
  const foes = (cs: typeof cases): string[] => [...new Set(cs.flatMap((c) => c.enemies.map((e) => String(e.enemy))))];
  const opening = foes(cases.filter((c) => order(c) === 0));
  return { first: opening, later: foes(cases).filter((f) => !opening.includes(f)) };
}

export function nextPictures(o: LtObs | null): readonly Picture[] {
  const run = o?.inner.run;
  const act = run?.act ?? 1;
  const deck = [...new Set(run === undefined ? game.content.starterDeck.map(String) : run.deck.map((c) => String(c.card)))];
  const cards = Object.values(game.content.cards);
  const offers = OFFERED.flatMap((r) => cards.filter((c) => c.rarity === r).map((c) => String(c.id)));
  const { first, later } = foesOf(act, o?.start === undefined ? undefined : String(fight(STARTS[o.start.id].fight)));
  return [
    ...(tells(run !== undefined) ? INTRO.screens!.flatMap((s) => filesOf(art, s.picture)) : []),
    ...(run === undefined ? [art.picture(AFTER)] : []),
    ...(tells(run !== undefined) ? Object.values(JAW).map(art.picture) : []),
    art.picture(backdropOf(act)),
    ...landOf(act),
    ...[ART.hero, ART.engine, ART.empty, ART.caboose].flatMap(poses),
    ...first.flatMap(foePoses),
    ...Object.entries(GEAR).flatMap(([file, url]) => (isStride(file) ? [] : [url])),
    ...deck.map(card),
    ...deck.flatMap(car),
    ...offers.map(card),
    ...Object.keys(game.content.relics).map((id) => art.picture(`relic/${id}`)),
    ...later.flatMap(foePoses),
    ...Object.values(LAND),
    ...Object.values(GEAR),
    ...FINAL_NAMES.map(finalUrl),
  ];
}

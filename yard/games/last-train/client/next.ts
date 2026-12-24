// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page,
// one at a time, so a page does not open on empty frames on a slow line; ADDENDUM of 2026-12-22): the opening's until it
// is behind the player (telling.ts), and the cab a run begins in with the cards Buck may hold out there; then an act's
// line, the train and its wheels, and the first fight's foes. In a run: what is drawn over the page and the page under it;
// then what each stop open from where she stands opens on, and what the story puts on the way there (arrive.ts), asked for
// as soon as it can be reached; the land behind the train; the cards of the deck, each with its car; the rest of the act's
// stops and its story; the cards and fittings a win or the shop may offer; the act's other foes, its boss last; and at the
// end every other picture of the game. In a fight all it is drawn with comes before the stops after it (their story is 1.4 MB, and
// had the line before the land the train rides through: a first visit measured, 2026-12-24): its foes, the train, the deck, the land, and whoever
// waits at the end of the act's line, who stands on the chart she may call up over any page.

import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import type { EnemyId } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { SCENES } from "../content/map.ts";
import { STARTS } from "../content/starts.ts";
import { foeDataOf } from "../mechanics/train/data.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import type { Bosses } from "./chart.tsx";
import { bossFight, waitingAt } from "./chart.tsx";
import { ALL_LAND, landOf, lineOf, mayStand, opensOn, ridesIn, scenePicture, stopOpens } from "./arrive.ts";
import { FINAL_NAMES, art, figureUrl, finalUrl, flyUrl, stage } from "./art.tsx";
import { thrownBy } from "./flung.ts";
import { INTRO } from "./intro.ts";
import { seamPictures } from "./pages.tsx";
import type { LtObs } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { encounterOf } from "./table.tsx";
import { JAW, tells } from "./telling.ts";

type Picture = string | null;

/** The rarities a win offers, the commonest first. */
const OFFERED = ["common", "uncommon", "rare"] as const;

const poses = (key: string): readonly Picture[] => stage.poses(key).map((pose) => figureUrl(key, pose));
/** A foe's poses, and the drawings it runs in; with the Company Town the house it throws, and what is left of it then; with a furnace the pot it has once it has burst. */
const foePoses = (kind: string): readonly Picture[] => {
  const own = foeDataOf(game, kind as EnemyId);
  return [...poses(ART.foe(kind)), ...ridesIn(ART.foe(kind)), ...(own?.throws === undefined ? [] : [...poses(ART.foe(own.throws.foe)), ...poses(ART.townLeft)]), ...(own?.bursts === undefined ? [] : poses(ART.cracked))];
};
/** A foe, and who it becomes as it falls: what that one wears hangs on a carriage before it comes (claimed.tsx). */
const andNext = (kind: string): readonly string[] => [kind, foeDataOf(game, kind as never)?.then?.foe as string | undefined].filter((k) => k !== undefined);
const card = (kind: string): Picture => art.picture(`card/${kind}`);
/** The car a card stands as on the train, and at work. */
const car = (kind: string): readonly Picture[] => [figureUrl(ART.car(kind), "idle"), figureUrl(ART.car(kind), "attack")];

/** The foes of an act's fights as its days come: those the first day may bring (or `now`'s, a start's own fight), then the other fights', the hard ones' and the boss's. */
function foesOf(act: number, bosses: Bosses, now?: string): { readonly first: readonly string[]; readonly later: readonly string[] } {
  const first = now === undefined ? (game.content.acts[act - 1]?.coldOpens.map(String) ?? []) : [now];
  const at = { normal: 1, elite: 2, boss: 3 } as Readonly<Record<string, number>>;
  const order = (c: { readonly id: unknown; readonly tier: string }) => (first.includes(String(c.id)) ? 0 : (at[c.tier] ?? 1));
  const cases = Object.values(game.content.cases).filter((c) => c.act === act && (c.tier !== "boss" || c === bossFight(act, bosses))).sort((a, b) => order(a) - order(b));
  const foes = (cs: typeof cases): string[] => [...new Set(cs.flatMap((c) => c.enemies.map((e) => String(e.enemy))))];
  const opening = foes(cases.filter((c) => order(c) === 0));
  return { first: opening, later: foes(cases).filter((f) => !opening.includes(f)) };
}

/** What stands at the stops of a chart, those that take least first: a line that brings little has most of them soonest. */
const LEAST_FIRST = ["find", "pickup", "shop", "open", "fight", "hard", "boss", "water", "unknown"];
const byLeast = (a: { readonly kind: string }, b: { readonly kind: string }): number => LEAST_FIRST.indexOf(a.kind) - LEAST_FIRST.indexOf(b.kind);

/** The story's scenes past an act's last fight: its close and the next one's opening, or the run's end. */
const afterLast = (act: number): readonly Picture[] => [
  ...story.seams.filter((s) => s.from === act).flatMap((s) => s.steps.flatMap((x) => (x.kind === "closing" || x.kind === "opening" ? scenePicture(x.scene) : []))),
  ...(act === game.content.acts.length ? FINAL_NAMES.filter((n) => n.startsWith(`panel.a${act}_end`)).map(finalUrl) : []),
];

/** What the run can reach from where it stands, then the rest of its act: each stop's pictures, and the story's scenes on its row. */
function onTheWay(o: LtObs): { readonly near: readonly Picture[]; readonly far: readonly Picture[]; readonly foes: readonly string[] } {
  const { act, map } = o.inner.run;
  if (map === undefined) return { near: [], far: [], foes: [] };
  // A water stop she is at still has its shed to go into.
  const open = map.stops.filter((s) => map.next.includes(s.id) || (s.id === map.at && s.kind === "water")).sort(byLeast);
  const later = map.stops.filter((s) => s.been === undefined && !map.next.includes(s.id)).sort((a, b) => a.row - b.row || byLeast(a, b));
  const told = (stops: typeof open): readonly Picture[] => [...new Set(SCENES.filter((s) => s.act === act && stops.some((x) => x.row === s.row)).map((s) => s.id))].flatMap(scenePicture);
  const opens = (stops: typeof open): readonly Picture[] => stops.flatMap((s) => stopOpens(act, s, o.bosses));
  const fights = open.filter((s) => ["open", "fight", "hard", "boss"].includes(s.kind));
  return { near: [...told(open), ...opens(open)], far: [...told(later), ...opens(later), ...afterLast(act)], foes: fights.flatMap((s) => mayStand(act, s, o.bosses)) };
}

/** The cards Buck holds out now (mechanics/train/runstate.ts), by the acts the page offers. */
const held = (o: LtObs): readonly string[] => o.inner.legal.flatMap((l) => /:buck:([a-z_]+)$/.exec(l.key)?.[1] ?? []).filter((kind) => kind !== "pass");

export function nextPictures(o: LtObs | null): readonly Picture[] {
  const run = o?.inner.run;
  const act = run?.act ?? 1;
  const deck = [...new Set(run === undefined ? game.content.starterDeck.map(String) : run.deck.map((c) => String(c.card)))];
  const cards = Object.values(game.content.cards);
  const offers = OFFERED.flatMap((r) => cards.filter((c) => c.rarity === r).map((c) => String(c.id)));
  const { first, later } = foesOf(act, o?.bosses, o?.start === undefined ? undefined : String(fight(STARTS[o.start.id].fight)));
  const way = o === null ? null : onTheWay(o);
  const now = o === null ? [] : [...seamPictures(o).flatMap((_, n) => opensOn(o, n)), ...held(o).map(card), ...opensOn(o, seamPictures(o).length)];
  const met = (o === null ? null : encounterOf(o))?.enemies.map((e) => String(e.enemy)) ?? null;
  const ours = [...deck.map(card), ...deck.flatMap(car)];
  const thrown = deck.flatMap(thrownBy).map(flyUrl);
  const move = [ART.hero, ART.engine, ART.empty, ART.caboose].flatMap(poses);
  const fights = (way === null || way.foes.length === 0 ? first : way.foes).flatMap(foePoses);
  return [
    ...(tells(run !== undefined) ? INTRO.screens!.flatMap((s) => filesOf(art, s.picture)) : []),
    ...(run === undefined ? [...scenePicture("a1-switch"), ...BUCKS_CARDS.flat().map(card)] : []),
    ...(tells(run !== undefined) ? Object.values(JAW).map(art.picture) : []),
    ...now,
    ...lineOf(act),
    ...(met === null ? [] : [...met.flatMap(andNext).flatMap(foePoses), ...move, ...ours, ...thrown, ...landOf(act), ...filesOf(art, waitingAt(act, o?.bosses).art)]),
    ...(way === null ? first.map((foe) => figureUrl(ART.foe(foe), "idle")) : way.near),
    ...landOf(act),
    ...move,
    ...fights,
    ...ours,
    ...(way === null ? [] : way.far),
    ...offers.map(card),
    ...Object.keys(game.content.relics).map((id) => art.picture(`relic/${id}`)),
    ...later.flatMap(foePoses),
    ...ALL_LAND,
    ...FINAL_NAMES.map(finalUrl),
  ];
}

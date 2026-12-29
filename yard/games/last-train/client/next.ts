// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page,
// a few at a time, so a page does not open on empty frames on a slow line; ADDENDUM of 2026-12-22): the opening's until it
// is behind the player (telling.ts), and the cab a run begins in with the cards Buck may hold out there; then an act's
// line, the train and its wheels, and what the first fight opens on. In a run: what is drawn over the page and the page under
// it; then what each stop open from where she stands opens on, and what the story puts on the way there (arrive.ts), asked
// for as soon as it can be reached; the rest of a fight's; the rest of the act's stops and its story; the cards and fittings
// a win or the shop may offer; the act's other foes, its boss last; and at the end every other picture of the game.
//
// What a fight is seen by in its first seconds comes before all it needs later (`opening`): whoever stands there, the cards
// in her hand, the land that goes by, and the drawings they run in; then their blows, the train at work and its carriages.
// Regression (a first visit filmed on the owner's line, 2026-12-24): the land came behind every pose, card and carriage, and
// the first fight stood 25 s on a still painting beside dogs that glided in one picture, its hand dealt blurred.
//
// In a fight all it is drawn with comes before the stops after it (their story is 1.4 MB), whoever waits at the end of the
// act's line among it, who stands on the chart she may call up over any page.

import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { LANES } from "../../../packages/shell/src/art/ahead.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import type { EnemyId } from "../../../packages/core/src/index.ts";
import { caseSlots } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { SCENES } from "../content/map.ts";
import { STARTS } from "../content/starts.ts";
import { foeDataOf } from "../mechanics/train/data.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import type { Bosses } from "./chart.tsx";
import { bossFight, waitingAt } from "./chart.tsx";
import { ALL_LAND, HORSES, landOf, lineOf, mayStand, opensOn, ridesIn, scenePicture, stopOpens } from "./arrive.ts";
import { FINAL_NAMES, art, figureUrl, finalUrl, flyUrl, stage } from "./art.tsx";
import { thrownBy } from "./flung.ts";
import { INTRO } from "./intro.ts";
import { seamPictures } from "./pages.tsx";
import type { LtObs } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { encounterOf } from "./table.tsx";
import type { LandId } from "./lands.ts";
import { PLATES, landAt, landOnRow, landsAhead } from "./lands.ts";
import { fetchNow, tells } from "./telling.ts";

type Picture = string | null;

/** The rarities a win offers, the commonest first. */
const OFFERED = ["common", "uncommon", "rare"] as const;

const poses = (key: string): readonly Picture[] => stage.poses(key).map((pose) => figureUrl(key, pose));
/** A foe as it stands there. */
const standing = (kind: string): Picture => figureUrl(ART.foe(kind), "idle");
const runs = (kind: string): readonly Picture[] => ridesIn(ART.foe(kind));
/** A foe's poses; with the Company Town the house it throws, and what is left of it then; with a furnace the pot it has once it has burst. */
const foePoses = (kind: string): readonly Picture[] => {
  const own = foeDataOf(game, kind as EnemyId);
  return [...poses(ART.foe(kind)), ...(own?.throws === undefined ? [] : [...poses(ART.foe(own.throws.foe)), ...poses(ART.townLeft)]), ...(own?.bursts === undefined ? [] : poses(ART.cracked))];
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
  const foes = (cs: typeof cases): string[] => [...new Set(cs.flatMap((c) => caseSlots(c).map((e) => String(e.enemy))))];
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

/** What stands on the page of an observation's fight, by its kinds; null off a fight. */
const metIn = (o: LtObs | null): readonly string[] | null => (o === null ? null : encounterOf(o))?.enemies.map((e) => String(e.enemy)) ?? null;
/** The cards of a run's deck, or of the one it begins with, each kind once. */
const deckOf = (o: LtObs | null): readonly string[] => [...new Set(o === null ? game.content.starterDeck.map(String) : o.inner.run.deck.map((c) => String(c.card)))];

/** What a fight is seen by in its first seconds, the least first: whoever stands there, her cards, the land, and the drawings they run in. */
const opening = (land: LandId, foes: readonly string[], deck: readonly string[]): readonly Picture[] => [...foes.map(standing), ...deck.map(card), ...landOf(land), ...foes.flatMap(runs)];

/** Her train as it moves, and the herd that may come aboard it (rail/cows.ts). */
const moves = (): readonly Picture[] => [ART.hero, ART.engine, ART.empty, ART.caboose, "herd"].flatMap(poses);
/** All a fight is drawn with, what her cards throw at a foe soonest (flung.ts), and whoever waits at the end of the act's line: he stands on the chart she may call up over any page. */
const drawnWith = (act: number, land: LandId, foes: readonly string[], deck: readonly string[], bosses: Bosses): readonly Picture[] => [...opening(land, foes, deck), ...deck.flatMap(thrownBy).map(flyUrl), ...foes.flatMap(andNext).flatMap((foe) => [...foePoses(foe), ...runs(foe)]), ...moves(), ...deck.flatMap(car), ...filesOf(art, waitingAt(act, bosses).art)];

/** The story's pictures over the page of an observation, one after the other, with the cards Buck holds out on the last. */
const overPage = (o: LtObs): readonly Picture[] => [...seamPictures(o).flatMap((_, n) => opensOn(o, n)), ...held(o).map(card)];

/** Each picture there is, once. */
const all = (pictures: readonly Picture[]): string[] => [...new Set(pictures)].flatMap((url) => url ?? []);

/**
 * Has what comes after Buck's cards fetched while they are read, before anything else the page could do with: the chart's line
 * and what the fight he may come to next is seen by in its first seconds. Until what this returns is called: a card is taken.
 * Regression (a first visit filmed on a line of 130 KB a second, 2026-12-24): the wiki, 150 KB, and two pictures of blows
 * nobody had struck yet had the line there, and the first fight waited for its cards and its land.
 */
export function chartFirst(o: LtObs): () => void {
  const { act } = o.inner.run, foes = onTheWay(o).foes;
  const stops = fetchNow(all(overPage(o)), all([...lineOf(landAt(o)), ...opening(landsAhead(o)[0] ?? landAt(o), foes.length > 0 ? foes : foesOf(act, o.bosses).first, deckOf(o))]), LANES);
  return () => stops(true);
}

/**
 * What the next page is not drawn without (the shell's `GameClient.needs`), by its name: the page before it stays itself till
 * then, and the control he pressed on it fills. The opening's first painting, and what stands in the cab after it; a fight and
 * a stop are waited for on the chart, where she rolls on (arrive.ts).
 */
export function needs(page: string, o: LtObs | null): readonly string[] | null {
  if (page === "intro") return all(filesOf(art, INTRO.screens![0]!.picture));
  const n = o === null || !page.startsWith(`over:${SCENE_OVER}:`) ? 0 : Number(page.slice(page.lastIndexOf(":") + 1));
  return n === 0 ? null : all(n < seamPictures(o).length ? opensOn(o!, n - 1) : [...opensOn(o!, n - 1), ...held(o!).map(card)]);
}

/**
 * Has a fight's page come with whoever stands there and with her hand, which is dealt as they come; and right behind those,
 * before anything else the page could do with, the land, which its painting stands in for, and the drawings they run in. Until
 * what this returns is called: the fight is left. Regression (a first visit filmed on the owner's line, 2026-12-24): the stage
 * asked for each blow's picture as the first fight stood, and every one of them took the line from the land again.
 */
export function fightFirst(o: LtObs): () => void {
  const foes = metIn(o) ?? [];
  return fetchNow(all([...foes.map(standing), ...(encounterOf(o)?.hand ?? []).map((c) => card(String(c.card)))]), all([...landOf(landAt(o)), ...foes.flatMap(runs)]), LANES);
}

export function nextPictures(o: LtObs | null): readonly Picture[] {
  const run = o?.inner.run;
  const act = run?.act ?? 1;
  const deck = deckOf(o);
  const cards = Object.values(game.content.cards);
  const offers = OFFERED.flatMap((r) => cards.filter((c) => c.rarity === r).map((c) => String(c.id)));
  const { first, later } = foesOf(act, o?.bosses, o?.start === undefined ? undefined : String(fight(STARTS[o.start.id].fight)));
  const way = o === null ? null : onTheWay(o);
  const now = o === null ? [] : [...overPage(o), ...opensOn(o, seamPictures(o).length)];
  const met = metIn(o);
  const next = way === null || way.foes.length === 0 ? first : way.foes;
  const here = o === null ? landOnRow(act, 0) : landAt(o);
  const [soon = here, ...beyond] = o === null ? [] : landsAhead(o);
  return [
    ...(tells(run !== undefined) ? INTRO.screens!.flatMap((s) => filesOf(art, s.picture)) : []),
    ...(run === undefined ? [...scenePicture("a1-switch"), ...BUCKS_CARDS.flat().map(card)] : []),
    ...now,
    ...lineOf(here),
    ...(met === null ? [] : drawnWith(act, here, met, deck, o?.bosses)),
    ...(way === null ? [] : way.near),
    ...(soon === here ? [] : [art.picture(PLATES[soon])]),
    ...opening(soon, next, deck),
    ...moves(),
    ...next.flatMap(foePoses),
    ...deck.flatMap(car),
    ...HORSES,
    ...(way === null ? [] : way.far),
    ...beyond.flatMap((land) => [art.picture(PLATES[land]), ...landOf(land)]),
    ...offers.map(card),
    ...Object.keys(game.content.relics).map((id) => art.picture(`relic/${id}`)),
    ...later.flatMap((foe) => [...foePoses(foe), ...runs(foe)]),
    ...ALL_LAND,
    ...FINAL_NAMES.map(finalUrl),
  ];
}

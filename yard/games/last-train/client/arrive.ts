// A page the train comes to opens with its picture there. Regression (a film on a line of 80 KB a second, 2026-12-23): the
// event The Bum Steer, reached within the first minute, stood as a flat grey drawing of a train on bare green, still so
// after 12 seconds, in three of three tries: its painting was the last of all that is fetched ahead, behind every foe's
// every pose, and nothing waited for it.
//
// What each page is nothing without is named here, once for the order things are fetched in (next.ts) and once for the
// wait: the page she is on stays, she goes on rolling, and the next page comes when its picture has (`pageWaits`, for the
// step's replay; iris.tsx where no step leads there). It waits `MOST_MS` at most, so a line that is down shuts nobody
// out of a stop: then the page comes as it is, and what lands later fades in (staged.tsx).

import { LAST_STOP, caseSlots } from "../../../packages/core/src/index.ts";
import { again } from "../../../packages/shell/src/art/again.ts";
import { askFor, hasCome, hasLanded } from "../../../packages/shell/src/art/coming.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import type { Waiting } from "../../../packages/shell/src/game.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { game } from "../content/index.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import { rowOfScene } from "../mechanics/road/chart.ts";
import { story } from "../bible/story.ts";
import { art, figureUrl, pagePicture } from "./art.tsx";
import type { Bosses } from "./chart.tsx";
import { bossFight } from "./chart.tsx";
import { CAB, IN_CAB } from "./gift.tsx";
import { panelKey, seamPictures } from "./pages.tsx";
import { rigOf } from "./rail/ride.ts";
import { backdropOf, inShed } from "./scene.tsx";
import type { LtObs, Model } from "./shape.tsx";
import { ART, atStation, pageObs } from "./shape.tsx";
import { FIELD, fieldArts } from "./last-field.ts";
import { filesIn } from "./staged.tsx";
import { STOP_LOW, stopStaging } from "./stop.tsx";
import { ridersAt } from "./stopnow.ts";
import { encounterOf } from "./table.tsx";

type Picture = string | null;
/** A stop as the chart shows it. */
type MapStop = NonNullable<LtObs["inner"]["run"]["map"]>["stops"][number];

// ---- what each page draws ----------------------------------------------------------------------------------------------

// The land and the wheels, which the train's motion draws itself (rail/land.ts, rail/gear.ts) from files of their own.
const LAND = import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/land/*.webp", { eager: true, query: "?url", import: "default" });
const GEAR = import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/gear/*.webp", { eager: true, query: "?url", import: "default" });
const WHEELS = Object.entries(GEAR).flatMap(([file, url]) => (file.endsWith("/running.webp") ? [url] : []));
/** Every act's land, and all that runs on it. */
export const ALL_LAND: readonly string[] = [...Object.values(LAND), ...Object.values(GEAR)];
/** The painted horses, cut in pieces: 180 KB, for one who rides (the Devil; on the title too). */
export const HORSES: readonly string[] = Object.entries(GEAR).flatMap(([file, url]) => (file.endsWith("/horses.webp") ? [url] : []));
/** The drawings a figure runs in (rail/strides.ts), or the horse under it, if it has any. */
export const ridesIn = (art: string): readonly Picture[] => {
  if (rigOf(art) === "horse") return HORSES;
  // The sheet with its rope apart goes before the other (rail/gear.ts `strideName`).
  const [apart, whole] = ["-rope", ""].map((end) => Object.keys(GEAR).find((file) => file.endsWith(`/stride-${art.slice(art.indexOf("/") + 1)}${end}.webp`)));
  const file = apart ?? whole;
  return file === undefined ? [] : [GEAR[file]!];
};

const idle = (key: string): Picture => figureUrl(key, "idle");

/** An act's line with the run's train on it: its place, the train and its wheels. */
export const lineOf = (act: number): readonly Picture[] => [art.picture(backdropOf(act)), ...[ART.hero, ART.engine, ART.empty, ART.caboose].map(idle), ...WHEELS];
/** The land that passes behind the train, over the place's own picture (each file is named `<act>-<part>`), and the bare carriage a card laid stands on. */
export const landOf = (act: number): readonly Picture[] => [...Object.entries(LAND).flatMap(([file, url]) => (file.includes(`/land/${act}-`) ? [url] : [])), ...Object.entries(GEAR).flatMap(([file, url]) => (file.endsWith("/flatcar.webp") ? [url] : []))];

/** Buck's cab with everyone in it. */
const cab = (): readonly Picture[] => [art.picture(CAB), ...IN_CAB.map(idle)];
/** A picture of the story, by its key. */
const pictured = (picture: string): readonly Picture[] => (picture === CAB ? cab() : filesOf(art, picture));
/** A scene's picture, by the scene's id. */
export const scenePicture = (id: string): readonly Picture[] => pictured(panelKey(`scene/${id}`));

const shop = (): readonly Picture[] => [idle("trader"), idle(ART.empty)];
const shed = (): readonly Picture[] => [pagePicture("shed") ?? null, idle(ART.engine), idle(ART.hero)];

/** What an Unknown stop of an act may turn out to be, by the row it stands on: those the story has had by then, then the rest. */
function unknowns(act: number, row: number): readonly string[] {
  const all = [...EVENT_KEYS.filter((k) => EVENTS[k].act === act), ...(story.scenes.some((s) => s.key === `a${act}-deal`) ? [`a${act}-deal`] : [])];
  const late = (k: string): number => (rowOfScene(k) > row ? 2 : k in EVENTS && EVENTS[k as keyof typeof EVENTS].after !== undefined ? 1 : 0);
  return [...all].sort((a, b) => late(a) - late(b));
}

const TIER: Readonly<Record<string, string>> = { hard: "elite" };
/** The foes a fight's stop may stand, by what the chart shows of it: its kind and its mark. `opens`: those an act's first day brings. */
export function mayStand(act: number, stop: Pick<MapStop, "kind" | "marks">, bosses?: Bosses): readonly string[] {
  if (stop.kind === LAST_STOP) return [...new Set((bossFight(act, bosses)?.enemies ?? []).map((e) => String(e.enemy)))];
  const opens = (game.content.acts[act - 1]?.coldOpens ?? []).map(String);
  const may = Object.values(game.content.cases).filter((c) => c.act === act && c.tier === (TIER[stop.kind] ?? "normal") && (stop.kind !== "open" || opens.includes(String(c.id))));
  const marked = may.filter((c) => String(c.marks ?? []) === String(stop.marks ?? []));
  return [...new Set((marked.length > 0 ? marked : may).flatMap((c) => caseSlots(c).map((e) => String(e.enemy))))];
}

/**
 * What a stop on the chart opens on, as far as the chart says what it is. An Unknown stop does not: any of those it may be,
 * so what is fetched tells nobody which, and one whose name is known (the riders know some) is that one.
 */
export function stopOpens(act: number, stop: Pick<MapStop, "kind" | "row" | "marks" | "name">, bosses?: Bosses): readonly Picture[] {
  switch (stop.kind) {
    case "shop":
      return shop();
    case "water":
      return shed();
    case "pickup":
      return RIDER_KEYS.filter((k) => RIDERS[k].act === act).map(idle);
    case "find":
      return [idle(ART.empty), idle(ART.caboose)];
    case "unknown": {
      const all = unknowns(act, stop.row);
      const named = all.filter((k) => story.scenes.find((s) => s.key === k)?.title === stop.name);
      return (named.length > 0 ? named : all).flatMap(scenePicture);
    }
    default:
      return mayStand(act, stop, bosses).map((foe) => idle(ART.foe(foe)));
  }
}

/** The page itself, with nothing over it; none for one that stands on what the page before it drew. */
function pageOpens(o: LtObs): readonly Picture[] {
  const { act } = o.inner.run;
  const met = encounterOf(o);
  // With her hand and the land, for which a fight would stand under a still picture of the chart: she rolls on meanwhile.
  // Regression (a first visit filmed on a phone and a line of 130 KB a second, 2026-12-24): nothing moved for 4.7 s. What is
  // here of the land the stage has already.
  if (met !== null) return [...lineOf(act), ...met.enemies.map((e) => idle(ART.foe(String(e.enemy)))), ...met.hand.map((c) => art.picture(`card/${String(c.card)}`)), ...landOf(act).filter((url) => url !== null && !hasCome(url))];
  const { view } = o.inner.screen;
  if (view === "fence") return [...lineOf(act), ...shop()];
  if (view === "study") return inShed(o) ? shed() : lineOf(act);
  // A station is drawn in code: what stands behind it is the line.
  if (atStation(o)) return lineOf(act);
  // The last field, and whoever comes down into it.
  if (view === "over" && o.inner.screen.result === "won") return [...pictured(FIELD), ...fieldArts(o.aboard ?? []).map(idle)];
  const stop = view === "board" ? (o.road?.stop ?? null) : null;
  if (stop === null) return [];
  // Which figures and which picture, not where they stand: any window's do.
  return [...filesIn(stopStaging(o, stop, { w: 1728, h: 934 }, STOP_LOW.desk).staging), ...ridersAt(stop).map(idle)];
}

const known = new WeakMap<LtObs, Map<number, readonly string[]>>();
/** What the page an observation is drawn as is nothing without: the `n`th picture of the story over it (pages.tsx `seamPictures`), and once they are gone through the page itself. */
export function opensOn(o: LtObs, n = 0): readonly string[] {
  const of = known.get(o) ?? new Map<number, readonly string[]>();
  known.set(o, of);
  let urls = of.get(n);
  if (urls === undefined) {
    const over = seamPictures(o)[n];
    urls = [...new Set(over === undefined ? pageOpens(o) : [...(over.picture === null ? [] : pictured(over.picture)), ...(over.files ?? [])])].filter((u): u is string => u !== null);
    of.set(n, urls);
  }
  return urls;
}

// ---- the wait ----------------------------------------------------------------------------------------------------------

/** How long a page waits at most for its pictures, in ms. */
export const MOST_MS = 6000;

/** Since when each picture has been waited for, and what holds it, decoded, for the page that is coming. */
const since = new Map<string, number>();
const held = new Map<string, HTMLImageElement>();

/** Whether a page waits for one of these. It asks for them the first time it is asked, before everything else on the line, and holds those that are here ready to draw. */
export function awaits(urls: readonly string[]): boolean {
  if (typeof Image === "undefined") return false;
  const now = performance.now();
  for (const url of held.keys()) if (!urls.includes(url)) held.delete(url);
  let waits = false;
  for (const url of urls) {
    if (!held.has(url)) hold(url);
    if (hasCome(url)) continue;
    if (!since.has(url)) since.set(url, now);
    waits ||= now - since.get(url)! < MOST_MS;
  }
  return waits;
}

function hold(url: string): void {
  const img = new Image();
  held.set(url, img);
  img.fetchPriority = "high";
  const over = askFor(url);
  const here = (): void => {
    over();
    hasLanded(url);
  };
  img.onload = () => void img.decode().then(here, here);
  img.onerror = () => {
    over();
    if (!hasCome(url)) again(url, () => hasLanded(url));
  };
  img.src = url;
}

/** How often a wait outside a replay looks. */
export const LOOKS_MS = 50;
let going: ReturnType<typeof setTimeout> | null = null;
/** Goes on once none of these is waited for, at once where all are here. A press while one is on its way asks for no second. */
export function whenHere(urls: readonly string[], go: () => void): void {
  if (going !== null) return;
  if (!awaits(urls)) return go();
  going = setTimeout(() => {
    going = null;
    whenHere(urls, go);
  }, LOOKS_MS);
}

/** Forgets what was waited for, for tests. */
export function forgetWaits(): void {
  since.clear();
  held.clear();
  if (going !== null) clearTimeout(going);
  going = null;
}

/** A page by what is drawn: the screen, the stop it is at, and the story's scenes over it. */
const pageOf = (o: LtObs): string => [o.inner.screen.view, o.inner.run.act, o.inner.run.map?.at, o.road?.stop?.kind, o.road?.stop?.key, seamPictures(o).length].join();

/** Whether what the step now playing leads to is another page, and one that waits for its pictures. */
export function pageLate(m: Model): boolean {
  const { before, obs } = m;
  return before !== undefined && obs !== null && pageObs(m) === before && before !== obs && pageOf(before) !== pageOf(obs) && awaits(opensOn(obs));
}

/** Whether the step's replay stands where it is (`Views.waits`): what the page she is on plays is over, and the next one's picture is not here. */
export const pageWaits = (m: Model, at: Waiting): boolean => pageLate(m) && at.due;

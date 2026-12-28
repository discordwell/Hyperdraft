// How the comic comes on to the page: by itself before the first run, and from the title and the menu for whoever wants to
// read it again. The reader is a file of its own; while it is on its way there is only its ground.

import type { ReactNode } from "react";
import { useEffect, useSyncExternalStore } from "react";
import { useLater } from "../../../../packages/shell/src/app/later.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { pace } from "../move/pace.ts";
import { armsOf } from "../up.ts";
import type { Heard } from "../mute.tsx";
import type { Observation } from "../../rules/observe.ts";
import type { Arrival } from "../../story/comic/pages/arrival.ts";
import { heardBefore, heardIn, hears } from "./chapter/heard.ts";
import { type Act, comesTo, kept, toldSoFar } from "./chapter/keep.ts";
import type { Page } from "./page.ts";
import { type Open, READER, TELLER, album, closeAlbum, gone, hear, introRead, openAlbum, readIntro } from "./album.ts";

export const COMIC_WORDS = {
  intro: { title: "The comic", line: "How it began, in nine pages." },
  run: { title: "This run so far", line: "Its pages, one for each act that is over." },
  whole: { title: "Read this run", line: "Its comic, from the first act to how it ended. You can save it." },
  /** All of its pages were read (four of four closed it again, "I had read them already"; 2026-12-27). */
  known: { title: "Read it again", line: "The pages of this run you have read, all in one. You can save them." },
  begins: "Begin", closes: "Close", goes: "Go on",
} as const;

/** What the intro opens with is here, or can stand softly; false: it does not come. */
export const introComes = async (): Promise<boolean> => { if (!(await READER.want())) return false; const it = READER.now().it!; await it.comes(it.INTRO[0]); return true; };
/** Fetched as the title stands, before all else, for whoever has not read it: then the first press opens it at once. */
export const introAhead = async (): Promise<unknown> => ((await READER.want()) ? READER.now().it!.introAhead() : null);
/** What its other pages show, for whoever has not read it: behind what the first chart needs. */
export const introFiles = (): readonly string[] => (introRead() ? [] : (READER.now().it?.introFiles ?? []));
/** The intro, if nobody has read it here, and then what comes after it, which its last page stays for. A comic that does not come holds nobody up. `after`: it was told. */
export function tellsFirst(then: (after: boolean) => void): void {
  if (introRead()) return then(false);
  void introComes().then((came) => { if (!came) return then(false); openAlbum({ pages: READER.now().it!.INTRO, why: "tells", on: COMIC_WORDS.begins, stays: true, then: () => { readIntro(); then(true); } }); });
}
export const readsIntro = (): void => void READER.want().then((came) => { if (came) openAlbum({ pages: READER.now().it!.INTRO, why: "again", on: COMIC_WORDS.closes, then: readIntro }); });

/** Nobody waits longer than this for a page's pictures, ms: it comes with those that are here. */
const WAITS = 4000;
/** So long the end of an act waits for the storyteller, ms. Whoever is on a line that hangs goes on without the pages; they stand in the menu once they are here. */
const PATIENCE = 6000;
let over: Act | null = null, telling = 0, landed: Arrival | null = null, /** The run that is played. */ run: number | null = null;
/** Which of its pages have been read is kept beside the lines that were. */
const PAGE = "page ", sees = (of: number | null) => (id: string): void => { if (of !== null) hears(of, [PAGE + id]); };
/** Asked after every step: in the fight with an act's boss, or in one that goes badly, the storyteller is fetched, so that it is here when the act is over. */
export function mayEnd({ page, bloodMax, city }: Observation): void { run = city; if ("at" in page && page.at === "fight" && (page.rank === "boss" || (page.fight as { readonly blood: number }).blood < bloodMax / 2)) void TELLER.want(); }
/** Both that a run is told with; false: one of them does not come. */
const teller = async (): Promise<boolean> => (await Promise.all([READER.want(), TELLER.want()])).every((came) => came);
/** An act has ended, and its page waits for the page of the game that it belongs to. */
export const actIsOver = (act: Act): void => { over = act; };
export const actWaits = (): boolean => over !== null;
/** Its pages, or where the run ended with it how that came and the last one, and then what comes after them (that a run's end tells itself: asked for so by main, 2026-12-26). One that does not come holds nobody up. */
export function tellsAct(then: () => void): void {
  const act = over, mine = ++telling; over = null;
  if (act === null) return then();
  void Promise.race([teller(), new Promise<boolean>((done) => setTimeout(() => done(false), PATIENCE))]).then((came) => { /* the run has gone on, and something later is told now */ if (!came || mine !== telling) return then(); const it = TELLER.now().it!, all = act.over ? it.runPages(act.log, act.end) : null; void opens(all === null ? it.actEnds(act) : all.fresh, { why: "tells", on: COMIC_WORDS.goes, sees: sees(act.end.city), then }); });
}
/** Opens these as soon as the first of them can be seen whole. */
async function opens(pages: readonly Page[], more: Omit<Open, "pages">): Promise<void> {
  if (pages.length === 0) return;
  await Promise.race([READER.now().it!.comes(pages[more.at ?? 0]!), new Promise((done) => setTimeout(done, WAITS))]);
  openAlbum({ pages, ...more });
}
/** All pages of this run, with the last one, and to be saved, where it is over. It opens at the first that was not read, and the others can be turned back to; where all of them were, at the first of all. */
export const readsRun = (obs: Observation | null = null): void => void teller().then((came) => { if (!came) return; const of = obs?.city ?? run, { pages } = TELLER.now().it!.runPages(kept(), obs), read = of === null ? new Set<string>() : heardIn(of); void opens(pages, { why: "again", at: Math.max(0, pages.findIndex((p) => !read.has(PAGE + p.id))), sees: sees(of), on: COMIC_WORDS.closes, ...(obs === null ? {} : { saves: `Hold Fast, day ${obs.day}` }) }); });
/** What is remembered of the landing, among the lines that were read (`chapter/heard.ts`). */
const LANDING = "landing";
/** She has come to the city. */
export function hasLanded({ cargo, lights, flagship, comes }: Pick<Arrival, "cargo" | "lights" | "flagship" | "comes">, obs: Observation): void {
  const { chart, city } = obs;
  const back = chart.stops.find((s) => s.group === flagship)?.back?.map((b) => b.kind).slice(-3), came: Arrival = { cargo, lights, flagship, arms: armsOf(obs), ...(back === undefined ? {} : { back }), ...(comes === undefined ? {} : { comes }), ...((heard) => (heard.has(LANDING) ? { again: heard.has(`${LANDING} ${flagship}`) ? ("ship" as const) : ("city" as const) } : {}))(heardBefore(city)) };
  comesTo(came); landed = came; hears(city, [LANDING, `${LANDING} ${flagship}`]); run = city;
}
/** The two pages before the last battle. Read to their end they go on to it; whoever puts them away has the few words of the page under them. */
export function tellsArrival(on: () => void, called: string): void {
  const came = landed; landed = null;
  if (came !== null) void READER.want().then((is) => { if (is) void opens(READER.now().it!.arrival(came), { why: "tells", on: called, sees: sees(run), then: (read) => { if (read) on(); } }); });
}
/** What of it there is to read now, for the menu. */
export const toRead = (inRun: boolean): readonly { readonly title: string; readonly line: string; readonly go: () => void }[] => [{ ...COMIC_WORDS.intro, go: readsIntro }, ...(inRun && toldSoFar().length > 0 ? [{ ...COMIC_WORDS.run, go: () => readsRun() }] : [])];

/** `on`: what came after it stands there. */
export function Album({ on, ...heard }: Heard & { readonly on: boolean }): ReactNode {
  const open = useSyncExternalStore(hear, album, () => null), { it, lost } = useLater(READER), over = open?.leaves === true && on;
  useEffect(() => { if (over) gone(); }, [over]);
  if (open === null || over) return null;
  if (it !== null) return <it.Reader open={open} motion={pace()} heard={heard} />;
  if (lost) queueMicrotask(() => closeAlbum());
  return null;
}

/** On the page of the end: all of this run as a comic, to read and to save. */
export function ReadRun({ obs, className }: { readonly obs: Observation; readonly className: string }): ReactNode {
  const says = heardIn(obs.city).has(`${PAGE}Z`) ? COMIC_WORDS.known : COMIC_WORDS.whole;
  return <button type="button" className={className} {...useTip(says)} data-control="read-run" onClick={() => readsRun(obs)}>{says.title}</button>;
}

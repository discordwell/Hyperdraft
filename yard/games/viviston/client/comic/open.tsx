// How the comic comes on to the page: by itself before the first run, and from the title and the menu for whoever wants to
// read it again. The reader is a file of its own; while it is on its way there is only its ground.

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { useLater } from "../../../../packages/shell/src/app/later.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { pace } from "../move/pace.ts";
import type { Observation } from "../../rules/observe.ts";
import type { Arrival } from "../../story/comic/pages/arrival.ts";
import { type Act, comesTo, kept, toldSoFar } from "./chapter/keep.ts";
import type { Page } from "./page.ts";
import { type Open, READER, album, closeAlbum, hear, introRead, openAlbum, readIntro } from "./album.ts";

export const COMIC_WORDS = {
  intro: { title: "The comic", line: "How it began, in eight pages." },
  run: { title: "This run so far", line: "Its pages, one for each act that is over." },
  whole: { title: "Read this run", line: "Its comic, from the first act to how it ended. You can save it." },
  begins: "Begin", closes: "Close", goes: "Go on",
} as const;

/** Fetched behind the title, for whoever has not read it: then the first press opens it at once. */
export const introComes = async (): Promise<unknown> => ((await READER.want()) ? READER.now().it!.comes(READER.now().it!.INTRO[0]) : null);
/** The intro, if nobody has read it here, and then what comes after it. A comic that does not come holds nobody up. */
export function tellsFirst(then: () => void): void {
  if (introRead()) return then();
  void READER.want().then((came) => { if (!came) return then(); openAlbum({ pages: READER.now().it!.INTRO, why: "tells", on: COMIC_WORDS.begins, then: () => { readIntro(); then(); } }); });
}
export const readsIntro = (): void => void READER.want().then((came) => { if (came) openAlbum({ pages: READER.now().it!.INTRO, why: "again", on: COMIC_WORDS.closes, then: readIntro }); });

/** Nobody waits longer than this for a page's pictures, ms: it comes with those that are here. */
const WAITS = 4000;
let over: Act | null = null, landed: Arrival | null = null;
/** An act has ended, and its page waits for the page of the game that it belongs to. */
export const actIsOver = (act: Act): void => { over = act; };
export const actWaits = (): boolean => over !== null;
/** Its page, and then what comes after it. One that does not come holds nobody up. */
export function tellsAct(then: () => void): void {
  const act = over; over = null;
  if (act === null) return then();
  void READER.want().then((came) => { if (!came) return then(); void opens([READER.now().it!.actEnds(act)], { why: "tells", on: COMIC_WORDS.goes, then }); });
}
/** Opens these as soon as the first of them can be seen whole. */
async function opens(pages: readonly Page[], more: Omit<Open, "pages">): Promise<void> {
  if (pages.length === 0) return;
  await Promise.race([READER.now().it!.comes(pages[0]), new Promise((done) => setTimeout(done, WAITS))]);
  openAlbum({ pages, ...more });
}
/** The pages of this run, to be read again; with the last one, and to be saved, where it is over. */
export const readsRun = (obs: Observation | null = null): void => void READER.want().then((came) => { if (came) void opens(READER.now().it!.runPages(kept(), obs), { why: "again", on: COMIC_WORDS.closes, ...(obs === null ? {} : { saves: `Hold Fast, day ${obs.day}` }) }); });
/** She has come to the city. */
export function hasLanded({ cargo, lights, flagship }: Pick<Arrival, "cargo" | "lights" | "flagship">, { chart }: Observation): void {
  const back = chart.stops.find((s) => s.group === flagship)?.back?.map((b) => b.kind).slice(-3), came: Arrival = { cargo, lights, flagship, ...(back === undefined ? {} : { back }) };
  comesTo(came); landed = came;
}
/** The two pages before the last battle. Read to their end they go on to it; whoever puts them away has the few words of the page under them. */
export function tellsArrival(on: () => void, called: string): void {
  const came = landed; landed = null;
  if (came !== null) void READER.want().then((is) => { if (is) void opens(READER.now().it!.arrival(came), { why: "tells", on: called, then: (read) => { if (read) on(); } }); });
}
/** What of it there is to read now, for the menu. */
export const toRead = (inRun: boolean): readonly { readonly title: string; readonly line: string; readonly go: () => void }[] => [{ ...COMIC_WORDS.intro, go: readsIntro }, ...(inRun && toldSoFar().length > 0 ? [{ ...COMIC_WORDS.run, go: () => readsRun() }] : [])];

export function Album(): ReactNode {
  const open = useSyncExternalStore(hear, album, () => null), { it, lost } = useLater(READER);
  if (open === null) return null;
  if (it !== null) return <it.Reader open={open} motion={pace()} />;
  if (lost) queueMicrotask(() => closeAlbum());
  return null;
}

/** On the page of the end: all of this run as a comic, to read and to save. */
export function ReadRun({ obs, className }: { readonly obs: Observation; readonly className: string }): ReactNode {
  return <button type="button" className={className} {...useTip(COMIC_WORDS.whole)} data-control="read-run" onClick={() => readsRun(obs)}>{COMIC_WORDS.whole.title}</button>;
}

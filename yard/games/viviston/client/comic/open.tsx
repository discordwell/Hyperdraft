// How the comic comes on to the page: by itself before the first run, and from the title and the menu for whoever wants to
// read it again. The reader is a file of its own; while it is on its way there is only its ground.

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { useLater } from "../../../../packages/shell/src/app/later.ts";
import { pace } from "../move/pace.ts";
import { type Act, toldSoFar } from "./chapter/keep.ts";
import { READER, album, closeAlbum, hear, introRead, openAlbum, readIntro } from "./album.ts";

export const COMIC_WORDS = {
  intro: { title: "The comic", line: "How it began, in eight pages." },
  run: { title: "This run so far", line: "Its pages, one for each act that is over." },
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
/** An act has ended: its page, over the chart of the next. */
export function tellsAct(act: Act): void {
  void READER.want().then(async (came) => {
    if (!came) return;
    const it = READER.now().it!, page = it.actEnds(act);
    await Promise.race([it.comes(page), new Promise((done) => setTimeout(done, WAITS))]);
    openAlbum({ pages: [page], why: "tells", on: COMIC_WORDS.goes });
  });
}
/** The pages of this run, to be read again. */
export const readsRun = (): void => void READER.want().then(async (came) => { if (!came) return; const it = READER.now().it!, pages = toldSoFar().map(it.pageFor); if (pages.length === 0) return; await Promise.race([it.comes(pages[0]), new Promise((done) => setTimeout(done, WAITS))]); openAlbum({ pages, why: "again", on: COMIC_WORDS.closes }); });
/** What of it there is to read now, for the menu. */
export const toRead = (inRun: boolean): readonly { readonly title: string; readonly line: string; readonly go: () => void }[] => [{ ...COMIC_WORDS.intro, go: readsIntro }, ...(inRun && toldSoFar().length > 0 ? [{ ...COMIC_WORDS.run, go: readsRun }] : [])];

export function Album(): ReactNode {
  const open = useSyncExternalStore(hear, album, () => null), { it, lost } = useLater(READER);
  if (open === null) return null;
  if (it !== null) return <it.Reader open={open} motion={pace()} />;
  if (lost) queueMicrotask(closeAlbum);
  return null;
}

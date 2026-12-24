// The ask box's two sources (the YARD kit's design 2.4): the wiki file beside the page, fetched once (`askFile`), and on
// the hosted page the site's ask endpoint (ask-site.ts `askModel`). The panel shows the file's answer at once and puts the
// model's in its place when it comes; any other reply keeps the file's answer and says nothing. A question of what one
// term is goes to no model: the file holds its author's own words for that (search.ts `meaningAsked`).

import type { AskFile, AskPage, LaterPage, MetPage } from "../../../wiki/src/registry.ts";
import { OTHER_WORDS, questionLine } from "../../../wiki/src/registry.ts";

export type { ModelAnswer, WhyBody } from "./ask-site.ts";
export { ASK_MS, MOST_ASKED, askModel, cutQuestion, hostedPage } from "./ask-site.ts";

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/**
 * The wiki file beside the page (`wiki/ask.json`, relative), read once; null where there is none. A read that failed on
 * the way (no connection, a server's error, no reply in `FILE_MS`) is forgotten, so the next opening of the panel asks
 * again.
 */
let file: Promise<AskFile | null> | null = null;

const isPage = (p: unknown): p is AskPage => {
  const o = p as Partial<AskPage> | null;
  return typeof o === "object" && o !== null && typeof o.id === "string" && typeof o.title === "string" && typeof o.text === "string" && Array.isArray(o.links);
};

/** A page with the words a player brings for it taken out of its text (its last line, `OTHER_WORDS`), into `asks`, but for those of what one gets there (`gets`). */
function withAsks(p: AskPage): AskPage {
  const at = p.text.lastIndexOf("\n") + 1;
  if (!p.text.startsWith(OTHER_WORDS, at)) return p;
  const said = p.text.slice(at + OTHER_WORDS.length).replace(/\.$/, "").split(", ");
  return { ...p, text: p.text.slice(0, Math.max(0, at - 1)), asks: said.filter((w) => p.gets?.includes(w) !== true) };
}

/** A page with the questions it answers taken out of its text, where the file says each as a line (`questionLine`). */
function withQuestions(p: AskPage): AskPage {
  const { questions: had, ...rest } = p;
  const questions = (Array.isArray(had) ? had : []).filter((x) => typeof x?.q === "string" && typeof x.a === "string");
  if (questions.length === 0) return rest;
  const said = new Set(questions.map(questionLine));
  return { ...rest, text: p.text.split("\n").filter((l) => !said.has(l)).join("\n"), questions };
}

/** A page held back until a run has reached its act. One that names no act is dropped: nothing would say when it opens. */
const isLater = (p: unknown): p is LaterPage => isPage(p) && typeof (p as Partial<LaterPage>).act === "number";

/** A page held back until the foes it names have stood in front of the player. One that names none is dropped. */
const isMet = (p: unknown): p is MetPage => {
  const met = isPage(p) ? (p as Partial<MetPage>).met : undefined;
  return Array.isArray(met) && met.length > 0 && met.every((id) => typeof id === "string");
};

/** Reads the file's JSON into its shape, dropping what is not a page; null for anything else. */
export function parseAskFile(raw: unknown): AskFile | null {
  const o = raw as Partial<AskFile> | null;
  if (typeof o !== "object" || o === null || !Array.isArray(o.pages)) return null;
  const read = (p: AskPage): AskPage => withQuestions(withAsks(p));
  const later = (Array.isArray(o.later) ? o.later : []).filter(isLater).map((p): LaterPage => ({ ...read(p), act: p.act, ...(p.unsaid === true ? { unsaid: true } : {}) }));
  const met = (Array.isArray(o.met) ? o.met : []).filter(isMet).map((p): MetPage => ({ ...read(p), met: p.met }));
  return { v: 1, game: String(o.game ?? ""), title: String(o.title ?? ""), build: String(o.build ?? ""), pages: o.pages.filter(isPage).map(read), ...(later.length === 0 ? {} : { later }), ...(met.length === 0 ? {} : { met }) };
}

/**
 * How long the file's reply is waited for: a server that has said nothing by then is given up on, and the next opening
 * asks again. Only the reply's start is timed; a file coming in slowly is let come.
 */
export const FILE_MS = 15_000;

export function askFile(get: Fetch = (u, i) => fetch(u, i), ms: number = FILE_MS): Promise<AskFile | null> {
  if (file !== null) return file;
  const stop = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Regression (shell-wiki verify, round 2): a read that had no reply and no error was kept for the page's life, and
  // the ask box never came.
  const late = new Promise<never>((_, fail) => {
    timer = setTimeout(() => {
      stop.abort();
      fail(new Error("wiki/ask.json: no reply"));
    }, ms);
  });
  const replied = Promise.race([get("wiki/ask.json", { signal: stop.signal }), late]).finally(() => clearTimeout(timer));
  const read: Promise<AskFile | null> = replied
    .then(async (r) => {
      // A game with no file answers 404 (a page served without one): that is kept. A server's error is not.
      if (r.status >= 500) throw new Error(`wiki/ask.json: ${r.status}`);
      return r.ok ? parseAskFile(await r.json()) : null;
    })
    .catch(() => {
      if (file === read) file = null;
      return null;
    });
  file = read;
  return read;
}

/** Forgets the file read, for tests. */
export function forgetAskFile(): void {
  file = null;
}

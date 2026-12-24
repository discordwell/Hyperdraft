// The ask box's two sources (the YARD kit's design 2.4): the wiki file beside the page, fetched once (`askFile`), and on
// the hosted page the site's ask endpoint (`askModel`: POST `ask` relative to the game's page, the ask-server's
// contract). The panel shows the file's answer at once and puts the model's in its place when it comes; any other
// reply (an error, a limit, an old server's 405, no reply in `ASK_MS`) keeps the file's answer and says nothing. A
// question of what one term is goes to no model: the file holds its author's own words for that (search.ts `meaningAsked`).

import type { AskFile, AskPage, LaterPage, MetPage } from "../../../wiki/src/registry.ts";
import { OTHER_WORDS, questionLine } from "../../../wiki/src/registry.ts";
import type { WhyState } from "../game.ts";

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

/** The longest question sent, in code points (the endpoint's cap). */
export const MOST_ASKED = 300;
/** How long the model's answer is waited for. */
export const ASK_MS = 25_000;

/** A question cut to what is sent: trimmed, at most `MOST_ASKED` code points, never half of one. */
export const cutQuestion = (q: string): string => [...q.trim()].slice(0, MOST_ASKED).join("");

/** Whether the page is the site's (`/roguelike/<id>/`), where the ask endpoint stands beside it. */
export const hostedPage = (path: string = typeof location === "undefined" ? "" : location.pathname): boolean => /\/roguelike\/[^/]+\//.test(path);

/** A refused action's state for its Why (the endpoint reads these keys alone). */
export type WhyBody = { readonly action: string | null; readonly reason: string } & WhyState;

/** The model's answer; `held` is false where it says the wiki does not hold one (or that the question is not the game's). */
export type ModelAnswer = { readonly answer: string; readonly pages: readonly string[]; readonly held: boolean };

/**
 * Asks the site's model. `state` goes only with a Why; `act` is how far this player's runs have come, by which the
 * endpoint opens the pages the file holds back, as the panel does (an endpoint from before reads past it). Null for
 * anything but a 200 with an answer: the caller keeps the wiki's own answer.
 */
export async function askModel(q: string, opts: { readonly kind?: "ask" | "why"; readonly state?: WhyBody; readonly act?: number; readonly fetch?: Fetch; readonly ms?: number } = {}): Promise<ModelAnswer | null> {
  const question = cutQuestion(q);
  if (!/[\p{L}\p{N}]/u.test(question)) return null;
  const kind = opts.kind ?? "ask";
  const body = { q: question, kind, ...(kind === "why" && opts.state !== undefined ? { state: opts.state } : {}), ...(opts.act === undefined ? {} : { act: opts.act }) };
  const get = opts.fetch ?? ((u: string, i?: RequestInit) => fetch(u, i));
  const stop = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // A reply that never comes, even to a fetch that does not hear the abort, ends the wait at `ms`.
  const late = new Promise<null>((done) => {
    timer = setTimeout(() => {
      stop.abort();
      done(null);
    }, opts.ms ?? ASK_MS);
  });
  const asked = (async (): Promise<ModelAnswer | null> => {
    const r = await get("ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: stop.signal });
    if (r.status !== 200) return null;
    const o = (await r.json()) as { ok?: unknown; answer?: unknown; pages?: unknown; held?: unknown } | null;
    if (o === null || o.ok !== true || typeof o.answer !== "string" || o.answer.trim() === "") return null;
    const pages = Array.isArray(o.pages) ? o.pages.filter((p): p is string => typeof p === "string") : [];
    return { answer: o.answer, pages, held: o.held !== false };
  })().catch(() => null);
  try {
    return await Promise.race([asked, late]);
  } finally {
    clearTimeout(timer);
  }
}

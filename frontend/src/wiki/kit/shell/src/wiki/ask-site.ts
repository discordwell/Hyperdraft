// What answers a question that is typed whole: on the hosted page the site's ask endpoint (POST `ask` relative to the game's
// page, the ask-server's contract). Any reply but an answer (an error, a limit, an old server's 405, none in `ASK_MS`) is
// null, and the caller keeps the wiki's own words.
//
// It takes nothing from anywhere: the wiki's frame hangs on it, in clients that are not the shell's too (frame/draw.ts).

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/** What a refused action's Why sends as the fight's state (the ask endpoint's `state`, kind "why"): small, the game's own words. */
export type WhyState = { readonly hand?: readonly string[]; readonly table?: unknown };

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

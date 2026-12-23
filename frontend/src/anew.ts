/**
 * The site is put up anew many times a day, and a page opened before that is of an older build: the parts of it that load
 * only when they are needed are no longer there. Such a page loads itself again where that costs nothing: when it needs a
 * part that is gone, or when the visitor has just come to another place. Its address says where it was, and a match is on
 * the server.
 */
const TRY_MS = 1500;
const ANSWER_MS = 20_000;

/** Every build has a main script of its own name. */
const own = (): string | null => document.querySelector('script[type="module"][src]')?.getAttribute('src') ?? null;

/** The build the server hands out now; null while nobody answers. */
async function there(): Promise<string | null> {
  const stop = new AbortController();
  const late = setTimeout(() => stop.abort(), ANSWER_MS);
  try {
    const answer = await fetch('/', { cache: 'no-store', signal: stop.signal });
    return answer.ok ? /<script type="module"[^>]* src="([^"]+)"/.exec(await answer.text())?.[1] ?? null : null;
  } catch {
    return null;
  } finally {
    clearTimeout(late);
  }
}

/** Whether there is a newer build than this page is of. */
export async function newer(): Promise<boolean> {
  const mine = own(), now = mine && await there();
  return !!now && now !== mine;
}

/** Load the page again if there is a newer build of it. */
export async function anewIfOld(): Promise<boolean> {
  if (!await newer()) return false;
  location.reload();
  return true;
}

/** `load` for a part of the page. Where it does not come because the server is away, it is waited for. */
export const late = <T,>(load: () => Promise<T>) => async (): Promise<T> => {
  try {
    return await load();
  } catch (why) {
    const mine = own();
    if (mine === null) throw why;
    let now = await there();
    const away = now === null;
    while (now === null) {
      await new Promise((again) => setTimeout(again, TRY_MS));
      now = await there();
    }
    if (!away && now === mine) throw why;
    location.reload(); // a browser may keep a part that failed as failed
    return new Promise(() => undefined);
  }
};

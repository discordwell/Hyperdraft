/**
 * What is new in a game since this browser last opened it: one line over its picture, gone once the game is opened.
 * The owner's days of play were spent beside finished builds whose links nobody saw (2026-12-22).
 */
export interface News {
  said: string;
  /** When it came, as an ISO time. */
  at: string;
}

const KEY = 'hyperdraft:shelf:opened';

function opens(): Record<string, number> {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return typeof kept === 'object' && kept !== null ? (kept as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/** When this browser first saw the shelf. To somebody who comes for the first time nothing is new yet, or everything is. */
const FIRST = ' first';

/** The shelf stands before somebody. A browser that opened games before this was kept has an old friend at it. */
export function arrived(): void {
  if (Object.keys(opens()).length > 0) return;
  opened(FIRST);
}

/** Whether nobody has opened a game here yet. */
export const isNewcomer = (): boolean => Object.keys(opens()).every((id) => id === FIRST);

/** The game is opened now: what was new in it is no longer. */
export function opened(id: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...opens(), [id]: Date.now() }));
  } catch { /* the news stays */ }
}

export const unseen = (id: string, news: News | null | undefined): string | null => (news && Date.parse(news.at) > (opens()[id] ?? opens()[FIRST] ?? 0) ? news.said : null);

/** The line without "polish:" before it, the workshop's word, which the releases of 2026-12-23 still say. */
const plainly = (said: string): string => {
  const line = said.trim(), rest = line.replace(/^polish:\s*/i, '');
  return rest === line ? line : rest.charAt(0).toUpperCase() + rest.slice(1);
};

/** A game's news as its release says it: `{said, at}`, or the bare line, which came with the build of `built`. */
export function newsOf(told: unknown, built: unknown): News | null {
  const { said, at } = typeof told === 'string' ? { said: told, at: built } : (told ?? {}) as Partial<Record<keyof News, unknown>>;
  return typeof said === 'string' && plainly(said) && typeof at === 'string' && !Number.isNaN(Date.parse(at)) ? { said: plainly(said), at } : null;
}

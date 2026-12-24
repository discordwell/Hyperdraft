// One value of plain data told by another it is mostly like: the states a save keeps along the way back are the one before
// each and what changed since (session.ts). Of a run's state most stays from one stop to the next, its map, its deck, what
// it holds, so a state so told is a tenth of itself and less. Pure.

/**
 * What a value is by another. 0: the same. [value]: another one. [from, gone, ...put]: a list in which, after `from` of its
 * items, `gone` of them gave way to these. An object: by its fields, or a list of the same length by its places, those that
 * changed, each so told again; 1 for a field that went.
 */
export type Delta = 0 | 1 | readonly unknown[] | { readonly [key: string]: Delta };

const isObject = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);
/** A field with nothing in it is none, as in a save. */
const fieldsOf = (x: Readonly<Record<string, unknown>>): string[] => Object.keys(x).filter((k) => x[k] !== undefined);

function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!isObject(a) || !isObject(b)) return false;
  const fields = fieldsOf(a);
  return fields.length === fieldsOf(b).length && fields.every((k) => same(a[k], b[k]));
}

/** The shorter of the ways to say it, as a save writes it. */
const shorter = (a: Delta, b: Delta): Delta => (JSON.stringify(a).length <= JSON.stringify(b).length ? a : b);

export function deltaOf(was: unknown, is: unknown): Delta {
  if (same(was, is)) return 0;
  if (Array.isArray(was) && Array.isArray(is)) {
    const most = Math.min(was.length, is.length);
    let from = 0, back = 0;
    while (from < most && same(was[from], is[from])) from++;
    while (back < most - from && same(was[was.length - 1 - back], is[is.length - 1 - back])) back++;
    const cut = [from, was.length - from - back, ...is.slice(from, is.length - back)];
    const best = shorter([is], cut);
    return was.length !== is.length ? best : shorter(best, Object.fromEntries(is.flatMap((x, i) => ((d) => (d === 0 ? [] : [[String(i), d] as const]))(deltaOf(was[i], x)))));
  }
  if (!isObject(was) || !isObject(is)) return [is];
  const before = fieldsOf(was), now = fieldsOf(is);
  // The fields of what is made again stand in the order they had: an engine may go by it.
  const kept = before.filter((k) => is[k] !== undefined);
  if ([...kept, ...now.filter((k) => was[k] === undefined)].some((k, i) => k !== now[i])) return [is];
  const changed: Record<string, Delta> = {};
  for (const k of before) if (is[k] === undefined) changed[k] = 1;
  for (const k of now) {
    const d = was[k] === undefined ? [is[k]] : deltaOf(was[k], is[k]);
    if (d !== 0) changed[k] = d;
  }
  return shorter([is], changed);
}

/** The value that `delta` tells by `was`; what did not change is `was`'s own. */
export function patched(was: unknown, delta: Delta): unknown {
  if (delta === 0) return was;
  if (delta === 1) return undefined;
  if (Array.isArray(delta)) {
    if (delta.length === 1) return delta[0];
    const list = was as readonly unknown[], [from, gone, ...put] = delta as unknown as readonly [number, number, ...unknown[]];
    return [...list.slice(0, from), ...put, ...list.slice(from + gone)];
  }
  const out = (Array.isArray(was) ? [...(was as unknown[])] : { ...(was as object) }) as Record<string, unknown>;
  for (const [k, d] of Object.entries(delta as Readonly<Record<string, Delta>>)) {
    if (d === 1) delete out[k];
    else out[k] = patched(out[k], d);
  }
  return out;
}

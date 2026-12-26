// Small words of a sentence, for whoever makes the page (page-of.ts) and whoever tells it (tell.ts).

export const s = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const list = (of: readonly string[]): string => (of.length < 2 ? of.join("") : `${of.slice(0, -1).join(", ")} and ${of.at(-1)}`);
export const big = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
/** "3 Palm, Sling". */
export const counted = (names: readonly string[]): string => [...names.reduce((by, n) => by.set(n, (by.get(n) ?? 0) + 1), new Map<string, number>())].map(([n, k]) => (k === 1 ? n : `${k} ${n}`)).join(", ");

// Two helpers for whoever makes a page (page.ts), in which nothing is null and no list is empty for want of anything to say.

/** An object without its parts that are undefined: a page's absent parts are not there at all. */
export const only = <T extends object>(x: { readonly [K in keyof T]: T[K] | undefined }): T => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined)) as T;
/** A list, or nothing for an empty one. */
export const some = <T>(xs: readonly T[]): readonly T[] | undefined => (xs.length === 0 ? undefined : xs);

// What the stage tells the leaf it plays on.

function teller<T extends readonly unknown[]>() {
  const hearers = new Set<(...said: T) => void>();
  return { tell: (...said: T): void => { for (const h of hearers) h(...said); }, subscribe: (h: (...said: T) => void): (() => void) => { hearers.add(h); return () => { hearers.delete(h); }; } };
}

/** A heavy blow lands at a point of the stage: the gold there takes the light for a moment (Field.tsx). Nothing of it stays. */
export const landed = teller<[x: number, y: number]>();
/** The ground is swept, as a turn of hers begins: whatever lies there of itself goes too (Falls.tsx). */
export const swept = teller<[]>();

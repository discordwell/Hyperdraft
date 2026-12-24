// THROWAWAY (24 December 2026, never lands): what was tried at the last fights on Hard, each behind a name in the environment,
// so that one tree plays the game as it is (no ASK) and as it might be. ASKN='{"piece.hit":20}' turns a number.
//
// Kept, best first:
//   ASK=through ASKN='{"piece.hit":20}'    the Collection: a quarter of each piece that falls gets past her Block (5 of 20)
//   ASK=seesaw ASKN='{"seesaw.each":75}'   the Two Brothers: as one falls she loses 1 health for each 75 his brother has left
//   ASK=ko                                 the Prizefighter: he gets up once, unless the landing is twice what he had left
//   ASK=hot                                Suet: three pots, and the next is as hot as the landing that tipped this one
// Tried and dropped: over, record (Suet), steps (the Deep End), count, combo, rhythm (the Prizefighter), lift (the Brothers),
// keeps (the Collection), forgood, fewer (the Receiver), and through at the Prizefighter and the Brothers.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const ON = new Set((env["ASK"] ?? "").split(",").filter((x) => x !== ""));
const NS = JSON.parse(env["ASKN"] ?? "{}") as Record<string, number>;
export const ask = (k: string): boolean => ON.has(k);
export const askN = (k: string, n: number): number => NS[k] ?? n;

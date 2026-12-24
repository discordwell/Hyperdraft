// THROWAWAY, never lands (think:places): which ideas are laid over the rules (ASK=crater,road) and their numbers. Reads nothing of the game.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const on = new Set((env["ASK"] ?? "").split(",").filter(Boolean));
export const asked = (name: string): boolean => on.has(name);
/** A number of an idea, turned from outside: N_PIT=5. */
export const num = (name: string, n: number): number => (env[name] === undefined ? n : Number(env[name]));
export const ROAD = { pit: num("N_PIT", 6), eats: num("N_EATS", 0), bites: num("N_BITES", 5) };
export const HUNT = { shot: num("N_SHOT", 20), more: num("N_MORE", 10) };
export const DOOR = [num("N_D1", 40), num("N_D2", 0), num("N_D3", 20)];
/** ASK=ends: who stands at the right end of the beam. A foe at neither (elsewhere) is reached as ever. */
export const RIGHT = new Set<number>();
export const LEFT = new Set<number>();
export const sameEnd = (a: number, b: number): boolean => !on.has("ends") || RIGHT.has(a) === RIGHT.has(b);
/** ASK=cloak: the tricks of the hand that stay there as this turn ends (set as it ends, read at once after). */
export const HELD: { uids: readonly number[] } = { uids: [] };

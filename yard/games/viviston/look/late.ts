// The parts of the painting that are files of their own, each asked for once. Whoever asks the browser again for one that is long there gets it only after the next
// pictures are painted, several in a row where a fight opens: its ships stood a second behind the page (measured 2026-12-23). One that did not come is asked for again.
import { FLANK } from './flank.ts';

const once = <T>(get: () => Promise<T>): (() => Promise<T>) => { let it: Promise<T> | null = null; return () => (it ??= get().catch((e: unknown) => { it = null; throw e; })); };
export const theShips = once(() => import('./corvettes.ts'));
export const theArms = once(() => (FLANK.bays === undefined ? import('./arms.ts') : import('./high-arms.ts')) as Promise<typeof import('./high-arms.ts')>);
export const theWhale = once(() => import('./her.ts'));
/** The drawing of the shields. */
export const theCovers = once(() => import('../ship-painted/ahead.ts'));

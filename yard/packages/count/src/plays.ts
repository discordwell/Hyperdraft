// Many runs and many fights at once, by one player.

import type { Board, Ran } from "./boards.ts";
import type { Care } from "./fighter.ts";
import type { Threads } from "./many.ts";
import type { Plan } from "./planner.ts";
import type { Taste } from "./tastes.ts";
import type { Bend, Fought } from "./work.ts";
import type { Lesson, Worth } from "./worth.ts";

const chunks = <T>(of: readonly T[], size: number): T[][] => Array.from({ length: Math.ceil(of.length / size) }, (_, i) => of.slice(i * size, (i + 1) * size));

export async function runsOf(threads: Threads, game: string, worth: Worth, care: Care, seeds: readonly number[], { on = false, by }: { readonly on?: boolean; readonly by?: Plan | Taste } = {}): Promise<readonly Ran[]> {
  return (await threads.many("runs", chunks(seeds, 2).map((s) => ({ game, worth, care, seeds: s, on, ...(by === undefined ? {} : { by }) })))).flat();
}

export type Played = { readonly fought: readonly (Fought | null)[][]; readonly lessons: readonly Lesson[]; readonly acts: number; readonly ms: number };

/** Every board on every shuffle: `fought[board][shuffle]`. */
export async function fightsOf(threads: Threads, game: string, worth: Worth, care: Care, boards: readonly Board[], shuffles: readonly number[], { learns = false, tries = 0, lent = 0, bend }: { readonly learns?: boolean; readonly tries?: number; readonly lent?: number; readonly bend?: Bend | undefined } = {}): Promise<Played> {
  const parts = await threads.many("fights", boards.map((b) => ({ game, worth, care, boards: [b], shuffles, learns, tries, lent, bend })));
  return { fought: parts.map((p) => [...p.fought]), lessons: parts.flatMap((p) => p.lessons), acts: parts.reduce((a, p) => a + p.acts, 0), ms: parts.reduce((a, p) => a + p.ms, 0) };
}

/** `count` boards spread over the acts and the kinds of fight, the hard ones not drowned by the plain. */
export function spread(boards: readonly Board[], count: number): Board[] {
  const by = new Map<string, Board[]>();
  for (const b of boards) (by.get(`${b.act}/${b.tier}`) ?? by.set(`${b.act}/${b.tier}`, []).get(`${b.act}/${b.tier}`)!).push(b);
  const rows = [...by.values()];
  const out: Board[] = [];
  for (let i = 0; out.length < count && rows.some((r) => i < r.length); i++) for (const r of rows) if (i < r.length && out.length < count) out.push(r[i]!);
  return out;
}

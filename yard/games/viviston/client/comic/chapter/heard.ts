// Which of the narrator's lines this browser has shown in the last few runs, so that the next one is told in others as long
// as there are any. A small list beside the settings; where it cannot be kept, nothing is lost but the variety.

const KEY = "yard.viviston.lines", RUNS = 6;
type Heard = readonly (readonly [run: number, lines: readonly string[]])[];
function all(): Heard { try { const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(x) ? (x as Heard).filter((q) => Array.isArray(q) && Array.isArray(q[1])) : []; } catch { return []; } }
/** What was said in other runs than this one: its own are known by the run itself, and it is told the same whenever it is read. */
export const heardBefore = (run: number): ReadonlySet<string> => new Set(all().flatMap(([of, lines]) => (of === run ? [] : lines)));
/** What was said, and which pages were read, in this one. */
export const heardIn = (run: number): ReadonlySet<string> => new Set(all().find(([of]) => of === run)?.[1] ?? []);
export function hears(run: number, lines: readonly string[]): void {
  const had = all(), own = had.find(([of]) => of === run)?.[1] ?? [], now: Heard = [...had.filter(([of]) => of !== run), [run, [...new Set([...own, ...lines])]] as const].slice(-RUNS);
  try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* Then a line comes again sooner. */ }
}

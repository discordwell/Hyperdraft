// A promise of a game's plan (`yard/games/<id>/bible/plan.ts`, `promises`: promise N is the Nth) is shown by a test of the
// game that names it by its number. The games' own tests hold the two lists together.

/** The promise numbers a test file's text names: "promise 7", "Promise 7", "promises 1 and 7", "promises 3, 4 and 5". */
export function promisesNamed(text: string): readonly number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/\bpromises?\s+(\d+(?:\s*(?:,|and)\s*\d+)*)/gi)) for (const n of m[1]!.split(/\s*(?:,|and)\s*/)) out.push(Number(n));
  return out;
}

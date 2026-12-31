// What is said once in a player's life, beside the thing itself, the first time it is of use to him; from then on its picture says it. Kept by this browser under the game's own key and never sent.

const KEY = "yard.make-them-work.taught";
const was = new Set<string>((() => {
  try {
    const had: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(had) ? had.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
})());
export const isTaught = (what: string): boolean => was.has(what);
export function taught(what: string): void {
  was.add(what);
  try {
    localStorage.setItem(KEY, JSON.stringify([...was]));
  } catch {
    // No storage: it is said again another day.
  }
}

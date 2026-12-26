// The picture of her that stands in the page before she is drawn (asked for so, 2026-12-24: she is the first thing anybody sees of this game): whether it still stands, and what has to be there before she
// takes its place. She does so in one frame, and moves from then on; until then she is drawn out of sight.

// The page before the script has a body of its own, and stands there as it is for as long as it does (the shell's `app/early.ts`).
const root = (): HTMLElement | null => (typeof document === "undefined" ? null : (document.body.querySelector("#hf-under[data-first]")));
/** Her picture stands, and nothing of her own is seen. */
export const pictured = (): boolean => root() !== null;
/** It is the one in which she is shut: whoever has not read the intro has that (`client/ink/sheet.ts`), and the page before the script wrote down whether that is so. */
export const picturedShut = (): boolean => pictured() && document.documentElement.getAttribute("data-early-knows")?.split(" ").includes("comic") === false;
/** When it went; null: it stands, or nobody has asked yet. */
let went: number | null = null;
/** For how long she has been seen herself, in seconds: her heave begins with it. She asks for each step along her back, so the page is not searched again once it is gone. */
export function seenFor(): number {
  if (went === null) { if (pictured()) return 0; went = 0; }
  return (performance.now() - went) / 1000;
}

const lacks = new Set<string>();
/** This belongs to what is seen of her, and her picture stands until it is there. What comes back says that it is, or that it never will be. */
export function belongs(what: string): () => void {
  lacks.add(what);
  return () => { if (lacks.delete(what) && lacks.size === 0) pictureGoes(); };
}
/** Her hands and what they do belong to the title: on the page after it her containers stand in their own places in her picture. */
export function workEnds(): void {
  document.body.querySelector('.hf-first[data-of="work"]')?.remove();
  document.body.querySelector('.hf-first[data-of="load"]')?.removeAttribute("hidden");
}
/** She takes its place. */
export function pictureGoes(): void {
  const at = root();
  if (at === null) return;
  went = performance.now();
  delete at.dataset["first"];
  for (const el of at.querySelectorAll(".hf-first")) el.remove();
}

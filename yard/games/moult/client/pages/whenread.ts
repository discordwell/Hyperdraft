// What comes after the opening is made ready while its first picture is looked at, so that neither the press that opens it
// nor the one that closes it waits for that.

/** The leaf has turned to the picture, and the picture has come to rest. */
const AFTER_MS = 900;

/** Each in turn, whenever the page has nothing else to do; what is not done yet is left when the opening is closed. */
export function whenRead(...does: readonly (() => void)[]): () => void {
  let on = true;
  const next = (i: number): void => {
    if (!on || i === does.length) return;
    const now = (): void => { if (on) { does[i]!(); next(i + 1); } };
    if (typeof requestIdleCallback === "function") requestIdleCallback(now);
    else setTimeout(now, 50);
  };
  const t = setTimeout(() => next(0), AFTER_MS);
  return () => { on = false; clearTimeout(t); };
}

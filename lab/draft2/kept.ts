/** A painting drawn once is kept as it was drawn. An `img` made anew is a blank sheet for a moment, whether the browser has its
 *  picture or not, and a creature that steps out of its row to fight, and back into it, is made anew each time. */
const MOST = 60; // paintings; a table shows fewer
const kept = new Map<string, HTMLCanvasElement>();

function sheet(of: HTMLImageElement | HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [w, h];
  canvas.getContext('2d')?.drawImage(of, 0, 0);
  return canvas;
}

/** Lays what was kept over a new `img` until that is painted itself, and keeps what it paints. Answers with what takes it away. */
export function covers(img: HTMLImageElement, art: string): () => void {
  const had = kept.get(art), over = had && sheet(had, had.width, had.height);
  let last = 0, gone = false;
  if (over) {
    over.className = img.className;
    over.style.cssText = `${img.style.cssText}; position: absolute; inset: 0`;
    img.before(over);
  }
  img.decode?.().then(() => {
    if (gone) return;
    if (!had && img.naturalWidth) {
      kept.set(art, sheet(img, img.naturalWidth, img.naturalHeight));
      if (kept.size > MOST) kept.delete(kept.keys().next().value!);
    }
    last = requestAnimationFrame(() => { last = requestAnimationFrame(() => over?.remove()); });
  }, () => over?.remove());
  return () => {
    gone = true;
    cancelAnimationFrame(last);
    over?.remove();
  };
}

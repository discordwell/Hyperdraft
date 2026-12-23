// The arrows on every page that is not the fight: each goes to the nearest thing that can be pressed that way, and
// Enter presses it. With nothing gone to yet, the first arrow goes to the page's first. The fight has keys of its own.

const WAY: Readonly<Record<string, readonly [number, number]>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** The page on top, or the settings over it: whatever lies under a layer is inert. */
const onTop = (doc: Document): Element | undefined =>
  [...doc.querySelectorAll('[data-region="drawer-settings"], .m-page')].find((el) => el.closest("[inert]") === null);

/** What stands round the page's own choices: the first arrow goes past it. */
const BESIDE = '[data-region="run-bar"], [aria-label="Close"]';

type Spot = { readonly el: HTMLElement; readonly x: number; readonly y: number; readonly r: DOMRect };
const spotOf = (el: HTMLElement): Spot => {
  const r = el.getBoundingClientRect();
  return { el, r, x: r.x + r.width / 2, y: r.y + r.height / 2 };
};

/** How far `to` lies from `from` that way, what lies beside the way counted dear, and dearest what lies hardly that way at all; null where it lies another way. */
function farOf(from: Spot, to: Spot, [dx, dy]: readonly [number, number]): number | null {
  const along = (to.x - from.x) * dx + (to.y - from.y) * dy;
  if (along < 4) return null;
  // Side by side in a row or a column, the two overlap across the way and nothing is added.
  const [a0, a1, b0, b1] = dx === 0 ? [from.r.left, from.r.right, to.r.left, to.r.right] : [from.r.top, from.r.bottom, to.r.top, to.r.bottom];
  const beside = Math.max(0, Math.max(a0, b0) - Math.min(a1, b1));
  const across = Math.abs(dx === 0 ? to.x - from.x : to.y - from.y);
  return along + beside * 3 + across * 0.2 + (beside > 0 && across > along * 3 ? 5000 : 0);
}

export function installArrows(doc: Document | undefined = globalThis.document): void {
  doc?.addEventListener("keydown", (e) => {
    const way = WAY[e.key];
    if (way === undefined || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    // A volume is moved by left and right, and left by up and down.
    if (e.target instanceof Element && e.target.matches("input, textarea, select") && !(way[0] === 0 && e.target.matches('[type="range"]'))) return;
    const all = [...(onTop(doc)?.querySelectorAll<HTMLElement>('button:not(:disabled):not([tabindex="-1"]), input[type="range"]') ?? [])].map(spotOf).filter((s) => s.r.width > 0);
    if (all.length === 0) return;
    const from = all.find((s) => s.el === doc.activeElement);
    const next = from === undefined
      ? (all.find((s) => s.el.closest(BESIDE) === null) ?? all[0])
      : all.flatMap((s) => { const far = farOf(from, s, way); return far === null ? [] : [{ s, far }]; }).sort((a, b) => a.far - b.far)[0]?.s;
    e.preventDefault();
    next?.el.focus();
  });
}

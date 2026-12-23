/** A minion that dies breaks along its leads, and the pieces fall. The frame lays a copy of what is gone where it stood,
 *  and says on it how it went (`data-gone`); the pieces are cut from that copy. */
import { useEffect, useRef } from 'react';
import { still } from '../../kit/motion';

interface Bit {
  d: Path2D;
  at: [number, number];
  go: [number, number, number];
}
const LONG = 950;
/** The blow that breaks it (`Blows.tsx`) takes so long to arrive. */
const LANDS = 130;

export function Shards() {
  const own = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const over = document.querySelector<HTMLElement>('.t-moving'), sheet = own.current;
    if (!over || !sheet || still() || typeof MutationObserver === 'undefined') return;
    const falling = new Set<{ bits: Bit[]; from: HTMLCanvasElement; box: DOMRect; t0: number }>();
    let frame = 0;
    const draw = (now: number) => {
      const x = sheet.getContext('2d');
      if (!x) return;
      if (sheet.width !== innerWidth) sheet.width = innerWidth;
      if (sheet.height !== innerHeight) sheet.height = innerHeight;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, sheet.width, sheet.height);
      for (const f of falling) {
        const t = (now - f.t0) / LONG;
        if (t >= 1) {
          falling.delete(f);
          continue;
        }
        const s = Math.max(0, t);
        for (const { d, at: [cx, cy], go: [vx, vy, va] } of f.bits) {
          x.save();
          x.globalAlpha = 1 - s ** 3;
          x.translate(f.box.left + cx + vx * s, f.box.top + cy + vy * s + 620 * s * s);
          x.rotate(va * s);
          x.translate(-cx, -cy);
          x.clip(d);
          x.drawImage(f.from, 0, 0, f.box.width, f.box.height);
          x.restore();
        }
      }
      frame = falling.size ? requestAnimationFrame(draw) : 0;
      if (!falling.size) x.clearRect(0, 0, sheet.width, sheet.height);
    };
    const watch = new MutationObserver((list) => {
      for (const { addedNodes } of list) {
        for (const node of addedNodes) {
          if (node instanceof HTMLElement && node.classList.contains('hs-stone') && over.dataset.throws !== undefined) node.remove(); // `Blows` has it in the air
          if (!(node instanceof HTMLElement) || node.dataset.gone !== 'dies' || !node.classList.contains('hs-minion')) continue;
          const from = node.querySelector<HTMLCanvasElement>('.hs-on'), box = node.getBoundingClientRect();
          if (!from?.width || !box.width) continue;
          node.style.visibility = 'hidden';
          falling.add({ bits: broken(box.width, box.height), from, box, t0: performance.now() + LANDS });
          if (!frame) frame = requestAnimationFrame(draw);
        }
      }
    });
    watch.observe(over, { childList: true });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={own} className="hs-shards" aria-hidden />;
}

/** Rings and rays, as the ground of a pane is cut. */
function broken(w: number, h: number): Bit[] {
  const n = 11, cx = w / 2, cy = h * 0.4, far = Math.hypot(w, h), out: Bit[] = [];
  const point = (a: number, r: number): [number, number] => [Math.min(w, Math.max(0, cx + Math.cos(a) * r)), Math.min(h, Math.max(0, cy + Math.sin(a) * r))];
  for (const [ring, [r0, r1]] of [[0, w * 0.26], [w * 0.26, w * 0.56], [w * 0.56, far]].entries()) {
    for (let i = 0; i < n; i++) {
      const a = ((i + ring * 0.5) / n) * Math.PI * 2, b = ((i + 1 + ring * 0.5) / n) * Math.PI * 2;
      const corners = [point(a, r0), point(a, r1), point((a + b) / 2, r1 * 1.03), point(b, r1), point(b, r0)];
      const mid: [number, number] = [corners.reduce((s, p) => s + p[0], 0) / 5, corners.reduce((s, p) => s + p[1], 0) / 5];
      const d = new Path2D(`M${corners.map((p) => p.join(' ')).join('L')}Z`), m = (a + b) / 2;
      out.push({ d, at: mid, go: [Math.cos(m) * (40 + ring * 60) + (Math.random() - 0.5) * 60, Math.sin(m) * 70 - 80 * Math.random(), (Math.random() - 0.5) * 3.4] });
    }
  }
  return out;
}

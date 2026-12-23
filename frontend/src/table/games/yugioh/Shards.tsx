/** What breaks, breaks into pieces: the frame lays a copy of what is gone where it stood (`data-gone`), and it falls apart here. */
import { useEffect } from 'react';
import { still } from '../../kit/motion';

const LONG = 900;

/** Pieces of a stone, as polygons in hundredths of it, round the point where it was struck. */
function pieces(): { cut: string; at: [number, number] }[] {
  const n = 7, [cx, cy] = [46 + Math.random() * 8, 50 + Math.random() * 10], out: { cut: string; at: [number, number] }[] = [];
  const point = (a: number, r: number): [number, number] => [Math.min(100, Math.max(0, cx + Math.cos(a) * r)), Math.min(100, Math.max(0, cy + Math.sin(a) * r))];
  const lean = Math.random() * 6, turn = Array.from({ length: n + 1 }, (_, i) => lean + ((i + (i < n ? (Math.random() - 0.5) * 0.5 : 0)) / n) * Math.PI * 2);
  turn[n] = turn[0] + Math.PI * 2;
  const near = turn.map(() => 22 + Math.random() * 14);
  near[n] = near[0];
  for (let i = 0; i < n; i++) {
    const [a, b, m] = [turn[i], turn[i + 1], (turn[i] + turn[i + 1]) / 2];
    for (const ring of [[[cx, cy], point(a, near[i]), point(b, near[i + 1])], [point(a, near[i]), point(a, 150), point(m, 150), point(b, 150), point(b, near[i + 1])]] as [number, number][][]) {
      out.push({ cut: `polygon(${ring.map((p) => `${p[0].toFixed(1)}% ${p[1].toFixed(1)}%`).join(',')})`, at: [ring.reduce((s, p) => s + p[0], 0) / ring.length - cx, ring.reduce((s, p) => s + p[1], 0) / ring.length - cy] });
    }
  }
  return out;
}

/** Hides this block and lets a copy of it fall to pieces in its place. */
export function fall(copy: HTMLElement) {
  const node = copy.cloneNode(true) as HTMLElement; // the frame fades its own copy and takes it away when that ends or is stopped
  const body = node.querySelector<HTMLElement>('.yg-body'), top = node.querySelector<HTMLElement>('.yg-top');
  if (!body || !top || typeof top.animate !== 'function') return;
  delete node.dataset.gone;
  copy.style.visibility = 'hidden';
  copy.after(node);
  body.style.transition = 'none';
  const whole = top.cloneNode(true) as HTMLElement;
  whole.querySelector('.yg-crack')?.remove();
  top.remove();
  for (const { cut, at: [x, y] } of pieces()) {
    const bit = whole.cloneNode(true) as HTMLElement, lay = bit.style.transform;
    bit.style.clipPath = cut;
    bit.style.transformOrigin = '0 0';
    body.append(bit);
    const far = 0.5 + Math.random() * 0.9, spin = (Math.random() - 0.5) * 70;
    bit.animate([
      { transform: lay, opacity: 1 },
      { transform: `translate(${x * 0.05}px, ${y * 0.05}px) ${lay}`, opacity: 1, offset: 0.16, easing: 'cubic-bezier(.3,.1,.8,.6)' },
      { transform: `translate(${x * far}px, ${y * 0.5 * far + 46 + Math.random() * 60}px) ${lay} rotate(${spin}deg) scale(.82)`, opacity: 0 },
    ], { duration: LONG, fill: 'forwards' });
  }
  for (const part of body.querySelectorAll<SVGElement | HTMLElement>('.yg-sides, .yg-shade, .yg-edge, .yg-passed')) part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
  setTimeout(() => node.remove(), LONG);
}

export function Shards() {
  useEffect(() => {
    const over = document.querySelector('.t-moving');
    if (!over || still() || typeof MutationObserver === 'undefined') return;
    const watch = new MutationObserver((list) => {
      for (const { addedNodes } of list) for (const node of addedNodes) if (node instanceof HTMLElement && node.dataset.gone === 'dies' && node.classList.contains('yg-block')) fall(node);
    });
    watch.observe(over, { childList: true });
    return () => watch.disconnect();
  }, []);
  return null;
}

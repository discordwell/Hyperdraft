// What a ship of the Bitaxi breaks into: splinters of its pale spars, and now and then a pane of its glass with the leaves still behind it. All of them are cut out of the picture of the Peregrine.
type G = CanvasRenderingContext2D;
/** Where its bare spar lies in that picture, and its glass. */
const SPAR = [170, 88, 370, 24], GLASS = [700, 68, 400, 46];
/** Pointed at both ends; and broken on all sides. By parts of the length and of the height. */
const LONG = [[-0.5, 0.1], [-0.18, -0.42], [0.22, -0.30], [0.5, 0.02], [0.12, 0.36], [-0.26, 0.44]], PANE = [[-0.5, -0.12], [-0.12, -0.5], [0.34, -0.38], [0.5, 0.06], [0.08, 0.5], [-0.3, 0.3]];

/** The `n`th of them, its middle at 0,0 and so long. */
export function splinter(g: G, from: HTMLImageElement, n: number, long: number): void {
  const pane = n % 3 === 2, [x, y, w, h] = (pane ? GLASS : SPAR) as [number, number, number, number], size = pane ? 0.55 * long : long, high = pane ? 0.75 * size : 0.8 * h * Math.min(1, long / 60), k = pane ? high / h : 0.8 * Math.min(1, long / 60), at = x + ((n * 83) % Math.max(1, w - size / k));
  g.save(); g.beginPath(); (pane ? PANE : LONG).forEach(([a, b], i) => { if (i === 0) g.moveTo(a! * size, b! * high); else g.lineTo(a! * size, b! * high); }); g.closePath();
  if (pane) { g.strokeStyle = 'rgba(214,240,196,.8)'; g.lineWidth = 2.2; g.stroke(); } g.clip(); g.drawImage(from, at, y, size / k, h, -size / 2, -high / 2, size, high); g.restore();
}

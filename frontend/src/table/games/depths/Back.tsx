/** The back of a card: the case the chart lies in. The soundings run round it, and a compass star of brass holds the Sonar glass. */
import glassUrl from './paint/glass.webp?url';

type P = readonly [number, number];
const at = (r: number, turn: number): P => [50 + r * Math.sin(turn), 50 - r * Math.cos(turn)];
const line = (points: readonly P[]) => `M${points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;

/** One depth on the chart, all round: no circle, and no two alike. */
const sounding = (r: number): string => line(Array.from({ length: 48 }, (_, i): P => {
  const a = (i / 48) * 2 * Math.PI, s = 0.6 + r * 0.012, far = r * (1 + 0.1 * Math.sin(3 * a + s) + 0.07 * Math.sin(5 * a + s * 2.1) + 0.05 * Math.sin(2 * a - s));
  return [50 + far * 1.12 * Math.cos(a), 50 + far * Math.sin(a)];
}));
const SOUNDINGS = [36, 42, 48, 54, 60, 67].map(sounding).join('');

/** Four rays, each cut in two halves: one lies in the light. */
const rays = (tip: number, root: number, turn: number, side: 1 | -1): string => [0, 1, 2, 3].map((i) => {
  const a = turn + (i * Math.PI) / 2;
  return line([[50, 50], at(root, a - (side * Math.PI) / 4), at(tip, a)]);
}).join('');
const STAR = { lit: rays(43, 15, 0, 1), dark: rays(43, 15, 0, -1), litBetween: rays(33, 12, Math.PI / 4, 1), darkBetween: rays(33, 12, Math.PI / 4, -1) };

export const Back = () => (
  <span className="dp-back">
    <svg viewBox="0 0 100 100" aria-hidden>
      <path d={SOUNDINGS} fill="none" stroke="#a9dcd2" strokeOpacity=".3" strokeWidth=".7" />
      <rect x="6" y="6" width="88" height="88" fill="none" stroke="#c9a862" strokeWidth="1.5" />
      <path d={STAR.litBetween} fill="#c5a867" />
      <path d={STAR.darkBetween} fill="#6f5122" />
      <path d={STAR.lit} fill="#ecd59b" />
      <path d={STAR.dark} fill="#8d6a2c" />
      <circle cx="50" cy="50" r="28.6" fill="#1b140a" stroke="#ecd59b" strokeWidth="1.6" />
    </svg>
    <img src={glassUrl} alt="" draggable={false} />
  </span>
);

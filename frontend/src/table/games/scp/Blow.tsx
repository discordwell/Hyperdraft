/** What is seen on a door while one of the thieves gets past it. Nobody does it like another: the figure moves by `data-act` in
 *  the style sheet, and this is drawn over the door. */
import type { CSSProperties, ReactNode } from 'react';

const rays = (n: number, draw: (i: number, turn: number) => ReactNode) => Array.from({ length: n }, (_, i) => draw(i, (360 / n) * i));
const cracks = ['M50 38L44 30 47 21 38 10', 'M50 38L58 33 57 24 68 14', 'M50 38L41 42 31 40 18 47', 'M50 38L60 44 71 42 84 50', 'M50 38L47 50 53 60 48 74', 'M50 60L60 68 62 80', 'M47 50L36 58 30 71'];

const DRAWN: Record<string, ReactNode> = {
  // Chief Sato listens to the lock and turns it
  sato: <g className="scp-dial" transform="translate(50 50)"><circle r="17" fill="#23261f" stroke="#e9e3cd" strokeWidth="1.6" /><g className="scp-dial-turn">{rays(24, (i, a) => <path key={i} d={i % 6 ? 'M0 -15.4V-13.6' : 'M0 -15.4V-11'} transform={`rotate(${a})`} stroke="#e9e3cd" strokeWidth={i % 6 ? 0.6 : 1.4} />)}<circle r="6" fill="#e9e3cd" /><path d="M0 -9V0" stroke="#d3143a" strokeWidth="1.6" /></g></g>,
  // the crowbar goes in twice, and the wall is cracked for good
  venn: <g className="scp-cracks" fill="none" stroke="#fff6e4" strokeWidth="1.1" strokeLinejoin="bevel">{cracks.map((d, i) => <path key={d} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />)}</g>,
  kane: <g className="scp-cracks" fill="none" stroke="#fff6e4" strokeWidth="1.3" strokeLinejoin="bevel">{cracks.map((d, i) => <path key={d} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />)}</g>,
  // the marshal holds up a hand and the shots stop in the air
  cross: <g className="scp-halt" transform="translate(22 46)"><path d="M0 -26A26 26 0 0 1 0 26" fill="none" stroke="#fff3d6" strokeWidth="1.2" />{[-20, -11, -2, 8, 17].map((y, i) => <path key={y} d={`M72 ${y * 1.5}L${Math.sqrt(26 * 26 - y * y) + 1} ${y}`} pathLength={1} stroke="#ffd98a" strokeWidth="1.1" style={{ '--i': i } as CSSProperties} />)}</g>,
  // no alarm has ever noticed him
  noname: <g className="scp-lamp-off" transform="translate(50 12)"><circle r="5" fill="#ff3a58" /><circle r="13" fill="#ff3a58" opacity=".28" /></g>,
  // she looks right through it
  lucid: <g className="scp-gaze" transform="translate(50 46)"><path d="M-30 0C-14 -19 14 -19 30 0 14 19 -14 19 -30 0Z" fill="rgb(8 22 26 / .75)" stroke="#d9f6f2" strokeWidth="1.4" /><circle r="11" fill="none" stroke="#7fe0d6" strokeWidth="2" /><circle r="5" fill="#d9f6f2" /></g>,
  // a pass that should not work, and does
  defector: <g className="scp-pass"><rect x="34" y="22" width="32" height="21" rx="2" fill="#f3efe2" /><rect x="37" y="26" width="9" height="12" fill="#2f5aa8" /><path d="M50 28H62M50 32H62M50 36H58" stroke="#59564b" strokeWidth="1.4" /><path className="scp-pass-line" d="M6 50H94" stroke="#6dffb4" strokeWidth="1.6" /></g>,
  // all of them behind one shield
  helix: <g className="scp-ram" transform="translate(50 50)" stroke="#fff6e4" strokeWidth="1.8">{rays(14, (i, a) => <path key={i} d={i % 2 ? 'M0 -12V-34' : 'M0 -16V-48'} pathLength={1} transform={`rotate(${a + 6})`} />)}</g>,
  // two cards burn, and she is on the other side
  redline: <g className="scp-rite" fill="none" stroke="#ff4a3a" strokeWidth="1.1"><circle cx="50" cy="50" r="27" pathLength={1} /><path d="M50 23L73.4 63.5H26.6Z" pathLength={1} /><path d="M50 77L26.6 36.5H73.4Z" pathLength={1} /></g>,
  // he steps in front
  king: <g className="scp-volley" fill="#fff3c8">{[[36, 34], [58, 46], [44, 60]].map(([x, y], i) => <path key={x} d="M0 -13L3 -3 13 0 3 3 0 13 -3 3 -13 0 -3 -3Z" transform={`translate(${x} ${y})`} style={{ '--i': i } as CSSProperties} />)}</g>,
  lock: <g className="scp-padlock" transform="translate(50 48)"><path className="scp-shackle" d="M-9 0V-9A9 9 0 0 1 9 -9V0" fill="none" stroke="#e9e3cd" strokeWidth="4" /><rect x="-14" y="-1" width="28" height="22" rx="3" fill="#e9cb38" /><circle cy="8" r="3" fill="#26241c" /><path d="M0 8V15" stroke="#26241c" strokeWidth="2.4" /></g>,
};

export function Blow({ act }: { act: string }) {
  return <svg className="scp-blow" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden>{DRAWN[act] ?? DRAWN.helix}</svg>;
}

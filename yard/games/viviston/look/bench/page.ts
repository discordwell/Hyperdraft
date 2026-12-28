// Her eyes without the game: time and all there is to see are given to them from outside (`panes.mjs`).
import { eyesOn } from '../eyes.ts';
import { atWork } from '../gaze.ts';
import her from '../art/bays-sperm.webp';
import { BODY } from '../body/sperm.ts';
(document.getElementById('her') as HTMLImageElement).src = her;
let T = 0; performance.now = () => T;
const still = new URLSearchParams(location.search).has('still'), eyes = eyesOn(document.getElementById('eyes')!, still, BODY)!; eyes.lies(0, 250, 1536 / BODY.w, 1536, 1024);
const marks = document.getElementById('marks')!;
Object.assign(window, { run(ms: number) { for (let t = 0; t < ms; t += 20) { T += 20; eyes.step(); } }, eyes, atWork,
  points(x: number, y: number) { dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y })); },
  mark(all: [number, number, string][]) { marks.innerHTML = all.map(([x, y, s]) => (s === 'pointer' ? `<u style="left:${x}px;top:${y}px"></u>` : `<i style="left:${x}px;top:${y}px"></i><b style="left:${x}px;top:${y}px">${s}</b>`)).join(''); } });
document.body.dataset.ready = '1';

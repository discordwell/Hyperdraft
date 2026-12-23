// The bench: ?still=<name>. Every page is 1728 by 934, drawn at `ss` pixels for one.
import { Page, U, canvas, load } from './units.js'; import { arm } from './arm.js'; import { H, P, box, her, node, shoulder, stands, wound } from './her.js';
const q = new URLSearchParams(location.search), SS = Number(q.get('ss') ?? 2), out = document.getElementById('out'), x = out.getContext('2d'); out.width = 1728; out.height = 934; x.imageSmoothingQuality = 'high';
const lay = (X = 0, Y = 0, W = 1728, HH = 934) => x.drawImage(canvas, X, Y, W, HH), say = (t, X, Y) => { x.font = '500 15px system-ui, sans-serif'; x.fillStyle = '#e9ddd2'; x.fillText(t, X, Y); };
const cam = (at, yaw, lens, mid = [0.5, 0.5], pitch = 0, near = 0) => ({ at, yaw, lens, mid, pitch, near: near || at[2] });
const O = (seed) => ({ is: 'organs', seed });
const held = (p, paint, X, Y, k, turn = 0) => p.stick(`box-${paint}`, X, Y, k, { turn });
const STILLS = {
  // four bays of one size: hers at first, a hammer taken, a glasshouse; three arms: thrown, reaching, closed round something
  bays: async () => { const p = new Page(1728, 934, SS, cam([760, -40, 1980], 0.30, 1230, [0.42, 0.56], 0, 1800)); p.sky([92, 84, 44]);
    her(p, { bays: [O(0), O(1), { is: 'hammer' }, { is: 'green' }, O(3), O(2)], boxes: 34 }); const at = (i) => { const [X, Y, k] = node(p, i); return { root: [X, Y], k }; };
    const a = at(3), b = at(1), c = at(4);
    held(p, 'yellow', b.root[0] - 150, b.root[1] - 90, 0.8, -0.05); arm(p, 'arm-spread', { ...b, k: b.k * 1.05, flip: true, wrist: [b.root[0] - 176, b.root[1] - 262], aim: 1.45, grip: 0.45 }); shoulder(p, 1); for (const [w, on] of [['ngaire', 1.32], ['pim', 1.42], ['luis', 3.5], ['wiebke', 4.62]]) stands(p, w, on);
    arm(p, 'arm-spread', { ...a, k: a.k * 1.12, wrist: [a.root[0] + 40, a.root[1] - 330], aim: -1.1, grip: -0.15 }); shoulder(p, 3); held(p, 'blue', a.root[0] + 330, a.root[1] - 450, 0.62, -0.5);
    arm(p, 'arm-spread', { ...c, k: c.k * 1.12, wrist: [c.root[0] + 290, c.root[1] - 120], aim: 0.25, grip: 0.1 }); shoulder(p, 4); p.done(); lay(); return p.draws; },
  fight: async () => { const p = new Page(1728, 934, SS, cam([76, 114, 1022], 1.0, 916, [0.496, 0.24], 0, 950)); await fight(p); p.done(); lay(); return p.draws; },
};
async function fight(p, t = 0) {
  p.sky([-300, -300, 40]); p.stick('city', 1430, 120, 0.86, {}); for (const [X, Y, k] of [[1290, 214, 0.62], [1500, 262, 1.0]]) { p.stick('small', X, Y, k, {}); }
  her(p, { bays: [O(0), O(1), O(2), { is: 'hammer' }, O(0), { is: 'green' }, O(3), O(1)], boxes: 50, dock: false, engines: false }); wound(p, 1, 0.80, 0.9); p.stick('dock', 88, 322, 1.02, {});
  const R = [1130, 668], k = 0.92; for (const [X, Y] of [[640, -118], [650, -70], [632, -14]]) p.stick('flame', R[0] + (X + 90) * k, R[1] + (Y + 0) * k, 0.62, {}); p.stick('raider', ...R, k, {}); p.stick('film', R[0] + 250, R[1] - 20, 0.92, {}); p.stick('film', R[0] - 420, R[1] + 40, 0.52, { flip: true });
  const n = (i) => node(p, i), at = (i) => n(i).slice(0, 2);
  arm(p, 'arm-spread', { root: at(6), wrist: [R[0] + 272, R[1] - 150], k: 0.92, aim: 1.95 }); shoulder(p, 6, 1.3);
  arm(p, 'arm-fist', { root: at(3), wrist: [R[0] - 88, R[1] - 236], k: 0.92 }); shoulder(p, 3, 1.2);
  arm(p, 'arm-press', { root: at(2), wrist: [at(2)[0] + 6, at(2)[1] + 190], k: 0.92, aim: 2.25, grip: 0.1 }); shoulder(p, 2);
}
window.done = (async () => { await load(); const t = performance.now(), draws = await STILLS[q.get('still')](); return { ms: Math.round(performance.now() - t), draws }; })();

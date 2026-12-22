import { placesOf } from '~/wt/minecraft/frontend/src/table/games/minecraft/scene/places.ts';
import { camera } from '~/wt/minecraft/frontend/src/table/games/minecraft/scene/gl.js';
const w = 390, h = 799; const p = placesOf(w, h); const L = p.L;
const show = (cam, n) => { const a = cam.project(L.at(L.x0 - L.tile * 3, L.H[1], L.z[1] + 11)), b = cam.project(L.at(L.x1 + L.tile * 3, L.H[1], L.z[1] + 11)), l = cam.project(L.at(L.x0 - L.tile*3, L.H[0], L.z[0])), r = cam.project(L.at(L.x0- L.tile*3, L.H[2], L.z[2] + 22)), fl = cam.project(L.at(L.x1, L.H[0], L.z[0])), fr = cam.project(L.at(L.x1, L.H[2], L.z[2] + 22)); console.log(n, 'my foot', a.map(Math.round), 'their back', b.map(Math.round), 'near', l.map(Math.round), r.map(Math.round), 'gate', fl.map(Math.round), fr.map(Math.round)); };
show(p.cam, 'now');
for (const [pitch, div, dist, cy] of [[46, 4.55, 26, .41], [43, 4.55, 26, .41], [42, 4.7, 26, .4], [40, 4.55, 24, .4]]) show(camera({ target: L.at(L.cx, L.floor + 6, L.z[1] + L.W[1] / 2), yaw: -90, pitch, dist, px: w / div, cx: w / 2, cy: h * cy, w, h }), [pitch, div, dist, cy].join());

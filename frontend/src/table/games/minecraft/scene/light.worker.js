// Builds the land once and works out the light of an hour, beside the page so that the page never waits for it.
import { buildLand, layoutOf } from './land.js';
import { Q, bake, gridOf } from './light.js';
import { U, meshOf } from './vox.js';

let land = null;
self.onmessage = ({ data }) => {
  if (data.is === 'land') {
    const L = layoutOf(data.phone), v = buildLand(L), mesh = meshOf(v, data.phone ? [0, 3] : [3, 5]);
    land = { grid: gridOf(v), min: [0, -L.floor / U, -L.back / U] };
    const faces = mesh.data.slice(); // only what is used of the buffer
    self.postMessage({ is: 'land', mesh: { data: faces, quads: mesh.quads }, min: land.min, size: [land.grid.w / Q, land.grid.h / Q, land.grid.d / Q] }, [faces.buffer]);
  } else if (data.is === 'light' && land) {
    const g = { ...land.grid, solid: land.grid.solid.slice(), alb: land.grid.alb.slice() };
    for (const { lo, hi } of data.solid) { // what is built stands in the light
      const a = lo.map((v, i) => Math.floor((v - land.min[i]) * Q + .3)), b = hi.map((v, i) => Math.ceil((v - land.min[i]) * Q - .3));
      for (let y = a[1]; y < b[1]; y++) for (let z = a[2]; z < b[2]; z++) for (let x = a[0]; x < b[0]; x++) {
        if (x < 0 || y < 0 || z < 0 || x >= g.w || y >= g.h || z >= g.d) continue;
        const j = x + g.w * (z + g.d * y); g.solid[j] = 1; g.alb.set([.4, .36, .32], j * 3);
      }
    }
    const light = bake(g, land.min, data.sky, data.torches);
    self.postMessage({ is: 'light', light }, [light.out.buffer]);
  }
};

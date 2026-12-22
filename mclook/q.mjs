import { buildLand, layoutOf } from '~/wt/minecraft/frontend/src/table/games/minecraft/scene/land.js';
import { meshOf } from '~/wt/minecraft/frontend/src/table/games/minecraft/scene/vox.js';
for (const p of [false, true]) { const t = Date.now(); const l = buildLand(layoutOf(p)); const v = l.vox ?? l; const m = meshOf(v); console.log(p, m.quads, Date.now() - t); }

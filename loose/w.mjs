import { world, torches, VIEW, PITCH } from '~/wt/minecraft/scripts/minecraft-art/world.mjs';
import { render } from '~/wt/minecraft/scripts/minecraft-art/trace.mjs';
import * as L from '~/wt/minecraft/scripts/minecraft-art/light.mjs';
import { png } from '~/wt/minecraft/scripts/minecraft-art/png.mjs';
import { writeFileSync } from 'node:fs';
for (const n of process.argv.slice(2)) { const t = Date.now(); const m = world(); if (n === 'TORCH') torches(m); const r = render(m, { pitch: PITCH, px: 3, view: VIEW, light: L[n], spp: 1, rays: 16 }); writeFileSync(`/tmp/w-${n}.png`, png(r.width, r.height, r.data)); console.log(n, r.width, r.height, m.boxes.length, Date.now() - t); }

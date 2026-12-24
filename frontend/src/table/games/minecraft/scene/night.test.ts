/** By night a figure is told from the dark ground by what burns in its face. */
import { expect, it } from 'vitest';
import { FIGS, lightsOf } from './folk.js';
import './folk2.js';

const lightsIn = (name: string) => FIGS[name].parts.flatMap((p) => (p.vox ? lightsOf(p.vox) : []));

it('the darkest of the night have eyes that burn', () => {
  for (const name of ['Enderman', 'Ender Dragon', 'Wither Skeleton', 'Shadow Crawler', 'Spider', 'Creeper', 'Zombie', 'Warden']) expect(lightsIn(name), name).not.toEqual([]);
});

it('an Enderman burns in its two eyes and nowhere else, though stars are strewn over all of it', () => {
  expect(lightsIn('Enderman').map((l) => l.n)).toEqual([4, 4]);
});

// At the stop of one of the gods' daemons: whoever was to be there has been driven out, and lies about on the ground behind him, in
// the shade and a little out of focus. The page says who and where the floor is (../../table.tsx `sceneOf`, `scenery`); each
// lies as he is painted for the end of his own fight (who.ts). Nobody waits for their pictures.

import * as T from 'three';
import type { StageScene } from '../../../../../packages/shell/src/game.ts';
import { fetchPainted } from '../painted.ts';
import { file } from './files.ts';
import { pane, type Pane } from './pane.ts';
import { paintedAs, sheetOf } from './who.ts';

type Says = StageScene['scenery'];
/** Behind whoever stands there, and how many lie there at the most. */
const Z = -.35, MOST = 3;
/** Where each lies across the stage, how far up from the floor's edge, how large and how dark: no two of them alike. */
const PLACES = [{ x: .53, up: .012, k: .92, dark: .5 }, { x: .93, up: .016, k: .86, dark: .42 }, { x: .73, up: .024, k: .8, dark: .36 }] as const;

/** Lays them into a world. */
export function withDrivenOut<W extends { readonly root: T.Object3D; animate(time: number, mood?: StageScene['mood'], says?: Says): void }>(world: W): W {
  const all = new T.Group(); world.root.add(all);
  let told = '', lie: { readonly it: Pane; readonly pose: string; readonly flip: boolean }[] = [];
  function lays(names: readonly string[]): void {
    all.clear(); lie = [];
    names.slice(0, MOST).forEach((name, i) => {
      const who = paintedAs(name), sheet = who === null ? null : sheetOf(who.sheet);
      if (who === null || sheet === null || !(who.acts.lies in sheet.cuts)) return;
      const url = file(who.sheet), mine = told;
      void fetchPainted(url).then(() => {
        if (told !== mine) return;
        const it = pane(url, sheet, who.acts.tone); it.mesh.renderOrder = 1+i; it.uniforms.soft.value = 1.1; it.uniforms.dark.value = 1-PLACES[i]!.dark; it.mesh.userData['i'] = i;
        all.add(it.mesh); lie.push({ it, pose: who.acts.lies, flip: i%2 === 1 });
      }, () => undefined);
    });
  }
  return { ...world, animate(time: number, mood?: StageScene['mood'], says?: Says): void {
    world.animate(time, mood, says);
    const now = String(says?.['lies'] ?? '');
    if (now !== told) { told = now; lays(now === '' ? [] : now.split(' ')); }
    if (lie.length === 0) return;
    const wide = Number(says?.['wide'] ?? 2.56), floor = Number(says?.['floor'] ?? .734), high = Number(says?.['high'] ?? .37), near = 5-Z;
    for (const { it, pose, flip } of lie) {
      const at = PLACES[it.mesh.userData['i'] as number]!, k = high*at.k*near;
      it.uniforms.time.value = time; it.show(pose, { flip });
      it.mesh.scale.setScalar(k); it.mesh.position.set((at.x-.5)*wide*near, (.5-floor+at.up)*near, Z);
    }
  } };
}

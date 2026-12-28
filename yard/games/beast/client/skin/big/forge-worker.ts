// Shapes the machines and the stone beside the page (forge-ahead.ts), those one meets first before the others.

import { burningPiece } from '../fodder/burning_piece.ts';
import { celebrant } from '../fodder/celebrant.ts';
import { type Build, type Kit, Piece } from '../kit.ts';
import { makeFist, makeGiant } from '../scp_2317.ts';
import { makeFire } from '../scp_457.ts';
import { forgedSoFar } from './forge.ts';
import { oldAI } from './scp_079.ts';
import { sculpture } from './scp_173.ts';
import { clockworks } from './scp_914.ts';

/** As much of a figure's kit as its shapes ask for: nobody sees this one, and nothing of it moves. */
function shapes(build: Build): void {
  const body = new Piece(), quiet = (): void => {};
  build({ body, facing: -1, who: 0, joint: (parent: Piece, x = 0, y = 0, z = 0) => { const p = new Piece(); p.position.set(x, y, z); parent.add(p); return p; }, turn: quiet, move: quiet, face: quiet, reaches: quiet, goes: quiet, man: quiet, stands: () => 0, wears: () => 0 } as unknown as Kit);
}
const told = new Set<string>();
for (const make of [() => shapes(sculpture), () => shapes(clockworks), () => shapes(oldAI), () => makeGiant('', () => null), () => makeFist('', () => null), () => makeFire('', () => null), () => makeGiant('', null), () => shapes(burningPiece), () => shapes(celebrant)]) {
  make();
  for (const it of forgedSoFar(told)) postMessage(it, { transfer: [...new Set([it.index.buffer, ...it.all.map(([, numbers]) => numbers.buffer)])] });
}
postMessage('done');

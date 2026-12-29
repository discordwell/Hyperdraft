/** What flies and strikes in an attack: paper shapes in a box of 100, in one colour with a pale edge. */
import { painted } from './strikes';
import type { ReactNode } from 'react';
import type { Sprite } from './blows';
import { GLYPHS } from './signs';

const P = (d: string) => <path d={d} />;

/** Only what has no painting yet (`strikes/`). */
const SHAPES: Partial<Record<Sprite, ReactNode>> = {
  star: P(GLYPHS.any),
  bolt: P('M62 2L20 56L44 56L34 98L80 40L54 40Z'),
  note: P('M36 78C36 90 8 92 8 78C8 66 26 64 30 68L30 14L84 4L84 66C84 80 56 82 56 68C56 56 74 54 78 58L78 24L36 32Z'),
  mask: P('M8 20C30 30 70 30 92 20C98 56 80 92 50 98C20 92 2 56 8 20ZM22 44C28 36 40 38 42 48C36 54 26 54 22 44ZM78 44C72 36 60 38 58 48C64 54 74 54 78 44ZM30 70C42 80 58 80 70 70C64 88 36 88 30 70Z'),
  zz: P('M10 8L56 8L56 22L30 50L58 50L58 64L8 64L8 50L34 22L10 22ZM62 52L94 52L94 62L76 82L96 82L96 94L58 94L58 84L78 64L62 64Z'),
  confetti: P('M20 12C44 20 30 44 52 50C76 56 60 78 84 90L74 98C48 86 64 62 42 56C20 50 34 28 12 22Z'),
};

export const Shape = ({ of, colour }: { of: Sprite; colour?: string }) => (painted(of) ? <img className="kin-sprite" src={painted(of)} alt="" decoding="sync" /> :
  <svg viewBox="-6 -10 112 120" className="kin-sprite" data-of={of} style={{ color: colour }} aria-hidden><g fill="currentColor" fillRule="evenodd">{SHAPES[of]}</g></svg>
);

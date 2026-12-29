/** What flies and strikes in an attack: paper shapes in a box of 100, in one colour with a pale edge. */
import type { ReactNode } from 'react';
import type { Sprite } from './blows';
import { GLYPHS } from './signs';
import { painted } from './strikes';

const P = (d: string) => <path d={d} />;
const stroke = (d: string, w: number) => <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

const GEAR = (() => {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 46 : 36;
    for (const o of [-0.13, 0.13]) d += `${d ? 'L' : 'M'}${(50 + r * Math.cos(a + o)).toFixed(1)} ${(50 + r * Math.sin(a + o)).toFixed(1)}`;
  }
  return `${d}ZM50 34A16 16 0 1 0 50 66A16 16 0 1 0 50 34Z`;
})();

const WEB = (() => {
  const at = (r: number, i: number) => `${(50 + r * Math.cos((i / 8) * Math.PI * 2 + 0.2)).toFixed(1)} ${(50 + r * Math.sin((i / 8) * Math.PI * 2 + 0.2)).toFixed(1)}`;
  let d = '';
  for (let i = 0; i < 8; i++) d += `M50 50L${at(48, i)}`;
  for (const r of [16, 30, 44]) for (let i = 0; i < 8; i++) d += `M${at(r, i)}Q${at(r * 0.72, i + 0.5)} ${at(r, i + 1)}`;
  return d;
})();

const SHAPES: Record<Sprite, ReactNode> = {
  ember: P(GLYPHS.ember), rain: P(GLYPHS.rain), leaf: P(GLYPHS.leaf), sun: P(GLYPHS.sun), moon: P(GLYPHS.moon), any: P(GLYPHS.any),
  star: P(GLYPHS.any),
  drop: P('M50 4C60 28 80 46 80 66C80 84 67 96 50 96C33 96 20 84 20 66C20 46 40 28 50 4Z'),
  puff: P('M22 72C6 70 4 48 20 44C18 24 42 14 54 28C68 16 90 28 84 48C98 54 94 76 78 76C68 88 50 86 46 78C38 84 26 82 22 72Z'),
  gear: P(GEAR),
  bolt: P('M62 2L20 56L44 56L34 98L80 40L54 40Z'),
  thorn: P('M2 46L66 42L62 26L98 50L62 74L66 58L2 54Z'),
  note: P('M36 78C36 90 8 92 8 78C8 66 26 64 30 68L30 14L84 4L84 66C84 80 56 82 56 68C56 56 74 54 78 58L78 24L36 32Z'),
  root: P('M34 100C40 70 30 56 42 38C48 28 44 16 50 2C60 18 54 30 60 42C68 56 58 74 68 100ZM40 60C28 56 24 44 14 40C22 54 26 66 38 70ZM60 54C72 48 74 36 86 30C82 46 76 60 62 66Z'),
  claws: P('M20 6C34 34 34 62 14 94C46 68 48 32 20 6ZM48 2C64 34 64 66 44 98C78 70 78 30 48 2ZM78 8C90 36 88 62 72 90C100 66 102 34 78 8Z'),
  paw: P('M14 27C22 25 28 34 26 44C24 53 14 54 8 46C3 38 6 29 14 27ZM36 8C45 7 49 18 47 28C45 37 36 38 31 30C26 21 28 9 36 8ZM64 8C72 9 74 21 69 30C64 38 55 37 53 28C51 18 55 7 64 8ZM86 27C94 29 97 38 92 46C86 54 76 53 74 44C72 34 78 25 86 27ZM50 40C67 40 73 52 82 60C94 70 90 94 72 94C62 94 58 91 50 91C42 91 38 94 28 94C10 94 6 70 18 60C27 52 33 40 50 40Z'),
  gavel: P('M10 26L44 4L56 20L22 44ZM28 38L46 26L96 84L84 94ZM2 30L10 24L24 46L16 52ZM42 4L50 -2L64 18L56 24Z'),
  page: P('M14 12L72 4L88 84L28 94ZM28 26L68 20L70 27L30 33ZM31 44L71 38L73 45L33 51ZM34 62L62 58L64 65L36 69Z'),
  hand: P('M22 96C10 74 4 58 2 44C6 36 14 40 20 54L22 20C26 10 34 12 35 22L38 46L42 8C48 -2 56 2 56 12L56 46L64 14C70 6 78 10 76 20L70 52L80 36C88 30 94 36 90 46C84 66 78 82 72 96Z'),
  shield: P('M50 2L92 14C94 54 80 82 50 98C20 82 6 54 8 14ZM50 16L22 24C22 52 32 70 50 82Z'),
  ring: stroke('M50 6A44 44 0 1 0 50 94A44 44 0 1 0 50 6', 7),
  scythe: P('M4 40C22 6 66 -4 98 20C72 14 48 18 38 32L94 92L86 98L30 40C22 40 12 40 4 40Z'),
  jaw: P('M2 4L98 4C98 30 92 44 86 58L80 34L70 66L60 36L50 72L40 36L30 66L20 34L14 58C8 44 2 30 2 4Z'),
  web: stroke(WEB, 2.6),
  needle: P('M2 50C24 38 52 42 98 50C52 58 24 62 2 50Z'),
  feather: P('M96 4C60 4 26 24 16 62L4 94L12 98L24 70C64 70 92 44 96 4ZM26 62C40 42 56 30 74 20C62 36 46 50 26 62Z'),
  coin: P('M50 4A46 46 0 1 0 50 96A46 46 0 1 0 50 4ZM50 16A34 34 0 1 1 50 84A34 34 0 1 1 50 16ZM50 28L58 44L74 46L62 58L66 74L50 66L34 74L38 58L26 46L42 44Z'),
  mask: P('M8 20C30 30 70 30 92 20C98 56 80 92 50 98C20 92 2 56 8 20ZM22 44C28 36 40 38 42 48C36 54 26 54 22 44ZM78 44C72 36 60 38 58 48C64 54 74 54 78 44ZM30 70C42 80 58 80 70 70C64 88 36 88 30 70Z'),
  zz: P('M10 8L56 8L56 22L30 50L58 50L58 64L8 64L8 50L34 22L10 22ZM62 52L94 52L94 62L76 82L96 82L96 94L58 94L58 84L78 64L62 64Z'),
  lash: stroke('M2 92C30 96 20 40 48 46C74 50 60 8 98 6', 5),
  fist: P('M14 34C16 20 30 18 36 24C40 14 56 14 58 24C64 18 78 20 80 32C94 36 96 50 90 62C86 82 72 94 48 94C22 94 8 78 8 56C8 46 8 38 14 34ZM30 46L30 58L36 58L36 46ZM52 46L52 58L58 58L58 46ZM74 50L74 60L79 60L79 50Z'),
  confetti: P('M20 12C44 20 30 44 52 50C76 56 60 78 84 90L74 98C48 86 64 62 42 56C20 50 34 28 12 22Z'),
  blade: P('M98 2C74 44 44 76 12 96L4 88C30 62 60 30 98 2Z'),
  petal: P('M50 4C78 24 84 62 50 96C16 62 22 24 50 4Z'),
  wave: P('M0 100C4 54 22 22 54 12C80 4 98 22 96 42C94 56 78 60 72 50C68 42 76 34 82 38C78 28 62 30 56 44C48 64 66 90 100 100Z'),
};

export const Shape = ({ of, colour }: { of: Sprite; colour?: string }) => (painted(of) ? <img className="kin-sprite" data-painted={of} src={painted(of)} alt="" decoding="sync" /> :
  <svg viewBox="-6 -10 112 120" className="kin-sprite" data-of={of} style={{ color: colour }} aria-hidden><g fill="currentColor" fillRule="evenodd">{SHAPES[of]}</g></svg>
);

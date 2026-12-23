/** The dyes of the cloth, and what each kind of land gives it. */
export type Dye = 'W' | 'U' | 'B' | 'R' | 'G' | 'C';
export type Brush = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export const INK = '#21172a';
export const GOLD = '#dcb25c';
export const CREAM = '#f3e8cc';

export interface Palette {
  ground: string;
  leaf: [string, string];
  bloom: string[];
}

/** Ground, leaves and flowers of each kind of land; `disc` is the heart of its blossom, `petals` what stands round it. */
export const LAND: Record<Dye, Palette & { disc: string; petals: [string, string]; crown: [string, string]; under: string }> = {
  W: { ground: '#8a8456', leaf: ['#8f9b62', '#cfc887'], bloom: ['#f3e8cc', '#e8c766'], disc: '#f5edcf', petals: ['#fffaf0', '#f0dca6'], crown: ['#a9a05a', '#efe3a4'], under: '#6b6436' },
  U: { ground: '#23506b', leaf: ['#4d8597', '#a3c4c0'], bloom: ['#f3e8cc', '#9cc3d6'], disc: '#a9d2e4', petals: ['#e4f0f2', '#9cc3d6'], crown: ['#3f7f9c', '#a9d2de'], under: '#1c4560' },
  B: { ground: '#33243d', leaf: ['#64707a', '#9ba49a'], bloom: ['#b99ab8', '#d8c3cf'], disc: '#c3aec6', petals: ['#d9c4d6', '#9d82a3'], crown: ['#5d4a68', '#a78fae'], under: '#241930' },
  R: { ground: '#7c2f35', leaf: ['#6b7f62', '#a3ab7c'], bloom: ['#d9604f', '#f0a28a'], disc: '#ef9378', petals: ['#f2a48c', '#d9604f'], crown: ['#a8443a', '#ee9a72'], under: '#5e2227' },
  G: { ground: '#1d4745', leaf: ['#4f8262', '#9fb877'], bloom: ['#f3e8cc', '#e7a59b'], disc: '#a5cf93', petals: ['#f3e8cc', '#c8dba4'], crown: ['#4a7d55', '#a3c277'], under: '#15332f' },
  C: { ground: '#4a4350', leaf: ['#7b7a72', '#b9b4a0'], bloom: ['#e4dccb', '#b9b4c0'], disc: '#d8cfbd', petals: ['#efe9dc', '#b8b0a2'], crown: ['#7a776a', '#c4bea6'], under: '#3a3540' },
};
/** The madder ground between the two countries. */
export const FIELD: Palette = { ground: '#a8393f', leaf: ['#5f7d64', '#aab884'], bloom: ['#f3e8cc', '#f0b9a8', '#a9c6c9', '#e6c063'] };

export type Dice = () => number;
/** The same throws for the same seed: a cloth looks the same whenever it is woven. */
export const dice = (seed: number): Dice => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const seedOf = (text: string): number => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number): string => {
  const [p, q] = [parts(a), parts(b)];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
export const mixed = (a: [string, string], b: [string, string], t = 0.6): [string, string] => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

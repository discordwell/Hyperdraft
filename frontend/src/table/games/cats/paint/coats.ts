/** Every cat of the house, one line of data each: coat, second colours, pattern, eyes, build, fur, and what it wears. By the key of its card. */
export const CREAM = '#f7efe0';
export const INK = '#2a2236';

export type Wear =
  | 'crown' | 'bowtie' | 'bow' | 'ruff' | 'pearls' | 'monocle' | 'gem' | 'beret' | 'tophat' | 'boa' | 'scarf' | 'fez' | 'mirror' | 'corona'
  | 'napkin' | 'heart' | 'beanie' | 'patch';

export interface Coat {
  coat: string;
  eye: string;
  /** Darker fur on the back, the face and the paws; browned from above; a second half; blots of a colour, how many, how large. */
  shade?: string;
  points?: string;
  toast?: string;
  split?: string;
  blots?: [colour: string, count: number, size: number][];
  stripe?: string;
  slash?: boolean;
  spots?: string;
  swirl?: string;
  /** Pale parts. */
  bib?: string;
  belly?: string;
  socks?: string;
  toes?: string;
  face?: 'blaze' | 'muzzle';
  light?: string;
  eyepatch?: string;
  eyepatch2?: string;
  mask?: string;
  darktail?: string;
  nose?: string;
  /** Build: length of fur, width, height, size of the head, of the whole. */
  fur?: number;
  w?: number;
  h?: number;
  hs?: number;
  size?: number;
  round?: boolean;
  /** Face: slit pupils, sleepy lids, cross, startled, one eye shut, its voice, its teeth, scars. */
  slit?: boolean;
  lid?: number;
  angry?: boolean;
  startled?: boolean;
  wink?: boolean;
  yowl?: boolean;
  tooth?: number;
  scar?: boolean;
  torn?: number;
  tips?: number;
  whisk?: number;
  chevrons?: string;
  wear?: Wear;
}

export const COATS: Record<string, Coat> = {
  // Sleek
  bartholomew: { coat: '#efe0c8', points: '#4a3633', eye: '#4aa3e6', w: 0.96, h: 1.05 },
  brigadier: { coat: '#6d7684', stripe: '#434a59', face: 'muzzle', light: '#e9e5dc', bib: '#e9e5dc', eye: '#e8b84a', w: 0.98, h: 1.06, whisk: 1.9, lid: 0.25, wear: 'beret' },
  landlord: { coat: '#3a3431', bib: '#efe2c8', face: 'muzzle', light: '#efe2c8', eye: '#d8a53a', w: 1.12, lid: 0.4, nose: '#b7776c', wear: 'tophat' },
  whiskers: { coat: '#2a2935', bib: CREAM, socks: CREAM, face: 'blaze', eye: '#d6dc52', w: 0.95, whisk: 1.7, nose: '#e58f92', wear: 'bowtie' },
  primadonna: { coat: '#f1e4e2', points: '#a5647a', eye: '#7a5fc0', w: 0.93, h: 1.05, lid: 0.3, nose: '#c9566f', wear: 'boa' },
  duchess: { coat: '#7688a8', eye: '#a5dc5e', w: 0.92, h: 1.03, wear: 'gem', nose: '#56607c', lid: 0.25 },
  mittens: { coat: '#5f7f86', socks: CREAM, bib: CREAM, face: 'muzzle', light: CREAM, eye: '#f0cf5a', w: 0.93, wear: 'scarf' },
  crumpet: { coat: '#e6bd80', spots: '#a66c36', face: 'muzzle', light: '#fbecd2', belly: '#fbecd2', eye: '#6faa62' },
  tufts: { coat: '#c3a27c', spots: '#6e4f3a', face: 'muzzle', light: '#f3e4c8', bib: '#f3e4c8', eye: '#e2b13a', fur: 0.3, tips: 9, lid: 0.15 },
  tabitha: { coat: '#b2906c', stripe: '#5c4436', belly: '#ead3b2', face: 'muzzle', light: '#ead3b2', eye: '#8fbf52' },
  // Fluffy
  pomf: { coat: '#f4efe9', eye: '#4c9bd6', fur: 1.25, w: 1.12, hs: 1.06, nose: '#e79a9a', wear: 'crown' },
  snuggles: { coat: '#a3a5ad', stripe: '#4d4e5e', face: 'muzzle', light: '#ecebe8', bib: '#ecebe8', eye: '#e2ab3a', fur: 0.8, w: 1.1, chevrons: '#f3cf5a' },
  biscuit: { coat: '#ebb866', shade: '#c98438', face: 'muzzle', light: '#fdf0d6', bib: '#fdf0d6', eye: '#6d8c3c', fur: 1, w: 1.08, round: true },
  ottoman: { coat: '#a8566a', shade: '#6d2f4d', face: 'muzzle', light: '#f1d8c8', eye: '#e8c05a', fur: 0.7, w: 1.34, h: 0.94, lid: 0.45, round: true, wear: 'fez' },
  pillow: { coat: '#f1dcbd', shade: '#d9a877', eye: '#5fa6c9', fur: 1.15, w: 1.1, hs: 1.05, lid: 0.5, round: true, wear: 'bow' },
  loafington: { coat: '#e3b173', toast: '#94521f', face: 'muzzle', light: '#fbeacb', eye: '#5b7f9c', fur: 0.45, w: 1.16, h: 0.98, lid: 0.35, round: true, wear: 'monocle' },
  cinnamon: { coat: '#dfa265', swirl: '#93501f', face: 'muzzle', light: '#fbeed8', eye: '#7a9a45', fur: 0.75, round: true },
  doctor: { coat: '#eef0f2', shade: '#a9b9c9', eye: '#4f9a8a', fur: 0.9, w: 1.05, lid: 0.55, nose: '#d58f95', wear: 'mirror' },
  marshmallow: { coat: '#f8e9dc', toast: '#b9784a', eye: '#8a6a3c', fur: 1.05, w: 1.12, hs: 1.04, nose: '#d98d86', round: true },
  toby: { coat: '#7f8598', bib: CREAM, belly: CREAM, socks: CREAM, face: 'blaze', eye: '#e8b23c', fur: 0.5, w: 1.34, h: 1.06, hs: 1, round: true },
  // Scrappy
  carnage: { coat: '#4b3440', stripe: '#231a26', eye: '#ff6b45', fur: 1.1, w: 1.15, torn: 2, scar: true, slit: true, angry: true, tooth: 2, tips: 5 },
  stranger: { coat: '#75796f', stripe: '#474a4a', eye: '#dcc64a', fur: 0.8, torn: 1, yowl: true },
  eclipse: { coat: '#1f1a2b', eye: '#ffc53d', slit: true, w: 1.02, torn: 1, nose: '#4a3a56', wear: 'corona' },
  kevin: { coat: '#e98a3c', blots: [[CREAM, 4, 13]], face: 'blaze', light: CREAM, socks: CREAM, eye: '#6fbf73', fur: 0.35, w: 1.08, torn: 1, yowl: true, startled: true },
  earl: { coat: '#8a6750', stripe: '#543a31', eye: '#b8c560', fur: 1, torn: 1, wear: 'ruff', lid: 0.4 },
  eduardo: { coat: '#e9e2d2', blots: [['#8b8a8c', 3, 15]], eyepatch: '#8b8a8c', eye: '#b9bf4a', fur: 0.45, torn: 1, tooth: 1 },
  mayhem: { coat: '#3b2c30', blots: [['#cf7a36', 7, 9], ['#e8b36c', 4, 6]], eyepatch: '#cf7a36', eye: '#f1c23a', fur: 0.6, torn: 1, wear: 'crown' },
  hairball: { coat: '#8c8a5c', shade: '#54573a', swirl: '#5f5f3c', eye: '#d98f4a', fur: 1.9, w: 1.12, torn: 1, lid: 0.3 },
  phantom: { coat: '#a9adc4', shade: '#6f7597', eye: '#f4f7ff', fur: 0.75, w: 0.92, torn: 2, slit: true, scar: true },
  garyjunior: { coat: '#a5937a', stripe: '#5e5145', face: 'muzzle', light: '#e4d6bd', eye: '#a9cf5c', fur: 0.35, torn: 1, wink: true, size: 0.84, scar: true },
  // Sneaky
  unobserved: { coat: '#1b2140', spots: '#c9d8ff', eye: '#bfe3ff', slit: true, w: 0.95, nose: '#3d4675' },
  inkblot: { coat: '#f3efe8', blots: [['#25232f', 6, 12]], eyepatch: '#25232f', darktail: '#25232f', eye: '#e6c33a', slit: true },
  twin: { coat: '#2b2a3b', split: '#e6dfe9', eye: '#b98cf0', slit: true, w: 0.97, darktail: '#e6dfe9' },
  knives: { coat: '#8b91a0', stripe: '#24232e', slash: true, eye: '#f07b3c', slit: true, w: 0.92 },
  dinners: { coat: '#33323f', belly: CREAM, bib: CREAM, socks: CREAM, face: 'muzzle', light: CREAM, eye: '#8fd06a', w: 1.2, round: true, slit: true, wear: 'napkin' },
  pancake: { coat: '#34375c', eye: '#f2d95a', slit: true, w: 1.22, h: 0.9 },
  delilah: { coat: '#6a3030', blots: [['#c9682f', 6, 10], ['#2c1a22', 4, 9]], eye: '#5fe08a', slit: true, w: 0.93, lid: 0.35, nose: '#b0505c', wear: 'heart' },
  burglar: { coat: '#b7b3bd', stripe: '#6d6878', mask: '#201d2b', eye: '#fff2b0', slit: true, w: 0.93, toes: CREAM, wear: 'beanie' },
  whispertoes: { coat: '#282a3d', toes: CREAM, eye: '#9ff0b4', slit: true, w: 0.92, nose: '#4b4560' },
  shadowloaf: { coat: '#3a2350', shade: '#1c1030', eye: '#ff9ae0', slit: true, w: 1.14, h: 0.96, lid: 0.35, nose: '#6b4580' },
  // Heads of the house
  karen: { coat: '#f5eee2', blots: [['#d9813a', 4, 16], ['#2f2a35', 3, 14]], eyepatch: '#d9813a', eyepatch2: '#2f2a35', darktail: '#2f2a35', eye: '#92c05a', fur: 0.4, lid: 0.45, wear: 'pearls' },
  reginald: { coat: '#c8bfce', shade: '#8d82a2', face: 'muzzle', light: '#fbf5ec', eye: '#e09a3a', fur: 1.2, w: 1.16, hs: 1.08, lid: 0.3, round: true, wear: 'monocle' },
  mayhem3: { coat: '#f3a657', stripe: '#cf6f2b', face: 'muzzle', light: '#fff3dc', bib: '#fff3dc', socks: '#fff3dc', eye: '#4fb0a0', fur: 0.9, w: 0.98, hs: 1.12, size: 0.92, round: true, wear: 'crown' },
  gary: { coat: '#97866f', stripe: '#4d4238', face: 'muzzle', light: '#e2d3b8', bib: '#e2d3b8', eye: '#a9cf5c', fur: 0.4, w: 1.1, torn: 2, scar: true, wear: 'patch' },
  greg: { coat: '#de8b42', stripe: '#b7612a', face: 'muzzle', light: '#f8dcb4', bib: '#f8dcb4', eye: '#c9cf66', lid: 0.55, w: 1.08, fur: 0.2 },
  zoomies: { coat: '#7b8fae', stripe: '#46587a', face: 'blaze', light: CREAM, socks: CREAM, eye: '#ffe14d', fur: 1.3, w: 0.95, startled: true, tips: 7 },
};

/** Somebody the painter has never heard of still is a cat. */
export const coatOf = (key: string): Coat => COATS[key] ?? COATS.tabitha;

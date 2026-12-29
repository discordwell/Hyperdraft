/** Every attack by its name: how the creature moves, and what goes at the enemy. */
import type { Need } from './types';

export type Motion = 'cast' | 'charge' | 'pounce' | 'rear' | 'swing' | 'spin' | 'dive' | 'sneak' | 'hop' | 'shake' | 'stretch';
export type Act =
  /** From its mouth to the enemy, in an arc. */
  | 'fly'
  | 'fall'
  | 'rise'
  /** Out of the enemy and back to it. */
  | 'back'
  | 'burst'
  /** Struck onto the enemy, large. */
  | 'at'
  /** Two halves that close on it. */
  | 'close'
  | 'sweep'
  /** Rolls over the enemy from its side to the far one. */
  | 'wash'
  | 'beam';
export type Sprite =
  | Need | 'drop' | 'star' | 'puff' | 'gear' | 'bolt' | 'thorn' | 'note' | 'root' | 'claws' | 'paw' | 'ring' | 'scythe'
  | 'jaw' | 'web' | 'needle' | 'feather' | 'coin' | 'mask' | 'zz' | 'lash' | 'confetti' | 'blade' | 'petal' | 'wave';

export interface Thrown {
  act: Act;
  sprite: Sprite;
  n?: number;
  /** How it sounds where it lands, if not as this thing does (`OF` in sound.ts). */
  sounds?: string;
  /** In units of the desk's plan. */
  size?: number;
  colour?: string;
  arc?: number;
  spread?: number;
  /** `close`: how near the middle of each half comes to the other's, in its own size; what is struck is seen between them, unless they shut. */
  shut?: number;
}

const EMBER = '#ff6b2c';
const RAIN = '#4f9bf5';
const LEAF = '#5fb544';
const SUN = '#ffc531';
const MOON = '#a273ea';
const BLOOD = '#c22a45';
const DARK = '#3a2f52';
const PALE = '#eef1f6';

const t = (act: Act, sprite: Sprite, n: number, size: number, colour: string, more: Partial<Thrown> = {}): Thrown => ({ act, sprite, n, size, colour, ...more });

export const BLOWS: Record<string, [Motion, ...Thrown[]]> = {
  Spit: ['cast', t('fly', 'ember', 3, 44, EMBER, { arc: 60 })],
  'Forked Lightning': ['cast', t('beam', 'bolt', 2, 26, RAIN), t('burst', 'star', 6, 30, '#fff3b0')],
  'Chase the Storm': ['dive', t('beam', 'bolt', 1, 22, RAIN), t('fly', 'drop', 7, 30, RAIN, { arc: 90 })],
  Stoke: ['rear', t('fly', 'ember', 9, 58, EMBER, { spread: 90 })],
  'Burn Everything': ['rear', t('fly', 'ember', 22, 84, EMBER, { spread: 240 }), t('rise', 'ember', 12, 90, '#ffae3a', { spread: 320 })],
  Splash: ['hop', t('fly', 'drop', 7, 36, RAIN, { arc: 130, spread: 80 })],
  Unwind: ['spin', t('fly', 'gear', 3, 52, '#d8a044', { arc: 40 })],
  Downpour: ['rear', t('fall', 'drop', 26, 44, RAIN, { spread: 420 })],
  Steam: ['stretch', t('fly', 'puff', 9, 84, '#f4f6f8', { spread: 110 })],
  Rewind: ['cast', t('sweep', 'gear', 2, 190, '#d8a044')],
  'Wash Away': ['stretch', t('wash', 'wave', 1, 420, RAIN)],
  Poke: ['charge', t('fly', 'thorn', 1, 84, '#8a6238', { arc: 0 })],
  'Shake the Tree': ['shake', t('fall', 'leaf', 13, 44, LEAF, { spread: 260 })],
  Scatter: ['spin', t('fly', 'leaf', 14, 46, '#d8642a', { spread: 200, arc: 80 })],
  'Three Songs': ['cast', t('fly', 'note', 9, 48, '#f08aa8', { spread: 150, arc: 120 })],
  'Take Root': ['rear', t('rise', 'root', 6, 170, '#6b4a2a', { spread: 230 })],
  Scratch: ['pounce', t('at', 'claws', 1, 150, PALE)],
  Pounce: ['pounce', t('at', 'paw', 1, 170, '#e0a53a')],
  Verdict: ['rear'],
  'Read Aloud': ['cast', t('fly', 'feather', 8, 58, '#fbf1d9', { spread: 170, arc: 60 })],
  'Sticky Hands': ['charge', t('fly', 'drop', 3, 40, '#7ba35c', { arc: 40 })],
  'Old Names': ['cast', t('fly', 'puff', 6, 70, MOON, { spread: 160, arc: 70 }), t('at', 'moon', 1, 120, MOON)],
  'Shield Bash': ['charge', t('burst', 'ring', 1, 220, PALE, { sounds: 'clack' })],
  Reap: ['swing', t('sweep', 'scythe', 1, 330, PALE)],
  Gape: ['charge', t('close', 'jaw', 1, 330, '#6f8a3a')],
  Web: ['cast', t('fly', 'web', 1, 190, PALE, { arc: 20 }), t('at', 'web', 1, 210, PALE)],
  Nibble: ['charge', t('close', 'jaw', 1, 110, '#4d8a3f')],
  Sting: ['swing', t('fly', 'needle', 1, 120, MOON, { arc: 90 }), t('burst', 'drop', 5, 26, MOON)],
  'Hundred Legs': ['pounce', t('rise', 'thorn', 9, 110, DARK, { spread: 260 })],
  'Last Rites': ['cast', t('fall', 'feather', 10, 70, DARK, { spread: 280 }), t('at', 'moon', 1, 130, MOON)],
  Nip: ['dive', t('close', 'jaw', 1, 90, '#6b4aa8')],
  'Hit and Run': ['dive', t('at', 'claws', 1, 190, MOON)],
  Collect: ['sneak', t('back', 'coin', 7, 40, '#e8b84a', { arc: 110 })],
  Hush: ['stretch', t('wash', 'puff', 11, 190, DARK), t('at', 'moon', 1, 110, PALE)],
  Pickpocket: ['sneak', t('back', 'star', 2, 50, '#fff0c4', { arc: 80 })],
  Boo: ['stretch', t('burst', 'ring', 2, 230, MOON)],
  'Borrowed Face': ['spin', t('at', 'mask', 1, 200, '#fbf1d9')],
  Doze: ['cast', t('fly', 'zz', 5, 56, '#8fb8f0', { arc: 110, spread: 110 })],
  Forget: ['stretch', t('wash', 'puff', 9, 210, '#8a94b8'), t('burst', 'star', 7, 34, PALE)],
  Shake: ['shake', t('fly', 'note', 4, 44, EMBER, { arc: 90, spread: 90 })],
  Shriek: ['stretch', t('burst', 'ring', 3, 260, EMBER)],
  Whip: ['swing', t('sweep', 'lash', 1, 300, BLOOD)],
  Punchline: ['pounce', t('at', 'blade', 2, 170, BLOOD), t('burst', 'confetti', 14, 34, SUN)],
  Encore: ['rear', t('rise', 'ember', 16, 92, EMBER, { spread: 340 })],
  Curtain: ['stretch', t('fall', 'confetti', 24, 40, BLOOD, { spread: 380 }), t('rise', 'ember', 7, 70, EMBER, { spread: 260 })],
  Sip: ['charge', t('back', 'drop', 4, 30, BLOOD, { arc: 60 })],
  Cornered: ['pounce', t('at', 'claws', 2, 200, BLOOD)],
  Lunge: ['charge', t('close', 'jaw', 1, 190, '#8d3b44')],
  Toast: ['swing', t('back', 'drop', 11, 38, BLOOD, { arc: 130, spread: 120 })],
  Peck: ['hop', t('fly', 'feather', 2, 52, '#e8a53a', { arc: 10 })],
  Flare: ['stretch', t('fly', 'ember', 6, 46, SUN, { spread: 130, arc: 50 })],
  Charge: ['charge', t('burst', 'ring', 1, 240, SUN), t('burst', 'feather', 7, 44, PALE)],
  'Fan the Fire': ['swing', t('fly', 'ember', 10, 54, EMBER, { spread: 150 }), t('fly', 'feather', 4, 50, SUN, { spread: 170, arc: 60 })],
  'Both Blades': ['charge', t('at', 'blade', 2, 270, PALE)],
  'High Noon': ['rear', t('fall', 'sun', 1, 210, SUN), t('burst', 'star', 9, 40, '#fff3b0')],
  Zap: ['cast', t('beam', 'bolt', 1, 16, SUN)],
  Rainbow: ['hop', t('fly', 'star', 12, 38, '', { spread: 140, arc: 150 })],
  Lantern: ['cast', t('fly', 'sun', 1, 92, SUN, { arc: 90 })],
  'Thorn Spear': ['charge', t('fly', 'thorn', 1, 170, LEAF, { arc: 0 })],
  Pollen: ['hop', t('fly', 'petal', 9, 34, '#f5dc6a', { spread: 130, arc: 90 })],
  'Collect the Hurt': ['sneak', t('sweep', 'scythe', 1, 220, PALE)],
  Snuff: ['stretch', t('fly', 'puff', 7, 70, DARK, { spread: 100 })],
  Dive: ['dive', t('burst', 'feather', 8, 46, PALE)],
  Riposte: ['charge', t('at', 'blade', 1, 200, PALE)],
  Together: ['charge', t('fly', 'thorn', 3, 130, '#b98a43', { arc: 0, spread: 120 })],
  'Bring It Down': ['pounce', t('close', 'jaw', 1, 180, '#7f9a7a')],
};
/** What closes over one of its own that somebody swallows, on the bench. */
export const JAWS: Thrown = t('close', 'jaw', 1, 150, '#6f8a3a', { shut: 0.17 });
export const PLAIN: [Motion, ...Thrown[]] = ['charge', t('burst', 'star', 5, 34, PALE)];

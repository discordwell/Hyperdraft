/** The cut paper: every creature with its shadow and its smoke, baked by `scripts/kindling/figures.py` from the paintings. */
import measures from './figures/figures.json';

interface Measure {
  /** Width by height, with its rim; `pad` is that rim as a share of the height. */
  r: number;
  pad: number;
  ghost: number;
  /** The shadow's width by height, and where the figure lies inside it. */
  shadow?: { x: number; y: number; w: number; h: number; r: number };
  /** Its face, in shares of the figure: across, down, and how wide by its height. */
  face?: number[];
  looks?: string;
}

const files = import.meta.glob('./figures/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const all = measures as unknown as Record<string, Measure>;

export const measure = (form: string): Measure => all[form] ?? { r: 1, pad: 0, ghost: 1 };
export const paper = (form: string) => files[`./figures/${form}.webp`];
export const shadow = (form: string) => files[`./figures/${form}.shadow.webp`];
export const smoke = (form: string) => files[`./figures/${form}.ghost.webp`];
/** Turned round, when it does not look the way its side does. */
export const turned = (form: string, faces: 1 | -1) => (measure(form).looks === 'left' ? 1 : measure(form).looks === 'right' ? -1 : 0) === faces;

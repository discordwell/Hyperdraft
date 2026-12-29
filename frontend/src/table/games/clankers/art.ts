/**
 * The paintings as they stand in the hall: each cut out of its picture, brought into the hall's light and given its
 * shadow (`scripts/art/clankers/`). Every card has one but the programs, which are photographs on the bench.
 */
import BROKEN from './broken.json';
import SIZES from './cuts.json';
import { fileOf, type Card, type Shop } from './types';
import type { Who } from '../../types';

const cuts = import.meta.glob<string>('./cuts/*.webp', { eager: true, query: '?url', import: 'default' });
const halls = import.meta.glob<string>('./hall/*.webp', { eager: true, query: '?url', import: 'default' });

export interface Cut {
  src: string;
  shade: string;
  w: number;
  h: number;
}

const sizes = SIZES as unknown as Record<string, [number, number]>;
const cache = new Map<string, Cut | null>();

export function cutNamed(file: string): Cut | null {
  const name = file.replace('δ', 'delta');
  let cut = cache.get(name);
  if (cut === undefined) {
    const src = cuts[`./cuts/${name}.webp`], size = sizes[name];
    cut = src && size ? { src, shade: cuts[`./cuts/${name}.s.webp`], w: size[0], h: size[1] } : null;
    cache.set(name, cut);
  }
  return cut;
}
export const cutOf = (card: Pick<Card, 'art'>): Cut | null => cutNamed(fileOf(card));

/** What is left of an AI whose workshop is down (`scripts/art/clankers/plain.py`): its picture, and how it lies over the whole one, in parts of that one's box. */
export interface Wreck { src: string; x: number; y: number; w: number; h: number }
const lies = BROKEN as unknown as Record<string, [number, number, number, number]>;
/** So far under where the whole one stood a wreck may reach, in parts of its height: that is behind the front of the shelf. One that has more to it is made smaller. */
const SINKS = 0.08;
const wreckNamed = (file: string): Wreck | null => {
  const name = file.replace('δ', 'delta'), src = cuts[`./cuts/${name}_broken.webp`], at = lies[name];
  if (!src || !at) return null;
  const [x, y, w, h] = at, k = Math.min(1, (1 + SINKS - y) / h); // Mirthbot was cut out down to its jaw, and its wreck has feet: they stood beside the shelf in the air
  return { src, x: x + (w * (1 - k)) / 2, y, w: w * k, h: h * k };
};
export const wreckOf = (card: Pick<Card, 'art'>): Wreck | null => wreckNamed(fileOf(card));

export const hallOf = (phone: boolean, shop: Shop, who: Who): string =>
  halls[`./hall/${phone ? 'phone' : 'desk'}-${shop}-${who === 'you' ? 'right' : 'left'}.webp`];
const AIS: Record<Shop, string> = { forge: 'forge_delta', ethos: 'ethos_7', mirth: 'mirthbot_1', bulwark: 'bulwark_9' };
/** All a match of these two stands in, and their AIs. */
export const hallsOf = (phone: boolean, [you, foe]: readonly Shop[]): string[] => [
  hallOf(phone, you, 'you'), hallOf(phone, foe, 'foe'), benchOf(phone), ...[you, foe].flatMap((shop) => cutNamed(AIS[shop])?.src ?? []),
].filter(Boolean);
export const cutFiles = (): string[] => Object.keys(sizes).flatMap((name) => cutNamed(name)?.src ?? []);
export const benchOf = (phone: boolean): string => halls[`./hall/${phone ? 'phone' : 'desk'}-bench.webp`];

/** A mount on a painting, in parts of its width and height: the middle of what is bolted on there, and how wide that is
 * beside the chassis. */
export type Mount = readonly [x: number, y: number, size: number];

export interface Body {
  /** How tall it stands beside the others. */
  k: number;
  /** Which way the painting looks: 1 to the right. */
  looks: 1 | -1;
  guns: readonly Mount[];
  plates: readonly Mount[];
  /** It is painted without feet: it stands on a cart. */
  cart?: boolean;
}

const PLAIN: Body = { k: 0.9, looks: -1, guns: [[0.5, 0.06, 0.7], [0.72, 0.36, 0.55], [0.28, 0.4, 0.5]], plates: [[0.55, 0.45, 0.26], [0.3, 0.55, 0.24]] };

const BODIES: Record<string, Body> = {
  carbon_steel_drudge: { k: 1, looks: 1, guns: [[0.44, 0.13, 0.76], [0.6, 0.46, 0.58], [0.26, 0.42, 0.52], [0.52, 0.3, 0.5]], plates: [[0.8, 0.66, 0.3], [0.34, 0.5, 0.25], [0.55, 0.62, 0.24]] },
  salvager_7: { k: 0.8, looks: -1, guns: [[0.52, 0.04, 0.8], [0.4, 0.34, 0.6], [0.7, 0.3, 0.5]], plates: [[0.52, 0.42, 0.24], [0.2, 0.42, 0.22]] },
  smelter_frame: { k: 0.93, looks: -1, guns: [[0.42, 0.05, 0.7], [0.68, 0.24, 0.55], [0.3, 0.36, 0.5]], plates: [[0.56, 0.42, 0.24], [0.2, 0.42, 0.22]] },
  ironclad_foreman: { k: 1.02, looks: -1, guns: [[0.63, 0.24, 0.78], [0.5, 0.5, 0.6]], plates: [[0.16, 0.53, 0.25], [0.66, 0.5, 0.22]] },
  foundryman: { k: 1.08, looks: -1, guns: [[0.47, 0.06, 0.72], [0.7, 0.4, 0.55], [0.26, 0.5, 0.5]], plates: [[0.34, 0.34, 0.27], [0.62, 0.3, 0.24]] },
  heavy_assembly: { k: 0.98, looks: -1, guns: [[0.52, 0.02, 0.66], [0.72, 0.2, 0.55], [0.3, 0.32, 0.5], [0.62, 0.5, 0.5], [0.32, 0.62, 0.46]], plates: [[0.68, 0.46, 0.24], [0.3, 0.5, 0.22], [0.88, 0.56, 0.2]] },
  tungsten_walker: { k: 1.1, looks: -1, guns: [[0.5, 0.03, 0.72], [0.72, 0.26, 0.56], [0.3, 0.36, 0.5], [0.55, 0.52, 0.5]], plates: [[0.62, 0.34, 0.24], [0.24, 0.4, 0.22]] },
  apex_hulk: { k: 1.06, looks: 1, guns: [[0.44, 0.08, 0.7], [0.62, 0.34, 0.55], [0.3, 0.4, 0.5]], plates: [[0.74, 0.52, 0.22], [0.28, 0.36, 0.22]] },

  tinkerling: { k: 0.62, looks: -1, guns: [[0.52, 0.05, 0.86]], plates: [[0.66, 0.42, 0.34]] },
  sparkbot: { k: 0.68, looks: -1, guns: [[0.52, 0.05, 0.74]], plates: [[0.52, 0.42, 0.32]] },
  whirring_initiate: { k: 0.7, looks: -1, guns: [[0.5, 0.05, 0.78]], plates: [[0.56, 0.36, 0.32]] },
  linked_crawler: { k: 0.66, looks: -1, guns: [[0.52, 0.04, 0.72]], plates: [[0.56, 0.4, 0.28]] },
  magenta_buzzer: { k: 0.78, looks: -1, guns: [[0.52, 0.06, 0.74]], plates: [[0.52, 0.4, 0.26]] },
  affection_bot: { k: 0.84, looks: -1, guns: [[0.54, 0.05, 0.7], [0.78, 0.38, 0.56]], plates: [[0.5, 0.4, 0.3], [0.7, 0.55, 0.26]] },
  skitterswarm: { k: 0.8, looks: -1, guns: [[0.5, 0.06, 0.7]], plates: [[0.5, 0.42, 0.28]] },
  crowd_marcher: { k: 0.98, looks: -1, guns: [[0.56, 0.05, 0.95]], plates: [[0.62, 0.34, 0.36]] },
  joyful_walker: { k: 0.98, looks: 1, guns: [[0.42, 0.06, 0.98]], plates: [[0.44, 0.34, 0.38]] },
  quickforge_drudge: { k: 0.86, looks: 1, guns: [[0.5, 0.05, 0.7]], plates: [[0.4, 0.36, 0.28]] },
  hum_swarm_alpha: { k: 0.92, looks: -1, guns: [[0.5, 0.04, 0.74], [0.82, 0.36, 0.62]], plates: [[0.6, 0.46, 0.28], [0.3, 0.6, 0.26]] },

  heuristic_sentry: { k: 0.94, looks: 1, cart: true, guns: [[0.6, 0.44, 1.25]], plates: [[0.52, 0.32, 0.6]] },
  bulwark_frame: { k: 1, looks: 1, guns: [[0.52, 0.42, 0.98], [0.44, 0.2, 0.84], [0.5, 0.62, 0.8]], plates: [[0.5, 0.3, 0.42], [0.62, 0.5, 0.36]] },
  subroutine_core: { k: 0.92, looks: 1, cart: true, guns: [[0.6, 0.72, 0.84], [0.32, 0.34, 0.72]], plates: [[0.44, 0.52, 0.32], [0.28, 0.62, 0.28]] },
  containment_scribe: { k: 0.92, looks: -1, cart: true, guns: [[0.42, 0.78, 0.86], [0.72, 0.34, 0.74]], plates: [[0.6, 0.56, 0.34], [0.78, 0.6, 0.28]] },
  loop_engine: { k: 1.06, looks: 1, cart: true, guns: [[0.55, 0.52, 1.1], [0.4, 0.22, 0.96]], plates: [[0.48, 0.34, 0.46], [0.55, 0.66, 0.4]] },
  recursive_sentinel: { k: 1.1, looks: 1, guns: [[0.52, 0.44, 1.08], [0.42, 0.18, 0.94], [0.5, 0.64, 0.86]], plates: [[0.48, 0.3, 0.42], [0.56, 0.54, 0.36]] },
  endurance_frame: { k: 1.14, looks: 1, cart: true, guns: [[0.55, 0.5, 1.2], [0.42, 0.22, 1.05], [0.52, 0.68, 0.95]], plates: [[0.5, 0.34, 0.5], [0.55, 0.62, 0.42]] },

  embankment: { k: 0.62, looks: -1, guns: [[0.56, 0.04, 0.6], [0.3, 0.42, 0.5]], plates: [[0.66, 0.5, 0.2], [0.34, 0.6, 0.2]] },
  bastion_frame: { k: 0.86, looks: -1, guns: [[0.5, 0.05, 0.64], [0.72, 0.34, 0.5], [0.28, 0.4, 0.5], [0.5, 0.6, 0.48]], plates: [[0.36, 0.42, 0.22], [0.66, 0.62, 0.22]] },
  containment_sergeant: { k: 0.98, looks: 1, guns: [[0.52, 0.2, 0.64], [0.66, 0.5, 0.52]], plates: [[0.4, 0.6, 0.22], [0.72, 0.66, 0.22]] },
  mortar_lieutenant: { k: 0.86, looks: -1, guns: [[0.68, 0.24, 0.56], [0.36, 0.56, 0.5]], plates: [[0.55, 0.62, 0.22], [0.3, 0.7, 0.2]] },
  vault_chassis: { k: 0.84, looks: -1, guns: [[0.5, 0.04, 0.64], [0.7, 0.4, 0.5], [0.3, 0.44, 0.5]], plates: [[0.48, 0.52, 0.22], [0.74, 0.62, 0.2]] },
  sentinel_crane: { k: 0.94, looks: 1, guns: [[0.42, 0.24, 0.58], [0.66, 0.5, 0.52], [0.3, 0.6, 0.48], [0.62, 0.72, 0.46]], plates: [[0.34, 0.7, 0.2], [0.72, 0.68, 0.2]] },
  counterweight_walker: { k: 1.04, looks: 1, guns: [[0.52, 0.06, 0.62], [0.74, 0.38, 0.52], [0.28, 0.4, 0.5]], plates: [[0.42, 0.4, 0.22], [0.64, 0.66, 0.2]] },

  joybuzzer: { ...PLAIN, k: 0.5 },
  scout_drone: { ...PLAIN, k: 0.42 },
  tickle_saw: { ...PLAIN, k: 0.42, looks: 1 },
  affectionexe_add_on: { ...PLAIN, k: 0.44 },
};
export const bodyOf = (card: Pick<Card, 'art'>): Body => BODIES[fileOf(card)] ?? PLAIN;

/** How a part hangs: which way its painting points, how far to turn it (nose up, in radians) so that it aims level, and
 * its size beside the others. */
export interface Hang {
  right?: true;
  turn?: number;
  size?: number;
}
const HANGS: Record<string, Hang> = {
  buzzsaw_arm: { turn: 0.05 }, buzzsaw_mk_iii: { turn: 0.1 }, modular_railgun: { right: true, turn: 0.33 }, anvil_drone: { turn: 0.16 },
  forge_cannon: { right: true, turn: 0.28, size: 1.16 }, apex_coilgun: { turn: 0.12, size: 1.12 },
  joybuzzer: { turn: 0.62, size: 0.7 }, scout_drone: { turn: 0.3 }, tickle_saw: { right: true, turn: 0.22 }, affectionexe_add_on: { size: 0.72 },
  decoder_spike: { turn: 0.18 }, logic_lance: { turn: 0.1 }, heuristic_lance: { turn: -0.62, size: 1.1 }, cipher_rotor: { turn: 0.46 },
  riot_baton: { right: true, turn: -0.08 }, stunner_arm: { right: true, turn: 0.04, size: 1.08 }, riot_mortar: { right: true, turn: -0.14 },
  lugnut_cradle: { right: true, size: 1.15 }, reactor_shell: { right: true, size: 1.1 }, reactive_shielding: { right: true }, bunker_cradle: { right: true, size: 1.05 },
  coolant_cradle: { right: true, size: 1.2 }, logic_buffer: { right: true, size: 0.85 }, vault_bracer: { size: 1.1 }, containment_lining: { size: 0.86 },
  soft_cycle_ridge: { size: 1.35 }, containment_lattice: { size: 1.1 }, tungsten_carapace: { size: 0.95 },
};
export const hangOf = (card: Pick<Card, 'art'>): Hang => HANGS[fileOf(card)] ?? {};

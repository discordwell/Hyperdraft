import { animals, foes, type Animal } from './figures.ts'
import { idOf } from '../mechanics/fall/data.ts'

// Who stands for whom. A creature with a figure of its own under its key has it; the others stand as the nearest one there
// is, and leave this list by themselves the day their own is drawn.
const crew: Record<string, Animal> = {
  // The starter's two, and what has no card
  grouper: 'bosun', goatfish: 'whisk', pup: 'grenadier', ghost: 'maren', kin: 'pack_squid', kit_unfed: 'unfed',
  // Cards of a later step (content/pool.ts)
  alarm_jelly: 'jelly', pilotfish: 'whisk', orange_roughy: 'bosun', anglers_mate: 'lanternfish', viperfish: 'fangtooth',
  tongue_louse: 'isopod', pelican_eel: 'gulper', whiptail_gulper: 'grenadier', frilled_shark: 'moray', pearlfish: 'eelpout', remora: 'whisk',
  black_swallower: 'gulper', ocean_sunfish: 'bosun', giant_oarfish: 'moray', greenland_shark: 'blue_shark',
  giant_tube_worm: 'tube_worms', hoff_crab: 'hairy_crab', fire_urchin: 'feather_star', opah: 'bosun', cloak_anemone: 'sea_lily',
  old_seep_worm: 'tube_worms', pearl_octopus: 'vent_octopus', elephant_seal: 'blue_shark',
  mauve_stinger: 'jelly', blanket_octopus: 'vent_octopus', sea_nettle: 'jelly', boxer_crab: 'squat_lobster', mirrorbelly: 'barreleye',
  leatherback: 'bosun', beaked_whale: 'whale', lions_mane: 'jelly', giant_squid: 'bigfin',
  coffinfish: 'rockfish', megamouth: 'blue_shark', sixgill_shark: 'blue_shark', mimic_octopus: 'vent_octopus', sperm_whale: 'whale',
}

// A kind of kin has a body for each act, and one figure for them all, on her side too.
const hunt: Record<string, Animal> = {
  kin_squid: 'pack_squid', kin_thread: 'thread', kin_light: 'little_light', kin_drawn: 'lightfish', kin_hagfish: 'slime_eel', kin_isopod: 'isopod',
  hunter_a1_first_stragglers: 'pack_leader', hunter_a1_first_threads: 'jelly', hunter_a1_first_fangs: 'lancetfish', hunter_a1_long: 'siphonophore',
  hunter_a1_shark: 'blue_shark', hunter_a1_biggest: 'biggest', hunter_boss_1: 'broadbill',
  hunter_a2_first_lamp: 'dragonfish', hunter_a2_first_teeth: 'daggertooth', hunter_a2_first_cold: 'kit_deserter', hunter_a2_fangtooth: 'fangtooth',
  hunter_a2_red: 'loosejaw', hunter_a2_giant: 'bigfin', hunter_boss_2: 'glim',
  hunter_a3_first_slime: 'hagfish_knot', hunter_a3_first_shells: 'giant_isopod', hunter_a3_first_frozen: 'kit_deserter_late', hunter_a3_unfed: 'unfed',
  hunter_a3_spider: 'long_legs', hunter_boss_3: 'carmine',
}

export function animalOf(kind: 'follower' | 'foe', id: string): Animal {
  const key = idOf(id).replace(/^(kin_[a-z]+)_\d$/, '$1')
  return animals.find(a => a === key) ?? (kind === 'follower' ? crew : hunt)[key] ?? hunt[key] ?? (kind === 'follower' ? 'whisk' : 'pack_squid')
}

// Both shell stages take the model key alone. Distinguish a friendly squid from one of the hunt.
export function figureOf(kind: 'follower' | 'foe', id: string): string {
  const animal = animalOf(kind,id)
  if (foes.includes(animal) === (kind === 'foe')) return animal
  return (kind === 'foe' ? 'foe_' : 'ally_') + animal
}

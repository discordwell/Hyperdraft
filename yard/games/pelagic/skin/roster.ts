import { animals, foes, type Animal } from './figures.ts'
import { idOf } from '../mechanics/fall/data.ts'

// Who stands for whom. A creature with a figure of its own under its key has it; the others stand as the nearest one there
// is, and leave this list by themselves the day their own is drawn.
const crew: Record<string, Animal> = {
  // The starter, and what has no card
  grouper: 'bosun', goatfish: 'whisk', wreckfish: 'bosun', pup: 'grenadier', ghost: 'maren', kin: 'pack_squid', kit_unfed: 'isopod',
  // Glow
  bristlemouth: 'lanternfish', bomber_worm: 'scale_worm', herring_ball: 'krill', cleaner_shrimp: 'glass_shrimp', comb_jelly: 'jelly',
  alarm_jelly: 'jelly', pilotfish: 'whisk', orange_roughy: 'bosun', strawberry_squid: 'firefly_squid', anglers_mate: 'lanternfish', viperfish: 'fangtooth',
  // Drift
  giant_larvacean: 'pyrosome', swimming_cucumber: 'sea_cucumber', splitting_star: 'brittle_star', bone_worm: 'tube_worms', coelacanth: 'bosun',
  flapjack_octopus: 'vent_octopus', handsaw_fish: 'lancetfish', tongue_louse: 'isopod', pelican_eel: 'gulper', whiptail_gulper: 'grenadier',
  frilled_shark: 'moray', pearlfish: 'eelpout', remora: 'whisk', black_swallower: 'gulper', ocean_sunfish: 'bosun', giant_oarfish: 'moray', greenland_shark: 'blue_shark',
  // Heat
  kitefin_shark: 'lantern_shark', ventworm: 'scale_worm', vent_skate: 'tripod_fish', humboldt_squid: 'pack_squid', giant_tube_worm: 'tube_worms',
  yeti_crab: 'hairy_crab', hoff_crab: 'hairy_crab', trench_amphipod: 'isopod', fire_urchin: 'feather_star', opah: 'bosun', deep_mantis_shrimp: 'vent_shrimp',
  snapping_shrimp: 'vent_shrimp', cloak_anemone: 'sea_lily', old_seep_worm: 'tube_worms', pearl_octopus: 'vent_octopus', elephant_seal: 'blue_shark',
  // Two and three colours
  snipe_eel: 'moray', nautilus: 'scaly_snail', octopus_squid: 'firefly_squid', salp: 'pyrosome', argonaut: 'vent_octopus', king_crab: 'hairy_crab',
  sea_pigs: 'kit_pigs', barrel_shrimp: 'glass_shrimp', immortal_jelly: 'jelly', mauve_stinger: 'jelly', blanket_octopus: 'vent_octopus', sea_nettle: 'jelly',
  boxer_crab: 'squat_lobster', mirrorbelly: 'barreleye', leatherback: 'bosun', beaked_whale: 'whale', lions_mane: 'jelly', giant_squid: 'bigfin',
  // No colour
  bloody_belly: 'jelly', coffinfish: 'rockfish', megamouth: 'blue_shark', sixgill_shark: 'blue_shark', turncoat_octopus: 'vent_octopus',
  vampire_squid: 'vent_octopus', mimic_octopus: 'vent_octopus', sperm_whale: 'whale',
}

// A kind of kin has a body for each act, and one figure for them all.
const hunt: Record<string, Animal> = {
  kin_squid: 'pack_squid', kin_thread: 'thread', kin_light: 'lanternfish', kin_drawn: 'lanternfish', kin_hagfish: 'slime_eel', kin_isopod: 'isopod',
  hunter_a1_first_stragglers: 'pack_squid', hunter_a1_first_threads: 'jelly', hunter_a1_first_fangs: 'lancetfish', hunter_a1_long: 'siphonophore',
  hunter_a1_shark: 'blue_shark', hunter_a1_biggest: 'biggest', hunter_boss_1: 'broadbill',
  hunter_a2_first_lamp: 'gulper', hunter_a2_first_teeth: 'lancetfish', hunter_a2_first_cold: 'kit_deserter', hunter_a2_fangtooth: 'fangtooth',
  hunter_a2_red: 'gulper', hunter_a2_giant: 'bigfin', hunter_boss_2: 'glim',
  hunter_a3_first_slime: 'slime_eel', hunter_a3_first_shells: 'isopod', hunter_a3_first_frozen: 'kit_deserter_late', hunter_a3_unfed: 'isopod',
  hunter_a3_spider: 'sea_spider', hunter_boss_3: 'carmine',
}

export function animalOf(kind: 'follower' | 'foe', id: string): Animal {
  const key = idOf(id).replace(/^(kin_[a-z]+)_\d$/, '$1')
  return animals.find(a => a === key) ?? (kind === 'follower' ? crew : hunt)[key] ?? (kind === 'follower' ? 'whisk' : 'pack_squid')
}

// Both shell stages take the model key alone. Distinguish a friendly squid from one of the hunt.
export function figureOf(kind: 'follower' | 'foe', id: string): string {
  const animal = animalOf(kind,id)
  if (foes.includes(animal) === (kind === 'foe')) return animal
  return (kind === 'foe' ? 'foe_' : 'ally_') + animal
}

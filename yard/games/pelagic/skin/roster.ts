import { animals, foes, type Animal } from './figures.ts'
import { idOf } from '../mechanics/fall/data.ts'

// Who has no figure under its own key: what has no card, and two cards whose animal was drawn under another name.
const crew: Record<string, Animal> = {
  pup: 'grenadier', ghost: 'maren', kin: 'pack_squid', kit_unfed: 'unfed', pelican_eel: 'gulper', giant_tube_worm: 'tube_worms',
}

// A kind of kin has a body for each act, and one figure for them all, on her side too.
const hunt: Record<string, Animal> = {
  kin_squid: 'pack_squid', kin_thread: 'thread', kin_light: 'little_light', kin_drawn: 'lightfish', kin_hagfish: 'slime_eel', kin_isopod: 'isopod', kin_pack: 'pack_squid',
  hunter_a1_first_stragglers: 'pack_leader', hunter_a1_first_threads: 'jelly', hunter_a1_first_fangs: 'lancetfish', hunter_a1_long: 'siphonophore',
  hunter_a1_shark: 'blue_shark', hunter_a1_biggest: 'biggest', hunter_boss_1: 'broadbill',
  hunter_a2_first_lamp: 'dragonfish', hunter_a2_first_teeth: 'daggertooth', hunter_a2_first_cold: 'kit_deserter', hunter_a2_fangtooth: 'fangtooth',
  hunter_a2_red: 'loosejaw', hunter_a2_giant: 'bigfin', hunter_boss_2: 'glim', hunter_boss_2b: 'holdfast',
  hunter_a3_first_slime: 'hagfish_knot', hunter_a3_first_shells: 'giant_isopod', hunter_a3_first_frozen: 'kit_deserter_late', hunter_a3_unfed: 'unfed',
  hunter_a3_spider: 'long_legs', hunter_boss_3: 'carmine', hunter_boss_3b: 'carmine', hunter_boss_3c: 'carmine',
  hunter_a1_barracudinas: 'barracudinas', hunter_a1_tiger: 'tiger_shark', hunter_a1_gannets: 'gannets', kin_gannet: 'gannet',
  hunter_a1_mackerel: 'snake_mackerel', hunter_a1_thresher: 'thresher', hunter_a1_humpback: 'humpback',
  hunter_a2_seal: 'hooded_seal', hunter_a2_oarfish: 'oarfish', hunter_a2_cookies: 'big_cookiecutter', kin_cookie: 'cookiecutter',
  hunter_a2_blackfish: 'blackfish', hunter_a2_swallower: 'swallower', hunter_a2_phronima: 'pram_bug', kin_barrel: 'barrel',
  hunter_a3_rattails: 'rattails', hunter_a3_lizardfish: 'mud_lizardfish', hunter_a3_wavers: 'mop_crab', hunter_a3_carrier: 'carrier_crab',
  // Act 1's other boss and his pack.
  hunter_boss_1b: 'gloves', kin_silky: 'silky',
  hunter_boss_1c: 'sea_lion', hunter_boss_2c: 'flasher', hunter_boss_2d: 'fire_body',
  hunter_boss_1d: 'war_sail', kin_mouth: 'war_mouth', kin_tentacle: 'war_sting', kin_brood: 'war_brood', kin_half: 'fire_half',
  hunter_a3_brisinga: 'brisinga', hunter_a3_goosebeak: 'goosebeak', hunter_a3_phantom: 'phantom_jelly', kin_waver: 'waver', kin_sponge: 'sponge',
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

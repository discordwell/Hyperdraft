import { animals, foes, type Animal } from './figures.ts'
import { idOf } from '../mechanics/fall/data.ts'
import { FOE_DEFS } from '../content/foes.ts'

const crew: Record<string,Animal> = {
  grouper: 'bosun', goatfish: 'whisk', pelican_eel: 'gulper', kit_unfed: 'isopod',
}

const hunt: Record<string, Animal> = {
  hunter_a1_first_stragglers: 'pack_squid', hunter_a1_first_threads: 'jelly',
  hunter_a1_first_fangs: 'lancetfish', hunter_a1_long: 'siphonophore', hunter_a1_shark: 'blue_shark',
  hunter_a1_biggest: 'biggest', hunter_boss_1: 'broadbill', kin_squid: 'pack_squid', kin_thread: 'thread',
  hunter_a2_first_lamp: 'gulper', hunter_a2_first_teeth: 'lancetfish', hunter_a2_first_cold: 'kit_deserter',
  hunter_a2_fangtooth: 'fangtooth', hunter_a2_red: 'gulper', hunter_a2_giant: 'bigfin',
  hunter_boss_2: 'glim', kin_light: 'lanternfish', kin_drawn: 'lanternfish',
  hunter_a3_first_slime: 'slime_eel', hunter_a3_first_shells: 'isopod', hunter_a3_first_frozen: 'kit_deserter_late',
  hunter_a3_unfed: 'isopod', hunter_a3_spider: 'sea_spider', hunter_boss_3: 'carmine',
  kin_hagfish: 'slime_eel', kin_isopod: 'isopod',
}

export function animalOf(kind: 'follower' | 'foe', id: string): Animal {
  const key = idOf(id)
  const model = animals.find(a => a === key)
  if (model) return model
  const list = kind === 'follower' ? crew : hunt
  if (Object.hasOwn(list,key)) return list[key]!
  if (kind === 'foe') {
    const name = FOE_DEFS.find(e => e.id === key)?.name ?? key
    return /squid/i.test(name) ? 'pack_squid' : 'gulper'
  }
  return /crab|shrimp/.test(key) ? 'hairy_crab' : /squid/.test(key) ? 'pack_squid' : 'whisk'
}

// Both shell stages take the model key alone. Distinguish a friendly squid from one of the hunt.
export function figureOf(kind: 'follower' | 'foe', id: string): string {
  const animal = animalOf(kind,id)
  if (foes.includes(animal) === (kind === 'foe')) return animal
  return (kind === 'foe' ? 'foe_' : 'ally_') + animal
}

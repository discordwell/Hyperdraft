import { p } from './palette.ts'
import { bones } from './treasures/bones.ts'
import { ofTheFireBody } from './treasures/fire_body.ts'
import { ofTheFlasher } from './treasures/flasher.ts'
import { gear } from './treasures/gear.ts'
import { ofGloves } from './treasures/gloves.ts'
import { body, paint, type Treasure, type Treasures } from './treasures/kit.ts'
import { living } from './treasures/living.ts'
import { metal } from './treasures/metal.ts'
import { ofTheSeaLion } from './treasures/sea_lion.ts'
import { ofTheManOWar } from './treasures/man_o_war.ts'
import { shells } from './treasures/shells.ts'
import { stones } from './treasures/stones.ts'
import { vessels } from './treasures/vessels.ts'
import { ofTheWhale } from './treasures/whale.ts'

const drawn: Treasures = { ...shells, ...stones, ...bones, ...metal, ...vessels, ...gear, ...living, ...ofGloves, ...ofTheSeaLion, ...ofTheManOWar, ...ofTheFlasher, ...ofTheFireBody, ...ofTheWhale }
/** What stands for a keepsake nobody has drawn. */
const plain: Treasure = { tint: p.drift, angle: -14, art: body('M-41 7L-24 -25L14 -34L38 -12L41 6L18 31L-19 33Z') }

export const treasure = (id: string) => paint(drawn[id] ?? plain)

import type { Scenes } from '../scenes/kit.ts'
import { shots as b } from './b.ts'
import { shots as c } from './c.ts'
import { shots as d } from './d.ts'
import { shots as e } from './e.ts'
import { shots as f } from './f.ts'
import { shots as g } from './g.ts'
import { shots as h } from './h.ts'
import { shots as i } from './i.ts'

/**
 * The followers' own pictures, but for those of the first deck: own.ts and a.ts have these, and come with the fight
 * (scenes/index.ts). These come right behind it (client/later.tsx `SHOTS`), so nothing the fight is drawn with may import them.
 */
export const shots: Scenes = { ...b, ...c, ...d, ...e, ...f, ...g, ...h, ...i }

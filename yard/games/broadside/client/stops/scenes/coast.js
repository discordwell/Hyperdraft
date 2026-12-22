// The Coast Road: evening, gold, and nobody but her.
import * as S from '../../board/look/ships.js'
import { someone } from '../cast.js'
import { coast } from '../ground.js'

export const COAST = {
  whiteShip: { act: 'sunset', tall: 10.5, aim: [3.2, 2.2, -3], pitch: 0.28, yaw: -0.34, build(k) {
    coast(k, { deep: 13 }); k.you(-7.4, 5.2, 0)
    const glo = S.gloria({ body: '#f3ffe4' }); k.add(glo); glo.place(5.6, -4.8, 0.16); glo.lamps({ head: 0.3, left: 1, right: 1 })
    const lady = k.add(someone('gloria', 9.6, 0.28, -1.5, { a: 0.3, pose: 'hips' }))
    return { says: lady.mouth, tick(t, fx) { lady.nod(t, 0.4); glo.lamps({ left: Math.sin(t * 6) > 0 ? 1 : 0.05, right: Math.sin(t * 6) > 0 ? 1 : 0.05 }); for (let i = 0; i < 9; i++) { const q = (t * 0.28 + i / 9) % 1; fx.puff({ x: 10.6 + q * 2.4 + Math.sin(i * 3) * 0.3, y: 2 + q * 4.8, z: -4.6 - q }, 0.35 + q * 1.1, '#fff6ea', { alpha: 0.75 * (1 - q), age: q, hot: 0, seed: i / 9 }) } } }
  } },
}

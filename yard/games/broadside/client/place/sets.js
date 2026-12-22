// sets.js: the places the pages stand in, each built from the fight's own road, ships and props.
// A set: { eye(phone, aspect) -> { at, to, wide, tall, near, shift }, reach (how far shadows go), lit (where they are sharp), haze,
//          build(stage, act, phone) -> { set(data), does(what, t), tick(t, camera) } }. wide and tall are the angles it must have in sight.
import { lerp } from '../board/look/kit.js'
import * as S from '../board/look/ships.js'
import { film, Paint, lot, streetLamps, trafficLight } from '../board/look/road.js'
import { Fx, honk, smoke } from '../board/look/effects.js'
import { gnats, post } from './props.js'
import { gift, prize, won } from './cabin.js'
import { map } from './map.js'
import { garage, station } from './shops.js'

/** a sign turned a little towards the eye, as a sign on a road is */
const FACING = { x: [1, 0, 0.10], y: [0, -1, 0] }

// ---------------------------------------------------------------- the kerb outside your house, at first light: the title
const kerb = {
  reach: 17, lit: [2, 0], haze: [26, 0.016, 0.02, 1.8], sky: true,
  // the plate that spans both posts, one sign on each, and one over all of them; and the words on the road ahead of the ship
  pins: () => ({ over: { o: [7.0, 5.35, -4.1], ...FACING, w: 4.7 }, head: { o: [7.0, 4.1, -4.1], ...FACING, w: 4.7 }, left: { o: [5.8, 2.5, -4.0], ...FACING, w: 2.26 }, right: { o: [8.2, 2.5, -4.0], ...FACING, w: 2.26 }, road: { o: [8.3, 0.03, -0.9], x: [1, 0, 0], y: [0, 0, 1], w: 3.3, k: 2.7 } }),
  eye: () => ({ at: [9.5, 3.7, 15.5], to: [3.4, 2.6, 0], wide: 0.86, tall: 0.44 }),
  build(st, act) {
    const sc = st.scene
    sc.add(film(act, [[[-90, -3.4], [90, -3.4], [90, 16], [-90, 16]]]))
    sc.add(lot([[-60, -30], [13.4, -30], [13.4, -4.6], [12.4, -3.4], [-60, -3.4]], { seed: 4, big: 1.25 }), lot([[21, -34], [70, -34], [70, -3.4], [22, -3.4], [21, -4.6]], { seed: 8 }))
    const road = new Paint({ order: -40, y: 0.02 }); road.stroke([[-90, -2.9], [12.6, -2.9]], { w: 0.08, k: 0.85 }); road.stroke([[21.4, -2.9], [90, -2.9]], { w: 0.08, k: 0.85 })
    road.stroke([[-90, 4.6], [90, 4.6]], { w: 0.1, style: 'dash', period: 3.6, k: 0.8 }); road.stroke([[-90, 12.4], [90, 12.4]], { w: 0.1, k: 0.85 })
    for (const x of [-6.6, 6.6]) road.stroke([[x, -2.9], [x, 2.3], [x + (x < 0 ? 1.4 : -1.4), 2.3]], { w: 0.08, k: 0.8 })
    road.arrow(15, 8.4, 0, 'ahead', { s: 1.1 })
    sc.add(streetLamps([[-15, -3.9, Math.PI / 2], [-1.5, -3.9, Math.PI / 2], [26, -3.9, Math.PI / 2]].map(([x, z, a]) => ({ x, z, a })), road)); sc.add(road.done())
    sc.add(S.fleet([{ kind: 'saloon', x: -14, z: -0.6, a: 0, c: '#7fb3d8' }, { kind: 'van', x: -25, z: -0.6, a: 0, c: '#d490ae' }, { kind: 'barge', x: 34, z: 8.6, a: 0, c: '#ffc31f' }]))
    const posts = [4.6, 6.1].map((h) => post([{ x: 5.8, z: -4.15, h }, { x: 8.2, z: -4.15, h }])); sc.add(...posts)
    const you = S.student(); you.parts.sign.scale.setScalar(1.75); you.parts.sign.position.y += 0.1; sc.add(you); you.place(0, 0, 0)
    const light = trafficLight(20.4, -5.2, { show: 'red', face: Math.PI / 2 + 0.5 }); sc.add(light)
    const plan = new Paint({ order: -30, y: 0.05 }), fx = new Fx({ puffs: 200, flares: 40, rings: 20, streaks: 60, shards: 10 }); sc.add(plan, fx)
    const fly = gnats(sc, 46, (k, t, i) => { const s = (k[0] + t * (0.008 + k[1] * 0.008)) % 1; return [lerp(-34, 40, i % 2 ? s : 1 - s), 1.0 + k[2] * 6, lerp(-9, 9, k[3]) + Math.sin(s * 20 + i) * 1.2, i % 2 ? 0 : Math.PI] })
    let honked = -9
    return {
      set(data) { posts[0].visible = !data.tall; posts[1].visible = !!data.tall },
      does(what, t) { if (what === 'honk') honked = t },
      tick(t, cam) {
        fx.begin(cam); fly(t); plan.clear().beam(0, 0, 0, { from: 4.9, len: 9, wide: 3.2, k: 0.4 }).done()
        you.lamps({ head: 1, right: Math.sin(t * 5) > 0 ? 1 : 0, left: 0, brake: 0.5 }); if (t - honked < 4) honk(fx, you, 'right', t - honked); smoke(fx, you, t + 3, {}); fx.end()
      },
    }
  },
}

// ---------------------------------------------------------------- a street with nobody on it: behind any page that has no place of its own
const street = {
  reach: 40, lit: [0, 0], haze: [70, 0.010, 0.03, 1.6],
  eye: () => ({ at: [4, 46, 44], to: [0, 0, 2], wide: 0.86, tall: 0.46 }),
  build(st, act) {
    const sc = st.scene; sc.add(film(act, [[[-90, -9], [90, -9], [90, 13], [-90, 13]]]))
    if (act === 'dawn') sc.add(lot([[-60, -44], [-8, -44], [-8, -11], [-9, -10], [-60, -10]], { seed: 4 }), lot([[8, -44], [60, -44], [60, -10], [9, -10], [8, -11]], { seed: 8 }), film(act, [[[-7, -90], [7, -90], [7, -9], [-7, -9]]]))
    const road = new Paint({ order: -40, y: 0.02 }); for (const z of [-8.4, 12.4]) road.stroke([[-90, z], [90, z]], { w: 0.12, k: 0.9 }); for (const z of [-1.6, 5.4]) road.stroke([[-90, z], [90, z]], { w: 0.12, style: 'dash', period: 4.4, k: 0.8 }); road.arrow(-22, 9, 0, 'ahead', { s: 1.3 }); road.arrow(20, -5, Math.PI, 'ahead', { s: 1.3 }); sc.add(road.done())
    const fly = gnats(sc, 40, (k, t, i) => { const s = (k[0] + t * (0.006 + k[1] * 0.006)) % 1; return [lerp(-44, 44, i % 2 ? s : 1 - s), 1.2 + k[2] * 3.5, lerp(-8, 12, k[3]) + Math.sin(s * 20 + i), i % 2 ? 0 : Math.PI] })
    return { tick: (t) => fly(t) }
  },
}

export const SETS = { kerb, street, gift, won, prize, map, station, garage }

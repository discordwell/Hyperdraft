import * as T from 'three'
import { agnes, maren, squid, type Arms } from './cephalopods.ts'
import { cucumber, lantern, shrimp, snail, star, tubes } from './shoal.ts'
import { bigfin, fangtooth, spider } from './rivals.ts'
import { smallFish, eel } from './schools.ts'
import { basket, clawed, group, pyrosome, ventOctopus } from './benthos.ts'
import { shark, stinger, lancet, rockfish } from './blue.ts'
import { reefFish, whale, hollis } from './fish.ts'
import { broadbill, glim } from './hunters.ts'
import { eye, outlineHull } from './sculpt.ts'
import { rig, type Rig, type Pose } from './poses.ts'
import { p, outline, sequence, type Act } from './palette.ts'
import { pooled, poolKeys, type Pooled } from './pool/index.ts'

function gulper({ body: j, moves, material }: Rig) {
  material.uniforms['water']!.value.set('#41394c').convertLinearToSRGB()
  const tail = j.joint(-11)
  tail.tube(p.plum, [[7, 0, 0, 8], [-14, 0, -2, 5.5], [-37, 8, -2, 3.4], [-60, 6, 1, 2.3], [-76, -10, 2, 1.65], [-94, -24, 2, 1.14], [-110, -22, 2, .84], [-116, -15, 2, .61]], 0, p.dusk, 8)
  tail.oval(p.lure, -116, -15, 2, 3.5, 4.2, 3, -.43, 1)
  tail.oval('#ffe5f4', -116, -15, 4.6, 1.94, 2.13, .9, 0, 1)
  const jaw = j.joint(-8)
  const throat = jaw.joint(), lower = jaw.joint(), upper = jaw.joint()
  // The hanging membrane fans out around the hinge with both jaws.
  throat.fin('#36253e', [[0, 0], [25, 6], [55, 14], [48, 8], [47, 2], [51, -10], [60, -20], [35, -20], [16, -13]], -1, 3)
  for (let i = 0; i < 5; i++) {
    throat.tube('#533457', [[5, -2, 2, 0], [29, -6 + i * 3, 2, .41], [47, -15 + i * 7, 2, .05]])
  }
  lower.tube(p.plum, [[-4, 0, 0, 7], [7, -6, 0, 11], [23, -13, 0, 18], [40, -13, 0, 17], [56, -8, 0, 11], [66, -1, 0, 3], [68, 3, 0, .15]], 0, '#79648a')
  lower.tube('#ad789c', [[2, 0, 6, .3], [17, 1, 13, 1.35], [39, 0, 14, 1.42], [57, 0, 9, 1.04], [68, 3, 0, .1]])
  for (let i = 0; i < 4; i++) {
    lower.tube('#897190', [[4, -4, 8, 0], [21, -11-i*3, 18-i*.5, .59], [42, -13-i*3, 17-i*.45, .5], [60, -6-i, 9, .01]])
  }
  upper.tube(p.plum, [[-8, -1, 0, 7], [6, 3, 0, 8], [34, 4, 0, 5.8], [56, 5, 0, 5.1], [65, 3, 0, 3], [68, 1, 0, .1]], 0, '#986388')
  upper.tube('#a47696', [[4, -1, 6, .2], [38, -.3, 4, 1], [67, .8, 1, .1]])
  eye(upper, 60, 5, 4.3, 2.1, p.iris)
  j.oval(p.plum, -9, 1, 0, 13, 9, 8)
  moves.push(({ breath: b, strike: a, recoil: h, leave }) => {
    const gape = (.4 + .048 * b + .29 * a - .19 * h) * (1 - T.MathUtils.smoothstep(leave, 0, .79))
    upper.rotation.z = gape * .76 - leave * .025; lower.rotation.z = -gape
    lower.scale.y = 1 - .69 * leave
    throat.scale.set(Math.cos(gape), 2.82 * Math.sin(gape) + .01, 1)
    tail.rotation.z = .055 * b + .06 * a + .15 * h + .13 * leave
    j.rotation.z += .08 + .42 * leave
    j.position.x -= leave * 32
    j.position.y -= leave * 50
    material.uniforms['dim']!.value += leave * .69
  })
}

function isopod({ body: j, moves }: Rig) {
  const rear = j.joint(-30, -3)
  for (let i = -2; i <= 2; i++) {
    rear.oval(i % 2 ? p.dusk : p.lilac, -9 + Math.abs(i) * 2, i * 1.55, i * 5, 13, 3, 4, .35 - .16 * i)
  }
  const core = j.joint()
  core.oval(p.dusk, 0, -1, 0, 35, 13, 16)
  const silt = j.joint()
  for (let i = -9; i <= 9; i++) silt.oval(i % 2 ? p.lilac : p.opal, 3.2 * i, 2 * Math.sin(i * 2), 3 * Math.cos(i), 6.2, 1.6, 3)
  const head = j.joint(27, 0)
  head.oval(p.lilac, 0, 1, 0, 13, 12, 15, -.32)
  eye(head, 6, .7, 12, 3.8, '#737069')
  for (const s of [-1, 1]) {
    const feeler = head.joint()
    moves.push(({ leave }) => { feeler.scale.setScalar(1 - .88 * leave) })
    feeler.tube(p.opal, [[9, -2, s * 4, 1.8], [16, 3, s * 8, 1.31], [22, 13, s * 14, 1], [31, 20, s * 19, .71], [42, 16, s * 23, .05]])
    const mandible = head.joint(6, -7, s * 4)
    mandible.tube(p.dusk, [[0, 0, 0, 3.1], [7, -5, s * 2, 2.14], [14, -3, s * 4, 0]])
    moves.push(({ coil, strike }) => {
      mandible.rotation.y = s * (.51 * strike - .35 * coil)
      mandible.rotation.z = s * (.15 + .22 * coil - .12 * strike)
    })
  }
  for (let i = 0; i < 8; i++) {
    const x = -28 + i * 6.8, y = 3 - ((i - 4) / 2) ** 2, h = 12 + y
    const shell = j.joint(x, y)
    moves.push(({ leave }) => {
      const bend = (i - 3.5) * .55
      shell.position.set(T.MathUtils.lerp(x, 15 * Math.sin(bend), leave), T.MathUtils.lerp(y, 15 * Math.cos(bend), leave), 0)
      shell.rotation.z = (3.7 - i) * .088 * (1 - leave) - bend * leave
      shell.scale.x = 1 + .46 * leave
    })
    shell.oval(p.dusk, 0, 0, 0, 6.8, h, 16 + y)
    shell.oval(p.lilac, .58, .55, 0, 6.65, h, 16 + y)
    for (const s of [-1, 1]) {
      shell.oval(p.opal, -.5, -4, s * (15 + y), 4.4, 6, 2.6, -.28)
      shell.oval(p.pearl, 1, -1, s * (17 + y), 1.2, 1.2, .8)
      if (i === 0) continue
      const leg = j.joint(x, -4, s * 12)
      const dx = (i - 4) * 2.4
      leg.tube(p.lilac, [[0, 0, 0, 2.3], [dx, -7, s * 6, 2.3], [dx + 3, -14, s * 9, 1.55], [dx + 5, -18, s * 9, 1.3], [dx + 9, -19, s * 9, .05]], 0, p.opal, 2)
      moves.push(({ t, strike: a, recoil: h, leave }) => {
        leg.scale.setScalar(1 - leave)
        leg.position.x = x * (1 - leave)
        leg.rotation.z = .095 * Math.sin(i * 2 + t * 2.2 + s) + a * (i > 5 ? .59 : -.37) + h * .5
      })
    }
  }
  moves.push(({ strike: a, coil: c, recoil: h, breath: b, sink, leave }) => {
    j.rotation.set(.09 + a * .19, -.39 + .24 * a, .012 * b + .46 * a + .69 * c - .49 * h)
    j.position.y = 11 * a + 13 * c + 6 * h - 33 * sink
    core.scale.x = 1 - .56 * leave
    silt.visible = leave > 0
    silt.scale.setScalar(leave)
    silt.position.set(0, -25 * leave, 14 * leave)
    head.position.set(27 - 18 * leave, -13 * leave, 0)
    rear.position.set(-30 + 19 * leave, -3 - 10 * leave, 0)
    rear.scale.setScalar(1 - .39 * leave)
    head.rotation.z = -2.26 * leave - a * .78 - h * .35
    rear.rotation.z = leave * 1.95 + .13 * b + a * .39
  })
}

const { sin, cos, PI } = Math
export function hairyCrab({ body: j, moves }: Rig) {
  const rand = sequence(71)
  moves.push(({ breath, strike, recoil, leave }) => {
    j.rotation.x = .25 + .05 * breath + .24 * recoil
    j.rotation.y = -.32 + .62 * strike
    j.position.x -= leave * 51
    j.position.y -= leave * 17
    j.scale.y *= 1 - .43 * leave
  })
  // A low shield, seen from above and slightly to one side.
  j.tube(p.lilac, [[-26, -2, 0, 0], [-20, -3, 0, 6, 12], [-12, -3, 0, 8, 16],
    [0, -3, 0, 9, 17], [12, -3, 0, 8, 16], [20, -3, 0, 6, 12], [26, -2, 0, 0]], 0, p.opal)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = 50 - i * 4, y = 6 - i * 5, z = -12 + i * 7
      j.tube(p.lilac, [[16 * s, -6, z * .7, 3.4], [s * (x - 12), y, z, 2.8],
        [s * (x - 3), y - 6, z, 1.87], [s * x, -23, z + 3, .25]], 0, p.pearl)
      const edge = 24 - i * i * .66
      j.tube(p.opal, [[(edge - 6) * s, 0, i * 3, 2.2], [edge * s, 2, i * 3, 1.65],
        [(edge + 3) * s, 4, i * 3 + 1, 0]])
    }
    j.tube(p.pearl, [[s * 2, 0, 13, 2.1], [s * 3, 5, 17, 1.32], [s * 3.65, 8, 18, 1.1]])
    eye(j, s * 3.65, 8.5, 18.4, 1.78, p.scale)
    const claw = j.joint(16 * s, -4, 9)
    moves.push(({ breath, strike, recoil, leave }) => {
      claw.rotation.z = (s < 0 ? -.12 : -.31) + .078 * breath - strike * .94 + s * (recoil * .66 + leave)
      claw.scale.y = 1 + strike * .28 - .24 * recoil
    })
    const arm = claw.tube(p.opal, [[0, 0, 0, 4.2], [14 * s, 3, 6, 5], [20 * s, 16, 10, 4.7], [16 * s, 25, 12, 4]], 0, p.lilac)
    const palm = claw.tube(p.pearl, [[17 * s, 23, 12, 4], [13 * s, 29, 12, 6.6], [9 * s, 36, 13, 3.6], [4 * s, 41, 14, .1]])
    claw.tube(p.pearl, [[13 * s, 28, 13, 5], [5 * s, 30, 14, 3.4], [-s, 35, 14, .1]])
    for (let i = 0; i < (j.detail ? 330 : 82); i++) {
      const v = i < (j.detail ? 237 : 58) ? arm.getPoint(rand()) : palm.getPoint(rand() * .45)
      const a = rand() * PI * 2, dx = cos(a), dy = sin(a), length = 6 + 4 * rand()
      claw.tube(i % 3 ? p.paper : p.pearl, [[v.x + dx * 3, v.y + dy * 3, v.z + 2, .31],
        [v.x + dx * 6, v.y + dy * 6, v.z + 5, .2],
        [v.x + dx * length - 1, v.y + dy * length - 3, v.z + 7, .015]], 0, undefined, 2)
    }
  }
}

const first = [
  'maren', 'bosun', 'whisk', 'hollis', 'agnes', 'carmine', 'pack_squid', 'gulper', 'isopod',
  'broadbill', 'glim', 'hairy_crab', 'blue_shark', 'jelly', 'thread', 'siphonophore', 'lancetfish', 'rockfish',
  'firefly_squid', 'lanternfish', 'sea_cucumber', 'brittle_star', 'feather_star', 'scale_worm', 'vent_shrimp',
  'biggest', 'bigfin', 'fangtooth', 'sea_spider', 'fry', 'hatchetfish', 'flashlight_fish', 'barreleye',
  'tripod_fish', 'lantern_shark', 'eelpout', 'moray', 'grenadier', 'slime_eel', 'sea_lily', 'glass_shrimp',
  'basket_star', 'pyrosome', 'vent_keeper', 'vent_octopus', 'squat_lobster', 'krill', 'kit_first',
  'kit_pigs', 'kit_freed', 'kit_sparks', 'kit_deserter', 'kit_deserter_late',
  'tube_worms', 'scaly_snail', 'limpet'
] as const
export type Animal = typeof first[number] | Pooled | 'whale'
/** Every animal with a figure of its own; one of the pool's takes the place of an older one of the same name. */
export const animals: readonly Animal[] = [...first, ...poolKeys.filter(k => !(first as readonly string[]).includes(k))]
export const foes: Animal[] = [
  'carmine', 'pack_squid', 'gulper', 'isopod', 'broadbill', 'glim', 'hairy_crab', 'blue_shark',
  'jelly', 'thread', 'siphonophore', 'lancetfish', 'biggest', 'bigfin', 'fangtooth',
  'sea_spider', 'kit_deserter', 'kit_deserter_late',
]

const home: Partial<Record<Animal, Act>> = {
  agnes: 'sparks', gulper: 'sparks', glim: 'sparks', bigfin: 'sparks', fangtooth: 'sparks', kit_deserter: 'sparks',
  tripod_fish: 'sparks', grenadier: 'sparks', basket_star: 'sparks', sea_lily: 'sparks',
  kit_deserter_late: 'bottom', kit_first: 'bottom', kit_pigs: 'bottom', eelpout: 'bottom',
  sea_spider: 'bottom', vent_keeper: 'bottom', vent_octopus: 'bottom', squat_lobster: 'bottom',
  sea_cucumber: 'sparks', brittle_star: 'sparks', feather_star: 'sparks',
  isopod: 'bottom', hairy_crab: 'bottom', carmine: 'bottom',
  scaly_snail: 'bottom', limpet: 'bottom', vent_shrimp: 'bottom', tube_worms: 'bottom', scale_worm: 'bottom',
}

export const homeOf = (id: Animal) => pooled[id]?.home ?? home[id] ?? 'blue'

export function model(r: Rig, id: Animal, act: Act, reach: boolean | Arms = false, torn = act !== 'blue', fighting = false) {
  const made = pooled[id]
  if (made) return made.make(r)
  switch (id) {
    case 'lanternfish': lantern(r.body); break
    case 'bigfin': bigfin(r); break
    case 'fangtooth': fangtooth(r); break
    case 'sea_spider': spider(r); break
    case 'kit_first': case 'kit_freed': case 'kit_pigs': case 'kit_sparks': case 'krill': group(r,id); break
    case 'vent_octopus': ventOctopus(r); break
    case 'pyrosome': pyrosome(r); break
    case 'basket_star': basket(r); break
    case 'vent_keeper': case 'squat_lobster': clawed(r,id==='squat_lobster'); break
    case 'vent_shrimp': case 'glass_shrimp': shrimp(r,id==='glass_shrimp'); break
    case 'fry': case 'hatchetfish': case 'flashlight_fish': case 'barreleye': case 'tripod_fish':
      smallFish(r,id); break
    case 'slime_eel': case 'grenadier': case 'moray': case 'eelpout': eel(r,id); break
    case 'sea_cucumber': case 'scale_worm': cucumber(r,id === 'scale_worm'); break
    case 'scaly_snail': case 'limpet': snail(r,id === 'limpet'); break
    case 'brittle_star': case 'feather_star': case 'sea_lily': star(r,id); break
    case 'tube_worms': tubes(r); break
    case 'rockfish': rockfish(r); break
    case 'blue_shark': case 'lantern_shark': shark(r,id==='lantern_shark'); break
    case 'lancetfish': lancet(r); break
    case 'jelly': case 'thread': case 'siphonophore': stinger(r,id); break
    case 'maren': maren(r, act === 'bottom', reach); break
    case 'pack_squid': case 'carmine': case 'firefly_squid': case 'biggest':
    case 'kit_deserter': case 'kit_deserter_late': squid(r,id,fighting); break
    case 'bosun': case 'whisk': reefFish(r, id === 'whisk', torn); break
    case 'broadbill': broadbill(r,fighting); break
    case 'glim': glim(r,fighting); break
    case 'agnes': agnes(r); break
    case 'hairy_crab': hairyCrab(r); break
    case 'gulper': gulper(r); break
    case 'isopod': isopod(r); break
    case 'hollis': hollis(r); break
    case 'whale': whale(r, act !== 'bottom'); break
  }
}

/** `water`: whose ink it is drawn with, where it is not the act it looks as it does in. */
export function figure(id: Animal, act: Act = 'blue', detail = false, reach = false, torn = act !== 'blue', fighting = false, water: Act = act) {
  const r = rig(detail)
  model(r, id, act, reach, torn, fighting)
  r.body.build(r.material)
  if (id !== 'whale') outlineHull(r.body, outline[water])
  r.pose('idle')
  return r
}

export type Placement = { id: Animal, x: number, y: number, width: number,
  flip?: boolean, angle?: number, bank?: number, reach?: boolean, torn?: boolean,
  mist?: number, pose?: Pose, height?: number
}
export function place(scene: T.Scene, act: Act, s: Placement, detail = false) {
  const r = figure(s.id, act, detail, !!s.reach, s.torn)
  r.root.name = s.id
  r.pose(s.pose ?? 'idle')
  r.root.rotation.set(s.bank ?? 0, (s.bank ?? 0) * .89, s.angle ?? 0, 'ZYX')
  r.root.scale.x = s.flip ? -1 : 1
  const bounds = new T.Box3().setFromObject(r.root, true)
  const size = bounds.getSize(new T.Vector3())
  const scale = Math.min(s.width / size.x, (s.height ?? Infinity) / size.y)
  const center = bounds.getCenter(new T.Vector3())
  r.root.scale.multiplyScalar(scale)
  r.root.position.set(s.x - center.x * scale, -s.y - center.y * scale, 0)
  r.material.uniforms['mist']!.value = s.mist ?? 0
  scene.add(r.root)
  return { r, w: size.x * scale, h: size.y * scale }
}

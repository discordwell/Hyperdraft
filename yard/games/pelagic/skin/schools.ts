import { p } from './palette.ts'
import { eye, type Joint, type Knot } from './sculpt.ts'
import { gapes } from './jaws.ts'
import type { Rig } from './poses.ts'

// Length behind the gill, depth, iris radius, back, belly.
const shoal = {
  hatchetfish: [35, 24, 7, '#87959f', '#eff3f6'],
  flashlight_fish: [49, 17, 6, '#474055', '#78667e'],
  barreleye: [43, 14, 5, p.scale, p.shark],
  tripod_fish: [57, 10, 2, p.rose, p.lilac],
  fry: [31, 9, 7, p.cream, p.pearl],
} as const

function fins(tail: Joint, color: string, h: number) {
  tail.fin(color, [[4,0],[-14,h],[-12,h*.34],[-8,0],[-14,-h],[3,-3]],0,1.5)
  for (const s of [-1,1]) tail.tube(p.belly, [[-2,0,1,1],[-13,s*h,1,0]])
}

export function smallFish({ body, moves }: Rig, id: keyof typeof shoal) {
  const [l,h,r,back,belly] = shoal[id]
  const tail = body.joint(-l)
  fins(tail, back, id === 'fry' ? 9 : 13)
  const hatchet = id === 'hatchetfish'
  const dome = id === 'barreleye'
  const top = hatchet ? -4 : 0
  body.tube(back, [[-l-4,0,0,1],[-l+7,0,0,4],[-l*.48,top,0,h*.66,7],
    [-5,top,0,h,10],[10,top,0,h*.97,10],[23,dome ? -3 : 3,0,h*.44,7],
    [28,hatchet ? 9 : 1,0,.1]], 0, belly, 7)
  body.fin(back, [[-l+7,4],[-l*.62,h+4],[-l*.38,h+7],[-l*.13,h*.71]])
  body.fin(p.shark, [[0,2],[-19,-8],[-13,-9],[-1,-3]],10)
  if (hatchet) {
    body.fin(belly,[[-22,0],[-12,-27],[9,-29],[18,-15],[22,1],[9,-7]],9)
    body.oval(p.scale,12,12,9,8,12,5,-.31)
    eye(body,14,18,11,r,p.iris)
    for (let i=0;i<7;i++) body.oval(p.core,-12+i*4,-23,11,1.75,3,2,0,1)
    body.tube(p.plum,[[18,1,11,.4],[26,9,4,.9]])
  } else if (dome) {
    // Both tubular eyes show through the clear vault.
    body.oval('#9bcfcb', 9,8,2,19,17,12,-.17)
    for (const x of [2,14]) {
      body.oval('#378f74',x,9,13,6,10,4,-.15)
      eye(body,x+1,15,15,r,'#4dd890')
    }
    body.tube(p.foam,[[-9,7,12,0],[-7,16,14,1.2],[-4,19,14,0]],1)
    body.oval(p.plum,22,2,9,2.3)
  } else {
    eye(body,14,h*.37,9,r,p.iris)
    if (id === 'flashlight_fish') {
      body.oval(p.pupil,14,-4,11,11,5,3,.26)
      body.oval(p.leaf,14,-4,14,9,3.5,2,.26,1)
      body.oval(p.foam,15,-3,16,6,1,1,.26,1)
    }
    if (id === 'tripod_fish') {
      tail.tube(p.opal, [[-3,0,0,2],[-17,-27,0,1.5],[-29,-48,0,.6]])
      for (const s of [-1,1]) {
        body.tube(p.pearl, [[-2,-5,6*s,2],[4+6*s,-23,14*s,1.3],[9+13*s,-48,23*s,.5]])
        body.tube(p.lilac, [[7,0,7*s,2],[19,19,11*s,1.5],[35,28+6*s,15*s,0]])
      }
    }
    if (id === 'fry') body.oval(p.iris,3,-7,3,7,4,5)
  }
  moves.push(({ t, breath, strike }) => {
    tail.rotation.y = .5*Math.sin(t*3)-.4*strike
    body.rotation.z += .04*breath + (hatchet ? .18 : 0)
  })
}

const long = {
  moray: [1, 14, '#8f886b', p.cream],
  grenadier: [1.18, 21, p.shark, p.belly],
  slime_eel: [.86, 8, p.pink, p.pearl],
  eelpout: [.79, 19, p.dusk, p.pink],
} as const

export function eel({ body, moves }: Rig, id: keyof typeof long) {
  const [length,h,skin,base] = long[id]
  const tail = body.joint(-6)
  const thin = id === 'grenadier', blind = id === 'slime_eel'
  const finish = id === 'moray' ? 4 : 0
  const bend: Knot[] = thin ?
    [[7,2,0,18],[-27,0,0,10],[-62,4,1,4],[-103,19,1,.1]] :
    [[7,2,0,h*.9],[-15,8,0,h*.79],[-44,0,0,h*.71],[-66,-15,1,h*.55],
      [-83,-14,1,4],[-92,-1,1,3],[-87,8,1,0]]
  tail.tube(skin,bend,finish,base,7)
  tail.scale.x = length
  if (thin) tail.fin(skin,[[-35,4],[-21,34],[-13,21],[3,13]])
  else if (!blind) tail.fin(skin,[[-57,-6],[-34,15],[-21,23],[-13,21],[3,13],[-27,3]])
  body.tube(skin,[[-20,5,0,h*.43],[-8,4,0,h*.86],[8,2,0,h],[22,3,0,h*.9],
    [36,6,0,h*.55],[42,7,0,0]],finish,base,7)
  if (blind) {
    for (let i=-2;i<=2;i++) body.tube(base,[[33,4,i*3,1.2],[42,3+i,5,1],[48,i*6,3,0]])
    for (let i=0;i<9;i++) body.oval(p.rose,6-i*2,2,8,.57)
    // It has no jaw: a round mouth between the barbels, that turns out with its combs of teeth as it bites.
    const mouth = body.joint(34,2,4)
    mouth.oval(p.rose,0,0,0,7.4,8.6,3.4)
    mouth.oval(p.wine,.6,0,2.4,5.4,6.6,2.6)
    for (const s of [1,-1]) for (let i=0;i<3;i++) mouth.tube(p.cream,[[-3+3*i,5.6*s,4.4,1.5],[-2.4+2.6*i,1.6*s,5.4,0]])
    moves.push(({ strike }) => {
      const open = gapes(strike,0,1)
      mouth.scale.set(.3+.6*open,.02+.95*open,.1+.8*open)
      mouth.visible = open > .02
    })
  } else {
    eye(body,21,h*.56,h*.86,thin ? 7.4 : 3.4,p.cream)
    if (id === 'moray') {
      const jaw = body.joint(9,-3)
      jaw.tube(skin,[[0,0,0,9],[12,-5,0,6],[25,-6,0,4],[36,-3,0,.1]],4,base)
      for (let i=0;i<5;i++) {
        const x = 12+4*i
        jaw.tube(p.cream,[[x,-4,4,1.25],[x-1,2,4,0]])
        body.tube(p.cream,[[x+9,-1+i,7,1.25],[x+7,-6+i,7,0]])
      }
      moves.push(({ strike, breath }) => { jaw.rotation.z = -.4+.47*strike+.05*breath })
    } else {
      body.tube(p.plum,[[20,-5,h*.9,0],[30,-4,h*.74,1.2],[39,2,6,.4]])
      body.oval(skin,-4,-5,h,15,7,3,.48)
      if (thin) body.tube(p.belly,[[29,-8,6,2],[31,-19,8,.1]])
    }
  }
  moves.push(({ breath, strike, recoil, leave }) => {
    tail.rotation.z = .18*breath+.31*strike-.5*recoil
    body.rotation.z -= leave*.89+(thin ? .22 : 0)
    body.position.y -= leave*52
  })
}

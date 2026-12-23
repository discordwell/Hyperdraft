import { eye, type Joint } from './sculpt.ts'
import { p } from './palette.ts'
import type { Rig } from './poses.ts'

const { sin, cos, PI } = Math

export function basket({ body, moves }: Rig) {
  for (let i=0;i<5;i++) {
    const arm = body.joint()
    const fork = (x: number, y: number, a: number, size: number, depth: number) => {
      const u = x + size*cos(a), v = y + size*sin(a)
      const r = .85+depth*.85
      arm.tube(depth%2 ? p.cream : p.rose, [[x,y,depth,r],
        [(x+u)/2+3*sin(a),(y+v)/2-3*cos(a),depth+1,r*.7],[u,v,depth+1,r*.54]],0,p.pink,3)
      if (!depth) return
      fork(u,v,a+.56,size*.78,depth-1)
      fork(u,v,a-.88,size*.89,depth-1)
    }
    fork(0,0,1.6,17,4)
    moves.push(({ t, strike, recoil }) => {
      arm.rotation.z = 2*i*PI/5 + .08*sin(t+i)
      arm.rotation.x = .17*cos(i) + .81*strike - .49*recoil
    })
  }
  body.oval(p.opal,0,0,6,10,10,5)
  moves.push(() => { body.rotation.x = .5 })
}

export function ventOctopus({ body, moves }: Rig) {
  body.oval(p.pearl,-5,12,-3,17,24,18,.21,0,p.lilac)
  body.oval(p.paper,1,0,0,18,13,15)
  eye(body,11,4,13,5,p.dusk,true)
  for (let i=0;i<8;i++) {
    const a = i*PI/4, x = cos(a), z = sin(a)
    const arm = body.joint(x*11,-4,z*10)
    arm.tube(p.pearl, [[0,0,0,5],[x*7,-12,z*7,4],[x*18,-21,z*13,3],
      [x*23,-31,z*19,2],[x*16,-35,z*22,1],[x*12,-31,z*25,.1]],0,p.opal,7)
    moves.push(({ t, strike, recoil }) => {
      arm.rotation.z = .13*sin(i+t*2)+strike*.75+recoil*x*.53
    })
  }
  moves.push(({ breath }) => { body.rotation.x = .4+.09*breath })
}

export function pyrosome({ body, moves }: Rig) {
  body.tube(p.glass,[[-49,0,0,.1],[-44,0,0,13],[-19,0,0,16],[19,0,0,18],[44,0,0,17]],0,p.core)
  for (let i=0;i<12;i++) {
    for (let k=-2;k<=2;k++) {
      const angle = k*.52+.14*(i%2)
      const r = 16+i*.21
      body.oval(i%3 ? p.glow : p.paper,i*7-39,r*sin(angle),r*cos(angle),1.95,1.7,1.5,0,1)
    }
  }
  body.oval(p.core,43,0,0,5,17,17)
  body.oval(p.deep,46,0,1,4,12,12)
  moves.push(({ breath }) => {
    body.rotation.z += .44
    body.rotation.y -= .23
    body.scale.y *= 1+.06*breath
  })
}

function shell(j: Joint, color: string, long: boolean) {
  j.oval(color,0,0,0,long ? 22 : 27,14,17)
  for (const s of [-1,1]) {
    for (let i=0;i<4;i++) {
      const x = (31+i*5)*s
      j.tube(color, [[12*s,0,4*i-7,3],[x,6-i*3,6*i-8,2.7],[x+4*s,-16,8*i-12,.2]],0,p.opal,2)
    }
    eye(j,11+s*8,9,13,3,p.cream)
  }
}

export function clawed({ body, moves }: Rig, long: boolean) {
  shell(body,long ? p.rose : p.belly,long)
  if (long) {
    for (let i=0; i<4; i++) body.oval(p.pink,-18-i*2,-i*4,1,11-i,4,12)
    body.oval(p.opal,-17,-16,4,12,5,13)
  }
  for (const s of [-1,1]) {
    const claw = body.joint(long ? 12 : s*19,2,s*14)
    const len = long ? 60 : 24, y = long ? 5-12*s : 21
    const x = long ? len : s*len, color = long ? p.pink : p.cream
    claw.tube(color,[[0,0,0,4],[x*.5,y*.63,s*12,4],[x,y,16*s,5]],0,p.lilac)
    for (const a of [-1,1]) {
      const u = long ? 25 : s*16
      claw.tube(color,[[x,y,16*s,5],[x+u*.48,y+5*a,17*s,3],[x+u,y+3*a,14*s,.1]])
    }
    moves.push(({ t, strike, recoil }) => {
      claw.rotation.z = .11*sin(t*2+s)+.41*strike-.7*recoil
    })
  }
  moves.push(() => { body.rotation.x = .37 })
}

function pig(j: Joint) {
  j.oval(p.pink,0,0,0,28,16,15,0,0,p.pearl)
  for (let i=-2;i<=2;i++) {
    const x = i*10
    j.tube(p.pearl,[[x,-6,8,4],[x*1.2,-15,11,3],[x*1.4,-22,14,1.2]])
  }
  for (const s of [-1,1]) {
    j.tube(p.pink,[[12*s,7,0,4],[17*s,21,0,2],[26*s,24,0,0]])
  }
}

function prawn(j: Joint) {
  j.tube(p.pink,[[-28,-10,0,0],[-16,0,0,3],[7,4,0,6],[22,3,0,1]],0,p.pearl)
  j.oval(p.plum,16,6,3,2.8)
  for (let i=-1;i<=2;i++) j.tube(p.pearl, [[i*4,0,1,1.5],[i*4-7,-9,0,0]])
  j.tube(p.cream,[[14,4,1,.9],[29,9,3,.57],[37,2,5,0]])
}

function spark(j: Joint) {
  j.tube(p.opal,[[-31,0,0,0],[-8,0,0,7],[3,0,0,6],[9,0,0,.1]])
  j.fin(p.lilac,[[-14,0],[-24,10],[-31,0],[-24,-10]])
  j.oval(p.pupil,3,1,6,3)
  for (let i=-2;i<=2;i++) {
    j.tube(p.pearl,[[5,0,0,1.4],[15,3*i,1,1],[22-i*i,3*i-5,2,0]])
    j.oval(p.core,i*4-10,-2,7,1.83,1.83,1,0,1)
  }
}

function freed(j: Joint) {
  j.tube(p.shark, [[-22,0,0,2],[0,0,0,10],[14,0,0,8],[24,0,0,.1]],0,p.belly)
  j.fin(p.cream,[[-18,0],[-30,10],[-28,-10]])
  j.oval(p.pupil,13,3,8,2.7)
  for (let i=0;i<3;i++) j.oval(p.scale,-11+6*i,1,9,1.6,7,1)
}

const groups = {
  kit_first: [3, (j: Joint) => shell(j,p.opal,false)],
  kit_pigs: [3, pig],
  kit_freed: [4, freed],
  kit_sparks: [5, spark],
  krill: [8, prawn],
} as const

export const isSchool = (id: string) => Object.hasOwn(groups, id)

export function group({ body, moves }: Rig, id: keyof typeof groups) {
  const [count, member] = groups[id]
  for (let i=0; i<count; i++) {
    const bottom = count===3
    const x = bottom ? 45*(i-1) : (i%2 ? 28 : -28)+sin(i*5)*16
    const y = bottom ? (i===1 ? 13 : -15) : (i-count/2)*16
    const one = body.joint(x,y,-i*22)
    member(one)
    one.scale.setScalar(1-i*.057)
    moves.push(({ t, strike, recoil }) => {
      one.rotation.z = .09*sin(t*2+i*4)+(bottom ? 0 : .23)+strike*.21
      one.position.y = y + 1.5*sin(t*2+i)
      one.position.x = x + 4*sin(t+i)-recoil*5
    })
  }
  moves.push(() => { body.rotation.y = -.08 })
}

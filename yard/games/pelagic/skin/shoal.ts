import { p } from './palette.ts'
import { eye, type Joint, type Knot } from './sculpt.ts'
import type { Rig } from './poses.ts'

const { sin, cos, PI } = Math

export function shrimp({body:j,moves}: Rig, clear: boolean) {
  const shell = clear ? '#b0e1da' : p.pearl
  const segment = clear ? '#73afaf' : p.pink
  const tail = j.joint(-10)
  for (let i=0;i<6;i++) {
    const a = i*(clear ? .2 : .38)
    tail.oval(i%2 ? segment : shell,-(clear ? 42 : 23)*sin(a),21*cos(a)-14,0,8-i*.48,7-i*.62,7,a)
  }
  for (let i=-1;i<=1;i++) tail.oval(segment,(clear ? -37 : -18)+i*5,clear ? -9 : -28,i*3,4,10,2,.42+i*.51)
  j.tube(shell,[[-16,6,0,7],[3,5,0,11],[18,4,0,11],[29,6,0,4],[45,15,0,0]],0,p.opal)
  eye(j,23,10,7,4,p.iris)
  for (const s of [-1,1]) {
    j.tube(p.cream,[[23,7,2,1.4],[43,17+s*5,6,1],[66,15+s*12,7,.65],[75,s*19,8,0]])
  }
  if (clear) {
    j.tube(p.foam,[[-15,11,5,.1],[4,14,8,1.4],[17,14,9,.1]],1)
    j.tube(p.dusk,[[-12,4,8,1],[3,5,11,2],[13,4,12,1]])
    for (let i=0;i<5;i++) {
      tail.oval(p.foam,-42*sin(.2*i),21*cos(.2*i)-11,6,2.8,.83,1,.2*i,1)
    }
  }
  const feet = j.joint(7,-1,7)
  for (let i=-3;i<=3;i++) {
    const x = i*4.4
    feet.tube(p.pearl,[[x,0,0,1.6],[x*1.33,-10,1,1.5],[x*1.6+8,-18,2,1],[x*1.7+9,-25,2,0]])
  }
  moves.push(({breath,strike,recoil}) => {
    tail.rotation.z = .18*breath-.44*strike+.68*recoil
    feet.rotation.z = -.18*breath+.45*strike
  })
}

export function star({body:j,moves}: Rig, kind: 'sea_lily' | 'feather_star' | 'brittle_star') {
  const lily = kind === 'sea_lily', feather = kind !== 'brittle_star'
  if (lily) {
    j.tube(p.cream,[[0,0,0,6],[-7,-21,0,3],[1,-54,0,2],[0,-71,0,4]])
    for (let i=-2;i<=2;i++) j.tube(p.dusk,[[0,-69,0,3],[i*11,-74,i*3,0]])
  }
  const count = feather ? 10 : 5
  for (let i=0;i<count;i++) {
    const arm = j.joint()
    const base = lily ? (i-4.5)*.31 : i*PI*2/count
    const knots: Knot[] = []
    for (let q=0;q<=14;q++) {
      const u = q/14, x = 13*sin(5*u)*u, y = 51*u, z = 4*sin(3*u)
      knots.push([x,y,z,4.6-u*4.5])
      if (q<3) continue
      for (const s of [-1,1]) {
        const len = feather ? 9 : 3
        arm.tube(lily ? p.cream : p.pink,[[x,y,z,.95],[x+len*s,y+len,4,0]],0,undefined,1)
      }
    }
    arm.tube(i%2 ? p.opal : p.cream,knots)
    moves.push(({breath,strike,recoil}) => {
      arm.rotation.z = base+.07*breath+.34*strike-.42*recoil
      arm.rotation.x = .32*strike + .16*sin(i)
    })
  }
  j.oval(p.dusk,0,0,0,11,11,7)
  j.oval(p.pink,0,0,3,9,9,5)
  for (let i=0;i<5;i++) j.oval(p.cream,6*cos(i*1.257),6*sin(i*1.257),7,2)
  moves.push(({breath}) => { j.rotation.x = (lily ? .19 : .68)+.12*breath })
}

export function snail({body:j,moves}: Rig, cap: boolean) {
  j.oval(p.plum,0,-17,0,38,8,16)
  j.oval(p.lilac,7,-13,1,30,8,15)
  for (const s of [-1,1]) {
    const u = 34+6*s
    j.tube(p.opal,[[23,-14,s*3,3],[u,-6,s*7,1.35],[u+3,5+s*4,s*8,.75]])
    j.oval(p.plum,u+3,5+s*4,s*8,1.5)
  }
  const shell = j.joint(-6,-11)
  if (cap) {
    shell.tube(p.dusk,[[0,0,0,31],[0,8,0,25],[-5,23,0,9],[-7,25,0,.4]])
  } else {
    shell.oval(p.dusk,0,17,0,27,24,23)
    const spiral: Knot[] = []
    for (let i=0;i<=39;i++) {
      const a = i*.36, r = 1+i*.54
      spiral.push([r*cos(a),17+r*sin(a),24-r*r*.017,.72+i*.038])
    }
    shell.tube(p.cream,spiral)
  }
  moves.push(({strike,recoil}) => { shell.rotation.z = .35*recoil-.28*strike })
}

export function tubes({body:j,moves}: Rig) {
  for (let i=-3;i<=3;i++) {
    const h = 74-i*i*4
    const worm = j.joint(7*i,-35,-Math.abs(i)*4)
    worm.tube(p.cream,[[0,0,0,6],[i*2,h*.63,0,4],[i*4,h,0,4.5]])
    for (let s=-2;s<=2;s++) worm.oval(s%2 ? p.pink : p.rose,i*4+s*2,h+5,0,2,9,2,-s*.34)
    moves.push(({t,strike,recoil}) => {
      worm.rotation.z = .082*sin(t*2+i)-strike*.39
      worm.scale.y = 1-.56*recoil
    })
  }
}

export function cucumber({body:j,moves}: Rig, plates: boolean) {
  const skin = plates ? p.dusk : p.pink
  j.oval(skin,0,0,0,40,16,17,0,0,p.opal)
  for (let i=-5;i<=5;i++) {
    const x = i*6.4, h = 17-i*i*.29
    if (plates) j.oval(p.lilac,x,2,3,5,h,15,.24)
    j.tube(skin,[[x,-6,6,4],[x+2,-h-5,9,2],[x+4,-h-6,9,.1]])
    j.tube(skin,[[x,h*.68,0,3],[x-4,h+8,1,0]])
  }
  moves.push(({breath,strike}) => { j.scale.x *= 1+.05*breath+.19*strike })
}

export function lantern(j: Joint, light?: (x: number,y: number,z: number) => void) {
  j.rotation.set(.1, -.27, .24)
  j.fin(p.grouper, [[-30, 4], [-51, 17], [-45, 5], [-40, 0], [-49, -17], [-31, -4]], 0, 1.2, 5)
  j.fin(p.grouper, [[-12, 10], [-13, 24], [-9, 23], [7, 13]], 0, 1.2, 5)
  j.fin(p.scale, [[-24, -4], [-20, -17], [-16, -19], [2, -12]], 0, 1.2, 5)
  j.tube('#496960', [[-35, 0, 0, 2], [-23, 0, 0, 6], [0, 0, 0, 14], [18, 1, 0, 16], [29, 2, 0, 13], [38, 2, 0, 5], [39, 1, 0, .3]], 4, '#b3c9b1')
  j.tube(p.scale, [[17, -9, 14, 0], [28, -5, 12, 1.4], [37, 0, 5, 1.1], [39, 1, 0, .1]])
  j.tube(p.grouper, [[16, 0, 15, 2], [4, -1, 16, 4], [-7, -4, 11, .1]])
  eye(j, 23, 6, 12.4, 7.8, p.glow)
  for (let i = 0; i < 11; i++) {
    const u = i / 10, x = -30 + 60 * u, y = -.6 - 9 * Math.pow(sin(PI * u * .89), 1.6)
    const z = 5 + 9 * sin(u * PI * .82)
    j.oval(p.core, x, y, z, 1.22, 1.26, 1, 0, 1)
    light?.(x,y,z+2)
  }
}


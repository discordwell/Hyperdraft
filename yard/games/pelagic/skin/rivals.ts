import { p } from './palette.ts'
import { eye } from './sculpt.ts'
import type { Rig } from './poses.ts'
import { gapes } from './jaws.ts'
import { blunt, straight, strikesWith } from './reach.ts'
import type { Knot, V } from './sculpt.ts'

const { sin, cos, PI, min, max } = Math

// Its mantle fills with what it takes in a turn, and its arms draw together under that: `n` 1 is all it takes, and the
// moment before it jets.
export function bigfin({ body, moves }: Rig) {
  const mantle = body.joint(), fins = mantle.joint(0, 20)
  for (const s of [-1,1]) {
    fins.oval(p.opal, 14*s, 4, 0, 14, 19, 2, -.61*s)
    fins.tube(p.pearl, [[0,0,1,2],[16*s,11,2,1],[25*s,15,2,0]])
  }
  mantle.tube(p.pearl, [[0,45,0,.1],[0,28,0,9],[0,12,0,11],[0,0,0,6]], 0, p.rose)
  mantle.oval(p.opal, 0, 0, 0, 14, 12, 11)
  const socket = mantle.joint(5, 1, 13)
  eye(socket, 0, 0, 0, 10.6, p.pink)
  // Bigfin arms and tentacles turn abruptly at the elbow. All ten trail filaments.
  for (let i=0; i<10; i++) {
    const a = i*PI/5, x = 39*cos(a), z = 27*sin(a), h = 100+32*sin(i*2.1)
    const limb = body.joint(5*cos(a), -10, 4*sin(a))
    const knots: Knot[] = [
      [0,0,0,2.4],[x*.53,-9,z*.53,1.9],[x,-13,z,1.5],[x+2,-21,z,1.2],
      [x+5,-56,z,.93],[x+14,-h,z,.61],[x+9,-h-27,z,.06]
    ]
    limb.tube(i%2 ? p.lilac : p.pearl, knots, 0, p.opal, 6)
    // The long thread below the elbow of the three in front goes out, and the elbow with it.
    const side = [0,1,9].indexOf(i)
    if (side >= 0) strikesWith(body, {
      rest: limb, long: 150, root: 20, end: 16, broad: side ? 2.2 : 3, side: [0,1,-1][side]!,
      line: () => knots.map(([a,b,c]): V => [a,b,c]),
      draw: skin => { skin.tube(i%2 ? p.lilac : p.pearl, straight(150, u => 2.5*(1-.72*u)*blunt(u), 46), 0, p.opal, 1) },
    })
    moves.push(({ t, strike, recoil, leave, n = 0, then = n }) => {
      const full = min(1, max(0, n, then))*(1-strike)
      limb.rotation.z = .033*sin(i+t) + strike*.91 - recoil*.33
      limb.scale.set(1-.72*full, (1-.83*leave)*(1-.34*full), 1-.72*full)
    })
  }
  moves.push(({ t, breath, recoil, leave, n = 0, then = n }) => {
    const full = min(1, max(0, n, then)), wide = 1+1.05*full+(full > .97 ? .07*sin(t*9) : .02*full*breath)
    body.rotation.z -= .32*(1-.5*full)
    body.position.y += 63*leave
    socket.scale.y = 1-.98*leave
    mantle.scale.set(wide, 1+.42*full, wide)
    fins.scale.x = .91+.09*breath-.34*recoil-.36*full
  })
}

export function fangtooth({ body, moves }: Rig) {
  const tail = body.joint(-27)
  tail.fin(p.dusk, [[3,6],[-15,4],[-30,15],[-28,0],[-31,-15],[-15,-4],[3,-7]])
  body.fin(p.dusk, [[-31,6],[-30,20],[-23,27],[-4,22],[5,16]])
  body.fin(p.dusk, [[-33,-5],[-27,-21],[-5,-15]])
  body.tube(p.plum,[[-41,0,0,2],[-21,2,0,14],[-1,2,0,23],[11,3,0,21],[22,10,0,13],
    [31,13,0,8],[37,12,0,.1]],4,p.dusk,6)
  body.fin(p.scale,[[1,1],[-11,-12],[-22,-14],[-14,1]],18)
  eye(body, 12, 14, 17, 4.3, p.cream)
  body.fin(p.pupil, [[2,-5],[23,9],[34,10],[43,-9],[28,-20],[12,-17]],22)
  body.tube(p.dusk, [[1,-6,21,1],[16,6,22,3],[28,12,19,6],[36,10,18,1]])
  const chin = body.joint(1,-6,22)
  chin.tube(p.dusk, [[-5,4,0,3],[7,-10,0,7],[24,-15,0,7],[39,-6,1,5],[45,4,0,0]])
  // The longest two lower fangs pass the upper jaw into sockets beside the brain.
  for (const x of [12,18,25,33]) {
    const y = Math.min(9,x-7)
    body.tube(p.cream, [[x,y,25,2],[x-1,y-7,25,1.1],[x-5,y-x*.65,25,0]])
  }
  for (const x of [14,20,30,39]) {
    const h = x<24 ? 6 : x===30 ? 26 : 22
    chin.tube(p.pearl, [[x,-11,4,2.6],[x-1,h*.43-6,5,1.5],[x-6,h,5,0]])
  }
  // Its mouth opens wider for each it sees before it.
  moves.push(({ t, strike, recoil, leave, n = 0 }) => {
    tail.rotation.y = .49*sin(t*3)+strike*.51
    chin.rotation.z = .2-gapes(strike,.2+.06*sin(t*2)+.055*min(7, max(0, n)),.52)+.28*recoil
    body.rotation.z += .18+.85*leave
    body.position.x -= 61*leave
  })
}

export function spider({ body, moves }: Rig) {
  body.oval(p.dusk, 0,0,0,11,4,5)
  body.tube(p.lilac, [[6,0,0,3],[14,-2,0,3],[19,-9,0,1]])
  body.oval(p.plum,8,4,0,1.9)
  for (let i=0; i<8; i++) {
    const a = (i+.5)*PI/4, x = 71*cos(a), z = 41*sin(a)
    const y = 28+9*cos(2*a)+5*sin(a)
    const leg = body.joint(8*cos(a),0,3*sin(a))
    leg.tube(p.opal, [[0,0,0,2.2],[x*.19,6,z*.2,2],[x*.51,y,z*.56,1.9],
      [x*.86,y*.39,z*.88,1.65],[x,-22,z,1.15],[x*.94,-29,z,0]], 0, p.rose, 2)
    leg.oval(p.dusk,x*.51,y,z*.56,2.6)
    moves.push(({ t, strike, leave }) => {
      const step = sin(2*t+i*2.4)
      leg.rotation.z = (.04+.11*leave)*step + .21*strike
      leg.rotation.y = .07*cos(2*t+i*2.4)
    })
  }
  moves.push(({ strike, recoil, leave }) => {
    body.rotation.x = .29
    body.scale.y *= 1-.4*recoil+.13*strike
    body.position.x -= 84*leave
  })
}

import type { Rig } from './poses.ts'
import { eye, type XY, type Joint } from './sculpt.ts'
import { p } from './palette.ts'
import { limber, plump } from './pool/hunters_blue.ts'
import { blunt, straight, strikesWith } from './reach.ts'

const { sin, cos, PI, min } = Math
const steel = '#637996', silver = '#becad5'

function fork(j: Joint, ink: string, long = false) {
  j.fin(ink, [[2,4],[-9,10],[-20,19],[-30,long ? 25 : 20],[-17,6],[-12,0],
    [-20,-17],[-7,-10],[3,-4]],0,1.7)
}

export function shark({ body, moves }: Rig, lantern = false) {
  const coat = lantern ? '#40394b' : steel
  const tail = body.joint(-52)
  fork(tail,coat,true)
  body.tube(coat,[[-57,0,0,3],[-42,0,0,6],[-24,1,0,10],[-5,1,0,14],
    [18,1,0,15],[35,1,0,12],[48,0,0,8],[65,-1,0,.1]],0,lantern ? p.glow : p.belly,6)
  body.fin(coat,[[-4,11],[-11,21],[-13,36],[-6,33],[3,24],[10,12]],0,2)
  body.fin(coat,[[-44,4],[-46,11],[-34,6]],0,1)
  body.fin(coat,[[-30,-6],[-38,-12],[-21,-8]],0,1)
  for (let i=0; i<5; i++) {
    const x = 19+i*2.5, z = 15-i*.34
    body.tube(p.scale,[[x,6,z-1,0],[x-1,-1,z,.78],[x,-6,z-1,.1]])
  }
  const fin = body.joint(15,-5,12)
  fin.fin(coat,[[2,0],[-17,-5],[-41,-24],[-18,-19],[-3,-11]],0,2)
  body.tube(p.pupil,[[34,-6,10,.2],[42,-5,10,.86],[50,-5,6,.7],[54,-6,0,0]])
  eye(body,44,2,9.6,lantern ? 6 : 3.38,silver)
  if (lantern) {
    body.fin(coat,[[-42,3],[-45,18],[-38,16],[-24,5]])
    for (let i=0;i<14;i++) {
      const x = -39+6*i, y = -12+.0038*x*x
      body.oval(p.leaf,x,y,10,1.93,1.78,1,0,1)
    }
  }
  moves.push(({ t, strike, recoil, leave }) => {
    if (lantern) body.scale.x *= .77
    tail.rotation.y = .52*sin(t*2.9)-.7*strike
    body.rotation.y = -.17+.9*leave
    body.rotation.z += .21*strike-.59*leave
    body.position.y -= 44*leave
    fin.rotation.z = .08*sin(t)+recoil*.52-strike*.28
  })
}

export function lancet({ body, moves }: Rig) {
  const tail = body.joint(-55)
  fork(tail,steel)
  const sail = body.joint(-36,4)
  sail.fin(steel,[[-9,-2],[-5,9],[2,22],[9,31],[18,37],[28,38],[37,36],[42,1]],0,1.3)
  for (let i=0; i<9; i++) {
    const x = -5+5*i, h = 8+28*sin(i*.195)
    sail.tube(silver,[[x+5,0,1.3,.85],[x,h*.59,1.5,.5],[x,h,1.5,.08]])
  }
  body.tube(silver,[[-61,0,0,1],[-43,0,0,5],[-21,0,0,9],[7,0,0,12],[28,1,0,13],
    [41,3,0,9],[56,5,0,5],[67,3,0,.01]],0,p.foam,6)
  body.tube(steel,[[-55,0,3,.1],[-5,1,12,.75],[31,2,13,.27]])
  body.fin(steel,[[12,-3],[-5,-9],[-14,-17],[1,-13]],11,1)
  body.fin(steel,[[-12,-4],[-41,-15],[-40,-4]],0,1)
  const jaw = body.joint(32,-5,5)
  jaw.tube(steel,[[0,0,0,5],[19,-1,0,4],[35,6,0,.5]],0,silver)
  for (const x of [9,16,22,27]) {
    jaw.fin(p.cream,[[x,-1],[x,8],[x+2,0]],1,.6)
    body.fin(p.cream,[[34+x,2],[37+x,-5],[37+x,2]],3,.5)
  }
  eye(body,39,6,9,5.8,p.iris)
  // Whom it has swallowed can be counted: each hangs whole in a pouch of its thin belly, and looks out.
  const eaten = [0,1,2].map(i => {
    const pouch = body.joint(16-25*i,-13-2*(i%2),9)
    pouch.oval(steel,0,0,-3,14.4,12.6,9)
    pouch.oval('#9adcc0',0,0,0,12.6,10.8,8,0,1)
    pouch.fin('#33425e',[[-3,0],[-10,6],[-11,0],[-10,-6]],7,1.2)
    pouch.oval('#33425e',1,0,6,7.6,5.2,3.4)
    pouch.oval(p.foam,4,1.4,9.4,2.1,2.1,.8,0,1)
    pouch.oval(p.pupil,4.5,1.4,10.2,1,1,.5,0,1)
    return pouch
  })
  moves.push(({ t, breath, strike, recoil, leave, n = 0, then = n }) => {
    eaten.forEach((pouch, i) => {
      const there = Math.min(1, Math.max(0, n-i))
      pouch.visible = there > .01
      pouch.scale.setScalar(Math.max(.01, there)*(1+.03*sin(1.6*t+2*i)))
      // One that the plan lets go kicks.
      pouch.rotation.z = .1*sin(1.3*t+2*i)-.24*strike+.3*recoil+(i >= then ? .3*sin(11*t+i) : 0)
    })
    body.rotation.z += .16*strike+.56*leave
    sail.scale.y = 1+.04*breath-.43*recoil-.8*leave
    jaw.rotation.z = -.22-.03*breath-.44*strike
    tail.rotation.y = .37*sin(t*3.1)+recoil
    body.position.x -= 66*leave
  })
}

export function rockfish({ body, moves }: Rig) {
  const stone = '#866984', fin = '#60485f'
  const tail = body.joint(-26)
  tail.fin(fin,[[4,6],[-15,14],[-21,12],[-22,-9],[-16,-12],[4,-5]],0,2)
  const crown: XY[] = [[21,13]]
  for (let i=0; i<10; i++) {
    const x = 16-4.5*i, y = 19+7*cos(i*.37)
    crown.push([x-2,y+8],[x-1,y])
  }
  body.fin(fin,[...crown,[-27,1],[18,7]],0,1.5)
  body.fin(fin,[[-22,-2],[-25,-20],[-12,-21],[1,-8]],0,1.4)
  body.tube(stone,[[-34,0,0,3],[-22,0,0,11],[-7,1,0,20],[8,0,0,23],
    [24,0,0,17],[35,1,0,6],[36,1,0,.01]],3,p.cream,6)
  for (let i=0; i<5; i++) {
    const x = i*8-21, z = 13+10*sin(i*.54)
    body.tube(p.cloak,[[x+1,z*.86,z*.49,.3],[x,z*.46,z*.89,2.8],[x+2,-z*.42,z*.93,0]])
  }
  const wing = body.joint(8,-4,22)
  wing.fin(p.pink,[[3,0],[-17,-1],[-27,-8],[-19,-16],[-12,-19],[-3,-15]],0,1.5)
  for (let i=0; i<5; i++) wing.tube(fin,[[0,0,2,1],[-24+i*3,-7-2*i,2,0]])
  body.oval(stone,21,1,9,12,13,8)
  body.tube(p.cream,[[19,-8,15,0],[29,-7,13,3],[38,0,4,1.4]])
  body.tube(p.pupil,[[23,-4,16,.2],[30,-3,14,.83],[36,0,6,.16]])
  eye(body,24,8,15,6.2,p.iris)
  moves.push(({t,breath,strike,recoil}) => {
    tail.rotation.y = .43*sin(2.7*t)
    wing.rotation.z = .13*breath+.47*strike-.27*recoil
  })
}

// The bell of the Alarm Jelly, the threads that hang together, and the Long One: whatever hangs of them is one soft line each.
export function stinger({ body, moves }: Rig, kind: 'jelly' | 'thread' | 'siphonophore') {
  const chain = kind !== 'jelly', count = chain ? (kind === 'thread' ? 4 : 17) : 9
  body.smooth = true
  const bell = body.joint()
  if (!chain) {
    bell.tube(p.drift,plump([[0,1,0,31],[0,4,0,34.4],[0,11,0,35],[0,23,0,32],[0,33,0,23.4],[0,38.6,0,11],[0,40,0,.1]],16),0,p.pink,1)
    // Its hem hangs in soft folds, and a rib runs up from between each two.
    for (let i=-3; i<=3; i++) {
      const a = i*.42, x = 33*sin(a), z = 33*cos(a)
      bell.oval(p.opal,x,3.4,z-3,7.4,5.4,6)
      bell.tube(p.pearl,plump([[.1*x,39.6,.1*z,.3],[.52*x,34.4,.6*z,1.1],[.86*x,22,.9*z,1.5],[1.03*x,8,1.05*z,.8]],8),0,undefined,1)
    }
  }
  const arms = Array.from({ length: count }, (_, i) => {
    const u = i/(count-1), x = (u-.5)*(chain ? count*6 : 60)
    const y = chain ? 9+11*sin(PI*u)-23*u : 4
    if (chain) {
      bell.oval(p.opal,x,y,0,5.7,10,5,-.38)
      bell.oval(p.core,x,y+4,3,3.7,4,3,0,1)
    }
    const arm = body.joint(x,y-1,3*sin(i)), h = 40+25*sin(i*4.26)**2, r = chain ? 1.3 : i%3 ? 1.2 : 3.4
    const n = 14, lie = limber(arm,h,n), coat = i%2 ? p.pink : p.pearl
    arm.tube(coat,straight(h,v => r*(1-.78*v)*(i%3 || chain ? 1 : 1+.14*sin(v*26)),chain ? 9 : n),0,undefined,1)
    return { arm, lie, h, r, i, coat }
  })
  // It strikes with those in front: a thick one, and a thread on either side of it; the Long One with three alike.
  if (kind !== 'thread') for (const [k, side] of (chain ? [[count-2,0],[count-3,-1],[count-1,1]] : [[6,0],[5,-1],[7,1]]) as readonly (readonly [number, number])[]) {
    const { arm, lie, h, r, coat } = arms[k]!, long = 90, thick = r > 2, lamps = thick ? [] : Array.from({ length: 8 }, (_, i) => 26+i*8)
    strikesWith(body, {
      rest: arm, long, root: 16, end: 12, broad: thick ? 1.75 : 2.3, side, beads: lamps,
      line: () => Array.from({ length: 8 }, (_, i) => lie.at(h*i/7)),
      draw(skin, beads) {
        skin.tube(coat,straight(long,v => r*(1-.7*v)*(1+.5*(1-v)**6)*(thick ? 1+.1*sin(v*44)*min(1,4*v) : 1)*blunt(v,.08),46),0,p.opal,1)
        // What stings on a thread shines a little.
        for (const s of lamps) beads.oval(p.core,-s,0,r*.3,r*1.15,r*1.05,r*.85,0,1)
      },
    })
  }
  moves.push(({ t, strike, coil, recoil, sink, leave }) => {
    const live = 1-sink
    for (const { arm, lie, i } of arms) {
      const lean = -.33+.12*sin(2*t+i*.7)*live+1.25*strike-.7*recoil-.5*coil
      lie.turn(0,0,u => PI/2+lean*(.45+.75*u)+live*(.34*sin(1.7*t-u*3.6+i*1.3)*u+.1*sin(3.1*t-u*6+i)*u)-(.3+.12*(i%3))*coil*sin(PI*u)+.9*sink*u*(i%2 ? 1 : -1),{ taut: 1-.65*leave+.5*strike })
      arm.rotation.z = 0
    }
  })
  moves.push(({ breath, strike, recoil, leave }) => {
    bell.scale.set(1+.08*breath-.3*leave,1-.13*breath+.2*strike-.25*recoil,1)
    body.rotation.z += .24-.38*strike
    body.position.y += 61*leave
    body.position.x -= 17*leave
  })
}

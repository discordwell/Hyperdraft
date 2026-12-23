import { p, type Act } from './palette.ts'
import { YOLK } from './pool/holdfast.ts'
import { placement, portrait, profile, type Held } from './profile.ts'
import { at, band, blob, type At } from './scenes/kit.ts'
import { gradient, oval, path } from './sea.ts'

// Who waits at the foot of a slope, on its map (sea.ts `slope`), by the key of the fight there (content/keys.ts `FIGHTS`):
// a shape without a face in Act 1 and Act 3, and in the Sparks, where nobody is known before she is met, a light and no more
// than it falls on.

const shape = (id: 'broadbill' | 'carmine') => (act: Act) => portrait(id,act,759,1096,396,181,true,0,p.ink)
/** A shape in ink with what is white of it left white. */
function dipped(id: 'gloves', act: Act, held: Held, x: number, y: number, w: number, h: number, angle = 0) {
  const art = profile(id,act,false,held), white = 'url(#coat'+p.foam.slice(1)
  const inked = art.body.replace(/(fill|stroke)="(?!none)([^"]*)"/g, (_, role, color: string) => `${role}="${color.startsWith(white) ? p.foam : p.ink}"`)
  return `<g transform="${placement(art,x,y,w,h,true,angle)}">${inked}</g>`
}
/** Broadbill is one line; Gloves is two paddles, their ends white in the black of him, and a following. */
const following = (act: Act) => ([[884,1000,150,-9],[942,1083,128,-4],[888,1160,138,5]] as const)
  .map(([x,y,w,angle]) => `<g opacity=".72">${portrait('silky',act,x,y,w,90,true,angle,p.ink)}</g>`).join('') +
  dipped('gloves',act,{ coil: .55 },672,1096,400,250,3)

/** Something alight in the canyon's mouth, `x` across and `y` down. */
const light = (x: number, y: number, w: number, h: number) => gradient('lamp',['#fff3b8','#f2c14ecc','#c9862e55','#c9862e00'],true) + oval(x,y,w,h,'url(#lamp)')

/** A bell of arms, wide and dark, shut round the one light down there: a pale disc with a yolk in the middle of it. */
function bell() {
  const dark = '#271539', { sin, cos, PI, round } = Math
  // Each arm leaves the hub over the light, goes out, comes down round it and turns up at its end; the last two close under it.
  const arms: readonly (readonly At[])[] = [
    [[-40,-92],[-128,-104],[-214,-48],[-244,34],[-286,52],[-300,18]], [[40,-92],[128,-106],[210,-54],[246,30],[288,44],[298,8]],
    [[-30,-86],[-104,-76],[-160,-8],[-166,74],[-204,112],[-236,90]], [[30,-86],[106,-78],[158,-12],[170,70],[208,106],[238,80]],
    [[-22,-80],[-80,-54],[-104,18],[-84,88],[-112,142],[-150,136]], [[22,-80],[82,-56],[106,14],[90,86],[118,136],[156,126]],
  ]
  const hug: readonly (readonly At[])[] = [[[-46,-104],[-84,-52],[-84,30],[-34,70],[20,66],[36,46]], [[46,-104],[86,-54],[86,26],[44,66],[-6,72],[-26,56]]]
  const one = (spine: readonly At[], r0: number, r1: number) => path(band(spine.map(([u,v]) => [u*.98,v*.98]),r0,r1),'#8f4d49') + path(band(spine,r0,r1),dark)
  // The web between them, hung from arm to arm.
  const half: readonly At[] = [[36,-118],[112,-112],[196,-58],[228,20],[196,34],[168,58],[138,26],[104,64],[78,20]]
  const web = blob([...half,[0,-34],...half.map(([u,v]): At => [-u,v]).reverse()])
  const frill = Array.from({ length: 26 },(_,i) => { const a = i/26*2*PI, r = 55+6*sin(i*2.6); return `M${round(38*cos(a))} ${round(34*sin(a))}L${round(r*cos(a+.12))} ${round(r*.9*sin(a+.12))}` }).join('')
  return light(706,1118,270,230) + at(706,1128,
    `<g transform="rotate(-24 -20 -160)">${oval(-26,-176,74,88,dark)}</g>` + oval(0,-104,70,48,dark) + arms.map(a => one(a,21,3)).join('') + path(web,dark) +
    oval(0,6,150,116,'url(#lamp)') + path(frill,'none',YOLK.sting,5) + oval(0,0,43,39,YOLK.bell) + oval(-2,-2,21,20,YOLK.yolk) + oval(-9,-9,7,5,'#fff3bd') +
    hug.map(a => one(a,19,4)).join(''),0,.74)
}

const waiting: Readonly<Record<string,(act: Act) => string>> = {
  'boss-1': shape('broadbill'),
  'boss-1b': following,
  // As Whisk sees her from above: her light alone.
  'boss-2': () => light(700,1122,150,120) + oval(700,1122,11,11,'#fffbe2'),
  'boss-2b': bell,
  'boss-3': shape('carmine'),
}

/** The one at the foot of an act's slope; one nobody has drawn there stands as the act's first. */
export const foot = (n: number, act: Act, key = '') => (waiting[key] ?? waiting[`boss-${n}`]!)(act)

import { p, outline, sequence, type Act } from './palette.ts'
import { at, band, blob, inked, ring, shape, stroke, type At } from './scenes/kit.ts'
import { gradient, oval, path } from './sea.ts'
import { inWater, type Water } from './waters.ts'

// The front of the sea floor, under a hunt's water: what the cards of the hand stand in (client/ground.tsx). Sand and weed in
// The Blue, the slope's rock in The Sparks, mud and shells at The Bottom. Drawn in the page's own px, its top edge the line
// y = 0 that the water ends at, over which it swells by no more than LIP.

export const LIP = 20

/** What a card stands in there: `heap` at its foot, `lit` along the heap's top, `hollow` where it lies. */
export const bed: Readonly<Record<Act,{ readonly heap: string, readonly lit: string, readonly hollow: string }>> = {
  blue: { heap: '#a89c66', lit: '#ded39c', hollow: '#5c6440' },
  sparks: { heap: '#5d4d6a', lit: '#a796a6', hollow: '#2e2439' },
  bottom: { heap: '#a392a9', lit: '#e3dbe4', hollow: '#5d5068' },
}
/** The same as a hunt's own water colours it (waters.ts); null: it has none. */
export const bedIn = (act: Act, own: Water | null): (typeof bed)[Act] => ({ heap: inWater(own,bed[act].heap), lit: inWater(own,bed[act].lit), hollow: inWater(own,bed[act].hollow) })

const { min, round, sin } = Math
const fine = (v: number) => round(v*10)/10
type Rand = () => number

/** A soft line from the left edge to the right through heights that wander between `top` and `foot`, a swell about every `step`. */
function swell(r: Rand, w: number, top: number, foot: number, step: number) {
  const n = Math.max(2,round(w/step)), dx = w/n
  const ys = Array.from({ length: n+1 }, () => top+(foot-top)*r())
  let d = `M0 ${fine(ys[0]!)}`
  for (let i=1; i<=n; i++) d += `C${fine((i-.5)*dx)} ${fine(ys[i-1]!)} ${fine((i-.5)*dx)} ${fine(ys[i]!)} ${fine(i*dx)} ${fine(ys[i]!)}`
  return d
}
/** Ledges from the left edge to the right: each a flat top with a broken end. */
function ledges(r: Rand, w: number, top: number, foot: number, step: number) {
  let x = 0, y = top+(foot-top)*r(), d = `M0 ${fine(y)}`
  while (x < w) {
    const run = step*(.6+.8*r()), next = top+(foot-top)*r()
    x += run
    d += `L${fine(x-12)} ${fine(y+2*r()-1)}L${fine(x)} ${fine((y+next)/2+1)}`
    y = next
    d += `L${fine(x+7)} ${fine(y)}`
  }
  return d
}
const under = (edge: string, w: number, h: number, fill: string, ink = 'none', width = 0) => path(`${edge}L${w+20} ${h+20}H-20V${h}Z`,fill,ink,width)
/** Light on the land and not in the water over its edge. */
const onLand = (edge: string, w: number, h: number, light: string) => `<clipPath id="shore-land"><path d="${edge}L${w+20} ${h+20}H-20V${h}Z"/></clipPath><g clip-path="url(#shore-land)">${light}</g>`

/** Ripples: short strokes that thin out at both ends, in rows that follow the swell. */
function ripples(r: Rand, w: number, h: number, dark: string, lit: string, n: number) {
  let s = ''
  for (let i=0; i<n; i++) {
    const x = r()*w, y = 16+(h-24)*r()**.8, long = 34+70*r(), up = 3+4*r()
    const d = (o: number) => `M${fine(x)} ${fine(y+o)}q${fine(long/2)} ${fine(-up)} ${fine(long)} 0q${fine(-long/2)} ${fine(-up+3.4)} ${fine(-long)} 0Z`
    s += path(d(0),dark)+path(d(2.6),lit)
  }
  return `<g opacity=".55">${s}</g>`
}

/** Drawn large and set small, as the skin's own scenes are: `k` of its size. */
const SMALL = .22
const put = (x: number, y: number, art: string, angle = 0, k = 1, flip = false) => at(fine(x),fine(y),art,round(angle),fine(k*SMALL*100)/100,flip)

/** A tuft of weed, its blades bent the one way the water goes. */
function weed(r: Rand, blades: number, tall: number, colors: readonly string[]) {
  let s = ''
  for (let i=0; i<blades; i++) {
    const u = (i-(blades-1)/2)*34, h = tall*(.55+.45*r()), lean = 40+70*r()+u*.5
    const line: At[] = [[u,30],[u+lean*.1-10,-h*.35],[u+lean*.5+12,-h*.7],[u+lean,-h]]
    s += shape(band(line,17,4),colors[i%colors.length]!) + stroke(`M${round(u-4)} 0Q${round(u+lean*.1-12)} ${round(-h*.4)} ${round(u+lean*.45)} ${round(-h*.64)}`,'#d9efac',5,.5)
  }
  return s
}
const pebble = (color: string, lit: string) => shape(blob([[-70,10],[-50,-42],[10,-54],[64,-26],[72,18],[20,38],[-44,36]]),color) + path(blob([[-46,-8],[-26,-34],[14,-38],[34,-26],[0,-18]]),lit)
const scallop = (color: string, lit: string) => {
  let ribs = ''
  for (let i=-2; i<=2; i++) ribs += `M${i*4} 56L${i*38} ${-64+Math.abs(i)*14}`
  return shape('M0 66L-86 4Q-104 -34 -70 -46Q-62 -80 -30 -72Q0 -100 30 -72Q62 -80 70 -46Q104 -34 86 4Z',color) + stroke(ribs,lit,9,.8) + shape('M-34 70L-26 44H26L34 70Z',lit)
}
const snail = (color: string, lit: string) => shape('M-96 44Q-92 -58 0 -66Q86 -62 92 6Q92 46 60 48Z',color) + stroke('M-60 30Q-54 -34 4 -38Q56 -36 56 6Q52 34 20 32Q-6 28 -4 6Q0 -8 16 -4',lit,12) + shape('M-104 50Q-60 34 -30 48L-36 60H-96Z',lit,10)
const star = (color: string, lit: string) => {
  const points = Array.from({ length: 10 }, (_,i): At => { const a = i*Math.PI/5-1.4, q = i%2 ? 34 : 104; return [round(q*Math.cos(a)),round(q*.7*sin(a))] })
  return shape(blob(points.flatMap(a => [a,a])),color) + path(Array.from({ length: 5 }, (_,i) => { const a = i*Math.PI*.4-1.4; return ring(round(48*Math.cos(a)),round(34*sin(a)),8) }).join('')+ring(0,0,9),lit)
}
/** Small mouths grown on the rock, open. */
const cups = (color: string, lit: string) => ([[-70,20,.8],[0,0,1],[66,24,.7]] as const).map(([x,y,k]) => `<g transform="translate(${x} ${y}) scale(${k})">${shape('M-44 40L-30 -34H30L44 40Z',color)}${shape(ring(0,-34,30,13),lit,10)}</g>`).join('')

type Laid = (r: Rand, w: number, h: number, k: number) => string
const lands: Readonly<Record<Act,Laid>> = {
  blue(r,w,h,k) {
    const crest = swell(r,w,-LIP*k+3,-3,210*k)
    let s = gradient('shore-sands',['#d8cd98','#b5a970','#7f7f50','#59653f']) + gradient('shore-sunny',['#fff6b8','#f1eaa688','#e9e39c00'],true) + gradient('shore-nearer',['#8d8a58','#59653f','#3b5038'])
    s += under(crest,w,h,'url(#shore-sands)',p.ink,2.6)
    s += onLand(crest,w,h,oval(w*.46,h*.12,w*.44,h*.5,'url(#shore-sunny)',.8))
    s += ripples(r,w,h,'#7e7c4d','#e6dca6',round(w*h/9500/k))
    s += path(`M-20 ${fine(h*.58)}C${fine(w*.06)} ${fine(h*.5)} ${fine(w*.11)} ${fine(h*.86)} ${fine(w*.24)} ${h+14}H-20Z`,'url(#shore-nearer)',p.ink,2)
    s += path(`M${w+20} ${fine(h*.46)}C${fine(w*.93)} ${fine(h*.4)} ${fine(w*.87)} ${fine(h*.8)} ${fine(w*.7)} ${h+14}H${w+20}Z`,'url(#shore-nearer)',p.ink,2)
    const greens = ['#3f7d5a','#6b8f3a','#2f6650']
    for (const [x,y,n,tall,q] of [[.075,.06,4,250,1],[.155,.98,5,330,1],[.69,.04,3,190,.9],[.765,.3,4,240,1],[.905,.05,3,170,.9],[.995,.4,4,280,1.1]] as const) s += put(x*w,y*h,weed(r,n,tall,greens),0,q*k)
    for (const [x,y,q] of [[.13,.4,.7],[.142,.47,.45],[.742,.66,.8],[.756,.74,.45],[.5,.02,.4],[.3,.97,.6]] as const) s += put(x*w,y*h,pebble('#6f8078','#b9c5ae'),r()*30-15,q*k)
    return s + put(w*.715,h*.86,star('#c9744f','#f3cf9d'),-14,.9*k) + put(w*.118,h*.72,scallop('#e6c9b3','#a8745f'),18,.62*k)
  },
  sparks(r,w,h,k) {
    const crest = ledges(r,w,-LIP*k+3,-3,150*k)
    let s = gradient('shore-rock',['#8a7296','#685974','#473c56','#332a40']) + gradient('shore-greenlit',['#cfef8c','#9fc46b77','#8fb06000'],true) + gradient('shore-nearer',['#5a4b67','#3b3149','#2a2236'])
    s += under(crest,w,h,'url(#shore-rock)',outline.sparks,2.6)
    // The light of the colony lies along the ledges' lip.
    s += path(crest,'none','#cfe39a',3).replace('/>',' opacity=".55" transform="translate(0 3)"/>')
    s += onLand(crest,w,h,oval(w*.47,0,w*.4,h*.34,'url(#shore-greenlit)',.42))
    for (let i=0; i<round(w/62/k); i++) {
      const x = r()*w, y = 14+(h-30)*r(), a = 26+50*r(), b = 10+24*r()
      s += path(`M${fine(x)} ${fine(y)}l${fine(a)} ${fine(-3-4*r())}l${fine(9+6*r())} ${fine(b*.5)}l${fine(-14)} ${fine(b)}l${fine(-a)} ${fine(2*r())}l${fine(-10)} ${fine(-b*.8)}Z`,i%3 ? '#544661' : '#7a6787').replace('/>',' opacity=".62"/>')
      s += path(`M${fine(x)} ${fine(y)}l${fine(a)} ${fine(-4)}l${fine(9)} 4l${fine(-a)} 3Z`,'#a995ae').replace('/>',' opacity=".6"/>')
    }
    s += path(`M-20 ${fine(h*.52)}L${fine(w*.05)} ${fine(h*.5)}L${fine(w*.062)} ${fine(h*.62)}L${fine(w*.12)} ${fine(h*.66)}L${fine(w*.135)} ${fine(h*.84)}L${fine(w*.2)} ${fine(h*.88)}L${fine(w*.215)} ${h+14}H-20Z`,'url(#shore-nearer)',outline.sparks,2)
    s += path(`M${w+20} ${fine(h*.42)}L${fine(w*.9)} ${fine(h*.45)}L${fine(w*.885)} ${fine(h*.6)}L${fine(w*.8)} ${fine(h*.66)}L${fine(w*.785)} ${fine(h*.86)}L${fine(w*.72)} ${fine(h*.9)}L${fine(w*.71)} ${h+14}H${w+20}Z`,'url(#shore-nearer)',outline.sparks,2)
    for (const [x,y,q] of [[.082,.05,1],[.128,.64,.8],[.7,.05,.8],[.744,.88,.9],[.79,.64,.7],[.94,.02,.8]] as const) s += put(x*w,y*h,cups('#a06f9d','#f0c6de'),r()*8-4,q*k)
    for (const [x,y,q] of [[.105,.44,.6],[.73,.42,.7],[.4,.03,.4],[.17,.86,.6]] as const) s += put(x*w,y*h,pebble('#6b5a7a','#a796b2'),r()*30-15,q*k)
    return s
  },
  bottom(r,w,h,k) {
    const crest = swell(r,w,-LIP*k+3,-3,300*k)
    let s = gradient('shore-muds',['#cdbfd0','#a898b0','#7c6e88','#5f536c']) + gradient('shore-warmth',['#fbf3d6','#eee0cf77','#e7d8d600'],true) + gradient('shore-nearer',['#8a7a94','#665a73','#4c4259'])
    s += under(crest,w,h,'url(#shore-muds)',outline.bottom,2.6)
    s += onLand(crest,w,h,oval(w*.48,h*.1,w*.42,h*.46,'url(#shore-warmth)',.62))
    s += ripples(r,w,h,'#7f7189','#e2d9e4',round(w*h/15000/k))
    s += path(`M-20 ${fine(h*.6)}C${fine(w*.05)} ${fine(h*.44)} ${fine(w*.13)} ${fine(h*.74)} ${fine(w*.22)} ${h+14}H-20Z`,'url(#shore-nearer)',outline.bottom,2)
    s += path(`M${w+20} ${fine(h*.44)}C${fine(w*.92)} ${fine(h*.36)} ${fine(w*.85)} ${fine(h*.84)} ${fine(w*.7)} ${h+14}H${w+20}Z`,'url(#shore-nearer)',outline.bottom,2)
    // Holes that something breathes through.
    for (let i=0; i<round(9*k+4); i++) { const x = r()*w, y = 26+(h-50)*r(); s += oval(x,y,7*k,3*k,'#5d5068') + oval(x,y-1,9*k,4*k,'#5d5068',.35) }
    for (const [x,y,q,a] of [[.085,.1,.9,-20],[.73,.12,.8,24],[.148,.74,.7,160],[.785,.76,.75,-34],[.36,.02,.5,12],[.93,.03,.6,-160]] as const) s += put(x*w,y*h,scallop('#e9dde6','#b49bb4'),a,q*k)
    for (const [x,y,q,f] of [[.125,.42,.8,0],[.715,.6,.9,1],[.58,.02,.5,0]] as const) s += put(x*w,y*h,snail('#c79a78','#f2dcc0'),r()*16-8,q*k,f === 1)
    for (const [x,y,q] of [[.07,.52,.5],[.756,.4,.6],[.2,.95,.7]] as const) s += put(x*w,y*h,pebble('#8b7d96','#cfc3d6'),r()*30-15,q*k)
    return s
  },
}

/** The ground of act `act` for a page `w` wide, `h` high from the water's foot down, in a boss's own light where `water` is his; `k` is the size of what lies on it. */
export function shore(act: Act, w: number, h: number, water: Water | null, k = 1): string {
  const art = inked(act,() => lands[act](sequence(act === 'blue' ? 219 : act === 'sparks' ? 88 : 417),w,h,k))
  const lit = water === null ? art : art.replace(/#[0-9a-f]{6}/g, ink => inWater(water,ink))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h+LIP}" viewBox="0 ${-LIP} ${w} ${h+LIP}" stroke-linejoin="round" aria-hidden="true" style="display:block;overflow:visible">${lit}</svg>`
}

/** The same ground where it is dry and light, from its top to its foot: words in ink are read on it. */
const loose: Readonly<Record<Act,readonly [top: string, foot: string]>> = { blue: ['#e6dca8','#bfb37b'], sparks: ['#c8b9ca','#ab9aad'], bottom: ['#e9e2ea','#bfb1c4'] }
/** How far a bank's ends slope, for one 100 px high. */
const SLOPE = 78

/**
 * A bank of it `w` wide and `h` high, lying at the foot of a page (client/bank.tsx): both ends run out into the page's foot,
 * or with `open` it comes in over the page's left edge.
 */
export function bank(act: Act, w: number, h: number, open: boolean): string {
  const r = sequence(act === 'blue' ? 31 : act === 'sparks' ? 47 : 59), k = min(1,h/100), run = SLOPE*k
  const from = open ? 0 : run, crest = act === 'sparks' ? ledges(r,w-from-run,2,8*k,110*k) : swell(r,w-from-run,2,9*k,170*k)
  // The crest as it wanders between the two ends, set where the left one is up.
  const edge = `M${open ? -20 : -6} ${h}` + (open ? 'V6' : `C${fine(run*.4)} ${h} ${fine(run*.36)} 7 ${fine(run)} 6`) + crest.replace(/^M\S+ [\d.-]+/,'').replace(/([LC ]|^)(-?[\d.]+) (-?[\d.]+)/g,(_,c: string,x: string,y: string) => `${c}${fine(Number(x)+from)} ${y}`)
  const land = `${edge}C${fine(w-run*.5)} 8 ${fine(w-run*.45)} ${h} ${w+6} ${h}V${h+20}H-20Z`
  const [top,foot] = loose[act], b = bed[act]
  const art = inked(act,() => gradient('bank-sands',[top,foot]) + path(land,'url(#bank-sands)',outline[act],2.6)
    + `<clipPath id="bank-land"><path d="${land}"/></clipPath><g clip-path="url(#bank-land)">${ripples(r,w,h,b.heap,b.lit,round(w/70))}</g>`
    + put(w-run*.74,h*.82,pebble(act === 'blue' ? '#6f8078' : act === 'sparks' ? '#6b5a7a' : '#8b7d96','#cfd3c6'),-12,.55*k)
    + (act === 'sparks' ? put(w-run*.46,h*.86,cups('#a06f9d','#f0c6de'),4,.7*k) : act === 'bottom' ? put(w-run*.46,h*.88,scallop('#e9dde6','#b49bb4'),20,.6*k) : put(w-run*.46,h*.86,weed(r,3,190,['#3f7d5a','#6b8f3a','#2f6650']),0,.8*k)))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" stroke-linejoin="round" aria-hidden="true" style="display:block;overflow:visible">${art}</svg>`
}

import { along, at, blob, coat, edge, eye, line, oval, p, path, ring, sequence, shape, stroke, type At } from '../scenes/kit.ts'

/**
 * What several of the animals' shots need and scenes/kit.ts has not. Each is drawn round 0,0 in the picture's own units, or
 * straight into the picture where it has an `x` or a `y`: lay it with `at`.
 */

/** The same drawing twice, the second its mirror image: two eyes, two fins, two rocks. `id` names it in this picture. */
export const both = (id: string, art: string) => `<defs><g id="${id}">${art}</g></defs><use href="#${id}"/><use href="#${id}" transform="scale(-1 1)"/>`

/** An eye with a lid over the top of it, `shut` from 0 to 1, that slopes by `cross` degrees: towards the nose it is angry, away from it sad. */
export function lidded(x: number, y: number, r: number, look: At, skin: string, shut: number, cross = 0, iris: string = p.iris) {
  const k = 1.3*r, low = Math.round(r*(2*shut-1))
  return eye(x,y,r,look,iris) + at(x,y,shape(`M${-Math.round(k)} ${low}Q0 ${low-Math.round(r*.2)} ${Math.round(k)} ${low}Q${Math.round(k)} ${-Math.round(k)} 0 ${-Math.round(k)}T${-Math.round(k)} ${low}Z`,skin,edge*.8),cross)
}

/** A fish's head from in front, an egg lying on its side, `w` and `h` half its width and height. Eyes sit well at `w*.5`, the mouth low. */
export const face = (w: number, h: number, skin: string, belly: string) => {
  const s = (a: number, b: number) => `${Math.round(w*a)} ${Math.round(h*b)}`
  return shape(`M${s(0,-1)}C${s(.5,-1)} ${s(.98,-.62)} ${s(1,0)}C${s(1.02,.62)} ${s(.6,1)} ${s(0,1)}S${s(-1.02,.62)} ${s(-1,0)}C${s(-.98,-.62)} ${s(-.5,-1)} ${s(0,-1)}Z`,coat(skin,belly))
}
/** A shut mouth from in front that thinks little of you: the lower jaw from `y` down to `foot`, `w` half its width, and the lip over it. */
export const jaw = (w: number, y: number, foot: number, skin: string, under: string) => {
  const drop = foot-y, k = Math.round(w*1.05)
  return shape(`M${-w} ${y}Q0 ${Math.round(y-drop*.5)} ${w} ${y}Q${Math.round(w*.92)} ${Math.round(y+drop*.88)} 0 ${foot}T${-w} ${y}Z`,coat(skin,under)) +
    path(`M${-k} ${y+10}Q0 ${Math.round(y-drop*.64)} ${k} ${y+10}Q${k>>1} ${Math.round(y-drop*.19)} 0 ${Math.round(y-drop*.2)}T${-k} ${y+10}Z`,p.pupil,line(),10)
}
/** An open mouth from in front, going back in three steps of dark: `lip` its rim, `deep` the last of it, `teeth` how many hang from its upper edge. */
export function gape(w: number, h: number, lip: string, deep: string, teeth = 0) {
  const row = Array.from({ length: teeth },(_,i) => {
    const a = Math.PI*(1.12+.76*i/Math.max(1,teeth-1)), x = Math.round(w*.92*Math.cos(a)), y = Math.round(h*.92*Math.sin(a)), t = Math.round(w*1.1/teeth/2)
    return `M${x-t} ${y-6}L${Math.round(x*.9)} ${Math.round(y*.62)}L${x+t} ${y-6}Z`
  }).join('')
  return shape(ring(0,0,w,h),lip,18) + path(ring(0,Math.round(h*.03),Math.round(w*.88),Math.round(h*.84)),deep).replace('/>',' opacity=".55"/>') + path(ring(0,Math.round(h*.07),Math.round(w*.7),Math.round(h*.62)),deep).replace('/>',' opacity=".7"/>') +
    path(ring(0,Math.round(h*.1),Math.round(w*.48),Math.round(h*.4)),deep) + (row && path(row,p.foam,line(),10))
}

/** Rock in the shade: `d` its outline, `lit` the faces that the light from the upper left falls on, `seams` the cracks that run down it. */
export const rock = (d: string, lit: string, seams = '', dark = '#2a393d', pale = '#4c6767') =>
  path(d,dark) + path(lit,pale) + stroke(seams,line(),12) + shape(d,'none')

/** A row of spines from in front or behind, up from 0,0 like a hand of cards: `n` of them from angle `from` to `to` (0 is right, -90 up), the skin between them drawn in to `web` of their length. */
export function spines(n: number, from: number, to: number, long: number, skin: string, ray: string, wide = 1, web = .7) {
  const one = (i: number, r: number) => {
    const a = (from+(to-from)*i/(n-1))*Math.PI/180, l = r*long*(.76+.24*Math.sin(Math.PI*i/(n-1)))
    return `${Math.round(wide*l*Math.cos(a))} ${Math.round(l*Math.sin(a))}`
  }
  const all = Array.from({ length: n },(_,i) => i)
  return shape(`M0 0L${all.map(i => one(i,1)+(i < n-1 ? 'L'+one(i+.5,web) : '')).join('L')}Z`,skin) + stroke(all.map(i => `M0 0L${one(i,.95)}`).join(''),ray,11)
}

/** Sand from right above, in ripples: `low` the furrows, `high` the crests that catch the light. It fills the picture and lies over the water's colour. */
export function sand(low: string, high: string, seed = 3) {
  const r = sequence(seed)
  let dark = '', pale = ''
  for (let y=-60; y<860; y+=132) {
    const v = Math.round(y+40*r()), k = Math.round(30+34*r()), w = Math.round(360+140*r())
    const wave = (h: number) => `q${w/2} ${-k-h} ${w} 0t${w} 0t${w} 0t${w} 0t${w} 0`
    dark += `M${-Math.round(300*r())} ${v}${wave(0)}`
    pale += `M${-Math.round(300*r())} ${v+34}${wave(6)}`
  }
  return stroke(dark,low,38,.42) + stroke(pale,high,16,.5)
}

/** A cloud of dust: puffs with one soft rim round them all, their light from the upper left. */
export const dust = (puffs: readonly (readonly [x: number, y: number, r: number])[], color: string, pale: string, rim: string) =>
  puffs.map(([x,y,r]) => oval(x,y,r+edge,r*.9+edge,rim)).join('') + puffs.map(([x,y,r]) => oval(x,y,r,r*.9,color)).join('') +
  puffs.map(([x,y,r]) => oval(x-r*.14,y-r*.18,r*.72,r*.6,pale)).join('')

/**
 * A long body from above or below, bent along a line from the tail to the nose: half its width is `wide` at each point of the
 * line, and `skin(a,b)` is the strip of it from `a` to `b` across, -1 the left side as it swims and 1 the right.
 */
export function trunk(points: readonly At[], wide: readonly number[], steps = 3) {
  const spine = along(points,steps).map(s => { const u = s.t*(wide.length-1), i = Math.min(wide.length-2,Math.floor(u)); return { ...s, r: wide[i]!+(wide[i+1]!-wide[i]!)*(u-i) } })
  const skin = (a: number, b: number, from = 0, to = 1) => {
    const part = spine.filter(s => s.t >= from-1e-9 && s.t <= to+1e-9), side = (k: number) => part.map((s): At => [s.x+s.u*s.r*k,s.y+s.v*s.r*k])
    return blob([...side(a),...side(b).reverse()])
  }
  /** The point `t` along it and `k` across, and which way it swims there, in degrees. */
  const on = (t: number, k = 0) => { const s = spine[Math.round(t*(spine.length-1))]!; return { x: Math.round(s.x+s.u*s.r*k), y: Math.round(s.y+s.v*s.r*k), turn: Math.round(Math.atan2(-s.u,s.v)*180/Math.PI) } }
  return { all: skin(-1,1), skin, on }
}

/** The surface as it looks from right below: a bright round of sky at `x`,`y`, `r` across half of it, its rim torn by the waves. The water round it is the scene's. */
export function surface(x: number, y: number, r: number, color: string, seed = 8) {
  const next = sequence(seed)
  const torn = (k: number) => blob(Array.from({ length: 18 },(_,i): At => { const a = Math.PI*i/9, l = r*k*(i%2 ? 1 : .8+.1*next()); return [Math.round(x+1.5*l*Math.cos(a)),Math.round(y+.8*l*Math.sin(a))] }))
  return path(torn(1.3),color).replace('/>',' opacity=".25"/>') + path(torn(1.1),color).replace('/>',' opacity=".45"/>') + path(torn(.9),color).replace('/>',' opacity=".8"/>') + path(torn(.6),p.foam)
}

/** Snow that falls in the dark, small and faint far off, large and white near by. `n` flakes of each size. */
export function snow(n: number, color: string = p.foam, seed = 12) {
  const r = sequence(seed)
  return [9,14,22,32].map((w,j) => stroke(Array.from({ length: Math.round(n/(j+1)) },() => `M${Math.round(r()*1600)} ${Math.round(r()*800)}h0`).join(''),color,w,.4+j*.17)).join('')
}

/**
 * One drawing many times over, growing smaller and closer together from the near end of a line to the far one: `n` of them, `big`
 * and `small` its scale at either end, strewn as wide as `wide` near by. The farthest is drawn first; `turn` lays each askew.
 */
export function crowd(id: string, art: string, n: number, near: At, far: At, big: number, small: number, wide: number, turn = 10, seed = 6) {
  const r = sequence(seed)
  return `<defs><g id="${id}">${art}</g></defs>` + Array.from({ length: n },(_,i) => {
    const t = (1-i/n)**.6, k = big*(small/big)**t, w = wide*k/big
    return `<use href="#${id}" transform="translate(${Math.round(near[0]+(far[0]-near[0])*t+w*(r()-.5)*2)} ${Math.round(near[1]+(far[1]-near[1])*t+w*(r()-.5))}) rotate(${Math.round(turn*(r()-.5)*2)}) scale(${k.toFixed(2)})"/>`
  }).join('')
}

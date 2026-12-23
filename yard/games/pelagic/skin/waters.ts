import * as T from 'three'

// The water of each boss's hunt: the act's own place, seen in the light that one brings (the act's other hunts stand in the
// act's). Mother Holdfast's is not here: hers comes from what she holds, and is painted as she moves (skin-holdfast.ts).

/** What the place's dark, middle and light tones become, how far, and the light that stands about where the boss does: its colour, its place across and up the view (-1 to 1), and how wide it falls. */
export type Water = { readonly dark: string, readonly mid: string, readonly high: string, readonly far: number, readonly glow: string, readonly at: readonly [x: number, y: number], readonly wide: number }

const waters: Readonly<Record<string,Water>> = {
  // Cold, clear and blue, a long way down.
  broadbill: { dark: '#0a2738', mid: '#256d8a', high: '#bfe6ea', far: .92, glow: '#d9f7f4', at: [.72,.62], wide: .5 },
  // No sun: grey-green, so that blood is seen in it.
  gloves: { dark: '#172a2a', mid: '#4a6a64', high: '#96ad9e', far: .92, glow: '#cdd8c0', at: [.7,.7], wide: .42 },
  // Night, but for what she carries.
  glim: { dark: '#08050f', mid: '#24173d', high: '#5a4585', far: .94, glow: '#6b4f8f', at: [.6,.55], wide: .3 },
  // Deep blue, and red round him.
  carmine: { dark: '#0c1030', mid: '#39407c', high: '#8d82bf', far: .92, glow: '#dc6484', at: [.74,.5], wide: .4 },
}
/** The water a backdrop's key names, or null for the act's own. */
export const waterOf = (backdrop: string): Water | null => waters[backdrop.split(/[./-]|foe_/).find(x => Object.hasOwn(waters,x)) ?? ''] ?? null

/** GLSL for a vertex: `turned` takes a colour of the place's as it is, and where on the view it is, to what it is in this water. */
export function turns(own: Water | null): string {
  if (own === null) return 'vec3 turned(vec3 c, vec4 at){ return c; }'
  const rgb = (ink: string) => { const c = new T.Color(ink).convertLinearToSRGB(); return `vec3(${[c.r,c.g,c.b].map(x => x.toFixed(4)).join(',')})` }
  return `
  vec3 turned(vec3 c, vec4 at){
    float l = clamp(dot(c,vec3(.3,.59,.11)),0.,1.);
    vec3 w = l<.5 ? mix(${rgb(own.dark)},${rgb(own.mid)},l*2.) : mix(${rgb(own.mid)},${rgb(own.high)},l*2.-1.);
    vec2 d = (at.xy/max(.0001,at.w)-vec2(${own.at.map(x => x.toFixed(3)).join(',')}))*vec2(1.,.6);
    w = mix(w,${rgb(own.glow)},.62*exp(-dot(d,d)/${own.wide.toFixed(3)}));
    return mix(c,w,${own.far.toFixed(3)});
  }`
}

const channels = (ink: string) => [1,3,5].map(i => parseInt(ink.slice(i,i+2),16)/255)
const mixed = (a: readonly number[], b: readonly number[], t: number) => a.map((v,i) => v+(b[i]!-v)*t)
/** What `turned` makes of one colour, `#rrggbb`, out of the boss's own light: for what is drawn flat in that water. */
export function inWater(own: Water | null, ink: string): string {
  if (own === null) return ink
  const c = channels(ink), l = c[0]!*.3+c[1]!*.59+c[2]!*.11
  const w = l < .5 ? mixed(channels(own.dark),channels(own.mid),l*2) : mixed(channels(own.mid),channels(own.high),l*2-1)
  return '#'+mixed(c,w,own.far).map(v => Math.round(v*255).toString(16).padStart(2,'0')).join('')
}

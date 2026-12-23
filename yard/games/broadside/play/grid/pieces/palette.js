// palette.js: COLOR AND LIGHT, all of it, for the ships, the page, the cards and the map: same hand, same screen. Another manner is put on here and nowhere else.
// In js a color is `INK.name`, in css `var(--name)` once `tokens()` stands in the page. What holds whatever the manner: space is black; she and all that is hers is pale and cold, he and all that is his is red; what is open is lit warm, and nothing else is.
export const INK = {
  space: '#05070d', star: '#8b95a3', night: '#0f141d', dusk: '#161d28', day: '#aab4c2', // empty space; its stars; the planet: its night side, a band on that, and the edge the sun is on
  her: '#959ca5', herToo: '#7f868f', herDark: '#23272e', herEdge: '#eef2f5', // the great ship: what looks up, a slab of another age, a hollow, the edge of a slab
  hers: '#f1f4f6', hersToo: '#c2c9d1', hersSide: '#a3abb5', hersMark: '#6fb4e6', // what she sends out: paler than she is, so that it is seen before her
  him: '#96302d', himToo: '#74241f', himDark: '#1c0c0e', himEdge: '#f0a08c', // he, the same
  herPane: '#a9cdf2', himPane: '#a12c26', // where she can be in the next two turns, a pane one sees through; and where he can be
  foe: '#c23c33', foeToo: '#8f2b26', foeMark: '#ffb59c',
  does: '#8ff0c8', harm: '#ff2f45', told: '#ffe39a', // what hers do, and where they can go; what hits her, filled, the strongest thing there is; what is said of the guns
  craft: '#3d759f', escort: '#5b6a79', ordnance: '#877033', order: '#6a6191', // her cards, by their trade: none of them is his red
  bay: '#4d4c49', lamp: '#fff4dc', fire: '#fff2d2', // the floor of an open bay and the lamps round it; an engine that burns, a shot
  hersShot: '#cfeaff', foeShot: '#ff8d79', // what they fire: the color of the side it comes from
  ice: '#93b2c6', rock: '#8a8580', // rubble, and what drifts far off
}
/** how much of its color a face keeps: in a shadow, where it does not look up, and where it looks at the sun; and where the sun stands, for the eye: right, up, near */
export const LIGHT = { shadow: 0.46, side: 0.50, sun: 1.12, from: [-0.46, 0.74, -0.49] }
/** the same as css, for a <style> */
export const tokens = () => `:root{${Object.entries(INK).map(([k, v]) => `--${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`).join(';')}}`
/** a color for a shader, as it stands above: whoever writes these out does nothing more to them */
export const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map((v) => v / 255) }
export const vec = (c) => `vec3(${rgb(c).map((v) => v.toFixed(4)).join(', ')})`
const f = (v) => v.toFixed(3)
/** What a face shows. c: its color as it looks up into the light; N: where it looks; lit: 1 in the sun, 0 in a shadow. lined: a slanting face is the edge of a slab, and has the color of an edge */
export const FLAT = /* glsl */`
  vec3 back(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
  vec3 tone(vec3 c, vec3 N, vec3 sun, float lit){ return N.y > 0.90 ? c*mix(${f(LIGHT.shadow)}, 1.0, lit) : c*(dot(N, sun) > 0.25 ? mix(${f(LIGHT.shadow)}, ${f(LIGHT.sun)}, lit) : ${f(LIGHT.side)}); }
  vec3 lined(vec3 c, vec3 edge, vec3 N, vec3 sun, float lit){ return N.y > 0.30 && N.y < 0.90 ? mix(c*${f(LIGHT.side)}, edge, lit*step(0.0, dot(N, sun))) : tone(c, N, sun, lit); }
`

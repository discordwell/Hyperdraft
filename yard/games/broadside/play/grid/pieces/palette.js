// palette.js: COLOR AND LIGHT, all of it, for the ships, the page, the cards and the map: same hand, same screen. Another manner is put on here and nowhere else.
// In js a color is `INK.name`, in css `var(--name)` once `tokens()` stands in the page. What holds whatever the manner: space is nearly black; she and all that is hers is pale and cold, he and all that is his is plum iron, and red is only what costs her hull (24 December 2026: while he was red, red could not say what is about to hit her); what is open is lit warm, and nothing else is.
export const INK = {
  space: '#0a1422', star: '#6c7d93', night: '#0d131f', dusk: '#1b2230', day: '#cdb99f', // empty space; its stars; the planet on the map and the grounds of a page: its night side, a band on that, and the edge the sun is on
  far: '#0a0f1a', farToo: '#0f1623', farDay: '#121a28', // the planet behind a board: its night side and two steps toward the sun. Never brighter: on a board a bright line is a course
  her: '#d5c9b8', herToo: '#66738a', herSide: '#4d5870', herDark: '#10141c', herEdge: '#fff8ea', // the great ship: her pale planes, her blue ones, her walls, what lies in a seam, an edge the sun is on
  hers: '#ece4d6', hersToo: '#a9b4c4', hersSide: '#7d8a9e', hersMark: '#6fb4e6', // what she sends out: paler than she is, so that it is seen before her
  him: '#7b6675', himToo: '#584653', himDark: '#140f19', himEdge: '#c6adbb', // he, the same
  herPane: '#a9cdf2', himPane: '#a12c26', // where she can be in the next two turns, a pane one sees through; and where he can be
  foe: '#9a8391', foeToo: '#685463', foeMark: '#ecdadd',
  does: '#8ff0c8', harm: '#ff2f45', told: '#ffe39a', // what hers do, and where they can go; what hits her, filled, the strongest thing there is; what is said of the guns
  craft: '#3a78a8', escort: '#2c5d86', ordnance: '#6d7682', order: '#74589e', // her cards, by their trade: what flies is blue, light or deep; what is loaded is steel; what is ordered is violet. None is orange
  bay: '#4d4c49', himBay: '#2c1f27', himWay: '#4a3a41', lamp: '#fff4dc', fire: '#fff2d2', // the floor of an open bay, of one of his, of a lit way on his deck, and the lamps round it; an engine that burns, a shot
  hersShot: '#cfeaff', foeShot: '#ff8d79', // what they fire: the color of the side it comes from
  coal: '#332e30', coalToo: '#1f1c20', track: '#1c2029', // the dark mass of act 3: its two lit steps, and the dust it has caught
  haul: '#ffdf3d', // the one lamp of a freighter, and of a foundry, which builds them: a yellow that nothing else has, and nothing of the fleet ever, so that one knows them for the same people wherever they are (the lead, 2026-12-24)
  ice: '#64808f', rock: '#746754', // rubble, and what drifts far off. Two steps darker than it was: it outshone the foes in it (the list of 2026-12-23, 16)
}
/** how much of its color a face keeps: in a shadow, where it does not look up, where it looks at the sun, and where it slopes away from it; and where the sun stands, for the eye: right, up, near */
export const LIGHT = { shadow: 0.46, side: 0.50, sun: 1.12, away: 0.84, from: [-0.46, 0.74, -0.49] }
/** the same as css, for a <style> */
export const tokens = () => `:root{${Object.entries(INK).map(([k, v]) => `--${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`).join(';')}}`
/** a color for a shader, as it stands above: whoever writes these out does nothing more to them */
export const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map((v) => v / 255) }
export const vec = (c) => `vec3(${rgb(c).map((v) => v.toFixed(4)).join(', ')})`
const f = (v) => v.toFixed(3)
/** What a face shows. c: its color as it looks up into the light; N: where it looks; lit: 1 in the sun, 0 in a shadow. lined: a slanting face is the edge of a slab, and has the color of an edge */
export const FLAT = /* glsl */`
  vec3 back(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
  vec3 tone(vec3 c, vec3 N, vec3 sun, float lit){ return N.y > 0.90 ? c*mix(${f(LIGHT.shadow)}, dot(N, sun) > 0.80 ? ${f(LIGHT.sun)} : dot(N, sun) > 0.66 ? 1.0 : ${f(LIGHT.away)}, lit) : c*(dot(N, sun) > 0.25 ? mix(${f(LIGHT.shadow)}, ${f(LIGHT.sun)}, lit) : ${f(LIGHT.side)}); }
  vec3 lined(vec3 c, vec3 edge, vec3 N, vec3 sun, float lit){ return N.y > 0.30 && N.y < 0.90 ? mix(c*0.38, edge, step(0.5, lit)*step(0.30, dot(N, sun))) : tone(c, N, sun, lit); }
`

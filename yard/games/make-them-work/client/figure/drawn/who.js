// Everybody by the id the game's rules know them by (its fight/people.ts). An id nobody has heard of is stood in for by one of three.
import { CAST, MOW } from './cast.js'; import { walk } from './pose.js'; import { PEOPLE } from './people.js'; import { TIERS } from './tiers.js'; import { toLab, hexRgb } from './colour.js'; import { SEEN } from './things.js'
const rival = { name: 'Bryce', make: () => CAST.bryce.make(true), doing(c, t) { walk(c, (t / 1.15) % 1, 0.55); MOW(c) } }
const known = { rival, tess: CAST.tess, ...Object.assign({}, ...TIERS.map(([, t]) => t)) }, stand = [PEOPLE.clerk, PEOPLE.exec, PEOPLE.owner]
export const drawn = () => Object.keys(known)
export const entry = (id) => known[id] ?? null
export const someone = (id) => (known[id] ?? stand[[...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 3]).make()

// What colour each of them is known by: that of what they wear, a little stronger where it is dull (tools/bands.mjs lists it).
const BANDS = { rival: '#e2704a', covers: '#8a6f96', partner: '#4a93b4', morning: '#e8b64a', intern: '#cf4a3c', consultant: '#5670b8', banker: '#93b9e0', lawyer: '#96608a', doctor: '#5cb3aa', hand: '#d2615a', runclub: '#d3dc4a', poster: '#58a888', vest: '#74984e', growth: '#8e6cb8', chief: '#bb463f', recovery: '#3f8ca6', brand: '#e59fb0', triathlon: '#e4ba40', kinder: '#5a90c6', night: '#7b74c4', hustles: '#e06a40', efficiency: '#9ca8b6', founder: '#a5533f', carwash: '#3f98d2', retired: '#6bb49f', angel: '#cb8a3e', fund: '#ca514e', rest: '#aab9e6', club: '#93457a', philanthropist: '#ea7d92', passive: '#d6ba7c', father: '#41709f', mail: '#ad3d50', admissions: '#6ca88b', voice: '#dcd3b4', investor: '#dbab49', twelve: '#6b93c4', interim: '#c08a4c', middleman: '#d0a03e', reception: '#8a4c66', door: '#4c8a70', review: '#5c9068', earlybird: '#e2702c', dean: '#6a6e94', survey: '#4f8f86', podcast: '#46a09a', remote: '#dc7c86', coach: '#e89038', alum: '#96404a', valedictorian: '#2f4468', assistant: '#4a9c9e', working: '#d09a40', recruiter: '#dca832', copyowner: '#4f8068', cameback: '#8a3c4e', headofno: '#b4404a', newsletter: '#d8705c', rocket: '#4a78a4', department: '#74945f', otherdept: '#74945f', onething: '#357a86', yesman: '#5a9cac', rulekeeper: '#b87854', gardener: '#8cb06c', bridge: '#6a7ca4', worried: '#9c6c8c', press: '#8c589a', lobbyist: '#5c668c', tess: '#d8b45a' }
const ANY = ['#e2704a', '#4a93b4', '#e8b64a', '#8e6cb8', '#6ca88b', '#ea7d92', '#93b9e0', '#bb463f']
const lab = (h) => toLab(hexRgb(h)), faces = [['#e3b592', '#5a3a28'], ['#8f5c40', '#2f2428'], ['#c98e64', '#2f2a2c'], ['#f0cdb2', '#a44f2e']].map((l) => l.map(lab))
/** The staff cards of whoever has signed: by their ids, or only how many. Only the last ones are seen, and a new one is always among them. */
export const cardsOf = (who) => {
  const l = Array.isArray(who) ? who : Array.from({ length: Math.max(0, Math.floor(who || 0)) }, (_, i) => i)
  return l.slice(-SEEN).map((id) => {
    if (typeof id === 'number') return { band: lab(ANY[id % ANY.length]), skin: faces[id % 4][0], hair: faces[id % 4][1], shirt: lab(ANY[id % ANY.length]) }
    const p = someone(id).colours, band = lab(BANDS[id] ?? ANY[[...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % ANY.length]); return { band, skin: p.skin, hair: p.hair ?? p.skin, shirt: band }
  })
}

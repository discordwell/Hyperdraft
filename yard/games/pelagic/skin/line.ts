// What hangs on the sounding line at the left of every page (client/line.tsx): the net her catch is in and the lead at its
// end; and what is on the run's signs at the top right (client/corner.tsx): her cards, the map, a seahorse and a snail. In the
// title's manner: an ink line, flat colour, a soft light from above. The client's first script has this file, so it is small.
import { p } from './palette.ts'

const pic = (w: number, h: number, body: string): string =>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block;overflow:visible">${body}</svg>`
const fill = (d: string, color: string, ink = 2.2): string => `<path d="${d}" fill="${color}" stroke="${p.ink}" stroke-width="${ink}" stroke-linejoin="round"/>`
const run = (d: string, color: string, w: number, more = ''): string => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`
/** A line with an ink line round it. */
const cord = (d: string, color: string, w: number, ink = 2.4): string => run(d, p.ink, w + ink) + run(d, color, w)

const HEMP = '#ead9a6'
/** The line itself, `high` px of it, hung at the middle of its 12 px: it bends a little, as in a slow current. */
export function lineArt(high: number): string {
  let d = 'M6 -12'
  for (let y = 0, i = 0; y < high; y += 90, i++) d += `Q${6 + (i % 2 ? -1.6 : 1.6)} ${y + 40} 6 ${Math.min(high, y + 90)}`
  return pic(12, high, cord(d, HEMP, 2.6) + run(d, '#a98a4c', 2.6, ' stroke-dasharray="1.2 5.4"').replaceAll('stroke-linecap="round"', ''))
}
/** A knot on the line, its middle at the middle of 14 by 12. */
export const knotArt = pic(14, 12, fill('M2 4Q7 0 12 4Q14 7 11 9Q7 12 3 9Q0 7 2 4Z', HEMP, 2) + run('M3 7Q7 9 11 5', '#a98a4c', 1.3))

const fish = (x: number, y: number, k: number, turn: number, color: string): string =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${fill('M-10 0Q-2 -7 7 -1L12 -5V6L7 2Q-2 8 -10 0Z', color, 2)}<circle cx="-5.4" cy="-1" r="1.3" fill="${p.ink}"/></g>`
/** What lies in the net, a fish for so much catch, one on another from the largest up; the plate with the number stands over its foot. */
const LIE = [[27, 41, 1.72, 4, '#d8e6e2'], [28, 29, 1.4, 188, p.pink], [27, 19.6, 0.94, -6, p.glass]] as const
/** The net, 56 by 66, a sack of it tied at its neck and hung there; `n`: how much is in it. Empty it hangs limp, and with fish in it the tail of one stands out of it: with a ring round its mouth it was taken for a lantern (2026-12-23). */
export function netArt(n: number): string {
  const full = n > 0
  const bag = full ? 'M24 12C9 17 2 32 5 46Q9 63 28 63Q47 63 51 46C54 32 47 17 32 12Z' : 'M25 12C20 22 15 38 19 50Q23 62 28 62Q34 62 37 50C41 38 35 22 31 12Z'
  const mesh = full
    ? 'M20 15Q27 34 48 53M13 21Q22 44 38 61M6 34Q12 50 22 62M27 13Q36 28 52 38M36 15Q29 34 8 53M43 21Q34 44 18 61M50 34Q44 50 34 62M29 13Q20 28 4 38'
    : 'M27 13Q27 40 22 58M29 13Q30 40 34 58M22 24Q30 34 38 42M34 24Q26 34 18 42M19 38Q28 50 36 54M37 38Q28 50 20 54'
  const tail = full ? cord('M43 33Q54 30 57 22', p.lemon, 2.4, 3) + fill('M56 24Q62 22 63 15Q58 16 55 19Q54 14 50 12Q49 19 54 24Z', p.lemon, 2) : ''
  return pic(56, 66,
    tail + fill(bag, `${p.ink}a8`, 0) + LIE.slice(0, Math.ceil(n / 45)).map(([x, y, k, turn, color]) => fish(x, y, k, turn, color)).join('') +
    run(mesh, p.ink, 2.6, ' opacity=".4"') + run(mesh, HEMP, 1.2, ' opacity=".95"') + run(bag, p.ink, 4.4) + run(bag, HEMP, 2) +
    cord('M28 0V8', HEMP, 1.8) + fill('M23 12Q20 6 23 3Q28 7 33 3Q36 6 33 12Q28 15 23 12Z', HEMP, 2) + cord('M23.4 11Q28 13.6 32.6 11', '#a98a4c', 1.8, 0))
}
/** Those she met on the way and who come to the whale with her, 40 by 38: three of them, nose down along the line. */
export const friendsArt = pic(40, 38, fish(29, 24, 1.16, -100, p.pink) + fish(10, 20, 1.3, -80, p.lemon) + fish(21, 9, 0.8, -92, p.glass))
/** A bubble of air `d` wide, what stands in it can be pressed: everything pressed on the line has one, and nothing else on it does. */
export function bubbleArt(d: number): string {
  const [m, r] = [d / 2, d / 2 - 2]
  const at = (turn: number, far: number): string => `${(m + Math.cos(turn) * far).toFixed(1)} ${(m + Math.sin(turn) * far).toFixed(1)}`
  return pic(d, d, `<circle cx="${m}" cy="${m}" r="${r}" fill="${p.glass}" fill-opacity=".24" stroke="${p.ink}" stroke-width="4.6"/><circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${p.foam}" stroke-width="2.2"/>` +
    run(`M${at(3.5, r - 5)}A${r - 5} ${r - 5} 0 0 1 ${at(4.45, r - 5)}`, '#fff', 2.6, ' opacity=".8"') + `<circle cx="${at(4.85, r - 5).split(' ')[0]}" cy="${at(4.85, r - 5).split(' ')[1]}" r="1.4" fill="#fff" opacity=".8"/>`)
}
/** The lead at the line's end, 34 by 42, hung by the ring at its top. */
export const leadArt = pic(34, 42,
  cord('M17 1a4 4 0 1 0 .1 0Z', HEMP, 1.8) +
  fill('M12 8H22L28 32Q28 40 17 40Q6 40 6 32Z', '#8593a0', 2.6) +
  run('M12.6 13L10 31Q10 34.5 13 35.6', '#c9d4da', 2.6) + run('M23.6 24L25 32Q25 36 20 37', '#5b6874', 2.4) + run('M10.6 16.5Q17 19.4 23.4 16.5', '#5b6874', 1.8))
/** A snail on its way down the line, 28 by 32: its foot is at the right, on the line. */
export const snailArt = pic(28, 32, '<g transform="matrix(0 1 1 0 0 0)">' +
  fill('M1 26Q6 17 14 18Q20 19 23 14Q25 9 29 11Q32 14 29 20Q26 26 18 26Z', '#e9c98f', 2.2) +
  cord('M28 12L31 5', '#e9c98f', 1.3, 1.8) + cord('M25.6 12L25 5', '#e9c98f', 1.3, 1.8) + `<circle cx="31" cy="4.4" r="1.7" fill="${p.ink}"/><circle cx="25" cy="4.4" r="1.7" fill="${p.ink}"/>` +
  fill('M3 14A9.6 9.6 0 1 1 22.2 14Q22 22 12 22Q3.6 22 3 14Z', '#b8607e', 2.4) + run('M12.6 13.4Q14.4 10.4 16.4 13Q17.4 17.6 12 17.6Q6.8 17 7.4 11.6Q9 6 14.6 7', p.pink, 2) + '</g>')
/** A seahorse that holds on to the line by its tail, 28 by 46: the shape of a question. */
export const seahorseArt = pic(28, 46,
  fill('M23 11Q28.6 13 27 20Q25 21 22.4 18Z', '#f0b64c', 1.8) +
  cord('M3.4 13.4L10 11.4', '#e58a4a', 3.4, 4) +
  cord('M10 10.6Q12 5 17 5.6Q24 7 22 15Q20.4 21 15.4 24.4', '#e58a4a', 7, 4) + cord('M16.4 23.4Q11.4 27 12.4 32.6Q9 36 4 34', '#e58a4a', 3.6, 4) + run('M17.6 22Q12 26.4 12.6 31.4', '#e58a4a', 4.6) +
  fill('M10.6 6L12 1.6L14.4 4L17.6 1L18.6 5.4Z', '#f0b64c', 1.6) + run('M13.4 9.6Q19 7.4 18.8 14Q17.8 18.6 13.6 22', '#f7cf8f', 2.4, ' stroke-dasharray="2.6 2.6"') +
  `<circle cx="11.6" cy="9.8" r="1.9" fill="${p.ink}"/><circle cx="11" cy="9.2" r=".7" fill="#fff"/>` +
  `<circle cx="13.6" cy="42" r="3.2" fill="${p.foam}" stroke="${p.ink}" stroke-width="2"/>`)
/** A triton's shell to blow into, 48 by 34, for all sound: heard, or struck through. */
const triton = (heard: boolean): string => pic(48, 34,
  fill('M1.6 17.6L8 14Q20 12 27 3Q32.6 17 27 31Q18 23 8 21.4Z', '#ecd3a4', 2.4) + run('M9.4 14.6Q11 18 9.4 21M15.4 12.6Q18 17.6 15.6 22.8M21.4 9.4Q24.6 17.4 21.6 25.6', '#a56f4c', 2) + run('M8.6 16Q17 14.4 23 9', '#fbeccb', 2) +
  fill('M27 3Q32.8 17 27 31Q21.8 17 27 3Z', '#d9788a', 2.2) +
  (heard ? cord('M35 10.4Q39.4 17 35 23.6', p.foam, 2.6, 3.4) + cord('M40.6 6Q47.4 17 40.6 28', p.foam, 2.6, 3.4) : cord('M5 2.4L42 31.6', '#e5533f', 3.4, 3.8)))
export const tritonArt = { on: triton(true), off: triton(false) } as const
/** Her cards, 48 by 52, a stack of them stood in the sand. */
export const cardsArt = (() => {
  const card = (turn: number, x: number, color: string): string => `<g transform="translate(${x} 0) rotate(${turn} 24 50)">${fill('M10 10Q10 7 13 7H35Q38 7 38 10V46Q38 49 35 49H13Q10 49 10 46Z', color, 2.4)}</g>`
  return pic(48, 52, card(-13, -5, '#7fa35a') + card(9, 4, '#a7c86a') + card(-2, 0, p.paper) +
    `<g transform="rotate(-2 24 50)">${run('M14 12H34V44H14Z', p.moss, 1.4)}<circle cx="24" cy="23" r="6.4" fill="#a4608a" stroke="${p.ink}" stroke-width="2"/>` +
    run('M20 28Q17 35 13.8 34M22.6 29.4Q22 37 18.6 38.6M25.4 29.4Q26 37 29.4 38.6M28 28Q31 35 34.2 34', p.ink, 3.6) + run('M20 28Q17 35 13.8 34M22.6 29.4Q22 37 18.6 38.6M25.4 29.4Q26 37 29.4 38.6M28 28Q31 35 34.2 34', '#a4608a', 1.7) +
    `<circle cx="21.6" cy="23.6" r="1.5" fill="${p.lemon}"/><circle cx="26.6" cy="23.6" r="1.5" fill="${p.lemon}"/></g>`)
})()
/** The map, 46 by 44: a sheet of the slope, the way down it from where she is to what waits dark at its foot. */
export const mapArt = pic(46, 44,
  fill('M4 8Q13 3 23 7T42 6V36Q32 41 23 37T4 38Z', p.paper, 2.6) + `<path d="M5.4 24Q14 20 23 24T40.6 23V35Q32 39.4 23 35.6T5.4 36.4Z" fill="#7fb7a6"/>` +
  run('M12 13Q22 12 20 19T30 28', p.ink, 2.6, ' stroke-dasharray="3 4.4"') + run('M12 13Q8 19 11 27', '#8a9a86', 2.2, ' stroke-dasharray="1.6 4.4"') +
  `<circle cx="11" cy="28" r="2.6" fill="#8a9a86" stroke="${p.ink}" stroke-width="1.6"/><circle cx="20.4" cy="19.4" r="3" fill="${p.lemon}" stroke="${p.ink}" stroke-width="1.8"/><circle cx="12" cy="12.6" r="3.8" fill="#a4608a" stroke="${p.ink}" stroke-width="2"/>` +
  fill('M25 32Q27 25 33 26Q39 27 39 33Q36 36 31.6 35.6Q27 35 25 32Z', '#3a1f45', 2) + `<circle cx="30.4" cy="30.4" r="1.3" fill="${p.lemon}"/><circle cx="34.6" cy="30.6" r="1.3" fill="${p.lemon}"/>`)

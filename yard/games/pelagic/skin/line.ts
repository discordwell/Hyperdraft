// What hangs on the sounding line at the left of every page (client/line.tsx): the net her catch is in, the lead at its end,
// the snail and the seahorse that hold on to it, and her cards at its foot. Drawn as large as they stand there, in the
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
/** What lies in the net, a fish for so much catch. */
const LIE = [[27, 45, 1.25, 10, '#d8e6e2'], [36, 37, 1.1, 214, p.pink], [20, 35, 1.1, -34, p.lemon], [31, 28, 1, 14, p.glass], [18, 26, .85, 200, '#d8e6e2'], [38, 25, .85, -20, p.pink]] as const
/** The net, 56 by 66, tied at its top; `n`: how much is in it. */
export function netArt(n: number): string {
  const bag = 'M12 19C5 34 8 60 28 62C48 60 51 34 44 19Z'
  const mesh = 'M20 22Q14 42 23 60M28 23V61M36 22Q42 42 33 60M10 31Q28 38 46 31M9 44Q28 52 47 44'
  return pic(56, 66,
    cord('M28 2L13 18M28 2L43 18M28 2V14', HEMP, 1.7) +
    fill(bag, `${p.ink}b8`, 0) + LIE.slice(0, Math.min(LIE.length, Math.ceil(n / 45))).map(([x, y, k, turn, color]) => fish(x, y, k, turn, color)).join('') +
    run(mesh, HEMP, 1.1, ' opacity=".8"') + run(bag, p.ink, 4.4) + run(bag, HEMP, 1.9) +
    cord('M12 19Q28 25 44 19Q28 13 12 19Z', HEMP, 2))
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
/** Her cards, 48 by 52, a stack of them stood in the sand. */
export const cardsArt = (() => {
  const card = (turn: number, x: number, color: string): string => `<g transform="translate(${x} 0) rotate(${turn} 24 50)">${fill('M10 10Q10 7 13 7H35Q38 7 38 10V46Q38 49 35 49H13Q10 49 10 46Z', color, 2.4)}</g>`
  return pic(48, 52, card(-13, -5, '#7fa35a') + card(9, 4, '#a7c86a') + card(-2, 0, p.paper) +
    `<g transform="rotate(-2 24 50)">${run('M14 12H34V44H14Z', p.moss, 1.4)}<circle cx="24" cy="23" r="6.4" fill="#a4608a" stroke="${p.ink}" stroke-width="2"/>` +
    run('M20 28Q17 35 13.8 34M22.6 29.4Q22 37 18.6 38.6M25.4 29.4Q26 37 29.4 38.6M28 28Q31 35 34.2 34', p.ink, 3.6) + run('M20 28Q17 35 13.8 34M22.6 29.4Q22 37 18.6 38.6M25.4 29.4Q26 37 29.4 38.6M28 28Q31 35 34.2 34', '#a4608a', 1.7) +
    `<circle cx="21.6" cy="23.6" r="1.5" fill="${p.lemon}"/><circle cx="26.6" cy="23.6" r="1.5" fill="${p.lemon}"/></g>`)
})()

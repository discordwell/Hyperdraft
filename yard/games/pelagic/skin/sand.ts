// The sand things are told on: the settings lie in it (client/bed.tsx), the story's words (client/scenes.tsx) and RULES
// (client/rules.ts). By itself, since the first page has it and nothing else of the settings.
import { p, sequence } from './palette.ts'

const pic = (w: number, h: number, body: string, more = ''): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${more}>${body}</svg>`
const run = (d: string, color: string, w: number): string => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

/** The sand, from its lit top to its foot, and what is dug in it. */
export const sand = { lit: '#eadfae', top: '#d3c890', foot: '#b3a76e', dug: '#8c8356', deep: '#6d6743', grain: '#a0955f' } as const

const { round } = Math
/** The top of the sand across a page: it swells and falls, lit along its edge, with a few things that lie there. 1600 by 120, stretched as wide as the page. */
export const crest = (() => {
  const edge = 'M0 62C140 24 300 30 470 52S800 92 960 60S1300 18 1450 40S1560 58 1600 52'
  return pic(1600,120,`<path d="${edge}V121H0Z" fill="${sand.top}"/>` + run(edge,p.ink,4) + `<g transform="translate(0 5)">${run(edge,sand.lit,6)}</g>`,' preserveAspectRatio="none"')
})()
/** Grains, ripples and small stones, 520 by 420, one beside another. */
export const grains = (() => {
  const r = sequence(29)
  let s = ''
  for (let i = 0; i < 26; i++) {
    const x = round(20+440*r()), y = round(16+390*r()), long = round(30+52*r())
    s += `<path d="M${x} ${y}q${long/2} -5 ${long} 0q${-long/2} -2 ${-long} 0Z" fill="${i%3 ? sand.grain : sand.lit}" opacity="${i%3 ? .45 : .6}"/>`
  }
  for (let i = 0; i < 40; i++) s += `<circle cx="${round(520*r())}" cy="${round(420*r())}" r="${(1+1.4*r()).toFixed(1)}" fill="${sand.dug}" opacity=".5"/>`
  return pic(520,420,s)
})()

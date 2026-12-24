import type { Murmur, One } from '../../audio/cues.ts'

// How long an Unknown's picture answers each of its ways, in ms, and what is heard as it does (audio/cues.ts). What is seen is
// each picture's own (`Piece.deeds`). A way that is not here is answered by the page that comes: "Swim on", and those that
// are not offered.

export type Told = { readonly ms: number, readonly heard: readonly (readonly [at: number, sound: One | Murmur])[] }
export const deeds: Readonly<Record<string,Readonly<Record<number,Told>>>> = {
  'a1-lanterns': { 0: { ms: 900, heard: [[90,'works.dart']] }, 1: { ms: 740, heard: [[60,'works.dart'],[350,'eat.big']] }, 2: { ms: 620, heard: [[90,'works.arm'],[280,'works.snap']] } },
  'a1-net': { 0: { ms: 860, heard: [[110,'works.snap'],[270,'works.dart'],[430,'works.dart']] }, 1: { ms: 640, heard: [[60,'works.arm'],[480,'place.settles']] } },
  // Where one of hers is asked for next, it is short: her gang comes after it.
  'a1-hatchets': { 0: { ms: 420, heard: [[70,'cloud.ghost']] }, 2: { ms: 640, heard: [[80,'works.snap'],[190,'works.dart']] } },
  'a1-swarm': { 0: { ms: 900, heard: [[40,'works.arm'],[330,'works.jet']] }, 2: { ms: 900, heard: [[80,'works.jet']] } },
  'a2-snow': { 0: { ms: 760, heard: [[80,'works.arm'],[400,'eat.big']] }, 2: { ms: 700, heard: [[60,'works.arm'],[420,'place.settles']] } },
  'a2-rainbows': { 0: { ms: 680, heard: [[60,'cloud.flash']] }, 1: { ms: 700, heard: [[90,'works.snap']] }, 2: { ms: 460, heard: [[60,'cloud.flash']] } },
  'a2-trick': { 0: { ms: 440, heard: [[50,'cloud.ghost']] }, 1: { ms: 660, heard: [[90,'cloud.ghost'],[150,'works.jet']] }, 2: { ms: 900, heard: [[90,'works.dart'],[290,'works.slap']] } },
  'a2-left': { 0: { ms: 840, heard: [[320,'eat.big'],[640,'place.settles']] }, 1: { ms: 560, heard: [[60,'works.arm']] }, 2: { ms: 640, heard: [[180,'place.settles']] } },
  'a3-lake': { 0: { ms: 820, heard: [[110,'works.slap']] }, 1: { ms: 700, heard: [[120,'place.picks'],[230,'place.picks'],[420,'eat.big']] } },
  'a3-warm': { 0: { ms: 720, heard: [[90,'vent.small']] }, 1: { ms: 720, heard: [[60,'works.snap'],[430,'eat.big']] }, 2: { ms: 640, heard: [[90,'vent.small']] } },
  'a3-walkers': { 0: { ms: 760, heard: [[60,'works.arm'],[460,'eat.big']] }, 1: { ms: 680, heard: [[80,'works.arm']] }, 2: { ms: 980, heard: [[80,'works.jet']] } },
}

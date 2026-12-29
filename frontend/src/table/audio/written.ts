/** What can be held against a music without hearing it: its notes (`pieces.test.ts`, for every game that has one). */
import type { Music, Note } from './types';

/** A half step, whatever octaves lie between: the one interval that rubs. A seventh (11, 23) is a colour, and may be. */
export const rubs = (p: number, q: number): boolean => p !== q && Math.abs(p - q) % 12 === 1;
/** Under this two notes less than a major third apart are mud, and under the other a small speaker rattles. As MIDI counts: E3 and C2. */
const LOW = 52, THICK = 5, RATTLES = 36;
/** What sounds together for less than this is one note after the other, beats. */
const PASSES = 0.06;

/** `bars` bars of it, in the scene that `scene` names for each. */
export function written<S extends string>(music: Music<never, S>, seed: number, bars: number, scene: (bar: number) => S): Note[][] {
  const score = music.begin(seed);
  return Array.from({ length: bars }, (_, bar) => score.bar(scene(bar)));
}

/** What is wrong with bars that follow one another, in words. */
export function faults(music: Pick<Music, 'beat' | 'beats' | 'instruments'>, bars: readonly (readonly Note[])[]): string[] {
  const wrong: string[] = [];
  const all = bars.flatMap((notes, bar) => notes.flatMap((note) => {
    const instrument = music.instruments[note.on], { pitch } = note, from = bar * music.beats + note.at, says = `bar ${bar}: ${note.on} ${pitch ?? ''}`;
    if (!instrument) wrong.push(`${says} is played on nothing`);
    if (!instrument || (pitch === undefined) !== !instrument.drawn) return instrument ? (wrong.push(`${says} has a pitch and its tone none, or the other way round`), []) : [];
    if (pitch === undefined) return [];
    if (Math.min(...instrument.drawn!.map((p) => Math.abs(p - pitch))) > 3) wrong.push(`${says} has no tone near it`);
    if (pitch < RATTLES) wrong.push(`${says} rattles in a small speaker`);
    return [{ pitch, meant: note.meant, says, from, to: from + (note.long ?? (instrument.rings ?? 0) / music.beat) }];
  })).sort((a, b) => a.from - b.from);
  all.forEach((a, i) => {
    for (let j = i + 1; j < all.length && all[j].from < a.to - PASSES; j++) {
      const b = all[j];
      if (Math.min(a.to, b.to) - b.from < PASSES || a.meant || b.meant) continue;
      if (rubs(a.pitch, b.pitch)) wrong.push(`${a.says} rubs against ${b.says}`);
      if (a.pitch !== b.pitch && Math.max(a.pitch, b.pitch) < LOW && Math.abs(a.pitch - b.pitch) < THICK) wrong.push(`${a.says} and ${b.says} are mud`);
    }
  });
  return wrong;
}

/** How many of these bars are written as one before them was. A bar of two notes is a rest, and rests are alike. */
export function comeBack(bars: readonly (readonly Note[])[]): number {
  const words = bars.filter((notes) => notes.length > 2).map((notes) => notes.map((n) => `${n.on} ${n.pitch ?? ''} ${n.at.toFixed(1)}`).sort().join());
  return words.length - new Set(words).size;
}

/** Every game's music as it is written: nobody hears a wrong chord on a chart, so its notes are held against each other. */
import { expect, it } from 'vitest';
import type { Music, Note } from './types';
import { comeBack, faults, written } from './written';

const found = Object.entries(import.meta.glob<{ default: Music<never> }>('../games/*/music.ts', { eager: true })).map(([path, { default: music }]) => ({ game: path.split('/').at(-2)!, music }));
const SEEDS = [1, 2, 3, 4, 5, 6];
const minutes = (music: Music<never>, n: number) => Math.round((60 * n) / (music.beat * music.beats));

it('the check finds what is wrong', () => {
  const drum: Music['instruments'] = { horn: { drawn: [60], seconds: 1, rings: 1, draw() {} }, tick: { seconds: 1, draw() {} } };
  const of = (...notes: Note[]) => faults({ beat: 1, beats: 4, instruments: drum }, [notes]).length;
  const horn = (pitch: number, at = 0): Note => ({ on: 'horn', pitch, at });
  expect([of(horn(60), horn(61)), of(horn(60), horn(61, 2)), of(horn(60), { ...horn(61), meant: true }), of(horn(60), horn(71 - 12 + 1))]).toEqual([1, 0, 0, 0]);
  expect([of(horn(70)), of({ on: 'tick', at: 0, pitch: 60 }), of({ on: 'oboe', at: 0 }), of({ on: 'tick', at: 0 })]).toEqual([1, 1, 1, 0]);
});

it.each(found)('$game: no two notes rub, nothing low is thick, every note has its tone', ({ music }) => {
  for (const seed of SEEDS) {
    for (const scene of music.scenes) expect(faults(music, written(music, seed, minutes(music, 10), () => scene)), `${scene}, ${seed}`).toEqual([]);
    // As one scene goes over into another, an echo that is on its way may meet a chord it did not know of.
    const changing = faults(music, written(music, seed, minutes(music, 10), (bar) => music.scenes[(Math.floor(bar / 5) * 7 + seed) % music.scenes.length]));
    expect(changing.length, changing.join('\n')).toBeLessThanOrEqual(2);
  }
  for (const notes of Object.values(music.ends)) expect(faults(music, [notes])).toEqual([]);
});

it.each(found)('$game: one is not tired of it: no loop under 90 seconds, and hardly a bar of ten minutes comes back as it was', ({ music }) => {
  for (const scene of music.scenes) {
    const bars = written(music, 3, minutes(music, 10), () => scene), words = bars.map((notes) => JSON.stringify(notes));
    for (let after = 1; after < minutes(music, 1.5); after++) expect(words.some((w, i) => w !== words[i + after] && i + after < words.length), `${scene} goes round after ${after} bars`).toBe(true);
  }
  const calm = music.scenes.slice(0, 2); // where most of a match is
  for (const scene of calm) expect(comeBack(written(music, 3, minutes(music, 10), () => scene)), scene).toBeLessThan(minutes(music, 10) * 0.06);
});

it('no two games keep the same time, or hold the same chord between the last blow and the last page', () => {
  const said = (music: Music<never>) => ({ time: `${music.beats} beats of ${Math.round(music.beat * 100)}`, holds: [...new Set(music.ends.holds.map((n) => n.pitch ?? n.on))].sort().join() });
  for (const what of ['time', 'holds'] as const) {
    const all = found.map(({ game, music }) => ({ game, is: said(music)[what] }));
    for (const { game, is } of all) expect(all.filter((other) => other.is === is).map((other) => other.game), what).toEqual([game]);
  }
});

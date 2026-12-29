/** The music as it is written. Nobody here can listen: what can be held against each other is notes. */
import { expect, it } from 'vitest';
import type { Note } from '../../audio';
import type { DepthsBoard } from './board-state';
import piece, { rubs, type Scene } from './music';

const TEN_MINUTES = Math.round(600 / (piece.beat * piece.beats));
/** How long a stroke that nobody lets go is still in the way of another, beats. */
const RINGS: Record<string, number> = { engine: 0.5, hull: 1, sonar: 1 };
const bars = (seed: number, scene: (bar: number) => Scene): Note[][] => {
  const score = piece.begin(seed);
  return Array.from({ length: TEN_MINUTES }, (_, i) => score.bar(scene(i)));
};
const laid = (all: Note[][]) => all.flatMap((notes, bar) => notes.map((note) => {
  const from = bar * piece.beats + note.at;
  return { ...note, bar, from, to: from + (note.long ?? RINGS[note.on] ?? 0) };
})).filter((note) => note.pitch !== undefined);
const changing = (seed: number) => (bar: number): Scene => piece.scenes[1 + ((Math.floor(bar / 5) * 7 + seed) % 5)];
const SEEDS = [1, 2, 3, 4, 5, 6];

it.each([...piece.scenes, 'changing'] as const)('%s: no two notes rub, nothing low is thick, and every note has its tone', (scene) => {
  for (const seed of SEEDS) {
    const all = laid(bars(seed, scene === 'changing' ? changing(seed) : () => scene)), wrong: string[] = [];
    all.forEach((a, i) => {
      const drawn = piece.instruments[a.on].drawn!;
      if (Math.min(...drawn.map((p) => Math.abs(p - a.pitch!))) > 3) wrong.push(`${a.on} ${a.pitch} has no tone near it`);
      if (a.pitch! < 36) wrong.push(`${a.on} ${a.pitch}: a small speaker rattles with it`);
      for (const b of all.slice(i + 1, i + 120)) {
        if (Math.min(a.to, b.to) - Math.max(a.from, b.from) < 0.06) continue;
        if (rubs(a.pitch!, b.pitch!)) wrong.push(`bar ${a.bar}: ${a.on} ${a.pitch} against ${b.on} ${b.pitch}`);
        if (a.pitch !== b.pitch && Math.max(a.pitch!, b.pitch!) < 52 && Math.abs(a.pitch! - b.pitch!) < 5) wrong.push(`bar ${a.bar}: ${a.on} ${a.pitch} and ${b.on} ${b.pitch} are mud`);
      }
    });
    // As one scene goes over into another, an echo that is on its way may meet a chord it did not know of.
    if (scene === 'changing') expect(wrong.length, wrong.join('\n')).toBeLessThanOrEqual(2);
    else expect(wrong).toEqual([]);
  }
});

it('hardly a bar of ten minutes comes back as it was', () => {
  for (const scene of ['quay', 'whole', 'costs', 'them'] as const) {
    const written = bars(3, () => scene).filter((notes) => notes.length > 2).map((notes) => notes.map((n) => `${n.on} ${n.pitch} ${n.at.toFixed(1)}`).sort().join());
    expect(written.length - new Set(written).size, scene).toBeLessThan(TEN_MINUTES * 0.06);
  }
});

it('it follows the match, and you near the end is not them near the end', () => {
  const side = (hull: number, lost = 0) => ({ hull, hull_max: 30, wreck: Array(lost).fill('boat') });
  const at = (you: object, foe: object): Scene => piece.scene({ page: 'match', board: { you, foe } as unknown as DepthsBoard });
  expect(piece.scene({ page: 'door' })).toBe('quay');
  expect([at(side(30), side(28, 1)), at(side(30), side(20)), at(side(30, 2), side(30, 1)), at(side(9), side(20)), at(side(20), side(9)), at(side(9), side(9))]).toEqual(['whole', 'costs', 'costs', 'you', 'them', 'both']);
  const strokes = (scene: Scene) => bars(1, () => scene).flat().filter((n) => n.on === 'engine').length;
  expect(strokes('quay')).toBe(0);
  expect(strokes('you')).toBe(0); // the hull is a heart then
  expect(strokes('costs')).toBeGreaterThan(1.8 * strokes('whole'));
  expect(strokes('them')).toBeGreaterThan(1.3 * strokes('costs'));
});

"""The test for W12."""
from pathlib import Path

path = Path("~/wt/h-pokemon/frontend/src/table/games/pokemon/promises.test.tsx")
text = path.read_text()
mark = "// With less motion an animation is over at once"
assert text.count(mark) == 1
path.write_text(text.replace(mark, """// Buddy-Buddy Poffin put two of them there, and What happened named one (2026-12-28).
it('What happened names each Pokémon that a card has put on the Bench', async () => {
  const { tell } = (await loadGame('pokemon'))!, before = fight as unknown as PokemonBoard, dreepy = { name: 'Dreepy', kind: 'Pokémon', place: 'bench' };
  const after = { ...before, foe: { ...before.foe, bench: [...before.foe.bench, 'n1', 'n2'] }, cards: { ...before.cards, n1: dreepy, n2: dreepy } };
  const told = (kind: string, label: string) => tell!({ n: 1, by: 'foe', kind, label, source: null, targets: ['n2'], placement: null, board: after, beats: [], undoes: null } as never, before as never);
  expect(told('pick', 'Put Dreepy on the Bench')).toBe('puts 2 Dreepy on the Bench');
  expect(told('stop', 'No more')).toBe('puts 2 Dreepy on the Bench');
});

""" + mark))
print("done")

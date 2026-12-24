import pathlib
def edit(path, pairs):
    p = pathlib.Path(path); s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a)
        s = s.replace(a, b)
    p.write_text(s)
edit('frontend/src/table/games/finance/says.ts', [
('''/** What takes it, thing by thing; what is smaller comes after. A card may give some back. */''',
'''/** "Hyena takes 6 and Monopoly takes 1.", or "Fat Cat gives 3 back."; three and more are counted first. */
function cardsSay({ n, cards = [] }: Took): string {
  const gives = n < 0, all = Math.abs(n), back = gives ? ' back' : '';
  if (cards.length > 2) return `${cards.length} cards ${gives ? 'give' : 'take'} ${all}${back}: ${cards.map((c) => `${c.name} ${Math.abs(c.n)}`).join(', ').replace(/, (?=[^,]*$)/, ' and ')}.`;
  return `${cards.map((c) => `${c.name} ${gives ? 'gives' : 'takes'} ${Math.abs(c.n)}${back}`).join(' and ') || `Cards ${gives ? 'give' : 'take'} ${all}${back}`}.`;
}

/** What takes it, thing by thing; what is smaller comes after. A card may give some back. */'''),
('''  return parts.map(({ why, n }) => {
    if (n < 0) return `Cards give ${-n} back.`;
    if (why === 'attack')''', '''  return parts.map((part) => {
    const { why, n } = part;
    if (why === 'cards') return cardsSay(part);
    if (why === 'attack')'''),
('''    if (why === 'dry') return `Drawing from an empty library takes ${n}.`;
    return `Cards take ${n}.`;
  });''', '''    return `Drawing from an empty library takes ${n}.`;
  });'''),
])

exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
D='frontend/src/table/games/depths/'
sub(D+'Board.tsx', [
('''  const guards = Object.entries(shot?.guards ?? mark?.guards ?? {});
''','''  const guards = Object.entries(shot?.guards ?? mark?.guards ?? {});
  const steps = shot && held && shot.guards[held.id]; // the one in the hand steps in: the others then do not
  if (steps) return may.set(held.id, { left: held.card.left ?? 0, back: steps.back, open: false });
'''),
])
sub('docs/cards/depths.md', [
('''and which enemy boats lie in the torpedo's way with a torpedo of their own. A dark shape in the way may be one of them.
''','''and which enemy boats lie in the torpedo's way with a torpedo of their own: what each would take and give back, and the worst that can come to your own boat. A dark shape in the way may be one of them, so there the number is a question mark.
'''),
])
sub('frontend/src/shelf/cards.ts', [("news: { said: 'The sea, cut open.', at: '2026-12-22T09:00:00Z' }","news: { said: 'See what may hit you back.', at: '2026-12-22T11:00:00Z' }")])

from pathlib import Path
R = Path("~/wt/h-scp/frontend/src/table")
def put(path, a, b):
    p = R / path; s = p.read_text(); assert s.count(a) == 1, (path, s.count(a), a); p.write_text(s.replace(a, b))
put("hands.test.tsx", '''    drag(el('bolt'), place('field'));
    await waitFor(() => expect(made()).toEqual(['hit']));
  });
});
''', '''    drag(el('bolt'), place('field'));
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  // 28, SCP: with The Broken Auction on the table, which takes a card of the hand, Archive Sprint let go on the open table said "Choose what it goes for, or
  // put it back", and only a button played it.
  it.each([['on the open board', 'rock'], ['on what would take it', 'sell']])('of its own keeps it, where something on the table would take the card for another: %s', async (where, done) => {
    two(ROCK, move('sell', { source: 'cub', targets: ['rock'] }));
    (server.match as { steps: { board: Board }[] }).steps[0].board.you.units = ['cub'];
    plays({ moves: (all: Move[]) => all.flatMap((m) => (m.id === 'sell' ? [m, { ...m, source: 'rock', targets: ['cub'] }] : [m])) });
    await sit();
    press(el('rock'));
    await later(400);
    if (where === 'on the open board') press(table(), 'mouse', 200, 80);
    else press(el('cub'));
    await waitFor(() => expect(made()).toEqual([done]));
  });
});
''')

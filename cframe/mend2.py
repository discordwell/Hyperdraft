exec(open('/tmp/cframe/mend1.py').read().split("sub('tests")[0])
sub('frontend/src/table/spends.test.tsx',[('''  // 22: a blocker in Magic could not be taken back:''','''  // 24, SCP: the Archivist was laid instead of the Answer Box: she had come up on the way there, and her raised edge lay over the next one's place.
  it('with a mouse is the card whose place in the hand lies there, not the one that has come up over it', async () => {
    await sit();
    lies(hand(), 0, 250, 200, 100);
    for (const [name, at] of [['bolt', -30], ['rock', 30]] as const) {
      lies(el(name), 50 + at, 250, 100, 100);
      el(name).dataset.lies = `${at}`;
      Object.defineProperty(el(name), 'offsetWidth', { value: 100 });
    }
    under(el('bolt'));
    point('pointerdown', el('bolt'), 100, 300);
    under(table());
    point('pointermove', window, 300, 100);
    letGo();
    await waitFor(() => expect(made()).toEqual(['rock']));
  });

  // 22: a blocker in Magic could not be taken back:''')])
sub('frontend/src/table/spends.test.tsx',[
("    go(120, 100, 146);\n","    go(120, 100, by === 'touch' ? 165 : 146); // a finger sets it down less exactly\n"),
("    server.match = page([step(0)], [HIT, move('pass', { kind: 'pass', source: 'imp' })], { ask: 'respond' });\n    await sit();\n    drag(el('imp'), place('field'), by);\n    drag(place('field'), el('imp'), by);\n",
"    server.match = page([step(0, board({}, { units: ['imp', 'orc'] }))], [HIT, move('pass', { kind: 'pass', source: 'imp' }), move('orc', { kind: 'answer', targets: ['orc'] })], { ask: 'respond' });\n    await sit();\n    drag(el('imp'), place('field'), by);\n    for (const end of ['imp', 'orc']) drag(place('field'), el(end), by);\n"),
])
sub('frontend/src/table/turn.test.tsx',[("""    expect(await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 5000 })).toHaveTextContent('Ant hits them for 9');
""","""    const told = await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 5000 });
    expect(told).toHaveTextContent('Ant hits them for 9');
    expect(told).not.toHaveTextContent('Bee');
""")])

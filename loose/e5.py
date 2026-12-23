p='beat.test.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""  it('has a Trader of yours that goes back to your hand wait""","""  // Their Pike was pumped and struck while it was still coming down, 2026-12-23.
  it('has a Trader of theirs that is played stand there, and be paid for, before they do anything else', () => {
    const pike = { name: 'Pike', called: 'their Pike', side: 'foe', kind: 'trader', cost: 5, attack: 4, health: 4, debt: 0 }, was = { ...before, foe: { ...before.foe, cash: 6 } } as unknown as FinanceBoard;
    const [comes, ...more] = played({ n: 1, by: 'foe', kind: 'play', source: 'pike', undoes: null, beats: [{ what: 'play', id: 'pike', seat: 'foe' }, { what: 'come', id: 'pike', seat: 'foe' }],
      board: { ...was, cards: { ...was.cards, pike }, foe: { ...was.foe, cash: 1, floor: ['fox', 'pike'] } } } as unknown as Step<FinanceBoard>, was, beat);
    expect([more.length, comes.beat.kind, comes.board.foe.floor, comes.board.foe.cash]).toEqual([0, 'come', ['fox', 'pike'], 1]);
    expect(comes.beat.lasts! * 390).toBeGreaterThan(700); // ms at the usual pace: down on its weight, and full of air
  });
  // The purse said 3 until the order had done all it does, 2026-12-23.
  it('pays for an order as it is let go', () => {
    const saw = { name: 'Buyout', kind: 'order', draw: 'buyout', cost: 3 }, was = { ...before, cards: { ...before.cards, saw }, you: { ...before.you, hand: ['saw'], cash: 4 } } as unknown as FinanceBoard;
    const [goes, dies] = played({ n: 1, by: 'you', kind: 'play', source: 'saw', undoes: null, beats: [{ what: 'play', id: 'saw', seat: 'you', aims: ['fox'] }, { what: 'leave', id: 'fox', to: 'discard', debt: 0 }], board: { ...was, you: { ...was.you, hand: [], cash: 1 } } } as unknown as Step<FinanceBoard>, was, beat);
    expect([goes.beat.kind, goes.beat.at, goes.board.you.cash, goes.board.you.hand, dies.beat.kind]).toEqual(['throw', ['fox'], 1, [], 'burst']);
  });
  // Poison Pill was told attacker by attacker, each "+3" and then "-3" Attack, 2026-12-23.
  it('has an order that lay face down go at all it is for, and tells what it does to them at once', () => {
    const pill = { name: 'Poison Pill', kind: 'order', draw: 'poison-pill' };
    const told = played({ n: 1, by: 'you', kind: 'attack', source: null, undoes: null, beats: [{ what: 'spring', id: 'pill', card: 'Poison Pill', seat: 'foe', at: 'stag' }, ...['stag', 'calf'].flatMap((id) => [{ what: 'debt', id, n: 3 }, { what: 'now', id, attack: -3, health: 0 }])],
      board: { ...before, cards: { ...before.cards, pill } } } as unknown as Step<FinanceBoard>, { ...before, foe: { ...before.foe, face_down: ['pill'] } } as unknown as FinanceBoard, beat);
    expect(told.map(({ beat: b }) => [b.kind, b.at ?? b.targets])).toEqual([['spring', ['stag', 'calf']], ['air', ['stag', 'calf']]]);
    expect(told[1].beat.says).toBe('Your Stag and your Bull Calf have 3 more Debt, and no Attack from it this turn');
    expect(['stag', 'calf'].map((c) => [told[1].board.cards[c].attack, told[1].board.cards[c].debt])).toEqual([[2, 3], [2, 5]]);
  });
  it('has a Trader of yours that goes back to your hand wait""")
open(p,'w').write(s)

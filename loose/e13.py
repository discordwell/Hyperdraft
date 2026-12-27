def edit(p,pairs):
    s=open(p).read()
    for a,b,*n in pairs:
        assert s.count(a)==(n[0] if n else 1),(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('beat.ts',[("""  const pays = (cost: unknown) => ({ [`${seat}.cash`]: Math.max(0, n0(board[seat].cash) - n0(cost)) });
""","""  const pays = () => ({ [`${seat}.cash`]: n0(board[seat].cash) + n0(all.find((r) => r.what === 'cash' && r.seat === seat)?.n) });
"""),("...pays((card ?? its).cost)","...pays()"),("...pays((board.cards[step.source ?? ''] ?? step.board.cards[step.source ?? ''])?.cost)","...pays()"),("...pays((card ?? now).cost)","...pays()"),
("""    case 'play': {
""","""    case 'turn': // the light goes over to them, they draw and are paid; and only then do they begin
      return seat === 'you' ? null : { kind: 'turn', by: seat, says: null, lasts: 0.45, set: { active: seat, 'foe.cash': step.board.foe.cash, 'foe.hand_size': step.board.foe.hand_size, 'foe.library': step.board.foe.library } };
    case 'play': {
""")])
edit('sound.ts',[("hurt: beat?.flies","turn: [{ voice: 'draw' }], hurt: beat?.flies")])
edit('beat.test.ts',[("beats: [{ what: 'play', id: 'pike', seat: 'foe' }, { what: 'come'","beats: [{ what: 'cash', seat: 'foe', n: -5 }, { what: 'play', id: 'pike', seat: 'foe' }, { what: 'come'"),
("beats: [{ what: 'play', id: 'saw', seat: 'you', aims","beats: [{ what: 'cash', seat: 'you', n: -3 }, { what: 'play', id: 'saw', seat: 'you', aims"),
("beats: [{ what: 'play', id: 'whale', seat: 'you' }, { what: 'come'","beats: [{ what: 'cash', seat: 'you', n: -6 }, { what: 'play', id: 'whale', seat: 'you' }, { what: 'come'")])

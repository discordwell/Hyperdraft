R='~/wt/pokemon/'
def sub(p,*pairs):
    s=open(R+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(R+p,'w').write(s)
sub('frontend/src/table/games/pokemon/pull.test.tsx',
("  const bench = () => {\n    const { board, moves } = recorded.fight","  const bench = (more: object = {}) => {\n    const { board, moves } = recorded.fight"),
("text: 'Look at the top 2 cards of your deck.' } } } }, moves","text: 'Look at the top 2 cards of your deck.' }, ...more } } }, moves"),
('''  it('is used by the big button, or let be by a press elsewhere', async () => {
    const move = await bench();''','''  // Three presses and two seconds a dozen times in a match (critic-14a, 2026-12-24). A mouse has read what stands under it.
  it('that only finds something is used by the first click, and by the second touch', async () => {
    const move = await bench({ ability_finds: true });
    press(tag(), by);
    fireEvent(tag(), new PointerEvent('click', { bubbles: true, pointerType: by }));
    if (by === 'touch') {
      await later(400);
      expect(sent).toEqual([]);
      press(tag(), by);
    }
    await waitFor(() => expect(sent).toEqual([move]));
  });

  it('is used by the big button, or let be by a press elsewhere', async () => {
    const move = await bench();'''),
)
sub('tests/table/test_pokemon_questions.py',('''@pytest.mark.parametrize("attack,asks", [("Hail Blade"''','''def test_an_ability_that_only_finds_something_costs_nothing():
    """One click uses it (``ability_finds``): nothing may leave the hand by that, not even where it answers itself."""
    seen = set()
    for seed in range(12):
        decks = [list(D.DECKS)[(seed + i) % len(D.DECKS)] for i in (0, 5)]
        cards, piles = dealt_cards(tuple(decks), seed)
        g = C.new_game(cards, piles, seed)
        bots = [B.Bot(SEATS[i], "regular", random.Random(seed * 2 + i)) for i in (0, 1)]
        while (me := C.mover(g)) is not None and g.turn < 40:
            finds = {m[1] for m in C.moves(g) if m[0] == "ability" and len(m) == 2} if g.asked is None else set()
            told = GAME.board(g, SEATS[me])["cards"] if finds else {}
            for mid in finds:
                if told[mid].get("ability_finds"):
                    after, had = g.copied(), g.seats[me]
                    C.make(after, ("ability", mid))
                    now = after.seats[me]
                    assert set(had.hand) <= set(now.hand) and now.discard == had.discard and [m.energy for m in now.mons()][:len(had.mons())] == [m.energy for m in had.mons()]
                    seen.add(told[mid]["ability"]["name"])
            C.make(g, bots[me].move(g))
    assert {"Recon Directive", "Tandem Unit"} <= seen, seen


@pytest.mark.parametrize("attack,asks", [("Hail Blade"'''),)

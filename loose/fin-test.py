p='tests/finance/test_rules.py'
s=open(p).read()
s=s.replace('''def test_the_board_names_the_day_and_rate''','''def comes(f, seat: int) -> tuple[int, int, int]:
    """What really comes for ``seat`` when an attack that is lined up is fought as it stands and nobody does anything more:
    its Capital after the attack, what the Rate then takes from it, and its Capital after that."""
    g = f.copied()
    g.quiet = True
    if g.phase == "main" and g.sent:
        do(g, "fight")
    if g.phase == "block":
        do(g, "done")
    fought, paid, last = g.seats[seat].capital, g.seats[seat].paid, False
    while g.winner is None and not last:
        last = g.active == seat
        do(g, "end")
    return max(0, fought), g.seats[seat].paid - paid, g.seats[seat].capital


@pytest.mark.parametrize("name", DECKS)
def test_every_preview_of_capital_and_bill_is_what_comes(name):
    """The bill beside a block counted the Debt of the blocker that was about to die. So: whole matches of random moves, and
    the board of every move that can be looked at, against that move made and the turns ended."""
    game, seen = table_game("finance"), 0
    for seed, other in enumerate(DECKS):
        f, rng = C.new_floor(seed, (deck(name), deck(other))), random.Random(seed)
        while f.winner is None and f.turn < 40:
            me = C.to_move(f)
            listed = [a for a in PORT.legal(f, PORT.decision(f)) if not a.disabled_reason]
            for a in rng.sample(listed, min(4, len(listed))) if f.turn > 4 else ():
                look = f.copied()
                game.foresee(look, a, SEATS[me])
                if look.ask is not None or look.winner is not None or look.phase == "deal":
                    continue
                board = game.board(look, SEATS[me])
                stands = (board["attack"] or {}).get("as_it_stands") or board
                for who, seat in (("you", me), ("foe", 1 - me)):
                    told = stands[who]
                    capital, bill, left = comes(look, seat)
                    if capital:
                        assert (told["capital"], told["bill"], told["capital_after_bill"]) == (capital, bill, left), (a.label, who)
                        seen += bill > 0
            made = [a for a in listed if a.kind not in ("end", "back", "unblock")]
            assert PORT.apply(f, rng.choice(made if made and rng.random() < .8 else listed)).ok
    assert seen > 100


def test_a_blocker_that_dies_takes_its_debt_out_of_the_coming_bill():
    f = table(["Black Swan"], ["Unicorn", ("Fox", 2)], tape=[1, 3, 3, 3], capital=(30, 28))
    f.seats[1].floor[0].debt = 1
    do(f, "send", "Black Swan")
    do(f, "fight")
    do(f, "block", "Fox", "Black Swan")
    board = table_game("finance").board(f, "p1")
    end = board["attack"]["as_it_stands"]
    assert board["you"]["bill"] == 3 and end["you"]["capital"] == 26 and (end["you"]["bill"], end["you"]["capital_after_bill"]) == (1, 25)
    assert end["tape"][1]["your_bill"] == 3 * 1


def test_a_trader_that_dies_with_the_turn_pays_its_debt_and_not_the_rate():
    f = table([("Fox", 1)], hand=["Dead Cat Bounce"], discard=["Hyena"], tape=[3, 1, 1, 1])
    do(f, "play", "Dead Cat Bounce", "Hyena")
    do(f, "borrow", "Hyena", 2)
    you = table_game("finance").board(f, "p0")["you"]
    do(f, "end")
    assert (you["bill"], you["capital_after_bill"]) == (3, 30 - 3 - 2) and capital(f)[0] == 25


def test_the_board_names_the_day_and_rate''',1)
open(p,'w').write(s)
p='frontend/src/table/games/finance/Street.test.tsx'
s=open(p).read()
s=s.replace('''const side = (capital: number, rate: number) => ({ capital, debt: 1, rate, bill: rate });
const day = (n: number, rate: number) => ({ day: n, rate, your_rate: rate, their_rate: null });
''','''const side = (capital: number, rate: number, debt = 1) => ({ capital, debt, rate, bill: rate * debt, capital_after_bill: capital - rate * debt });
const day = (n: number, rate: number, debt = 1) => ({ day: n, rate, your_rate: rate, their_rate: null, your_bill: rate * debt, their_bill: null });
''')
s+='''
it('counts the bill of a fight as the fight leaves it, without the Debt of who dies in it', () => {
  const end = { you: side(24, 3, 2), foe: side(28, 0), tape: [day(6, 3, 2)], die: ['roach'] };
  const board = { you: side(28, 3, 3), foe: side(28, 0), tape: [day(6, 3, 3)], cards: {}, attack: { line: ['swan'], blocks: { roach: 'swan' }, as_it_stands: end } } as unknown as Board;
  const play = { board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: null } as unknown as Play;
  render(<Here.Provider value={play}><Tape /><Capital who="you" lay={layoutOf(1728, 894)} /></Here.Provider>);
  expect(document.querySelector('.fi-banner .fi-left')!.textContent).toBe('18');
  expect(document.querySelector('.fi-banner .fi-red')!.textContent).toBe('−6');
  expect(screen.getByTitle('You pay 6')).toBeTruthy();
});
'''
open(p,'w').write(s)

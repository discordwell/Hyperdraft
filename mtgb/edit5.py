p='src/ai/mtg/worth.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''def value(game: Any, eye: Eye, work: int = 400) -> float:
    state, seat = game.state, eye.seat
    foe = next(p for p in state.players if p != seat)
    if game.is_game_over():
        winner = game.get_winner()
        return 0.0 if winner is None else 2 * WIN if winner == seat else -2 * WIN
    standing''','''def value(game: Any, eye: Eye, work: int = 400) -> float:
    if game.is_game_over():
        winner = game.get_winner()
        return 0.0 if winner is None else 2 * WIN if winner == eye.seat else -2 * WIN
    with steady(game.state):
        return _worth(game, eye, work)


def _worth(game: Any, eye: Eye, work: int) -> float:
    state, seat = game.state, eye.seat
    foe = next(p for p in state.players if p != seat)
    standing''')
r('''from src.engine.queries import has_ability, is_creature
''','''from src.engine.queries import has_ability, is_creature
from src.engine.steady import steady
''')
open(p,'w').write(s)

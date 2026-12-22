"""
The printed Magic sets, and `ALL_CARDS`, every card of them by name. The fan-made sets are in `src.cards.custom`.

A set is read when somebody first asks for its table, so starting the server, or a game that is not Magic, reads none.
"""

from importlib import import_module

# A set's table and the module that holds it. Where two sets hold a card of the same name, `ALL_CARDS` has the later one.
_SETS = {
    'TEST_CARDS': 'test_cards',
    # Standard
    'WILDS_OF_ELDRAINE_CARDS': 'wilds_of_eldraine',
    'LOST_CAVERNS_IXALAN_CARDS': 'lost_caverns_ixalan',
    'MURDERS_KARLOV_MANOR_CARDS': 'murders_karlov_manor',
    'OUTLAWS_THUNDER_JUNCTION_CARDS': 'outlaws_thunder_junction',
    'THE_BIG_SCORE_CARDS': 'the_big_score',
    'BLOOMBURROW_CARDS': 'bloomburrow',
    'DUSKMOURN_CARDS': 'duskmourn',
    'FOUNDATIONS_CARDS': 'foundations',
    'AETHERDRIFT_CARDS': 'aetherdrift',
    'TARKIR_DRAGONSTORM_CARDS': 'tarkir_dragonstorm',
    # Universes Beyond
    'EDGE_OF_ETERNITIES_CARDS': 'edge_of_eternities',
    'LORWYN_ECLIPSED_CARDS': 'lorwyn_eclipsed',
    'SPIDER_MAN_CARDS': 'spider_man',
    'AVATAR_TLA_CARDS': 'avatar_tla',
    'FINAL_FANTASY_CARDS': 'final_fantasy',
}

__all__ = [*_SETS, 'ALL_CARDS', 'build_combined_registry']


def build_combined_registry() -> dict:
    """Every printed card by its name."""
    registry = {}
    for table in _SETS:
        registry.update(__getattr__(table))
    return registry


def __getattr__(name: str):
    if name == 'ALL_CARDS':
        table = build_combined_registry()
    elif name in _SETS:
        table = getattr(import_module(f'.{_SETS[name]}', __name__), name)
    else:
        raise AttributeError(f'module {__name__!r} has no attribute {name!r}')
    return globals().setdefault(name, table)

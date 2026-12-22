"""
`ALL_CARDS`: every Magic card by its name (`src.cards.mtg`). The other games' cards are in the packages beside it.

The Magic cards are read when somebody first asks for them, so starting the server, or a game that is not Magic, reads none.
"""

__all__ = ['ALL_CARDS']


def __getattr__(name: str):
    if name != 'ALL_CARDS':
        raise AttributeError(f'module {__name__!r} has no attribute {name!r}')
    from src.cards.mtg import CARDS
    return globals().setdefault(name, CARDS)

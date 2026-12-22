"""One check per card of the cube; ``test_cube_cards.py`` runs them and asks that none is missing."""
CHECKS: dict = {}


def card(name: str):
    def keep(check):
        assert name not in CHECKS, f"{name} is checked twice"
        CHECKS[name] = check
        return check
    return keep

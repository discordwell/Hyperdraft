

BURN = {"board": ["Mountain"] * 4, "hand": ["Lightning Strike"] * 4, "library": ["Lightning Strike"] * 10 + ["Mountain"] * 4}


def test_it_keeps_its_counterspells_ready_when_one_more_spell_would_kill_it():
    """Jeskai against Mono-Red, three life, four Mountains across the table: it tapped out for a creature with two No More
    Lies in hand, because a card held was a sum and what they would do with their turn was not looked at (2026-12-23)."""
    lands = ["Hallowed Fountain", "Steam Vents", "Hallowed Fountain", "Steam Vents", "Riverpyre Verge"]
    _, _, did = _plays({"life": 3, "board": lands, "hand": ["Quantum Riddler", "No More Lies", "No More Lies"]}, BURN)
    assert not any("Quantum Riddler" in move for move in did)


def test_with_two_lands_and_none_in_hand_it_draws_for_one_now():
    """It kept two mana for Get Lost and drew at their end step at best: a turn without a land, again and again (2026-12-23)."""
    you = {"board": ["Hallowed Fountain", "Steam Vents"], "library": ["Hallowed Fountain", "Steam Vents", "Riverpyre Verge"] * 6,
           "hand": ["Consult the Star Charts", "Get Lost", "Jeskai Revelation", "Jeskai Revelation", "Ultima"]}
    foe = {"board": ["Forest", "Island", "Gene Pollinator"], "hand": ["Craterhoof Behemoth", "Ouroboroid", "Quantum Riddler"],
           "library": ["Ouroboroid", "Llanowar Elves", "Forest", "Island", "Quantum Riddler"] * 4}
    _, _, did = _plays(you, foe)
    assert did[0] == "Cast Consult the Star Charts"


def test_a_line_is_played_on_as_the_whole_game_would_go(monkeypatch):
    """The shortened game of a line played on (``port.look``) leaves out only steps at which our bots do nothing."""
    from src.ai.mtg import ahead, port
    from src.ai.mtg.bot import _Light

    def after(seed):
        game, me, foe = lay({"board": ["Island"] * 5 + ["Plains"] * 2, "hand": ["No More Lies", "Quantum Riddler", "Get Lost"]},
                            {**BURN, "board": BURN["board"] + ["Hired Claw", "Burnout Bashtronaut"]})
        world = fork_for_seat(game, me, PORT, random.Random(seed))
        return ahead.chance_after(world, {pid: _Light(pid, random.Random(seed), lambda: False) for pid in (me, foe)}, me, lambda: False)
    short = [after(seed) for seed in range(4)]
    monkeypatch.setattr(port, "look", lambda world: None)
    assert short == [after(seed) for seed in range(4)] and len(set(short)) > 1

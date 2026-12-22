exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
sub('tests/table/test_mtg.py',[('''def test_a_token_that_leaves_the_battlefield_is_gone():
''','''def test_a_room_is_cast_as_either_door():
    """Unholy Annex could not be cast from the hand as Ritual Chamber for {3}{B}{B} (2026-12-22)."""
    match = table({"board": ["Swamp"] * 8, "hand": ["Unholy Annex"], "library": ["Swamp"] * 9}, {})
    do(match, "Cast Ritual Chamber")
    assert names(match, "you", "creatures") == ["Demon"] and names(match, "you", "others") == ["Ritual Chamber"]
    assert not any("Unlock Ritual Chamber" in l for l in labels(match))
    do(match, "Ritual Chamber: {2}{B}: Unlock Unholy Annex")
    assert names(match, "you", "others") == ["Unholy Annex // Ritual Chamber"]
    do(match, "End turn")
    assert names(match, "you", "hand") == ["Swamp"] and match.board()["you"]["life"] == 22 and match.board()["foe"]["life"] == 18


@pytest.mark.parametrize("door, end", [("Unholy Annex", (1, 18)), ("Ritual Chamber", (0, 20))])
def test_only_the_open_door_of_a_room_does_something(door, end):
    match = table({"board": ["Swamp"] * 5, "hand": ["Unholy Annex"], "library": ["Swamp"] * 9}, {})
    do(match, f"Cast {door}")
    do(match, "End turn")
    side = match.board()["you"]
    assert (len(side["hand"]), side["life"]) == end


def test_a_door_opens_before_anybody_can_answer():
    """Unlocking waited on the stack: with the room gone in answer to it, no Demon came."""
    match = table({"board": ["Unholy Annex"] + ["Swamp"] * 5}, {"board": ["Plains"] * 2, "hand": ["Get Lost"]}, bot=lambda: Passer(["Cast Get Lost"]))
    do(match, "Unholy Annex: {3}{B}{B}: Unlock Ritual Chamber")
    assert names(match, "you", "creatures") == ["Demon"]


@pytest.mark.parametrize("door, stopped", [("Unholy Annex", False), ("Ritual Chamber", True)])
def test_a_rooms_mana_value_is_that_of_its_door(door, stopped):
    """Disdainful Stroke counters a spell with mana value 4 or more."""
    match = table({"board": ["Swamp"] * 5, "hand": ["Unholy Annex"]}, {"board": ["Island"] * 2, "hand": ["Disdainful Stroke"]},
                  bot=lambda: Passer(["Cast Disdainful Stroke"]))
    do(match, f"Cast {door}")
    assert (names(match, "you", "graveyard") == ["Unholy Annex"]) is stopped


def test_a_bot_opens_the_door_the_turn_asks_for():
    """Nothing on its side against a 5/4 and at eight life, the Demon; a turn earlier it has mana for the Annex alone."""
    from src.ai.mtg.bot import Bot
    import random
    side = {"board": ["Swamp"] * 5, "hand": ["Unholy Annex"], "life": 8, "library": ["Swamp"] * 30}
    match = table({"library": ["Forest"] * 30, "board": ["Forest"] * 4 + ["Harvester of Misery"]}, side, bot=lambda: Bot(None, "hard", random.Random(1)), active="foe")
    assert "Demon" in names(match, "foe", "creatures")


def test_a_bots_block_on_a_wide_board_is_made():
    """With more ways to block than are ever listed, what the bot chose was not found and one of the listed was made for it."""
    from src.ai.mtg.bot import Bot
    import random
    match = table({"board": ["Grizzly Bears"] * 9, "library": ["Forest"] * 30}, {"board": ["Badgermole Cub"] * 9, "life": 9, "library": ["Forest"] * 30},
                  bot=lambda: Bot(None, "hard", random.Random(1)))
    do(match, "Attack with everything")
    do(match, "Declare the attack")
    assert not [s for s in match.steps if s.kind == "fault"]
    assert match.board()["foe"]["life"] == 9


def test_a_token_that_leaves_the_battlefield_is_gone():
''')])

"""What a card asks a person: nothing that has one answer (`forced` of `src/table/games/yugioh.py`), and nothing that cannot matter."""
from __future__ import annotations

from src.ai.yugioh.port import HAND, SEATS, DuelGame
from src.table.games.yugioh import GAME
from tests.yugioh_scene import Scene


def by_itself(s: Scene) -> str | None:
    """The answer that the table gives for whoever is asked now, and whether the board still shows the question."""
    game = DuelGame(s.d)
    asked = HAND.decision(game)
    one = GAME.forced(game, asked, HAND.legal(game, asked))
    assert (GAME.board(game, SEATS[s.d.ask.seat])["asks"] is None) == (one is not None)
    return one and one.id


def test_nobody_is_asked_where_the_same_comes_of_every_answer():
    """2026-12-24: Lava Golem takes two monsters, and with two there it asked which of them goes first."""
    s = Scene(hand=["Lava Golem"], theirs=["Sangan", "Luster Dragon"]).do("call", "Lava Golem")
    assert s.options == {"their Sangan", "their Luster Dragon"} and by_itself(s) == "pick:Lava Golem:their Sangan"
    s = Scene(hand=["Lava Golem"], theirs=["Sangan", "Luster Dragon", "Spear Dragon"]).do("call", "Lava Golem")
    assert by_itself(s) is None, "one of three stays"
    assert by_itself(s.pick("their Sangan")) is None

    vortex = dict(theirs=["Luster Dragon"], up=[])
    s = Scene(hand=["Lightning Vortex", "Sangan", "Sangan"], **vortex).do("play", "Lightning Vortex")
    assert by_itself(s) == "pick:Lightning Vortex:Sangan", "two copies of one card"
    s = Scene(hand=["Lightning Vortex", "Sangan", "Spear Dragon"], **vortex).do("play", "Lightning Vortex")
    assert by_itself(s) is None
    s = Scene(hand=["Lightning Vortex", "Sangan", "Sangan"], **vortex)
    s.d.known |= {"Sangan"}
    assert by_itself(s.do("play", "Lightning Vortex")) is None, "they know of one of the two, and not of the other"


def test_a_question_that_stays_away_tells_nothing_that_is_hidden():
    for two in (["Mirror Force", "Mirror Force"], ["Mirror Force", "Trade-In"]):
        s = Scene(hand=["Mobius the Frost Monarch"], mine=["Sangan"], their_backs=[*two]).do("summon", "Mobius the Frost Monarch", "Sangan")
        while s.d.ask.kind == "respond":
            s.let()
        while s.d.ask.about[0] != "Mobius the Frost Monarch":
            s.pick(sorted(o for o in s.options if o)[0])
        assert by_itself(s) is None, two


def test_the_warrior_lady_does_not_ask_about_a_token_that_falls_anyway():
    def fights(target: str, **more) -> Scene:
        s = Scene(mine=["D.D. Warrior Lady"], theirs=[target], **more)
        s.do("attack", "D.D. Warrior Lady", f"their {target.partition('/')[0]}")
        return s

    for token in ("Sheep Token/def", "Ojama Token/def"):
        s = fights(token)
        assert s.asked == (0, "main") and s.at("D.D. Warrior Lady") == "field" and not s.d.mons(1), token
    assert fights("Sangan").asked == (0, "choice"), "a monster that leaves something behind"
    s = Scene(mine=["Sheep Token"], theirs=["D.D. Warrior Lady/def"])
    s.d.mon("Sheep Token").plus = 2000
    s.do("attack", "Sheep Token", "their D.D. Warrior Lady")
    assert s.asked == (1, "choice"), "she falls, and may take it with her"


def test_why_a_monster_cannot_be_turned_up_is_the_true_reason():
    """2026-12-24: "It cannot be flipped on the turn it was set" was said of one that Book of Moon had turned down after its attack."""
    def why(s: Scene, card: str) -> str:
        game = DuelGame(s.d)
        return next(a.disabled_reason for a in HAND.legal(game, HAND.decision(game)) if a.source == card)

    assert why(Scene(hand=["Sangan"]).do("set", "Sangan"), "Sangan") == "It cannot be flipped on the turn it was set"
    s = Scene(hand=["Sangan", "Book of Moon"]).do("summon", "Sangan").do("play", "Book of Moon", "Sangan")
    assert why(s, "Sangan") == "It cannot be flipped on the turn it came"
    s = Scene(mine=["Luster Dragon"], hand=["Book of Moon"]).do("attack", "Luster Dragon").do("play", "Book of Moon", "Luster Dragon")
    assert why(s, "Luster Dragon") == "It has attacked"
    s = Scene(mine=["Luster Dragon"], hand=["Book of Moon"]).do("turn", "Luster Dragon").do("play", "Book of Moon", "Luster Dragon")
    assert why(s, "Luster Dragon") == "It has moved this turn"

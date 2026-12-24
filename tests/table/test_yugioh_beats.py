"""What the page is told of the things that happen inside one move (`beats` of `src/table/games/yugioh.py`)."""
from __future__ import annotations

from copy import deepcopy
from types import SimpleNamespace

from src.ai.yugioh.port import SEATS, DuelGame
from src.cards.yugioh.core_decks import CARDS
from src.table.games.yugioh import GAME
from tests.yugioh_scene import Scene


def told(s: Scene, verb: str, card: str = "", *picks: str, seat: str) -> list[tuple]:
    """The beats of this move, as the player in ``seat`` ("p1" or "p2") is told them."""
    before, s.d.log = deepcopy(s.d), []
    s.do(verb, card, *picks)
    beats = GAME.beats(SimpleNamespace(duel=before), SimpleNamespace(duel=s.d), None, seat)
    return [(b["what"], b["card"], *([b["who"], b["from"]] if b["what"] == "comes" else [])) for b in beats if b["what"] in ("comes", "land", "banish", "tribute")]


def test_whoever_comes_by_a_choice_is_told_with_the_pile_he_comes_out_of():
    """2026-12-23: Black Luster Soldier, paid for by two choices, stood on the court without a sound: only his being there was told."""
    soldier = "Black Luster Soldier - Envoy of the Beginning"
    s = Scene(hand=[soldier], grave=["Mystic Tomato", "Sangan", "Blade Knight", "D.D. Warrior Lady"]).do("call", soldier)
    s.pick(*s.moves("pick")[0][2])
    assert told(s, "pick", *s.moves("pick")[0][1:2], *s.moves("pick")[0][2], seat=SEATS[1])[-2:] == [("comes", soldier, "foe", "hand"), ("land", soldier)]

    s = Scene(hand=["Scapegoat"])
    beats = told(s, "play", "Scapegoat", seat=SEATS[0])
    assert [b[-1] for b in beats if b[0] == "comes"] == [None] * 4, "made by the card, and out of no pile"

    s = Scene(hand=["Premature Burial"], grave=["Luster Dragon"])
    assert ("comes", "Luster Dragon", "you", "grave") in told(s, "play", "Premature Burial", "Luster Dragon", seat=SEATS[0])

    s = Scene(hand=["Luster Dragon"])
    assert told(s, "summon", "Luster Dragon", seat=SEATS[0]) == [("land", "Luster Dragon")], "the card itself is held up already"


def struck(s: Scene, *moves: tuple, seat: str) -> list[tuple]:
    """What leaves the field in these moves, and what is turned up before it does."""
    before, s.d.log = deepcopy(s.d), []
    for verb, card, *picks in moves:
        s.do(verb, card, *picks)
    beats = GAME.beats(SimpleNamespace(duel=before), SimpleNamespace(duel=s.d), None, seat)
    return [(b["what"], {c: f["name"] for c, f in b["cards"].items()} if b["what"] == "bare" else b["card"]) for b in beats if b["what"] in ("bare", "destroy", "banish", "bounce")]


def test_what_lay_face_down_is_seen_before_it_is_gone():
    """2026-12-24: Mobius broke a face-down card, and nobody saw that it had been Mirror Force."""
    for seat in SEATS:
        s = Scene(hand=["Heavy Storm"], backs=["Call of the Haunted"], their_backs=["Mirror Force", "Torrential Tribute"], up=["their Messenger of Peace"])
        first, *rest = struck(s, ("play", "Heavy Storm"), seat=seat)
        assert first == ("bare", {c: c.removeprefix("their ") for c in ("Call of the Haunted", "their Mirror Force", "their Torrential Tribute")}), "all at once, whosever they are, and none that lay open"
        assert {what for what, _ in rest} == {"destroy"} and len(rest) == 4

    s = Scene(mine=["Luster Dragon"], theirs=["Sangan/set"])
    assert "bare" not in [what for what, _ in struck(s, ("attack", "Luster Dragon", "their Sangan"), seat=SEATS[0])], "an attack has turned it up already"


def test_what_goes_back_face_down_is_seen_on_a_deck_and_not_in_a_hand():
    s = Scene(mine=["Sangan"], hand=["Raiza the Storm Monarch"], their_backs=["Mirror Force", "Dark Hole"]).do("summon", "Raiza the Storm Monarch", "Sangan")
    assert struck(s, ("pick", "Raiza the Storm Monarch", "their Mirror Force"), seat=SEATS[0]) == [("bare", {"their Mirror Force": "Mirror Force"}), ("bounce", "their Mirror Force")]
    assert "their Mirror Force" in s.d.known

    s = Scene(theirs=["Sangan/set"], backs=["Compulsory Evacuation Device"])
    assert struck(s, ("play", "Compulsory Evacuation Device", "their Sangan"), seat=SEATS[0]) == [("bounce", "their Sangan")]
    assert "their Sangan" not in s.d.known


def test_a_card_that_says_what_it_holds_keeps_its_printed_words():
    """2026-12-24: whoever had read Premature Burial had it held up for two seconds again each time, because it named another monster."""
    s = Scene(hand=["Premature Burial"], grave=["Luster Dragon"])
    printed = GAME.board(DuelGame(s.d), SEATS[0])["cards"]["Premature Burial"]["text"]
    s.do("play", "Premature Burial", "Luster Dragon")
    card = GAME.board(DuelGame(s.d), SEATS[0])["cards"]["Premature Burial"]
    assert card["text"] == printed and "Luster Dragon" in card["says"]


def test_a_monster_says_which_cards_raise_it():
    """The A. Forces came, four Warriors went from 1500 to 2300, and only numbers changed (2026-12-24): the page shows it going from this card."""
    s = Scene(mine=["Elemental HERO Wildheart", "Exiled Force", "D.D. Warrior Lady/set"], theirs=["Luster Dragon"], hand=["The A. Forces"], their_hand=["Mystical Space Typhoon"])

    def by() -> dict:
        cards = GAME.board(DuelGame(s.d), SEATS[0])["cards"]
        return {name: cards[name].get("raised_by") for name in ("Elemental HERO Wildheart", "Exiled Force", "D.D. Warrior Lady", "their Luster Dragon")}

    assert not any(by().values())
    s.do("play", "The A. Forces")
    assert by() == {"Elemental HERO Wildheart": ["The A. Forces"], "Exiled Force": ["The A. Forces"], "D.D. Warrior Lady": [], "their Luster Dragon": []}
    s.do("end").do("play", "their Mystical Space Typhoon", "The A. Forces")
    assert not any(by().values())


def test_a_face_down_monster_says_what_it_strikes_for_once_it_is_up():
    """The button to turn D.D. Warrior Lady up said 1500, and beside The A. Forces she came to 2100 (2026-12-24)."""
    lady = "D.D. Warrior Lady"
    s = Scene(mine=[f"{lady}/set", "Elemental HERO Wildheart"], up=["The A. Forces"], theirs=["Luster Dragon/set"])
    before = GAME.board(DuelGame(s.d), SEATS[0])["cards"]
    assert "turned_up" not in before["their Luster Dragon"]
    s.do("flip", lady)
    assert before[lady]["turned_up"] == GAME.board(DuelGame(s.d), SEATS[0])["cards"][lady]["atk"] > CARDS[lady].atk


def test_what_still_lies_face_down_is_seen_when_the_match_is_over():
    s = Scene(mine=["Blue-Eyes White Dragon"], theirs=["Sangan", "Spirit Reaper/set"], their_backs=["Mirror Force"], their_hand=["Kuriboh"], life=(8000, 100))
    lie = ["their Spirit Reaper", "their Mirror Force"]
    game = DuelGame(s.d)
    names = lambda board: [board["cards"][c]["name"] for c in lie]
    assert names(GAME.board(game, SEATS[0])) == ["Face-down monster", "Face-down card"]
    end = GAME.at_end(game, SEATS[0])
    assert names(end) == ["Spirit Reaper", "Mirror Force"] and all(end["cards"][c]["down"] for c in lie)
    assert end["foe"]["hand"] == [] and names(GAME.board(game, SEATS[0])) == ["Face-down monster", "Face-down card"]


def test_mobius_is_told_with_all_he_takes_before_they_go():
    """They freeze and break on the page, and that goes by who took aim last (`causeOf` in beat.ts)."""
    ice, two = "Mobius the Frost Monarch", ["their Pot of Greed", "their Trade-In"]
    s = Scene(mine=["Sangan"], hand=[ice], their_backs=["Pot of Greed", "Trade-In", "Mirror Force"]).do("summon", ice, "Sangan")
    while s.d.ask.about[0] != ice:
        s.let()
    s.pick(two[0])
    before, s.d.log = deepcopy(s.d), []
    s.pick(two[1])
    beats = GAME.beats(SimpleNamespace(duel=before), SimpleNamespace(duel=s.d), None, SEATS[0])
    assert beats[0] == {"what": "aim", "who": "you", "card": ice, "targets": two}
    assert [b.get("card") for b in beats if b["what"] == "destroy"] == two


def test_life_that_a_card_takes_or_gives_flies_there_first_and_what_an_attack_takes_does_not():
    """Critic, 2026-12-24: in the deck called Burn the number under a life changed, and nothing had struck it."""
    def lives(s: Scene, *moves: tuple) -> list[tuple]:
        out = []
        for verb, card, *picks in moves:
            before, s.d.log = deepcopy(s.d), []
            s.do(verb, card, *picks)
            out += [(b["what"], b["card"], b["who"], b["n"], *(k for k in ("both", "good") if b.get(k)))
                    for b in GAME.beats(SimpleNamespace(duel=before), SimpleNamespace(duel=s.d), None, SEATS[0]) if b["what"] in ("burn", "hurt", "heal")]
        return out

    poison = "Poison of the Old Man"
    assert lives(Scene(hand=[poison]), ("play", poison, "hurt")) == [("burn", poison, "foe", 800), ("hurt", poison, "foe", 800)]
    assert lives(Scene(hand=[poison]), ("play", poison, "heal")) == [("burn", poison, "you", 1200, "good"), ("heal", poison, "you", 1200)]
    assert lives(Scene(mine=["Cannon Soldier"]), ("use", "Cannon Soldier", "Cannon Soldier"))[0] == ("burn", "Cannon Soldier", "foe", 500)
    assert lives(Scene(theirs=["Solar Flare Dragon"], first=1), ("end", ""))[:2] == [("burn", "their Solar Flare Dragon", "you", 500), ("hurt", "their Solar Flare Dragon", "you", 500)]
    ring = "Ring of Destruction"
    assert lives(Scene(theirs=["Luster Dragon"], backs=[ring]), ("play", ring, "their Luster Dragon")) == [
        ("burn", ring, "you", 1900, "both"), ("hurt", ring, "you", 1900), ("hurt", ring, "foe", 1900)], "one ring bursts, and both are in it"
    s = Scene(mine=["Luster Dragon"], their_backs=["Magic Cylinder"])
    assert lives(s, ("attack", "Luster Dragon"), ("answer", "their Magic Cylinder")) == [("burn", "their Magic Cylinder", "you", 1900), ("hurt", "their Magic Cylinder", "you", 1900)]

    assert lives(Scene(mine=["Luster Dragon"]), ("attack", "Luster Dragon")) == [("hurt", "Luster Dragon", "foe", 1900)], "an attack has its own blow"
    assert [what for what, *_ in lives(Scene(mine=["Luster Dragon"], theirs=["Sangan"]), ("attack", "Luster Dragon", "their Sangan"))] == ["hurt"]
    s = Scene(mine=["Luster Dragon"], theirs=["Stealth Bird/set"], life=(8000, 8000))
    assert [what for what, *_ in lives(s, ("attack", "Luster Dragon", "their Stealth Bird"))] == ["burn", "hurt"], "it was turned up by an attack, and what it does is its own"

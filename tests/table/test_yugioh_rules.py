"""The rules as the wiki tells them (`src/wiki/yugioh.py`), each played on the core. Every section of its manual names its test here."""
from __future__ import annotations

import json
import re

from src.ai.yugioh.bot import DUD, HARD, REGULAR
from src.cards.yugioh.core_decks import CARDS, DECKS
from src.engine import yugioh_core as Y
from src.engine.yugioh_strike import strike
from src.wiki import yugioh as wiki
from src.wiki.checks import proof_faults
from tests.client import client_source
from tests.yugioh_scene import Scene

COST = Y.GUESS_COST


def seen(s: Scene, card: str) -> tuple:
    return s.d.spell(card).seen


def test_a_face_down_card_answers_as_the_wiki_tells_it():
    s = Scene(mine=["Luster Dragon"], hand=["Mirror Force"], theirs=["Sangan"])
    s.do("set", "Mirror Force")
    assert not s.moves("play", "Mirror Force"), "it only answers"
    s.do("end").do("attack", "their Sangan", "Luster Dragon")
    assert s.asked == (0, "respond") and s.can("answer", "Mirror Force")
    s.let()
    assert s.at("Mirror Force") == "field" and seen(s, "Mirror Force") == (("attack", CARDS["Sangan"].atk),)

    # Each of the things that make it ask.
    s = Scene(their_hand=["Sangan"], backs=["Torrential Tribute"], first=1).do("summon", "their Sangan")
    assert s.asked == (0, "respond"), "a summon"
    s = Scene(their_hand=["Pot of Greed"], backs=["Solemn Judgment"], first=1).do("play", "their Pot of Greed")
    assert s.asked == (0, "respond"), "a card that is played"
    s = Scene(theirs=["Sangan"], backs=["Just Desserts"], first=1).do("end")
    assert s.asked == (0, "respond"), "the end of a turn"
    s = Scene(their_hand=["Mystical Space Typhoon"], backs=["Ring of Destruction"], mine=["Sangan"], first=1)
    s.do("play", "their Mystical Space Typhoon", "Ring of Destruction")
    assert s.asked == (0, "respond"), "it is about to be hit"

    # What lies there is marked, whether it could have answered or not.
    s = Scene(mine=["Sangan"], theirs=["Luster Dragon"], backs=["Trade-In", "Mirror Force"], first=1).do("attack", "their Luster Dragon", "Sangan").let()
    assert seen(s, "Trade-In") == seen(s, "Mirror Force") != ()
    for against_a_bot in (True, False):  # only a person who waits could learn something from it
        s = Scene(mine=["Sangan"], theirs=["Luster Dragon"], backs=["Trade-In"], deck=["Mirror Force"], first=1, plain=False)
        s.d.silent = frozenset({0} if against_a_bot else ())
        s.do("attack", "their Luster Dragon", "Sangan")
        assert (s.asked == (0, "respond")) is not against_a_bot
        assert against_a_bot or [m[0] for m in s.moves()] == ["pass"]

    # On your own turn.
    s = Scene(hand=["Pot of Greed", "Mystical Space Typhoon", "Ring of Destruction"], theirs=["Sangan"], their_backs=["Trade-In"])
    for card in ("Pot of Greed", "Mystical Space Typhoon", "Ring of Destruction"):
        s.do("set", card)
    assert s.moves("play", "Pot of Greed") and not s.moves("play", "Mystical Space Typhoon") and not s.moves("play", "Ring of Destruction")
    s.do("end").do("end").let()
    assert s.moves("play", "Mystical Space Typhoon") and s.moves("play", "Ring of Destruction")

    # From the hand.
    s = Scene(hand=["Kuriboh"], theirs=["Luster Dragon"], first=1).do("attack", "their Luster Dragon")
    s.do("answer", "Kuriboh")
    assert s.life == (Y.START_LP, Y.START_LP) and s.at("Kuriboh") == "grave"
    s = Scene(hand=["Pot of Greed", "Chain Strike"], their_backs=["Solemn Judgment"]).do("play", "Pot of Greed").do("answer", "their Solemn Judgment")
    assert s.can("answer", "Chain Strike"), "a Quick spell, on your own turn"


def test_only_hard_fears_a_face_down_card():
    """Regular takes it for a card that answers nothing; Hard deals it anew from what may lie there. Neither is told which it is."""
    assert REGULAR.unwary and not HARD.unwary and not Y.CARDS[DUD].answers


def test_a_guess_as_the_wiki_tells_it():
    def watched(*backs: str, **more) -> Scene:
        s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Sangan", "Marshmallon/set"], their_backs=backs, **more)
        s.do("attack", "Luster Dragon", "their Sangan")
        return s.let() if s.asked == (1, "respond") else s

    s = watched("Mirror Force")
    assert not s.moves("guess", "their Marshmallon"), "a monster is no card to guess at"
    s.do("guess", "their Mirror Force", "attack")
    assert s.at("their Mirror Force") == "grave" and s.life[0] == Y.START_LP
    assert s.asked == (0, "main") and s.can("attack", "Spear Dragon"), "nobody answers it, and the battle goes on"

    s = watched("Mirror Force").do("guess", "their Mirror Force", "neither")
    assert s.at("their Mirror Force") == "their field" and s.life[0] == Y.START_LP - COST
    assert "their Mirror Force" not in s.d.known and (Y.NOT, "neither") in seen(s, "their Mirror Force")
    assert not s.moves("guess"), "once a turn"
    s.do("end")
    assert not s.moves("guess"), "on your own turn"
    s.do("end")
    assert s.moves("guess")

    for said in ("attack", "summon"):
        assert watched("Ring of Destruction").do("guess", "their Ring of Destruction", said).at("their Ring of Destruction") == "grave"
    for card in ("Trade-In", "Just Desserts"):
        assert watched(card, "Mirror Force").do("guess", f"their {card}", "neither").at(f"their {card}") == "grave"
    s = watched("Mirror Force", life=(COST, Y.START_LP)).do("guess", "their Mirror Force", "summon")
    assert s.d.over[0] == 1

    s = Scene(hand=["Sangan"], their_backs=["Trade-In", "Torrential Tribute"])
    assert not s.moves("guess"), "nothing has passed yet"
    s.do("summon", "Sangan").let()
    assert s.moves("guess", "their Trade-In") and s.moves("guess", "their Torrential Tribute"), "a summon it let pass will do"


def test_a_turn_as_the_wiki_tells_it():
    d = Y.new_duel(((DECKS["warrior"].main, ()), (DECKS["goat"].main, ())), 3)
    assert len(d.hand[d.active]) == Y.START_HAND and not [m for m in Y.moves(d) if m[0] == "attack"]
    first = d.active
    Y.take(d, ("end", "", ()))
    while d.ask.kind != "main":
        Y.take(d, Y.moves(d)[-1])
    assert d.active != first and len(d.hand[d.active]) == Y.START_HAND + 1

    s = Scene(mine=["Luster Dragon", "Spear Dragon", "Mataza the Zapper"], theirs=["Sangan", "Kuriboh", "Marshmallon"], hand=["Mystical Space Typhoon", "Pot of Greed", "Trade-In"],
              backs=["Ring of Destruction"], their_backs=["Mirror Force"])
    s.do("attack", "Luster Dragon", "their Sangan").let()
    s.do("play", "Mystical Space Typhoon", "their Mirror Force")
    while s.asked[1] != "main":
        s.let() if s.asked[1] == "respond" else s.pick(*s.moves("pick")[0][2])
    s.do("play", "Ring of Destruction", "their Kuriboh")
    assert s.moves("attack"), "Quick spells and traps go on"
    s.do("set", "Trade-In")
    assert not s.moves("attack") and s.moves("play", "Pot of Greed"), "anything else closes the battle, and the turn goes on"

    s = Scene(mine=["Luster Dragon", "Spear Dragon"], hand=["Sangan"]).do("attack", "Luster Dragon")
    assert s.moves("attack", "Spear Dragon") and not s.do("summon", "Sangan").moves("attack"), "a summon after an attack ends the others too"

    s = Scene(hand=["Pot of Greed"] * (Y.HAND_LIMIT + 2)).do("end")
    assert s.asked == (0, "choice")
    s.pick("Pot of Greed").pick("Pot of Greed 2")
    assert s.held() == Y.HAND_LIMIT and s.d.active == 1


def test_monsters_as_the_wiki_tells_it():
    s = Scene(hand=["Sangan", "Luster Dragon"]).do("summon", "Sangan")
    assert s.stands("Sangan") == Y.ATK and not s.moves("summon") and not s.moves("set", "Luster Dragon")
    assert not s.moves("turn", "Sangan"), "not in the turn it came"
    s.do("end").do("end").do("turn", "Sangan")
    assert s.stands("Sangan") == Y.DEF and not s.moves("turn", "Sangan"), "once a turn"
    s = Scene(mine=["Luster Dragon"], theirs=["Sangan"]).do("attack", "Luster Dragon", "their Sangan")
    while s.asked[1] == "choice":
        s.pick(*s.moves("pick")[0][2])
    assert not s.moves("turn", "Luster Dragon"), "not after it attacked"

    for level, tributes in ((4, 0), (5, 1), (6, 1), (7, 2), (12, 2)):
        assert Y.tributes(Y.Card("", Y.MONSTER, level=level)) == tributes
    s = Scene(hand=["Mobius the Frost Monarch", "Blue-Eyes White Dragon"], mine=["Sangan/set", "Kuriboh", "Marshmallon", "Spear Dragon", "Mataza the Zapper"])
    assert len(s.d.field[0]) == Y.SLOTS == len(s.d.mons(0))
    assert s.can("summon", "Mobius the Frost Monarch", "Sangan"), "a full row, and a face-down Tribute"
    assert {len(m[2]) for m in s.moves("summon", "Blue-Eyes White Dragon")} == {2}
    s.do("summon", "Mobius the Frost Monarch", "Sangan")
    assert s.at("Sangan") == "grave" and s.at("Mobius the Frost Monarch") == "field"

    s = Scene(hand=["Marauding Captain", "Command Knight"]).do("summon", "Marauding Captain")
    s.pick("Command Knight")
    assert s.at("Command Knight") == "field", "one more, by a card"
    s = Scene(mine=["Kaibaman"], hand=["Blue-Eyes White Dragon", "Sangan"]).do("use", "Kaibaman")
    assert s.moves("summon", "Sangan"), "and it is not the one of the turn"

    s = Scene(hand=["Dekoichi the Battlechanted Locomotive"]).do("set", "Dekoichi the Battlechanted Locomotive")
    assert s.stands("Dekoichi the Battlechanted Locomotive") == Y.SET and not s.moves("flip")
    s.do("end").do("end")
    held = s.held()
    s.do("flip", "Dekoichi the Battlechanted Locomotive")
    assert s.stands("Dekoichi the Battlechanted Locomotive") == Y.ATK and s.held() == held + 1
    s = Scene(mine=["Blue-Eyes White Dragon"], theirs=["Dekoichi the Battlechanted Locomotive/set"])
    s.do("attack", "Blue-Eyes White Dragon", "their Dekoichi the Battlechanted Locomotive")
    assert s.at("their Dekoichi the Battlechanted Locomotive") == "grave" and s.held(1) == 1, "it fell, and its Flip happened"
    s = Scene(mine=["Sangan"], theirs=["Marshmallon/set"]).do("attack", "Sangan", "their Marshmallon")
    assert s.stands("their Marshmallon") == Y.DEF

    s = Scene(mine=["Sangan"], theirs=["Luster Dragon"], hand=["Snatch Steal", "Smashing Ground"]).do("play", "Snatch Steal", "their Luster Dragon")
    assert s.d.side("their Luster Dragon") == 0
    Y.destroy(s.d, ["their Luster Dragon"])
    assert s.at("their Luster Dragon") == "grave"


def test_an_attack_as_the_wiki_tells_it():
    def fight(mine: str, theirs: str, **more) -> Scene:
        s = Scene(mine=[mine], theirs=[theirs], **more).do("attack", mine.partition("/")[0], f"their {theirs.partition('/')[0]}")
        while s.asked[1] == "choice":
            s.pick(*s.moves("pick")[0][2])
        return s

    full, luster, spear = Y.START_LP, CARDS["Luster Dragon"], CARDS["Spear Dragon"]
    s = fight("Luster Dragon", "Kaibaman")
    assert s.at("their Kaibaman") == "grave" and s.life == (full, full - luster.atk + CARDS["Kaibaman"].atk)
    assert not s.moves("attack"), "once a turn"
    s = fight("Kaibaman", "Luster Dragon")
    assert s.at("Kaibaman") == "grave" and s.life == (full - luster.atk + CARDS["Kaibaman"].atk, full)
    s = fight("Luster Dragon", "Kaibaman/def")
    assert s.at("their Kaibaman") == "grave" and s.life == (full, full)
    s = fight("Kaibaman", "Luster Dragon/def")
    assert s.at("Kaibaman") == "field" and s.life == (full - luster.df + CARDS["Kaibaman"].atk, full)
    assert Scene(mine=["Luster Dragon"]).do("attack", "Luster Dragon").life == (full, full - luster.atk)
    assert not Scene(mine=["Luster Dragon/def"]).moves("attack")
    assert {m[2] for m in Scene(mine=["Luster Dragon"], theirs=["Kuriboh"]).moves("attack")} == {("their Kuriboh",)}, "a monster is in the way of their life"

    s = fight("Luster Dragon", "Spear Dragon")
    assert luster.atk == spear.atk and s.at("Luster Dragon") == s.at("their Spear Dragon") == "grave" and s.life == (full, full)
    s = Scene(mine=["Luster Dragon"], theirs=["Kaibaman/def"])
    s.d.mon("Luster Dragon").plus = CARDS["Kaibaman"].df - luster.atk
    s.do("attack", "Luster Dragon", "their Kaibaman")
    assert s.at("their Kaibaman") == "their field" and s.at("Luster Dragon") == "field" and s.life == (full, full)

    s = Scene(mine=["Luster Dragon"], theirs=["Sangan", "Kuriboh"], their_backs=["Ring of Destruction", "Book of Moon"])
    s.do("attack", "Luster Dragon", "their Sangan").do("answer", "their Ring of Destruction", "their Sangan")
    while s.asked[1] == "choice" or s.asked == (1, "respond"):
        s.let() if s.asked[1] == "respond" else s.pick(*s.moves("pick")[0][2])
    assert s.can("attack", "Luster Dragon", "their Kuriboh"), "its target was gone"
    s = Scene(mine=["Luster Dragon"], theirs=["Sangan"], their_backs=["Enemy Controller"]).do("attack", "Luster Dragon", "their Sangan")
    s.do("answer", "their Enemy Controller", "Luster Dragon")
    assert s.stands("Luster Dragon") == Y.DEF and s.at("their Sangan") == "their field" and not s.moves("attack")
    s = Scene(mine=["Luster Dragon"], theirs=["Kaibaman/set"])
    assert s.can("attack", "Luster Dragon", "their Kaibaman")

    s = Scene(theirs=["Luster Dragon"], hand=["Brain Control"], first=1).do("attack", "their Luster Dragon").do("end")
    s.do("play", "Brain Control", "their Luster Dragon")
    assert strike(s.d, 0, 0) == luster.atk
    before = s.life[1]
    assert s.do("attack", "their Luster Dragon").life[1] == before - luster.atk


def test_spells_and_traps_as_the_wiki_tells_it():
    s = Scene(hand=["Pot of Greed", "Mirror Force"])
    assert s.moves("play", "Pot of Greed") and s.moves("set", "Pot of Greed") and s.moves("set", "Mirror Force") and not s.moves("play", "Mirror Force")
    assert s.do("play", "Pot of Greed").at("Pot of Greed") == "grave"
    s = Scene(hand=["Pot of Greed"], backs=["Trade-In"] * Y.SLOTS)
    assert not s.moves("play", "Pot of Greed") and not s.moves("set", "Pot of Greed")

    s = Scene(mine=["Command Knight"], hand=["The A. Forces", "Axe of Despair"])
    was = s.atk("Command Knight")
    s.do("play", "The A. Forces").do("play", "Axe of Despair", "Command Knight")
    assert s.at("The A. Forces") == s.at("Axe of Despair") == "field" and s.atk("Command Knight") > was + 1000
    Y.destroy(s.d, ["The A. Forces"])
    assert s.atk("Command Knight") == was + 1000
    Y.turn_down(s.d, s.d.mon("Command Knight"))
    assert s.at("Axe of Despair") == "grave"
    s = Scene(mine=["Command Knight"], hand=["Axe of Despair"]).do("play", "Axe of Despair", "Command Knight")
    Y.destroy(s.d, ["Command Knight"])
    assert s.at("Axe of Despair") == "grave"

    s = Scene(hand=["Premature Burial", "Snatch Steal"], grave=["Luster Dragon"], theirs=["Spear Dragon"])
    s.do("play", "Premature Burial", "Luster Dragon").do("play", "Snatch Steal", "their Spear Dragon")
    assert s.d.side("Luster Dragon") == s.d.side("their Spear Dragon") == 0
    Y.destroy(s.d, ["Premature Burial", "Snatch Steal"])
    Y.run(s.d)
    assert s.at("Luster Dragon") == "grave" and s.d.side("their Spear Dragon") == 1


def test_an_answer_to_an_answer_as_the_wiki_tells_it():
    # The typhoon hits a card that would have gone anyway: it works all the same. The last answer works first.
    s = Scene(mine=["Luster Dragon"], theirs=["Kaibaman"], hand=["Chain Strike"], their_backs=["Sakuretsu Armor"])
    s.do("attack", "Luster Dragon", "their Kaibaman")
    s.do(*s.moves("answer")[0][:2], *s.moves("answer")[0][2])
    assert s.asked == (0, "respond")
    s.do("answer", "Chain Strike")
    assert s.life[1] < Y.START_LP and s.at("Luster Dragon") == "grave"

    s = Scene(mine=["Sangan"], theirs=["Luster Dragon"], hand=["Pot of Greed"], their_backs=["Mystical Space Typhoon"], backs=["The A. Forces"])
    s.do("play", "The A. Forces").do("answer", "their Mystical Space Typhoon", "The A. Forces")
    assert s.at("The A. Forces") == "grave" and s.atk("Sangan") == CARDS["Sangan"].atk

    s = Scene(hand=["Pot of Greed"], their_backs=["Solemn Judgment"]).do("play", "Pot of Greed").do("answer", "their Solemn Judgment")
    assert s.held() == 0 and s.at("Pot of Greed") == "grave", "undone"


def test_the_start_and_the_end_as_the_wiki_tells_it():
    d = Y.new_duel(tuple((DECKS[k].main, DECKS[k].extra) for k in ("dragon", "goat")), 1)
    assert d.lp == [Y.START_LP] * 2 and {len(x.main) for x in DECKS.values()} == {40}
    s = Scene(mine=["Luster Dragon"], life=(100, 100), backs=["Ring of Destruction"])
    s.do("play", "Ring of Destruction", "Luster Dragon")
    assert s.d.over == (None, "life")
    s = Scene()
    s.d.deck[1] = []
    assert s.do("end").d.over[0] == 0
    s = Scene(hand=["Poison of the Old Man"])
    s.do("play", "Poison of the Old Man", *s.moves("play")[0][2])
    assert max(s.life) > Y.START_LP or min(s.life) < Y.START_LP


def test_the_words_as_the_wiki_tells_them():
    s = Scene(mine=["Spear Dragon"], theirs=["Sangan/def"]).do("attack", "Spear Dragon", "their Sangan")
    assert s.life[1] == Y.START_LP - CARDS["Spear Dragon"].atk + CARDS["Sangan"].df
    s = Scene(hand=["Nobleman of Crossout"], theirs=["Kuriboh/set"]).do("play", "Nobleman of Crossout", "their Kuriboh")
    assert s.at("their Kuriboh") == "banished"
    s = Scene(hand=["Scapegoat"]).do("play", "Scapegoat")
    sheep = s.tokens(0, "Sheep Token")
    assert len(sheep) == 4
    Y.destroy(s.d, [sheep[0].id])
    assert s.at(sheep[0].id) == "nowhere"
    s = Scene(mine=["Kuriboh"], hand=["Metamorphosis"], extra=["Thousand-Eyes Restrict"])
    assert s.at("Thousand-Eyes Restrict") == "extra"
    s.do("play", "Metamorphosis", "Kuriboh", "Thousand-Eyes Restrict")
    assert s.at("Thousand-Eyes Restrict") == "field"
    s = Scene(hand=["Sangan"], their_backs=["Solemn Judgment"]).do("summon", "Sangan").do("answer", "their Solemn Judgment")
    assert s.at("Sangan") == "grave"
    s = Scene(mine=["Blizzard Dragon"], theirs=["Sangan"]).do("use", "Blizzard Dragon", "their Sangan").do("end")
    assert not s.can("attack", "their Sangan") and not s.can("turn", "their Sangan")
    assert s.do("end").do("end").can("attack", "their Sangan"), "until the end of its next turn"


def test_the_signs_as_the_wiki_tells_it():
    """Every sign that the page can draw is drawn and explained there, and what a card answers has the same words in both."""
    page = client_source("games/yugioh/signs.tsx")
    drawn = set(re.findall(r"^  (\w+): <", page, re.M))
    said = {moment: (sign, words) for moment, sign, words in re.findall(r"^  (\w+): \{ sign: '(\w+)', words: '([^']+)' \}", page, re.M)}
    assert {m: words for m, (_, words) in said.items()} == wiki.MOMENTS
    played = {m for deck in DECKS.values() for name in deck.main + deck.extra for m in CARDS[name].answers}
    unseen = {said[m][0] for m in said if m not in played} - {"spell"}  # that one also stands where a spell is let go
    told = " ".join(next(s for s in wiki.build().manual if s.id == "signs").paragraphs)
    names = {part for plate in re.findall(r"\{\w+:([^{}]+)\}", told) for part in plate.split(" ") if part.isalpha()}
    assert names - {"skull"} == drawn - unseen, "the skull is the frame's"
    assert all(f"{{plain:{said[m][0]}}}{said[m][1]}" in told for m in played)
    over = {c.name: [m for m in wiki.MOMENTS if m in c.answers] for c in wiki._served() if c.answers}
    assert json.loads(client_source("games/yugioh/answers.json")) == over, "the signs over a card's words in the wiki"


def test_the_wiki_shows_every_card_and_says_what_the_board_says():
    page = wiki.build()
    assert proof_faults(page) == []
    terms = client_source("games/yugioh/terms.json")
    assert {g.term: g.sentence for g in page.glossary} == json.loads(terms)
    assert set(wiki.MOMENTS) == {moment for c in CARDS.values() for moment in c.answers}

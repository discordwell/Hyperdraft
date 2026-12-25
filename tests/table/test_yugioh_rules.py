"""The rules of Yu-Gi-Oh! as its wiki tells them (22 December 2026: what the wiki says of a rule is so), each chapter of the manual played on the core.

`src/wiki/yugioh.py` names the test of each chapter here. What single cards do is in `test_yugioh_cards.py`.
"""
from __future__ import annotations

import json
import re

from src.cards.yugioh.core_decks import CARDS, DECKS
from src.engine import yugioh_core as Y
from src.wiki import yugioh as wiki
from tests.client import client_source
from tests.yugioh_scene import Scene

FULL, COST = Y.START_LP, Y.GUESS_COST
ME_ASKED = (0, "respond")


def quiet(s: Scene) -> Scene:
    """Whoever may answer lets it be, and what must be chosen is the first there is."""
    while s.asked is not None and s.asked[1] != "main":
        s.let() if s.asked[1] == "respond" else s.pick(*s.moves("pick")[0][2])
    return s


def test_a_face_down_card_answers_as_the_wiki_tells_it():
    s = Scene(mine=["Luster Dragon"], hand=["Mirror Force"], theirs=["Sangan"]).do("set", "Mirror Force")
    assert not s.moves("play", "Mirror Force"), "it only answers"
    s.do("end").do("attack", "their Sangan", "Luster Dragon")
    assert s.asked == ME_ASKED and s.can("answer", "Mirror Force")
    assert s.let().at("Mirror Force") == "field" and s.d.spell("Mirror Force").seen, "what it let pass is written on it"

    for lies, move, scene in (("Torrential Tribute", ("summon", "their Sangan"), dict(their_hand=["Sangan"])), ("Solemn Judgment", ("play", "their Pot of Greed"), dict(their_hand=["Pot of Greed"])),
                              ("Just Desserts", ("end",), dict(theirs=["Sangan"])),
                              ("Ring of Destruction", ("play", "their Mystical Space Typhoon", "Ring of Destruction"), dict(their_hand=["Mystical Space Typhoon"], mine=["Sangan"]))):
        assert Scene(backs=[lies], first=1, **scene).do(*move).asked == ME_ASKED, move

    attacked = dict(mine=["Sangan"], theirs=["Luster Dragon"], first=1)
    s = Scene(backs=["Trade-In", "Mirror Force"], **attacked).do("attack", "their Luster Dragon", "Sangan").let()
    assert s.d.spell("Trade-In").seen == s.d.spell("Mirror Force").seen != (), "marked, whether it could have answered or not"
    for against_a_bot in (True, False):  # only a person who waits could learn something from it
        s = Scene(backs=["Trade-In"], deck=["Mirror Force"], plain=False, **attacked)
        s.d.silent = frozenset({0} if against_a_bot else ())
        assert (s.do("attack", "their Luster Dragon", "Sangan").asked == ME_ASKED) is not against_a_bot

    s = Scene(hand=["Pot of Greed", "Mystical Space Typhoon", "Ring of Destruction"], theirs=["Sangan"], their_backs=["Trade-In"])
    for card in ("Pot of Greed", "Mystical Space Typhoon", "Ring of Destruction"):
        s.do("set", card)
    assert [bool(s.moves("play", card)) for card in ("Pot of Greed", "Mystical Space Typhoon", "Ring of Destruction")] == [True, False, False]
    quiet(s.do("end").do("end"))
    assert s.moves("play", "Mystical Space Typhoon") and s.moves("play", "Ring of Destruction"), "from the turn after"


def test_a_guess_as_the_wiki_tells_it():
    def watched(*backs: str, **more) -> Scene:
        s = Scene(mine=["Luster Dragon", "Spear Dragon"], theirs=["Sangan", "Marshmallon/set"], their_backs=backs, **more)
        assert not s.moves("guess"), "nothing has passed yet"
        return quiet(s.do("attack", "Luster Dragon", "their Sangan"))
    trap = "their Mirror Force"
    s = watched("Mirror Force")
    assert not s.moves("guess", "their Marshmallon"), "a monster is no card to guess at"
    s.do("guess", trap, "attack")
    assert s.at(trap) == "grave" and s.life[0] == FULL and s.asked == (0, "main") and s.can("attack", "Spear Dragon"), "the battle goes on"

    s = watched("Mirror Force").do("guess", trap, "neither")
    assert s.at(trap) == "their field" and s.life[0] == FULL - COST and trap not in s.d.known
    assert not s.moves("guess") and not s.do("end").moves("guess"), "once a turn, on your own"
    assert {m[2][0] for m in s.do("end").moves("guess", trap)} == {"attack", "summon"}, "what is known now is not asked"

    for said in ("attack", "summon"):
        assert watched("Ring of Destruction").do("guess", "their Ring of Destruction", said).at("their Ring of Destruction") == "grave", "it answers both"
    assert watched("Trade-In", "Mirror Force").do("guess", "their Trade-In", "neither").at("their Trade-In") == "grave"
    assert watched("Mirror Force", life=(COST, FULL)).do("guess", trap, "summon").d.over[0] == 1
    assert Scene(hand=["Sangan"], their_backs=["Torrential Tribute"]).do("summon", "Sangan").let().moves("guess"), "a summon it let pass will do"


def test_a_turn_as_the_wiki_tells_it():
    d = Y.new_duel(((DECKS["warrior"].main, ()), (DECKS["goat"].main, ())), 3)
    first = d.active
    assert len(d.hand[first]) == Y.START_HAND and not [m for m in Y.moves(d) if m[0] == "attack"]
    Y.take(d, ("end", "", ()))
    while d.ask.kind != "main":
        Y.take(d, Y.moves(d)[-1])
    assert d.active != first and len(d.hand[d.active]) == Y.START_HAND + 1

    s = Scene(mine=["Luster Dragon", "Spear Dragon", "Mataza the Zapper"], theirs=["Sangan", "Kuriboh"], hand=["Mystical Space Typhoon", "Pot of Greed", "Trade-In"], their_backs=["Waboku"])
    quiet(s.do("attack", "Luster Dragon", "their Sangan"))
    assert quiet(s.do("play", "Mystical Space Typhoon", "their Waboku")).moves("attack"), "a Quick spell goes on"
    s.do("set", "Trade-In")
    assert not s.moves("attack") and s.moves("play", "Pot of Greed"), "anything else closes the battle, and the turn goes on"
    s = Scene(mine=["Luster Dragon", "Spear Dragon"], hand=["Sangan"]).do("attack", "Luster Dragon")
    assert s.moves("attack", "Spear Dragon") and not s.do("summon", "Sangan").moves("attack")

    s = Scene(hand=["Pot of Greed"] * (Y.HAND_LIMIT + 1)).do("end")
    assert s.asked == (0, "choice") and s.pick("Pot of Greed").held() == Y.HAND_LIMIT and s.d.active == 1


def test_monsters_as_the_wiki_tells_it():
    s = Scene(hand=["Sangan", "Luster Dragon"]).do("summon", "Sangan")
    assert not s.moves("summon") and not s.moves("set", "Luster Dragon") and not s.moves("turn", "Sangan"), "one a turn, and it stays as it came"
    s.do("end").do("end").do("turn", "Sangan")
    assert s.stands("Sangan") == Y.DEF and not s.moves("turn", "Sangan"), "once a turn"
    assert not quiet(Scene(mine=["Luster Dragon"], theirs=["Kuriboh"]).do("attack", "Luster Dragon", "their Kuriboh")).moves("turn", "Luster Dragon"), "not after it attacked"

    s = Scene(hand=["Mobius the Frost Monarch", "Blue-Eyes White Dragon"], mine=["Sangan/set", "Kuriboh", "Marshmallon", "Spear Dragon", "Mataza the Zapper"])
    assert s.can("summon", "Mobius the Frost Monarch", "Sangan"), "in a full row, and for one that lies face-down"
    assert {len(m[2]) for m in s.moves("summon", "Blue-Eyes White Dragon")} == {2}
    assert s.do("summon", "Mobius the Frost Monarch", "Sangan").at("Sangan") == "grave"

    s = Scene(mine=["Kaibaman"], hand=["Blue-Eyes White Dragon", "Sangan"]).do("use", "Kaibaman")
    assert s.moves("summon", "Sangan"), "who comes by a card is not the one of the turn"

    fast = "Dekoichi the Battlechanted Locomotive"
    s = Scene(hand=[fast]).do("set", fast)
    assert s.stands(fast) == Y.SET and not s.moves("flip")
    held = s.do("end").do("end").held()
    assert s.do("flip", fast).stands(fast) == Y.ATK and s.held() == held + 1
    s = Scene(mine=["Blue-Eyes White Dragon"], theirs=[f"{fast}/set"]).do("attack", "Blue-Eyes White Dragon", f"their {fast}")
    assert s.at(f"their {fast}") == "grave" and s.held(1) == 1, "it fell, and its Flip happened"
    s = Scene(mine=["Sangan"], theirs=["Luster Dragon"], hand=["Snatch Steal", "Dark Hole"]).do("play", "Snatch Steal", "their Luster Dragon").do("play", "Dark Hole")
    assert s.at("their Luster Dragon") == "grave", "a monster goes to its owner's graveyard"


def test_an_attack_as_the_wiki_tells_it():
    def fight(mine: str, theirs: str, **more) -> Scene:
        return quiet(Scene(mine=[mine], theirs=[theirs], **more).do("attack", mine, f"their {theirs.partition('/')[0]}"))
    strong, weak = CARDS["Luster Dragon"], CARDS["Kaibaman"]
    s = fight("Luster Dragon", "Kaibaman")
    assert s.at("their Kaibaman") == "grave" and s.life == (FULL, FULL - strong.atk + weak.atk) and not s.moves("attack"), "once a turn"
    s = fight("Kaibaman", "Luster Dragon")
    assert s.at("Kaibaman") == "grave" and s.life == (FULL - strong.atk + weak.atk, FULL)
    s = fight("Luster Dragon", "Kaibaman/def")
    assert s.at("their Kaibaman") == "grave" and s.life == (FULL, FULL)
    s = fight("Kaibaman", "Luster Dragon/def")
    assert s.at("Kaibaman") == "field" and s.life == (FULL - strong.df + weak.atk, FULL)
    s = fight("Luster Dragon", "Spear Dragon")
    assert s.at("Luster Dragon") == s.at("their Spear Dragon") == "grave" and s.life == (FULL, FULL), "as strong as each other"
    assert Scene(mine=["Luster Dragon"]).do("attack", "Luster Dragon").life == (FULL, FULL - strong.atk)
    assert not Scene(mine=["Luster Dragon/def"]).moves("attack")
    assert {m[2] for m in Scene(mine=["Luster Dragon"], theirs=["Kuriboh/set"]).moves("attack")} == {("their Kuriboh",)}, "a monster is in the way of their life"

    s = Scene(mine=["Luster Dragon"], theirs=["Sangan", "Kuriboh"], their_backs=["Ring of Destruction"]).do("attack", "Luster Dragon", "their Sangan")
    assert quiet(s.do("answer", "their Ring of Destruction", "their Sangan")).can("attack", "Luster Dragon", "their Kuriboh"), "its target was gone"
    s = Scene(mine=["Luster Dragon"], theirs=["Sangan"], their_backs=["Enemy Controller"]).do("attack", "Luster Dragon", "their Sangan").do("answer", "their Enemy Controller", "Luster Dragon")
    assert s.at("their Sangan") == "their field" and not s.moves("attack"), "it was turned to defence"
    s = Scene(theirs=["Luster Dragon"], hand=["Brain Control"], first=1).do("attack", "their Luster Dragon").do("end").do("play", "Brain Control", "their Luster Dragon")
    assert s.can("attack", "their Luster Dragon"), "it struck for its owner, and may strike for whoever takes it"


def test_spells_and_traps_as_the_wiki_tells_it():
    s = Scene(hand=["Pot of Greed", "Mirror Force"])
    assert s.moves("set", "Pot of Greed") and s.moves("set", "Mirror Force") and not s.moves("play", "Mirror Force")
    assert s.do("play", "Pot of Greed").at("Pot of Greed") == "grave"
    s = Scene(hand=["Pot of Greed"], backs=["Trade-In"] * Y.SLOTS)
    assert not s.moves("play", "Pot of Greed") and not s.moves("set", "Pot of Greed"), "the row is full"

    knight, axe = "Command Knight", "Axe of Despair"
    s = Scene(mine=[knight], hand=["The A. Forces", axe], their_hand=["Mystical Space Typhoon"])
    was = s.atk(knight)
    assert s.do("play", "The A. Forces").do("play", axe, knight).at("The A. Forces") == "field" and s.atk(knight) > was
    more = s.atk(knight)
    assert was < s.do("end").do("play", "their Mystical Space Typhoon", "The A. Forces").atk(knight) < more, "what it did goes with it"
    for away in ("Dark Hole", "Book of Moon"):
        s = Scene(mine=[knight], hand=[axe, away]).do("play", axe, knight).do("play", away, *([knight] if away == "Book of Moon" else []))
        assert s.at(axe) == "grave", away


def test_an_answer_to_an_answer_as_the_wiki_tells_it():
    s = Scene(mine=["Luster Dragon"], theirs=["Kaibaman"], hand=["Chain Strike"], their_backs=["Sakuretsu Armor"]).do("attack", "Luster Dragon", "their Kaibaman")
    assert s.do("answer", "their Sakuretsu Armor").asked == ME_ASKED
    assert s.do("answer", "Chain Strike").life[1] < FULL and s.at("Luster Dragon") == "grave", "both work"
    s = Scene(mine=["Exiled Force"], hand=["The A. Forces"], their_backs=["Mystical Space Typhoon"]).do("play", "The A. Forces").do("answer", "their Mystical Space Typhoon", "The A. Forces")
    assert s.at("The A. Forces") == "grave" and s.atk("Exiled Force") == CARDS["Exiled Force"].atk, "the last one works first"
    s = Scene(hand=["Pot of Greed"], their_backs=["Solemn Judgment"]).do("play", "Pot of Greed").do("answer", "their Solemn Judgment")
    assert s.held() == 0 and s.at("Pot of Greed") == "grave", "undone"


def test_the_start_and_the_end_as_the_wiki_tells_it():
    s = Scene(mine=["Luster Dragon"], life=(100, 100), backs=["Ring of Destruction"]).do("play", "Ring of Destruction", "Luster Dragon")
    assert s.d.over == (None, "life"), "both at once: nobody wins"
    s = Scene()
    s.d.deck[1] = []
    assert s.do("end").d.over[0] == 0, "whoever cannot draw has lost"


def test_the_words_as_the_wiki_tells_them():
    s = Scene(mine=["Spear Dragon"], theirs=["Sangan/def"]).do("attack", "Spear Dragon", "their Sangan")
    assert s.life[1] == FULL - CARDS["Spear Dragon"].atk + CARDS["Sangan"].df, "pierces defence"
    s = Scene(hand=["Scapegoat", "Dark Hole"]).do("play", "Scapegoat")
    sheep, *_ = s.tokens(0, "Sheep Token")
    assert s.do("play", "Dark Hole").at(sheep.id) == "nowhere", "a token goes to no pile"


def test_the_signs_as_the_wiki_tells_it():
    """23: every sign that the page can draw is told in the wiki, and what a card answers, or a word means, has the same words in both."""
    page, book = client_source("games/yugioh/signs.tsx"), wiki.build()
    said = {moment: (sign, words) for moment, sign, words in re.findall(r"^  (\w+): \{ sign: '(\w+)', words: '([^']+)' \}", page, re.M)}
    assert {m: words for m, (_, words) in said.items()} == wiki.MOMENTS
    answered = {m for deck in DECKS.values() for name in (*deck.main, *deck.extra) for m in CARDS[name].answers}
    drawn = {*re.findall(r"^  (\w+): <", page, re.M)} - ({said[m][0] for m in said if m not in answered} - {"spell"})
    told = " ".join(next(s for s in book.manual if s.id == "signs").paragraphs)
    assert drawn <= {part for plate in re.findall(r"\{\w+:([^{}]+)\}", told) for part in plate.split(" ")}
    assert {g.term: g.sentence for g in book.glossary} == json.loads(client_source("games/yugioh/terms.json"))

"""What the Yu-Gi-Oh! table owes a player: whom it asks and about what, what it shows and what it hides, and that its numbers come true.

Each test names the bug or the promise it stands for (the day is one of December 2026). The rules themselves are in `test_yugioh_rules.py`.
"""
from __future__ import annotations

import random
from copy import deepcopy
from types import SimpleNamespace

import pytest

from src.ai.core.fork import fork_for_seat
from src.ai.yugioh import sense
from src.ai.yugioh.port import HAND, PORT, SEATS, DuelGame
from src.cards.yugioh.core_decks import CARDS
from src.engine import yugioh_core as Y
from src.table.game import Setup
from src.table.games.yugioh import GAME
from src.table.match import Match
from tests.yugioh_scene import Scene

ME, FOE = SEATS
MOBIUS, STRATOS, GOLEM, VORTEX = "Mobius the Frost Monarch", "Elemental HERO Stratos", "Lava Golem", "Lightning Vortex"


def board(s: Scene, seat: str = ME) -> dict:
    return GAME.board(DuelGame(s.d), seat)


def person(s: Scene) -> Scene:
    """Somebody sits in seat 0, and the computer opposite."""
    s.d.silent = s.d.spared = frozenset((0,))
    return s


# ---- who is asked

# 22, the promise: the wait tells nobody what lies there. A card is asked about whenever its deck holds one that could answer.
def test_a_face_down_card_is_asked_about_whatever_it_is():
    def struck(lies: str, other: str) -> Scene:
        return Scene(mine=["Luster Dragon"], theirs=["Sangan"], their_backs=[lies], their_deck=[other], plain=False).do("attack", "Luster Dragon", "their Sangan")
    trap, dud = struck("Mirror Force", "Trade-In"), struck("Trade-In", "Mirror Force")
    assert trap.asked == dud.asked == (1, "respond") and trap.can("answer", "their Mirror Force") and not dud.can("answer")
    assert struck("Trade-In", "Pot of Greed").asked == (0, "main"), "nothing in that deck answers an attack"


# 24: with Chain Strike lying there every card one played oneself was followed by "Let it happen".
def test_a_person_is_not_asked_about_a_card_of_their_own_unless_it_wins_or_would_be_lost():
    def scene(**more) -> Scene:
        return person(Scene(**{"hand": ["Poison of the Old Man", "Pot of Greed", "Heavy Storm"], "backs": ["Chain Strike"], "plain": False, **more}))
    assert scene().do("play", "Poison of the Old Man", "hurt").asked == (0, "main")
    assert scene(life=(8000, 1600)).do("play", "Poison of the Old Man", "hurt").do("answer", "Chain Strike").d.over[0] == 0, "where that wins"
    assert scene().do("play", "Heavy Storm").can("answer", "Chain Strike"), "where it would be lost with the rest"
    s = scene(their_backs=["Solemn Judgment"]).do("play", "Pot of Greed").do("answer", "their Solemn Judgment")
    assert s.can("answer", "Chain Strike"), "what they do is asked about"


# 24: "Their turn ends: let it happen?" for a Typhoon that could only hit the Snatch Steal of its own side.
# 25: and turn after turn for the same Typhoon and the same two cards.
def test_the_end_of_their_turn_stops_only_for_something_new_to_answer():
    typhoon, trap = "Mystical Space Typhoon", "their Mirror Force"
    assert Scene(theirs=["Sangan"], backs=[typhoon], up=["Snatch Steal"], first=1).do("end").asked == (0, "main")

    def next_end(s: Scene) -> Scene:
        while s.d.active == 0:
            s.do("end") if s.asked == (0, "main") else s.let()
        return s.do("end")

    def scene(card: str) -> Scene:
        return person(Scene(backs=[card], their_backs=["Mirror Force"], their_hand=["Waboku", "Mountain"], first=1, plain=False)).do("end")
    s = scene(typhoon)
    assert s.can("answer", typhoon, trap)
    assert next_end(s.let()).asked == (0, "main"), "it all lies there as before"
    while s.d.active == 0:
        s.do("end")
    assert s.do("set", "their Waboku").do("end").can("answer", typhoon, trap), "a new one lies there, and then all may be hit"
    assert next_end(scene("Scapegoat").let()).can("answer", "Scapegoat"), "on one's own turn the goats cost the summon: they are offered every time"


def by_itself(s: Scene) -> str | None:
    """The answer that the table gives for whoever is asked now; then the board shows no question."""
    game = DuelGame(s.d)
    asked = HAND.decision(game)
    one = GAME.forced(game, asked, HAND.legal(game, asked))
    assert (board(s, SEATS[s.d.ask.seat])["asks"] is None) == (one is not None)
    return one and one.id


def up_to(s: Scene, card: str, *given: str) -> Scene:
    """``card`` comes, and ``given`` are picked for what it asks."""
    s.do("summon", card, *(["Sangan"] if "Monarch" in card else []))
    for pick in (*given, None):
        while s.asked[1] == "respond":
            s.let()
        if pick is not None:
            s.pick(pick)
    return s


# 24: Lava Golem takes two monsters, and with two there it asked which goes first; Mobius had taken their only card and asked on, with only the player's own left.
def test_nobody_is_asked_where_every_answer_comes_to_the_same():
    def golem(*theirs: str) -> Scene:
        return Scene(hand=[GOLEM], theirs=theirs).do("call", GOLEM)

    def vortex(*hand: str, known=()) -> Scene:
        s = Scene(hand=[VORTEX, *hand], theirs=["Luster Dragon"])
        s.d.known |= {*known}
        return s.do("play", VORTEX)
    assert by_itself(golem("Sangan", "Luster Dragon")) and by_itself(golem("Sangan", "Luster Dragon", "Spear Dragon")) is None
    assert by_itself(vortex("Sangan", "Sangan")) and by_itself(vortex("Sangan", "Spear Dragon")) is None
    assert by_itself(vortex("Sangan", "Sangan", known=["Sangan"])) is None, "they know of one of the two, and not of the other"

    side = dict(mine=["Sangan"], hand=[MOBIUS], backs=["Mirror Force", "Trade-In"])
    s = up_to(Scene(their_backs=["Book of Moon"], **side), MOBIUS)
    assert by_itself(s) is None and by_itself(s.pick("their Book of Moon")) == f"pick:{MOBIUS}:", "it stops at one's own"
    s = up_to(Scene(their_backs=["Book of Moon", "Mirror Force"], **side), MOBIUS, "their Book of Moon")
    assert by_itself(s) is None and board(s)["asks"]["chosen"] == ["their Book of Moon"], "it is seen which one is gone already"
    s = up_to(Scene(mine=["Elemental HERO Wildheart"] * 2, hand=[STRATOS], backs=["Mirror Force"], their_backs=["Book of Moon"]), STRATOS, "their Book of Moon")
    assert by_itself(s) == f"pick:{STRATOS}:"


# 24: a question that stays away because their two cards are the same would tell that they are.
def test_a_question_that_stays_away_tells_nothing_that_is_hidden():
    for two in (["Mirror Force", "Mirror Force"], ["Mirror Force", "Trade-In"]):
        assert by_itself(up_to(Scene(hand=[MOBIUS], mine=["Sangan"], their_backs=two), MOBIUS)) is None, two
    assert by_itself(Scene(hand=[GOLEM], theirs=["Sangan/set"] * 3).do("call", GOLEM)) is None


# 24: she asked whether to banish herself with a Sheep that falls anyway.
def test_the_warrior_lady_does_not_ask_about_a_token_that_falls():
    lady = "D.D. Warrior Lady"
    assert Scene(mine=[lady], theirs=["Sheep Token/def"]).do("attack", lady, "their Sheep Token").asked == (0, "main")
    assert Scene(mine=[lady], theirs=["Sangan"]).do("attack", lady, "their Sangan").asked == (0, "choice")


# 22: on the page a monster brought back always came in defence, and one dragged to their side was asked whether to turn to defence.
def test_how_a_monster_comes_back_is_asked_and_their_side_is_a_place_to_attack():
    game = DuelGame(Scene(hand=["Monster Reborn"], grave=["Luster Dragon"], theirs=["Kuriboh"]).d)
    back = [m for m in HAND.legal(game, PORT.decision(game)) if m.source == "Monster Reborn" and m.kind == "play"]
    assert {(m.targets, m.label.rsplit(", ", 1)[1]) for m in back} == {(("Luster Dragon",), "in attack"), (("Luster Dragon",), "in defence")}
    game = DuelGame(Scene(mine=["Luster Dragon"]).d)
    assert {m.kind: m.placement for m in HAND.legal(game, HAND.decision(game)) if m.source} == {"attack": "foe", "turn": "turn"}


# ---- what is shown

# 22: Snatch Steal after the first of three attacks took the other two, and nothing had said so.
# 23: after the last attack a king aimed at the field still read "Attack 2400".
def test_the_table_says_what_ends_the_battle_and_who_comes_too_late_for_it():
    s = Scene(mine=["Sangan", "Luster Dragon"], theirs=["Spirit Reaper/def", "Kuriboh"], hand=["Snatch Steal", "Book of Moon", "Kuriboh"])
    assert not board(s)["ends_battle"] and not board(s)["no_attack"], "no battle is on"
    said = board(s.do("attack", "Luster Dragon", "their Kuriboh"))["ends_battle"]
    assert "play:Snatch Steal:their Spirit Reaper" in said and "summon:Kuriboh:" in said
    assert not any(m.startswith(("play:Book of Moon", "attack", "end")) for m in said)
    assert "too late" in board(s)["no_attack"]["Kuriboh"]
    assert board(s.do("attack", "Sangan", "their Spirit Reaper"))["ends_battle"] == [], "nobody is left to attack"


# 27: Breaker's power broke the Snatch Steal that held a monster after the last attack: it came home, could not attack, and nothing had said so.
def test_a_card_that_would_set_a_monster_free_too_late_says_so():
    s = Scene(mine=["Luster Dragon"], hand=["Breaker the Magical Warrior"], theirs=["Kuriboh"], their_hand=["Snatch Steal"], their_backs=["Trade-In"])
    s.do("summon", "Breaker the Magical Warrior").do("end").do("play", "their Snatch Steal", "Luster Dragon").do("end")
    s.do("attack", "Breaker the Magical Warrior", "their Kuriboh")
    assert not s.can("attack") and board(s)["ends_battle"] == ["use:Breaker the Magical Warrior:their Snatch Steal"], "to break the other card costs nothing"


# 27: "They gain 1000 at the start of each of their turns" on the Snatch Steal of the other side, and it was the reader who gained.
def test_a_card_of_the_other_side_speaks_to_whoever_reads_it():
    s = Scene(hand=["Snatch Steal"], theirs=["Luster Dragon"], their_hand=["Pot of Greed"]).do("play", "Snatch Steal", "their Luster Dragon")
    held = {seat: next(c for c in board(s, seat)["cards"].values() if c["name"] == "Snatch Steal") for seat in SEATS}
    assert "They gain 1000" in held[ME]["says"] and "You gain 1000" in held[FOE]["says"]
    assert held[FOE]["told"].startswith("They take 1 of your ") and "told" not in held[ME]
    assert held[FOE]["text"] == held[ME]["text"], "whoever has read it in their own hand has read it"


# 29 December 2026: Lava Golem on their side told the player who had put it there "They tribute 2 of your monsters", and its place was lit on the player's own side.
def test_a_card_that_is_given_away_speaks_for_whoever_gave_it():
    s = Scene(hand=[GOLEM], theirs=["Sangan", "Luster Dragon"]).do("call", GOLEM).pick("their Sangan")
    held = {seat: next(c for c in board(s, seat)["cards"].values() if c["name"] == GOLEM) for seat in SEATS}
    assert GOLEM not in [s.d.name[c] for c in s.d.hand[0]] and "told" not in held[ME] and held[ME]["given"]
    assert held[FOE]["told"].startswith("They tribute 2 of your monsters")


# 23: a swallowed monster still told what it does when it is summoned, and Call of the Haunted that it answers an attack.
# 24: whoever had read Premature Burial had it held up again each time, because its printed words had changed with the monster it names.
@pytest.mark.parametrize("scene, move", [
    (dict(mine=["Thousand-Eyes Restrict"], theirs=["Caius the Shadow Monarch"]), ("use", "Thousand-Eyes Restrict", "their Caius the Shadow Monarch")),
    (dict(backs=["Call of the Haunted"], grave=["Caius the Shadow Monarch"]), ("play", "Call of the Haunted", "Caius the Shadow Monarch")),
])
def test_a_card_that_holds_a_monster_says_what_holds_now(scene, move):
    s = Scene(**scene).do(*move)
    shown = board(s)
    card, = (shown["cards"][b] for b in shown["you"]["backs"] if b)
    assert s.d.name[card["holds"]] in card["says"] and card["text"] == CARDS[card["name"]].text
    assert not card["answers"] and not card["tributes"]


# 23: Magic Cylinder showed no number under their life as long as Chain Strike lay there too.
# 22, the promise: resting on an attack shows what comes of it, unsure where they may answer.
def test_a_card_or_an_attack_shows_what_it_does_while_more_could_follow():
    def life(s: Scene, *line: str) -> tuple[int, bool]:
        """Their life after a line that is only looked at, and whether that is sure."""
        game = fork_for_seat(DuelGame(s.d), ME, HAND, random.Random(1))
        for card in line:
            result, sure = GAME.foresee(game, next(m for m in HAND.legal(game, HAND.decision(game)) if m.source == card and m.kind != "turn"), ME)
            assert result.ok
        return GAME.board(game, ME)["foe"]["life"], sure

    def asked(*theirs: str) -> Scene:
        return Scene(theirs=["Luster Dragon"], backs=["Magic Cylinder", "Chain Strike"], their_backs=theirs, first=1, plain=False).do("attack", "their Luster Dragon")
    alone, sure = life(asked(), "Magic Cylinder")
    assert alone == 8000 - CARDS["Luster Dragon"].atk and sure
    assert life(asked(), "Magic Cylinder", "Chain Strike")[0] == life(asked().do("answer", "Magic Cylinder"), "Chain Strike")[0] < alone
    assert life(asked("Seven Tools of the Bandit"), "Magic Cylinder") == (alone, False), "they may have an answer"
    struck = Scene(mine=["Luster Dragon"], their_backs=["Trade-In"], their_deck=["Mirror Force"], plain=False)
    assert life(struck, "Luster Dragon") == (alone, False)


# 28: "name a type" let one name only what lay on the field, which was the Virus's own type too, and a look at that showed nobody who would fall.
def test_the_virus_names_any_type_and_shows_who_falls_before_the_discard():
    virus, frog = "Tribe-Infecting Virus", "their Sinister Serpent"
    s = Scene(mine=[virus], theirs=["Sinister Serpent", "Luster Dragon"], hand=["Kuriboh", "Sangan"])
    game = fork_for_seat(DuelGame(s.d), ME, HAND, random.Random(1))
    ways = {m.label.split(": ")[1]: m for m in HAND.legal(game, HAND.decision(game)) if m.kind == "use"}
    assert set(ways) == {"Reptile", "Aqua", "Dragon", "another type"}

    def seen(named: str) -> tuple[list, list, int]:
        looked = fork_for_seat(DuelGame(s.d), ME, HAND, random.Random(1))
        GAME.foresee(looked, ways[named], ME)
        now = GAME.board(looked, ME)
        return *([s.d.name[c] for c in now[side]["monsters"] if c] for side in ("you", "foe")), len(now["you"]["hand"])
    assert seen("Reptile") == ([virus], ["Luster Dragon"], 2), "which card goes is not said yet"
    assert seen("Aqua") == ([], ["Sinister Serpent", "Luster Dragon"], 2)
    assert HAND.apply(game, ways["another type"]).ok
    s = Scene(mine=[virus], theirs=["Luster Dragon"], hand=["Kuriboh", "Sangan"])
    assert all(m[2] != (Y.NO_ONE,) for m in Y.moves(s.d)), "no bot throws a card away for that"
    Y.take(s.d, ("use", virus, (Y.NO_ONE,)))
    assert s.pick("Kuriboh").d.grave == [["Kuriboh"], []] and board(s)["foe"]["monsters"].count(None) == 4


# 24: The A. Forces came and only numbers changed; the button to turn a monster up said its printed ATK.
def test_a_monster_says_which_card_raises_it_and_what_it_strikes_for_once_it_is_up():
    lady, hero = "D.D. Warrior Lady", "Elemental HERO Wildheart"
    s = Scene(mine=[hero, f"{lady}/set"], theirs=["Luster Dragon"], hand=["The A. Forces"])
    by = lambda: [board(s)["cards"][c].get("raised_by") or [] for c in (hero, lady, "their Luster Dragon")]
    assert by() == [[], [], []]
    s.do("play", "The A. Forces")
    assert by() == [["The A. Forces"], [], []]
    said = board(s)["cards"][lady]["turned_up"]
    assert said == board(s.do("flip", lady))["cards"][lady]["atk"] > CARDS[lady].atk


# 24: "It cannot be flipped on the turn it was set" was said of one that Book of Moon had turned down after its attack.
def test_why_a_monster_cannot_be_turned_up_is_the_true_reason():
    def why(card: str, *moves: tuple, **scene) -> str:
        s = Scene(**scene)
        for move in moves:
            s.do(*move)
        game = DuelGame(s.d)
        return next(a.disabled_reason for a in HAND.legal(game, HAND.decision(game)) if a.source == card)
    down = ("play", "Book of Moon", "Luster Dragon")
    assert why("Sangan", ("set", "Sangan"), hand=["Sangan"]) == "It cannot be flipped on the turn it was set"
    assert why("Luster Dragon", ("attack", "Luster Dragon"), down, mine=["Luster Dragon"], hand=["Book of Moon"]) == "It has attacked"
    assert why("Luster Dragon", ("turn", "Luster Dragon"), down, mine=["Luster Dragon"], hand=["Book of Moon"]) == "It has moved this turn"


# 22, the promise: the number beside a life is the most that their attacks can do now, against every order of attacks played.
@pytest.mark.parametrize("mine, theirs, up", [
    (["Sangan"], ["Luster Dragon", "Spear Dragon"], []),
    (["Sangan/def"], ["Luster Dragon", "Spear Dragon"], []),  # the piercing one goes first
    ([], ["Mataza the Zapper", "Sangan/def", "Kuriboh/set"], []),  # one strikes twice, and one that lies face-down is not known
    ([], ["Luster Dragon", "Sangan"], ["Gravity Bind"]),
    (["Sangan", "Sangan"], ["Black Luster Soldier - Envoy of the Beginning"], []),  # it strikes once more when one falls
])
def test_the_number_beside_a_life_is_what_the_attacks_then_do(mine, theirs, up):
    s = Scene(mine=mine, theirs=theirs, up=up)
    said = board(s)["you"]["can_lose"]

    def played(d: Y.Duel) -> int:
        while d.ask is not None and d.ask.kind == "choice":
            Y.take(d, d.ask.moves[-1])
        best = 0 if d.over is None else 8000
        for m in Y.moves(d) if d.over is None else ():
            if m[0] == "attack" or m[0] == "turn" and d.mon(m[1]).pos == Y.DEF:
                n = d.copy()
                Y.take(n, m)
                best = max(best, d.lp[0] - n.lp[0] + played(n))
        return best
    s.do("end")
    s.d.plain = True
    assert played(s.d) == said


# 22, the promise: a card comes down where the table shows its place. 24: the first out of the hand comes to the middle.
# And where a face-down card lies does not say what it is.
def test_a_card_lands_where_the_table_says():
    new = "Mataza the Zapper"
    for standing in range(5):
        row = ["Sangan", "Kuriboh", "Luster Dragon", "Spear Dragon"][:standing]
        up, down = Y.next_places(Scene(mine=row, hand=[new]).d.field[0])
        for verb, at in (("summon", up), ("set", down)):
            assert Scene(mine=row, hand=[new]).do(verb, new).d.field[0][at].id == new
    assert Y.COLUMNS[Y.next_places([None] * Y.SLOTS)[0]] == 2
    assert [Scene(hand=[name]).do("set", name).d.back[0].index(None) for name in ("Mirror Force", "Pot of Greed")] == [0, 0]


# 29 December 2026: "What it let pass is written on it, for both of you", and after a dozen small things a summon of 1900 was not.
def test_a_card_that_has_seen_much_still_tells_the_greatest_of_each_kind():
    s = Scene(their_backs=["Mirror Force"])
    b = next(b for b in s.d.back[1] if b)
    b.born = s.d.turn - 1
    told = lambda: {kind: max(n for k, n in b.seen if k == kind) for kind, _ in b.seen}
    for _ in range(12):
        Y._let_pass(s.d, 1, ("chain", 0))
    Y._let_pass(s.d, 1, ("summon", 1400))
    for n in (300, 1900, 500):
        Y._let_pass(s.d, 1, ("summon", n))
    assert told() == {"chain": 0, "summon": 1900} and len(b.seen) == 12


# ---- what the page is told of a move, beat by beat

def beats(s: Scene, *moves: tuple, seat: str = ME) -> list[dict]:
    before, s.d.log = deepcopy(s.d), []
    for verb, card, *picks in moves:
        s.do(verb, card, *picks)
    return GAME.beats(SimpleNamespace(duel=before), SimpleNamespace(duel=s.d), None, seat)


# 23: Black Luster Soldier, paid for by two choices, stood on the court without a sound.
def test_whoever_comes_by_a_choice_is_told_with_the_pile_he_comes_out_of():
    comes = lambda told: [(b["card"], b["who"], b["from"]) for b in told if b["what"] == "comes"]
    him = "Black Luster Soldier - Envoy of the Beginning"
    s = Scene(hand=[him], grave=["Mystic Tomato", "Sangan", "Blade Knight", "D.D. Warrior Lady"]).do("call", him)
    s.pick(*s.moves("pick")[0][2])
    assert comes(beats(s, ("pick", him, *s.moves("pick")[0][2]), seat=FOE)) == [(him, "foe", "hand")]
    assert comes(beats(Scene(hand=["Premature Burial"], grave=["Luster Dragon"]), ("play", "Premature Burial", "Luster Dragon"))) == [("Luster Dragon", "you", "grave")]
    assert [out for _, _, out in comes(beats(Scene(hand=["Scapegoat"]), ("play", "Scapegoat")))] == [None] * 4, "made by the card, and out of no pile"


# 24: Mobius broke a face-down card, and nobody saw that it had been Mirror Force. What goes back to a hand stays hidden.
def test_what_lay_face_down_is_seen_before_it_is_gone():
    def bare(told: list[dict]) -> list:
        return [[{c: f["name"] for c, f in b["cards"].items()} if b["what"] == "bare" else b["what"]][0] for b in told if b["what"] in ("bare", "destroy", "bounce")]
    for seat in SEATS:
        s = Scene(hand=["Heavy Storm"], backs=["Call of the Haunted"], their_backs=["Mirror Force"], up=["their Messenger of Peace"])
        assert bare(beats(s, ("play", "Heavy Storm"), seat=seat)) == [{"Call of the Haunted": "Call of the Haunted", "their Mirror Force": "Mirror Force"}, *["destroy"] * 3]
    raiza = "Raiza the Storm Monarch"
    s = Scene(mine=["Sangan"], hand=[raiza], their_backs=["Mirror Force", "Dark Hole"]).do("summon", raiza, "Sangan")
    assert bare(beats(s, ("pick", raiza, "their Mirror Force"))) == [{"their Mirror Force": "Mirror Force"}, "bounce"], "onto the deck"
    s = Scene(theirs=["Sangan/set"], backs=["Compulsory Evacuation Device"])
    assert bare(beats(s, ("play", "Compulsory Evacuation Device", "their Sangan"))) == ["bounce"] and "their Sangan" not in s.d.known


# 24: in the deck called Burn the number under a life changed, and nothing had struck it.
def test_what_a_card_takes_from_a_life_flies_there_first_and_an_attack_has_its_own_blow():
    lives = lambda s, *moves: [(b["what"], b["card"], b["who"]) for b in beats(s, *moves) if b["what"] in ("burn", "hurt", "heal")]
    poison, sun = "Poison of the Old Man", "their Solar Flare Dragon"
    assert lives(Scene(hand=[poison]), ("play", poison, "hurt")) == [("burn", poison, "foe"), ("hurt", poison, "foe")]
    assert lives(Scene(hand=[poison]), ("play", poison, "heal")) == [("burn", poison, "you"), ("heal", poison, "you")]
    assert lives(Scene(theirs=[sun[6:]], first=1), ("end", ""))[:2] == [("burn", sun, "you"), ("hurt", sun, "you")]
    assert [what for what, *_ in lives(Scene(theirs=["Luster Dragon"], backs=["Ring of Destruction"]), ("play", "Ring of Destruction", "their Luster Dragon"))] == ["burn", "hurt", "hurt"], "one ring, both in it"
    assert lives(Scene(mine=["Luster Dragon"]), ("attack", "Luster Dragon")) == [("hurt", "Luster Dragon", "foe")]


# 24: what still lay face-down when the match was over was never seen.
def test_what_still_lies_face_down_is_seen_when_the_match_is_over():
    game = DuelGame(Scene(mine=["Blue-Eyes White Dragon"], theirs=["Spirit Reaper/set"], their_backs=["Mirror Force"], their_hand=["Kuriboh"]).d)
    names = lambda shown: [shown["cards"][c]["name"] for c in ("their Spirit Reaper", "their Mirror Force")]
    end = GAME.at_end(game, ME)
    assert names(end) == ["Spirit Reaper", "Mirror Force"] and end["foe"]["hand"] == []
    assert not {"Spirit Reaper", "Mirror Force"} & {*names(GAME.board(game, ME))}


# ---- what is hidden

# 22, the promise: deal everything a side cannot see anew, and its board, its moves, and what a visiting AI is told and advised do not change.
def test_nothing_a_side_reads_hangs_on_what_is_hidden():
    match, rng, looked = Match("0" * 16, Setup("yugioh", ("warrior", "goat"), None, "regular", 3, guest=0)), random.Random(3), 0

    def reads(game: DuelGame, advised: bool) -> list:
        d, shown = HAND.decision(game), GAME.board(game, match.guest)
        told = [shown, GAME.tell(shown), GAME.hidden(game, match.guest, match.you or FOE), GAME.listed(HAND.legal(game, d))]
        if advised:
            lines = GAME.lines(game, match.guest, "", 60.0, 3)
            told += [[GAME.line(line) for line in lines], GAME.try_line(game, match.guest, lines[0], 5), [a.id for a in GAME.sure(game, match.guest, 1.0, 3)]]
        return told
    while match.ended is None and match.game.duel.turn < 9:
        if match.mover != match.guest:
            match.foe_step()
            continue
        truth = match.game
        advised = truth.duel.turn > 5 and looked < 1 and bool(truth.duel.backs(1 - SEATS.index(match.guest)))
        looked += advised
        other = truth.copied()
        Y.redeal(other.duel, SEATS.index(match.guest), random.Random(3), sense.guess)
        assert reads(other, advised) == reads(truth, advised)
        assert match.act(rng.choice([m for m in match.legal(match.guest) if not m.disabled_reason]).id, match.guest) is None
    assert looked


# 22: when wrong guesses had ruled out all that fitted, a face-down card was dealt as any card at all, and a Kuriboh there broke the match.
def test_what_wrong_guesses_ruled_out_still_leaves_a_spell_or_a_trap():
    s = Scene(their_backs=["Mirror Force", "Trade-In"], their_hand=["Kuriboh"] * 3, plain=False)
    s.d.spell("their Trade-In").seen = tuple((Y.NOT, what) for what in Y.GUESSES)
    for n in range(10):
        d = s.d.copy()
        Y.redeal(d, 0, random.Random(n))
        assert d.name["their Trade-In"] != "Kuriboh" != d.name["their Mirror Force"]


# 29, three pairs of eyes: a monster that had lost its fight stood there unhurt while Don Zaloog asked what they lose, and burst when that was answered.
def test_whoever_loses_a_fight_falls_on_the_blow_also_where_a_question_follows():
    def told(s: Scene, *move) -> list[tuple]:
        return [(b["what"], b.get("card")) for b in beats(s, *move) if b["what"] in ("clash", "destroy", "hurt", "mill", "banish", "discard")]

    def lies(s: Scene, side: str, cid: str) -> str:
        now = board(s)[side]
        return "field" if cid in now["monsters"] else next((zone for zone in ("grave", "banished") if cid in now[zone]), "nowhere")
    zaloog, monk, dragon, lady = "Don Zaloog", "their Magician of Faith", "their Luster Dragon", "D.D. Warrior Lady"
    s = Scene(mine=[zaloog], theirs=["Magician of Faith"], their_hand=["Sangan", "Pot of Greed"], their_deck=["Kuriboh", "Waboku"])
    assert told(s, ("attack", zaloog, monk)) == [("clash", zaloog), ("hurt", zaloog), ("destroy", monk)] and s.asked == (0, "choice")
    assert lies(s, "foe", monk) == "grave", "the question is asked over the shards"
    assert told(s, ("pick", zaloog, "deck"))[:2] == [("mill", "their Kuriboh"), ("mill", "their Waboku")] and lies(s, "foe", monk) == "grave", "and it does not fall twice"

    s = Scene(mine=[zaloog], theirs=["Magician of Faith"], their_deck=["Kuriboh", "Waboku"])
    assert [what for what, _ in told(s, ("attack", zaloog, monk))] == ["clash", "hurt", "destroy", "mill", "mill"], "nor after what the blow sets off"

    s = Scene(mine=[lady], theirs=["Luster Dragon"])
    assert ("destroy", lady) in told(s, ("attack", lady, dragon)) and s.asked == (0, "choice") and lies(s, "you", lady) == "grave"
    assert told(s, ("pick", lady, dragon)) == [("banish", lady), ("banish", dragon)] and lies(s, "you", lady) == "banished"
    s = Scene(mine=[lady], theirs=["Luster Dragon"])
    told(s, ("attack", lady, dragon))
    threat = board(s)["you"]["can_lose"]
    assert told(s, ("pick", lady)) == [] and lies(s, "you", lady) == "grave" and lies(s, "foe", dragon) == "field"
    assert threat == board(s)["you"]["can_lose"] == 1900, "nor does she block anybody while she asks"

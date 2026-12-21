"""Hearthstone's evaluation, threat and bot (HS-9 steps 5 and 6).

The evaluation prefers a board that kills first; the threat counts the burn in the world's hand. The bot finds
lethal on board and refuses a "lethal" that needs a lucky draw; reads no hidden card (two true states with one
view get one action); attacks before it casts when the attack makes the target (the legacy bot's fault, PLAN
§4.14 item 41); sends no stale action after a Deathrattle takes its minion (HS-7b's step 0); and plays whole
games with no refused action and no ``PortError``.
"""
from __future__ import annotations

import copy

import pytest

from src.ai.core.bench import Caps, Meter, play_port
from src.ai.core.fork import fork
from src.ai.core.seeds import bot_rng
from src.ai.hearthstone import registry
from src.ai.hearthstone.bot import Bot
from src.ai.hearthstone.features import LETHAL_THREAT, Evaluation
from src.ai.hearthstone.port import PORT, opponent
from tests.ai.hearthstone.puzzle_setup import build, load_positions
from tests.ai.hearthstone.test_port import played
from src.engine.types import CardType, ZoneType

EVALUATION = Evaluation.load()


def _put(game, card, owner, zone=ZoneType.BATTLEFIELD, sick=False):
    obj = game.create_object(card.name, owner, zone, characteristics=copy.deepcopy(card.characteristics),
                             card_def=card)
    obj.state.summoning_sickness = sick
    return obj


def _bare(seed=3, decks=("Mage", "Warrior")):
    """A dealt game at the first seat's turn with both boards empty and the hands emptied."""
    game = played(seed, *decks, 6)
    state = game.state
    for oid in list(state.zones["battlefield"].objects):
        obj = state.objects[oid]
        if CardType.HERO not in obj.characteristics.types:
            state.zones["battlefield"].objects.remove(oid)
            state.zones[f"graveyard_{obj.owner}"].objects.append(oid)
            obj.zone = ZoneType.GRAVEYARD
    for pid in state.players:
        for oid in list(state.zones[f"hand_{pid}"].objects):
            state.zones[f"hand_{pid}"].objects.remove(oid)
            state.zones[f"graveyard_{pid}"].objects.append(oid)
            state.objects[oid].zone = ZoneType.GRAVEYARD
    seat = PORT.decision(game).seat
    return game, seat, opponent(game, seat)


def _turn(game, bot):
    """The bot's whole turn through ``apply``: the actions it sent, each one taken."""
    seat, sent = bot.seat, []
    while (d := PORT.decision(game)) is not None and d.seat == seat:
        action = bot.decide(game, d, PORT)
        result = PORT.apply(game, action)
        assert result.ok, (action.label, result.reason)
        sent.append(action)
        if action.kind == "end_turn":
            break
    return sent


# --- Step 5: the evaluation and the threat -------------------------------------------------------------------

def test_the_evaluation_prefers_a_board_that_kills_first():
    from src.cards.hearthstone.classic import BOULDERFIST_OGRE, WISP

    base, seat, other = _bare()
    for pid in base.state.players:
        base.state.players[pid].life = 12
    racing, slow = fork(base), fork(base)
    # Equal bodies, Attack where it races: the seat's 6/7 against a 1/1, or the other way round.
    _put(racing, BOULDERFIST_OGRE, seat)
    _put(racing, WISP, other)
    _put(slow, WISP, seat)
    _put(slow, BOULDERFIST_OGRE, other)
    assert EVALUATION(racing, seat) > EVALUATION(slow, seat)
    clocks = EVALUATION.linear.vector(racing, seat)["race"], EVALUATION.linear.vector(slow, seat)["race"]
    assert clocks[0] > 0 > clocks[1], clocks


def test_the_threat_counts_a_fireball_in_the_worlds_hand_against_a_hero_at_6():
    from src.cards.hearthstone.mage import FIREBALL, FROSTBOLT

    game, warrior, mage = _bare(decks=("Warrior", "Mage"))
    game.state.players[warrior].life, game.state.players[warrior].armor = 6, 0
    game.state.players[mage].mana_crystals = 5
    with_frostbolt = fork(game)
    _put(game, FIREBALL, mage, ZoneType.HAND)
    _put(with_frostbolt, FROSTBOLT, mage, ZoneType.HAND)
    assert EVALUATION.damage_next_turn(game, warrior) >= 6
    assert EVALUATION.threat(game, warrior) == LETHAL_THREAT
    assert 0 < EVALUATION.threat(with_frostbolt, warrior) < LETHAL_THREAT


# --- Step 6: the bot -------------------------------------------------------------------------------------------

def test_lethal_on_board_is_found():
    """Two minions and a Fireball: 3 + 3 + 6 against a hero at 12."""
    from src.cards.hearthstone.classic import BLOODFEN_RAPTOR
    from src.cards.hearthstone.mage import FIREBALL

    game, seat, other = _bare()
    game.state.players[other].life, game.state.players[other].armor = 12, 0
    for _ in range(2):
        _put(game, BLOODFEN_RAPTOR, seat)
    _put(game, FIREBALL, seat, ZoneType.HAND)
    game.state.players[seat].mana_crystals_available = 4
    bot = Bot(seat, "hard", bot_rng(5))
    _turn(game, bot)
    assert bot.record[0][2].lethal
    assert PORT.outcome(game).winner == seat


def test_a_lethal_that_needs_one_worlds_draw_is_refused():
    """Arcane Intellect draws 2 of 10 library cards; only a drawn Fireball kills the hero at 6. A plan never calls
    that lethal, and the bot's search world, when it deals the Fireball on top, finds the line and refuses it."""
    from src.cards.hearthstone.classic import ARCANE_INTELLECT, CHILLWIND_YETI
    from src.cards.hearthstone.mage import FIREBALL

    refused = 0
    for bot_seed in range(16):
        game, seat, other = _bare()
        game.state.players[other].life, game.state.players[other].armor = 6, 0
        library = game.state.zones[f"library_{seat}"]
        for oid in list(library.objects):
            library.objects.remove(oid)
            game.state.zones[f"graveyard_{seat}"].objects.append(oid)
            game.state.objects[oid].zone = ZoneType.GRAVEYARD
        for card in [FIREBALL] + [CHILLWIND_YETI] * 9:
            _put(game, card, seat, ZoneType.LIBRARY)
        _put(game, ARCANE_INTELLECT, seat, ZoneType.HAND)
        game.state.players[seat].mana_crystals_available = 10
        bot = Bot(seat, "hard", bot_rng(bot_seed))
        bot.decide(game, PORT.decision(game), PORT)
        plan = bot.record[0][2]
        assert not plan.lethal, bot_seed
        refused += plan.refused_lethal is not None
    assert refused > 0


def test_the_same_view_gets_the_same_choice():
    """The opponent holds Fireball in one true state and Frostbolt in the other; one bot seed, one action."""
    from src.cards.hearthstone.mage import FIREBALL, FROSTBOLT

    a = played(13, "Mage", "Warrior", 7)
    seat = PORT.decision(a).seat
    other = opponent(a, seat)
    fireball = _put(a, FIREBALL, other, ZoneType.HAND)
    frostbolt = _put(a, FROSTBOLT, other, ZoneType.LIBRARY)
    b = fork(a)
    hand, library = b.state.zones[f"hand_{other}"].objects, b.state.zones[f"library_{other}"].objects
    i, j = hand.index(fireball.id), library.index(frostbolt.id)
    hand[i], library[j] = library[j], hand[i]
    b.state.objects[hand[i]].zone, b.state.objects[library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    assert PORT.view(a, seat) == PORT.view(b, seat)
    for bot_seed in range(3):
        chosen = [Bot(seat, "hard", bot_rng(bot_seed)).decide(g, PORT.decision(g), PORT).id for g in (a, b)]
        assert chosen[0] == chosen[1], (bot_seed, chosen)


@pytest.mark.parametrize("position_id", ["hearthstone-attack-before-execute",
                                         "hearthstone-attack-before-execute-past-a-damaged-minion"])
def test_it_attacks_the_ironbark_before_it_executes_it(position_id):
    """Kor'kron Elite hits the 8/8, then Execute destroys it (PLAN §4.14 item 41: the legacy bot plays its cards
    before it attacks; in the second position Execute already has a damaged 2/3 to hit)."""
    position = next(p for p in load_positions() if p["id"] == position_id)
    built = build(position)
    game = built.game
    korkron, ironbark, execute = (built.labels[k] for k in ("korkron", "ironbark", "execute"))
    sent = _turn(game, Bot(built.seat, "hard", bot_rng(0)))
    moves = [(a.kind, a.source, a.targets) for a in sent]
    assert moves[0] == ("attack", korkron, (ironbark,))
    assert ("play_card", execute, (ironbark,)) in moves
    assert game.state.objects[ironbark].zone == ZoneType.GRAVEYARD


def test_no_action_after_sylvanas_takes_a_minion_is_refused():
    """The bot's hero is at 3 and Sylvanas Windrunner (5/5) would kill it next turn, Armor Up or not; its two
    Bloodfen Raptors (3/2) kill her and die, and her Deathrattle takes one of its two Wisps. Every action the bot
    sends after that is taken (HS-7b's step 0: the legacy bot attacked with a minion it no longer held)."""
    from src.cards.hearthstone.classic import BLOODFEN_RAPTOR, SYLVANAS_WINDRUNNER, WISP

    taken = 0
    for bot_seed in range(4):
        game, seat, other = _bare(seed=5)
        game.state.players[seat].life, game.state.players[seat].armor = 3, 0
        mine = [_put(game, card, seat) for card in (BLOODFEN_RAPTOR, BLOODFEN_RAPTOR, WISP, WISP)]
        sylvanas = _put(game, SYLVANAS_WINDRUNNER, other)
        _turn(game, Bot(seat, "hard", bot_rng(bot_seed)))
        if sylvanas.zone != ZoneType.BATTLEFIELD:
            taken += any(game.state.objects[m.id].controller == other for m in mine)
    assert taken == 4


def test_a_hard_game_against_legacy_finishes_with_no_error():
    match = registry.build_match(101, "Hunter", "Warlock", registry.BOTS["hard"](1, "Hunter"),
                                 registry.BOTS["legacy"](2, "Warlock"))
    played_ = registry.play(match, Caps(turns=16, decisions=400), Meter(["hard", "legacy"], {"hard": [], "legacy": []}))
    assert played_.cause in ("hero at 0", "fatigue", "turn cap")


def test_bot_against_bot_games_send_no_refused_action():
    for k, (deck_a, deck_b) in enumerate((("Mage", "Warrior"), ("Riftclash Pyromancer", "Riftclash Cryomancer"),
                                           ("Stormrift Pyromancer", "Stormrift Cryomancer"),
                                           ("Frierenrift Frieren", "Frierenrift Macht"))):
        game = registry.deal(200 + k, deck_a, deck_b)
        PORT.start(game)
        seats = list(game.state.players)
        bots = {seats[0]: Bot(seats[0], "hard", bot_rng(k)), seats[1]: Bot(seats[1], "regular", bot_rng(k + 50))}
        played_ = play_port(game, PORT, bots, Caps(turns=14, decisions=400), Meter(["a", "b"], {"a": [], "b": []}))
        assert played_.cause in ("hero at 0", "fatigue", "turn cap"), played_

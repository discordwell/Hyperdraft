"""Magic's bot (``src/ai/mtg/bot.py``): one view, one choice; it thinks without touching the game; a whole game with no
error; the same seed, the same game, under two hash seeds."""
from __future__ import annotations

import collections
import copy
import json
import os
import random
import subprocess
import sys
from pathlib import Path

import pytest

from src.ai.core.bench import Caps, Meter, RandomLegal, play_port
from src.ai.core.fork import fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
from src.ai.mtg.registry import deal
from src.ai.mtg.worth import Eye, fight, life_value, value
from src.engine.combat import AttackDeclaration
from src.engine.turn import Phase, Step
from tests.ai.mtg.puzzle_setup import build, load_positions, seat_view
from tests.ai.mtg.test_bot_puzzles import _labelled, port_to_loader
from tests.table.mtg_table import lay

REPO = Path(__file__).resolve().parents[3]
CAPS = Caps(turns=12, decisions=600)
PAIRING = ("mono_red_netdeck", "azorius_simulacrum_netdeck")


def _position(pid):
    return next(p for p in load_positions() if p["id"] == pid)


def _choice(position, seed=5):
    built = build(position)
    PORT.adopt(built.game, built.decision)
    deck = position["setup"]["players"][position["seat"]]["deck"]
    action = Bot(built.seat, "hard", bot_rng(seed), deck=deck).decide(built.game, PORT.decision(built.game), PORT)
    return built, _labelled(built, port_to_loader(built, action))


def test_the_same_view_gives_the_same_choice_at_a_main_decision():
    """``mtg-curves-out`` dealt from two seeds: Azorius' hand and both libraries differ, Mono-Red's view does not."""
    first = _position("mtg-curves-out")
    second = copy.deepcopy(first)
    second["setup"]["seed"] = first["setup"]["seed"] + 1
    built = [build(p) for p in (first, second)]
    assert seat_view(built[0]) == seat_view(built[1])
    assert (sorted(built[0].game.state.objects[o].name for o in built[0].game.state.zones[f"hand_{built[0].seats['p2']}"].objects)
            != sorted(built[1].game.state.objects[o].name for o in built[1].game.state.zones[f"hand_{built[1].seats['p2']}"].objects))
    assert _choice(first)[1] == _choice(second)[1]


def test_the_same_view_gives_the_same_choice_at_a_respond_decision():
    """The one-drop twins: Mono-Red's hand differs, Azorius' view of the Hired Claw on the stack does not."""
    twins = [p for p in load_positions() if p.get("twin") == "one-drop"]
    assert len({repr(_choice(p)[1]) for p in twins}) == 1


def test_the_bot_thinks_without_changing_the_true_game():
    built = build(_position("mtg-curves-out"))
    game = built.game
    PORT.adopt(game, built.decision)
    before = state_digest(game, PORT.facts(game))
    Bot(built.seat, "hard", bot_rng(3), deck="mono_red_netdeck").decide(game, PORT.decision(game), PORT)
    assert state_digest(game, PORT.facts(game)) == before


def test_the_same_position_is_worth_the_same_whatever_the_hidden_cards_are():
    """The one-drop twins differ only in Mono-Red's hand and library order."""
    twins = [p for p in load_positions() if p.get("twin") == "one-drop"]
    worths = []
    for position in twins:
        built = build(position)
        PORT.adopt(built.game, built.decision)
        world = fork_for_seat(built.game, built.seat, PORT, random.Random(11))
        worths.append(value(world, Eye.of(world, built.seat)))
    assert len(worths) == 2 and worths[0] == worths[1]


def _game(seed, hard_seat):
    game = deal(seed, *PAIRING)
    seats = list(game.state.players)
    bots = {s: (Bot(s, "hard", bot_rng(seed), deck=PAIRING[i]) if i == hard_seat else RandomLegal(s, bot_rng(seed + 9)))
            for i, s in enumerate(seats)}
    PORT.start(game)
    played = play_port(game, PORT, bots, CAPS, Meter(["a", "b"], collections.defaultdict(list)))
    return game, played


def test_a_seeded_hard_game_against_random_legal_plays_through_play_port():
    game, played = _game(21, 0)
    assert played.cause in ("life", "empty library", "turn cap", "decision cap")
    assert played.calls[0] > 10


REPLAY = """
import json, sys
from tests.ai.mtg.test_bot import _game
from src.ai.mtg.registry import Match, digest
game, played = _game(int(sys.argv[1]), 1)
print(json.dumps([digest(Match(game, {})), played.cause, played.turns]))
"""


def _replay(seed, hash_seed):
    env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(REPO))
    done = subprocess.run([sys.executable, "-c", REPLAY, str(seed)], cwd=REPO, env=env, capture_output=True,
                          text=True, timeout=900)
    assert done.returncode == 0, done.stderr[-2000:]
    return json.loads(done.stdout.strip().splitlines()[-1])


def test_the_same_seed_plays_the_same_game_twice_and_under_two_hash_seeds():
    runs = [_replay(33, "1"), _replay(33, "1"), _replay(33, "2")]
    assert runs[0] == runs[1] == runs[2]


def test_a_blow_of_thousands_can_be_judged():
    """Ouroboroid's board hits for thousands; a bot that could not weigh it stopped the match."""
    assert life_value(-9000) <= life_value(0) < life_value(1)


def _plays(you, foe, level="hard", **how):
    """What the bot does with its first main phase from a position laid by hand."""
    game, me, _ = lay(you, foe, **how)
    bot, did = Bot(me, level, random.Random(1)), []
    while (d := PORT.decision(game)) is not None and d.seat == me and d.kind in ("main", "choice", "target"):
        move = bot.decide(game, d, PORT)
        if move.id == "pass":
            break
        did.append(move.label)
        assert PORT.apply(game, move).ok
    return game, me, did


@pytest.mark.parametrize("level", ["hard", "regular"])
def test_it_pays_for_an_untapped_land_when_it_has_something_to_cast_with_it(level):
    game, me, did = _plays({"hand": ["Breeding Pool", "Llanowar Elves"]}, {}, level)
    assert game.state.players[me].life == 18 and "Cast Llanowar Elves" in did
    game, me, _ = _plays({"hand": ["Breeding Pool", "Ouroboroid"]}, {}, level)
    assert game.state.players[me].life == 20


def test_a_fight_can_be_judged_with_a_returned_land_among_the_attackers():
    """An earthbent land that attacked and was destroyed comes back as a plain land; the bot stopped the match on it."""
    game, me, foe = lay({"board": ["Badgermole Cub", "Forest"]}, {}, at="main1")
    tm, board = game.turn_manager, game.state.zones["battlefield"].objects
    tm.turn_state.phase, tm.turn_state.step = Phase.COMBAT, Step.DECLARE_BLOCKERS
    combat = game.combat_manager.combat_state
    combat.attackers, combat.blocked_attackers = [AttackDeclaration(oid, foe) for oid in board], set(board)
    fight(game)


def test_removal_that_gives_them_something_still_goes_to_their_attacker():
    """Get Lost's Maps read like a gift, so the bot looked at its own enchantments first, and died with the answer in hand."""
    you = {"life": 6, "hand": ["Get Lost"], "board": ["Hallowed Fountain", "Hallowed Fountain", "Aang's Iceberg", "Seam Rip", "Seam Rip"]}
    game, me, foe = lay(you, {"board": ["Mightform Harmonizer", "Ouroboroid", "Llanowar Elves"]}, active="foe", at="begin_combat")
    bot = Bot(me, "hard", random.Random(1))
    harmonizer = next(o for o in game.state.objects.values() if o.name == "Mightform Harmonizer")
    harmonizer.state.counters = {"+1/+1": 6}
    while (d := PORT.decision(game)).seat != me or d.kind == "block":
        attack = [a for a in PORT.legal(game, d) if "Mightform Harmonizer" in a.label]
        PORT.apply(game, attack[0] if d.kind == "attack" and attack else PORT.legal(game, d)[0])
    aimed = bot._aimed(game, [a for a in PORT.legal(game, d) if a.kind == "cast"])
    assert aimed[0].targets == (harmonizer.id,)


def test_with_death_a_turn_away_it_looks_for_the_card_that_saves_it():
    """It passed with eight lands up and a card in hand that draws, because every line it saw was lost alike."""
    _, _, did = _plays({"life": 4, "board": ["Island"] * 6, "hand": ["Consult the Star Charts"]}, {"board": ["Fecund Greenshell"] * 3})
    assert any("Consult the Star Charts" in move for move in did)
    engine = {"life": 4, "board": ["Mountain"] * 8 + ["Monument to Endurance", "Tersa Lightshatter"], "hand": ["Tersa Lightshatter", "Mountain"]}
    _, _, did = _plays(engine, {"board": ["Fecund Greenshell"] * 3})
    assert did[:3] == ["Cast Tersa Lightshatter", "Tersa Lightshatter", "Mountain"], "the second is which of the two stays"


def test_it_shelters_a_spell_that_could_be_countered():
    """In 154 matches Mistrise Village's second ability was there in 333 turns and never used (2026-12-22)."""
    def first(lands, foe):
        game, me, _ = lay({"board": ["Mistrise Village"] + ["Island"] * lands, "hand": ["Marang River Regent"]}, foe)
        return Bot(me, "hard", random.Random(1)).decide(game, PORT.decision(game), PORT).label
    blue = {"board": ["Island"] * 3, "hand": ["No More Lies"], "library": ["No More Lies"] * 20}
    assert "can't be countered" in first(7, blue)
    assert first(5, blue) == "Cast Marang River Regent", "no mana to spare"
    assert first(7, {**blue, "board": []}) == first(7, {"board": ["Mountain"] * 3, "hand": ["Shock"]}) == "Cast Marang River Regent"


def test_it_keeps_its_last_blocker_home_from_a_land_that_wakes():
    """At one life it sent its only creature to attack, and Soulstone Sanctuary killed it."""
    def attacks(land):
        game, me, _ = lay({"life": 1, "board": ["Llanowar Elves"], "hand": []}, {"board": [land] + ["Mountain"] * 4, "life": 12}, at="begin_combat")
        while (d := PORT.decision(game)).kind != "attack":
            PORT.apply(game, PORT.legal(game, d)[0])
        return Bot(me, "hard", random.Random(1)).decide(game, d, PORT).label
    assert attacks("Soulstone Sanctuary") == "No attack" and "Llanowar Elves" in attacks("Mountain")


def test_at_one_life_it_keeps_its_blockers_home():
    """A stranger's match: it counted on their flyer blocking its own, sent everything, and was dead on the next turn."""
    theirs = ["Restless Cottage", "Soulstone Sanctuary", "Swamp", "Forest", "Forest", "Swamp", "Blooming Marsh", "Swamp"]
    for flyer in ("Deep-Cavern Bat", "Qarsi Revenant"):
        game, me, _ = lay({"life": 1, "board": ["Quantum Riddler", "Gene Pollinator", "Llanowar Elves"], "hand": []},
                          {"life": 22, "board": [*theirs, flyer], "hand": ["Shoot the Sheriff"]}, at="begin_combat")
        while (d := PORT.decision(game)).kind != "attack":
            PORT.apply(game, PORT.legal(game, d)[0])
        assert Bot(me, "hard", random.Random(1)).decide(game, d, PORT).label == "No attack"


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_land_that_becomes_any_type_becomes_one_its_deck_uses(level):
    """Multiversal Passage in black and green: it named Island (2026-12-22), the second of the numbered options, since 1 == True."""
    game, you, _foe = lay({"hand": ["Multiversal Passage", "Llanowar Elves", "Shoot the Sheriff"], "board": ["Swamp", "Swamp", "Forest", "Forest"],
                           "library": ["Shoot the Sheriff"] * 10 + ["Llanowar Elves"] * 10}, {})
    bot = Bot(you, level, random.Random(2))
    assert PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.kind == "land")).ok
    asked = PORT.decision(game)
    assert asked.kind == "choice"
    assert bot.decide(game, asked, PORT).label in ("Swamp", "Forest")


def test_regular_does_not_keep_removal_it_would_never_use():
    """It gave itself credit for an instant kept for your turn, where it uses none, and died with two in hand."""
    game, me, _ = lay({"hand": ["Requiting Hex"], "board": ["Swamp"] * 2}, {"board": ["Burnout Bashtronaut"]})
    assert Bot(me, "regular", random.Random(1)).decide(game, PORT.decision(game), PORT).label.startswith("Cast Requiting Hex")


def test_regular_kills_what_would_kill_it():
    """It passed its own turn with the removal in hand and the mana for it, and died of the attack it did not look at (2026-12-22)."""
    _, _, did = _plays({"life": 1, "hand": ["Requiting Hex"], "board": ["Swamp"]}, {"board": ["Hired Claw"]}, "regular")
    assert did and did[0].startswith("Cast Requiting Hex")


def _whole_turn(you, foe, level="hard"):
    """(the game, the bot's seat, what it did) with its turn over; the other side lets everything happen and does not block."""
    game, me, _ = lay(you, foe)
    bot, did = Bot(me, level, random.Random(1)), []
    while (d := PORT.decision(game)) is not None and game.state.active_player == me:
        if d.seat != me:
            move = next(a for a in PORT.legal(game, d) if a.id == "pass" or a.label in ("No block", "No blocks"))
        else:
            move = bot.decide(game, d, PORT)
            did.append(move.label)
        assert PORT.apply(game, move).ok
    return game, me, did


JESKAI_LANDS = ["Hallowed Fountain", "Steam Vents", "Elegant Parlor", "Floodfarm Verge", "Riverpyre Verge"]


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_it_takes_the_win_that_lies_in_its_hand(level):
    """Their life at three, twelve lands, Jeskai Revelation in hand (four damage to any target): it kept it for their end step."""
    board = JESKAI_LANDS + JESKAI_LANDS[1:3] + ["Hallowed Fountain", "Steam Vents", "Floodfarm Verge", "Floodfarm Verge", "Mountain"]
    you = {"life": 24, "board": board, "hand": ["Jeskai Revelation", "Get Lost", "Get Lost", "The Unagi of Kyoshi Island", "Consult the Star Charts"]}
    game, me, _ = _whole_turn(you, {"life": 3, "board": ["Demolition Field", "Hallowed Fountain", "Seam Rip"]}, level)
    assert game.is_game_over() and game.get_winner() == me


def test_it_counts_what_two_cards_do_together():
    """Five life: the flyer deals three, and Unholy Annex takes two at the end step beside a Demon. Neither card does it alone."""
    lands = ["Blooming Marsh", "Blooming Marsh", "Forest", "Forest", "Swamp"]
    hand = ["Bitter Triumph", "Unholy Annex", "Requiting Hex", "Unholy Annex", "Requiting Hex", "Demon Wall", "Ouroboroid"]
    game, me, did = _whole_turn({"board": [*lands, "Qarsi Revenant"], "hand": hand},
                                {"life": 5, "board": [("Harvester of Misery", {"sick": True})]})
    assert game.is_game_over() and game.get_winner() == me, did


def test_it_kills_what_would_kill_it_with_two_cards_when_one_is_not_enough():
    """Six life against a flyer with six power: neither spell kills it alone, so both looked worthless, and it levelled its Talent."""
    you = {"life": 6, "hand": ["Firebending Lesson", "Iroh's Demonstration", "Iroh's Demonstration", "Island"],
           "board": ["Agna Qel'a", "Artist's Talent", "Island", "Island", "Mountain", "Steam Vents", "Steam Vents", "Stormchaser's Talent"]}
    game, _, did = _whole_turn(you, {"life": 11, "board": ["Doomsday Excruciator"] + ["Swamp"] * 6, "hand": ["Swamp"] * 3})
    assert not any(o.name == "Doomsday Excruciator" for o in map(game.state.objects.get, game.state.zones["battlefield"].objects)), did


def test_it_sees_what_their_mana_adds_to_the_next_attack():
    """Three life: Burnout Bashtronaut grows by one for every two lands, and only one of the two spells was cast."""
    you = {"life": 3, "hand": ["Shoot the Sheriff", "Shoot the Sheriff", "Soulstone Sanctuary"], "board": ["Blooming Marsh", "Forest", "Overgrown Tomb", "Swamp", "Swamp"]}
    _, _, did = _whole_turn(you, {"board": ["Burnout Bashtronaut", "Nova Hellkite"] + ["Mountain"] * 5})
    assert sum("Shoot the Sheriff" in move for move in did) == 2


def test_a_full_board_is_judged_without_working_out_every_fight(monkeypatch):
    """Eight different creatures a side: to find the blockers it cannot do without, every attack of theirs was solved to its
    best blocks. That was most of a move's time, and with a choice of many cards on a slow machine 204 seconds."""
    from src.ai.mtg import combat
    from src.ai.mtg.worth import SCORE

    fights, compose = [], combat._compose
    monkeypatch.setattr(combat, "_compose", lambda *a, **k: fights.append(1) or compose(*a, **k))
    mine = [combat.Unit(f"a{i}", "A", 1 + i % 9, 1 + i * 5 % 9, 0, frozenset(), True, True, 1.0 + i) for i in range(8)]
    theirs = [combat.Unit(f"b{i}", "B", 1 + i * 2 % 9, 1 + i * 7 % 9, 0, frozenset(), False, True, 1.0 + i * 3 % 7) for i in range(8)]
    combat.plan_attack(combat.Snapshot("A", "B", tuple(mine + theirs), (("A", 25), ("B", 25)), ()), SCORE, 400)
    assert len(fights) < 15_000     # 62,603 before


BURN = {"board": ["Mountain"] * 3, "hand": ["Lightning Strike", "Mountain", "Mountain"], "library": ["Lightning Strike", "Mountain"] * 8}


def test_it_keeps_its_counterspells_ready_when_one_more_spell_would_kill_it():
    """Jeskai against Mono-Red, three life, three Mountains across the table: it tapped out for a creature with two No More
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

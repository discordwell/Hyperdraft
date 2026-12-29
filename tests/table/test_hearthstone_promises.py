"""What Nine Fires promises at the table: what is hidden stays hidden, what the page tells is what happens, and nothing is chosen for you.
Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
import random
import re

import pytest

from src.ai.hearthstone.bot import Bot
from src.ai.hearthstone.port import HAND, PORT, SEATS, Hearth, deal
from src.cards.hearth.decks import CLASSES
from src.engine.hearthstone_core import CARDS, LIFE, SHIELD, TAUNT, Card, Move, Stone
from src.table.games.hearthstone import COUNTS, GAME, _cheaper, _stronger, printed
from tests.table.nine_fires import hold, lay, legal, lies, make, refused, seated, seen, stand, table

TRAPS = ("ambush", "jaws", "powder_keg", "snare")


# --- What is hidden ----------------------------------------------------------------------------------------------------------------------

def test_nothing_of_their_hidden_cards_is_shown():
    """Promise. And a trap that never sprang was not shown even when the match was over (24th)."""
    game, foe, me = table("Hunter", "Mage")
    for s in game.core.sides:
        s.deck = [c for c in s.deck if c.key != "jaws"]
    jaws, other = hold(game, foe, "jaws", "jaws")
    before, burn = Hearth(game.core.clone()), next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == f"burn:{jaws}")
    make(game, burn.id)
    board = seen(game, me)
    # Which traps are unseen is no secret (their deck is known); which one lies there is.
    assert {t["name"]: t["left"] for t in board["foe"].pop("traps_unseen")}["Jaws"] == 2
    told = json.dumps([burn.label, board, GAME.beats(before, game, burn, SEATS[me]), GAME.tell(board | {"foe": seen(game, me)["foe"] | {"traps_unseen": []}}), GAME.heard(before, burn)])
    assert "Jaws" not in told and not {str(jaws), str(other)} & board["cards"].keys()
    end = GAME.at_end(game, SEATS[me])
    assert end["cards"][str(jaws)]["name"] == "Jaws" and str(jaws) in end["foe"]["face_down"]
    assert str(jaws) not in seen(game, me)["cards"]


def test_a_trap_that_goes_out_of_their_deck_into_their_hearth_is_not_named():
    """"Hunter burns Jaws off the top of the deck": their Beetle Keeper had died, and what it hides was told (found on 29 December 2026)."""
    for mine in (False, True):
        game, me, foe = table(*("Hunter", "Mage") if mine else ("Mage", "Hunter"))
        keeper, [dragon] = stand(game, me if mine else foe, "beetle_keeper"), hold(game, me, "red_sky_dragon")
        game.core.sides[me].mana = 9
        before, burn = Hearth(game.core.clone()), next(a for a in legal(game).values() if a.id == f"burn:{dragon}:{keeper}")
        make(game, burn.id)
        [trap] = [x.card for x in game.core.sides[me if mine else foe].hearth if x.down]
        told = " ".join(f"{b.get('says')} {b.get('shows')}" for b in GAME.beats(before, game, burn, SEATS[me]))  # which are unseen is no secret, but which one it is
        assert ("face down" in told, trap.d.name in told, f" {trap.id}" in told) == (not mine, mine, mine), told


def test_dealing_the_hidden_again_keeps_what_is_known():
    """A trap that had been seen and was set again turned into a "?" (22nd)."""
    game, me, foe = table("Mage", "Hunter")
    keg = lay(game, foe, "powder_keg", down=True)[0]
    make(game, f"attack:{stand(game, me, 'trapper')}:{game.core.sides[foe].hero_id}")
    game.core.arm(foe, keg)
    s = game.core.sides[foe]
    trap = next(c for c in s.deck if c.key in TRAPS)
    s.deck.remove(trap)
    s.hearth.append(Stone(trap, True))
    game.core.draw(foe, 4)
    board, guesses = seen(game), set()
    assert board["cards"][str(keg)]["name"] == "Powder Keg" and board["foe"]["face_down"] == [str(keg), str(trap.id)]
    held = lambda g: sorted(c.key for c in (*g.sides[foe].deck, *g.sides[foe].hand, *(x.card for x in g.sides[foe].hearth)))
    for i in range(12):
        world = Hearth(game.core.clone())
        PORT.redeal(world, "p1", random.Random(i))
        assert seen(world) == board and held(world.core) == held(game.core)
        known, hidden = (x.card.key for x in world.core.sides[foe].hearth)
        assert known == "powder_keg" and hidden in TRAPS
        guesses.add(hidden)
    assert len(guesses) > 1


def before_a_trap(trap: str) -> tuple[Hearth, int, int]:
    """A Mage to move, with a Trapper on the table and another minion in hand, before a hidden stone; the other three traps are in the
    Hunter's deck, so that any of the four may lie there."""
    game, me, foe = table("Mage", "Hunter")
    g = game.core
    g.sides[me].mana = 9
    mine, [held] = stand(game, me, "trapper"), hold(game, me, "pack_mother")
    ids = [g.make(k).id for k in TRAPS]  # which trap has which id says nothing
    first, *rest = [Card(id, key) for id, key in zip(ids, (trap, *(k for k in TRAPS if k != trap)))]
    g.sides[foe].deck = [c for c in g.sides[foe].deck if c.key not in TRAPS][:3] + rest
    g.sides[foe].hearth.append(Stone(first, True))
    return game, mine, held


def test_a_preview_before_a_hidden_trap_hangs_on_nothing_hidden():
    """Three deals agreed on one trap by chance and its work was shown as certain (22nd); Snare was named without what it does (23rd)."""
    told = {}
    for trap in TRAPS:
        game, mine, held = before_a_trap(trap)
        match = seated(game)
        hit, play = (match.preview(id) for id in (f"attack:{mine}:{game.core.sides[1].hero_id}", f"play:{held}"))
        assert hit["board"]["foe"]["life"] == LIFE - CARDS["trapper"].atk and str(held) in play["board"]["you"]["minions"], "without the trap"
        assert not hit["sure"] and not play["sure"]
        told[trap] = [{k: v for k, v in look["board"].items() if k != "cards"} for look in (hit, play)]
    hit, play = told["snare"]
    assert all(t == told["snare"] for t in told.values()), "it hangs on what the player cannot know"
    assert {a["name"]: a["does"] for a in hit["answers"]} == {"Snare": "back", "Powder Keg": 2} and [a["name"] for a in play["answers"]] == ["Jaws"]
    game, mine, _ = before_a_trap("snare")
    wall = stand(game, 1, "pack_mother")
    blow = seated(game).preview(f"attack:{mine}:{wall}")["board"]
    assert str(mine) not in blow["you"]["minions"] and {a["name"]: a["does"] for a in blow["answers"]}["Snare"] == "back", "also where it would have died"


def springs(before: Hearth, id: str, stone: int, trap: str) -> bool:
    """Whether that stone would spring at this move if it were this trap."""
    game = Hearth(before.core.clone())
    for s in game.core.sides:
        s.hearth = [x._replace(card=x.card._replace(key=trap)) if x.id == stone else x for x in s.hearth]
    make(game, id)
    return any(e["what"] == "trap" and e["card"] == stone for e in game.core.log)


@pytest.mark.parametrize("trap", TRAPS)
def test_what_a_hidden_trap_may_be(trap):
    """"If a trap springs: Jaws" stood there after three minions had been played past it (23rd)."""
    game, mine, held = before_a_trap(trap)
    [stone], may, wall = [x.id for x in game.core.sides[1].hearth], set(TRAPS), stand(game, 1, "sky_dancer")
    for id in (f"play:{held}", f"attack:{mine}:{wall}", f"attack:{game.core.sides[0].hero_id}:{game.core.sides[1].hero_id}"):
        game.core.sides[0].hero_atk = 1
        before = game.copied()
        make(game, id)
        if not any(x.id == stone and x.down for x in game.core.sides[1].hearth):
            return  # it sprang, and all have seen it
        may -= {k for k in may if springs(before, id, stone, k)}
        says = {t["name"] for t in seen(game)["foe"]["traps_unseen"] if str(stone) in t["may"]}
        assert says == {CARDS[k].name for k in may} and CARDS[trap].name in says
    assert may < set(TRAPS)


# --- A move and what is told of it -------------------------------------------------------------------------------------------------------

def test_every_move_of_every_deck_can_be_made_and_is_told_apart():
    """Promise: a match of any legal moves with each deck; no card fails, none is lost or doubled, and it ends. And a card that is asked for says where
    it goes, as the fire refused one that was chosen to burn (22nd)."""
    put = set()
    for i, cls in enumerate(CLASSES):
        rng = random.Random(i)
        game = deal(cls, rng.choice(CLASSES), i)
        g = game.core
        for _ in range(600):
            if g.over:
                break
            moves = legal(game)
            assert len({a.label for a in moves.values()}) == len(moves), sorted(a.label for a in moves.values())
            move = moves[rng.choice(sorted(moves))]
            by, was = (g.ask.source, {str(c.id): lies(game, c.id) for c in g.ask.cards}) if g.ask else ("", {})
            make(game, move.id)
            chosen = move.source or "".join(move.targets)
            if chosen in was and by != "pour":  # what that one melts may come to the hand
                assert lies(game, int(chosen)) in ("", move.placement or was[chosen]), f"{by} does not say where the card goes"
                put.add(move.placement)
            ids = [c.id for s in g.sides for c in (*s.deck, *s.hand, *s.grave, *(x.card for x in s.hearth), *s.board)]
            assert len(set(ids)) == len(ids) and all(s.mana >= 0 for s in g.sides)
        assert g.over
    assert put >= {"hearth", "hand"}


def test_the_beats_of_a_step_add_up_to_its_board():
    """A minion that a trap killed as it was played went from the hand to the ashes in one step (22nd)."""
    game, me, foe = table("Mage", "Hunter")
    lay(game, foe, "jaws", "powder_keg", down=True)
    game.core.sides[me].mana = 9
    [fox], mine = hold(game, me, "pack_leader"), stand(game, me, "trapper", "trapper")
    match = seated(game)
    assert match.act(f"play:{fox}") is None
    step = match.steps[-1]
    assert [b["kind"] for b in step.beats][:3] == ["lands", "trap", "hit"]
    assert str(fox) in step.beats[0]["set"]["you.minions"] and str(fox) not in step.board["you"]["minions"]
    board = step.board
    assert match.act(f"attack:{mine}:{game.core.sides[foe].hero_id}") is None
    step = match.steps[-1]
    assert [b["kind"] for b in step.beats] == ["trap", "hit", "attack"]
    for path, value in ((p, v) for b in step.beats for p, v in b["set"].items()):
        part, _, key = path.partition(".")
        board = {**board, part: {**board[part], key: value} if key else value}
    assert (board["you"], board["foe"]) == (step.board["you"], step.board["foe"])


# Ruling: the game never chooses for you. Molten Steel melted a stone of its own choice (22nd).
def test_the_game_asks_and_never_chooses():
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana = 5
    dear, cheap = lay(game, me, "old_river", "coal_thrower")
    make(game, f"play:{hold(game, me, 'pour')[0]}:{game.core.sides[foe].hero_id}")
    assert {a.targets for a in legal(game).values()} == {(str(dear),), (str(cheap),)}
    make(game, f"pick:{dear}")
    assert [s.id for s in game.core.sides[me].hearth] == [cheap]


def test_a_stone_is_taken_back_and_played_at_once_as_in_two_steps():
    """It read "Take back Five Stars no. 1 and play itPlay Five Stars" (22nd)."""
    game, me, _ = table("Shaman")
    game.core.sides[me].mana = 9
    first, _ = lay(game, me, "five_stars", "five_stars", *["old_river"] * 6)[:2]
    straight = {id: a for id, a in legal(game).items() if id.startswith("back+")}
    assert [a.label for a in straight.values() if "Five Stars" in a.label] == ["Take back Five Stars no. 1 and play it", "Take back Five Stars no. 2 and play it"]
    by_steps, at_once = game.copied(), next(id for id, a in straight.items() if a.source == str(first))
    make(by_steps, f"take:{first}")
    assert {f"back+{id}" for id, a in legal(by_steps).items() if a.kind == "play" and a.source == str(first)} == {id for id, a in straight.items() if a.source == str(first)}
    make(game, at_once)
    make(by_steps, at_once.removeprefix("back+"))
    assert HAND.facts(game) == HAND.facts(by_steps)


@pytest.mark.parametrize("key, way", [(d.key, i) for d in CARDS.values() for i, _ in enumerate(d.options)])
def test_each_way_of_choose_one_is_shown_as_it_will_stand_there(key, way):
    """The two were shown without the numbers and signs of what will stand there (24th)."""
    d, (game, me, foe) = CARDS[key], table("Shaman" if CARDS[key].kind == "power" else "Druid")
    g, s = game.core, game.core.sides[me]
    s.mana, s.life = 9, 10
    stand(game, me, "storm_spirit")  # a spell deals 1 more
    prey, stood = stand(game, foe, "ember_mountain"), len(s.board)
    source = s.power_id if d.kind == "power" else hold(game, me, key)[0]
    shown, hp, held = seen(game)["cards"][str(source)]["ways"][way], g.minion(prey)[1].hp, len(s.hand) - (d.kind != "power")
    assert "ways" not in seen(game, foe)["cards"].get(str(source), {}), "a card of the hand is not seen"
    g.do(Move("power" if d.kind == "power" else "play", source, prey if d.kind == "spell" else 0, way))
    drawn = len(s.hand) - held
    assert ("raw" in shown["text"]) == (drawn > 0)
    if d.kind == "spell":
        assert f"Deal {hp - g.minion(prey)[1].hp} damage" in shown["text"]
        return
    there = seen(game)["cards"][str(s.board[stood].id)]
    assert all(shown[k] == there[k] for k in ("name", "art", "attack", "health", "printed_attack", "printed_health", "keywords"))
    if "to your hero" in shown["text"]:
        assert f"Restore {s.life - 10} Health" in shown["text"]


# --- What they can deal ------------------------------------------------------------------------------------------------------------------

POWERS = {"Hunter": (["trapper"], ""), "Mage": (["trapper"], "hero"), "Druid": (["trapper"], ""), "Priest": (["trapper", "mercy_turned"], "own"),
          "Shaman": (["trapper", "tide_walker"], ""), "Rogue": (["trapper"], None)}  # who stands there, and what the power is used on


@pytest.mark.parametrize("cls", POWERS)
def test_the_sword_counts_the_hero_power(cls):
    """Matches were lost by just that much (23rd): the other side does all it can, and that is what stood on the hero before."""
    game, me, foe = table("Warrior", cls)
    g, s, (others, aim) = game.core, game.core.sides[foe], POWERS[cls]
    ids = [stand(game, foe, k) for k in others]
    s.life = 20
    lay(game, foe, *["old_river"] * 4)
    said = seen(game)["you"]
    assert (said["threat_by_power"] > 0) == (aim is not None)
    make(game, "end")
    assert seen(game)["you"]["threat"] == said["threat"], "the same once their turn has begun"
    if aim is not None:
        make(game, next(id for id in legal(game) if id.startswith(f"power:{s.power_id}" + {"hero": f":{g.sides[me].hero_id}", "own": f":{s.hero_id}", "": ""}[aim])))
    for blow in [*ids, *([s.hero_id] if g.hero_attack(foe) else [])]:
        make(game, f"attack:{blow}:{g.sides[me].hero_id}")
    assert g.sides[me].hurt == said["threat"] and seen(game)["you"]["threat"] == 0


def test_the_sword_says_what_they_can_deal():
    """Nothing warned that what stood there could end the match; then it was too small four times, each a lost match (23rd, 24th)."""
    game, me, foe = table("Warrior", "Paladin")
    g, threat = game.core, lambda: seen(game)["you"]["threat"]
    atk = lambda *keys: sum(CARDS[k].atk for k in keys)
    assert threat() == 0
    held = stand(game, foe, "pack_mother", "beast_friend", "trapper")
    assert threat() == atk("pack_mother", "beast_friend", "trapper")
    g.minion(held)[1].frozen = 2
    assert threat() == atk("pack_mother", "beast_friend")
    wall = g.minion(stand(game, me, "trapper"))[1]
    wall.kw |= TAUNT  # the smaller one has to go for it
    assert threat() == atk("pack_mother")
    wall.kw |= SHIELD  # and now both
    assert (threat(), seen(game)["foe"]["threat"]) == (0, atk("trapper"))
    wall.sick = True
    assert seen(game)["foe"]["threat"] == 0

    # 13 was said, and he died of 20: a Lifesteal blow heals her side, and Mercy Turned makes a wound of that.
    game, me, foe = table("Paladin", "Priest")
    stand(game, me, "retainer", "loyal_hound", "retainer", "sworn_brothers", "sworn_brothers")
    stand(game, foe, "stone_breaker", "mercy_turned", "morning_star")
    lay(game, foe, *["old_river"] * 5)
    game.core.sides[me].life, game.core.sides[foe].life = 20, 12
    assert threat() > atk("stone_breaker", "mercy_turned", "morning_star") + seen(game)["you"]["threat_by_power"]

    # Nothing was said before 11: with much to strike at and to heal the look had ended before the first blow.
    game, me, foe = table("Paladin", "Priest")
    stand(game, me, "sworn_brothers", "hearth_keeper", "field_marshal", "wandering_healer", "retainer")
    stand(game, foe, "bell_ringer", "morning_star", "wandering_healer")
    for m in game.core.sides[me].board:
        m.kw = 0
    for m in (*game.core.sides[me].board[:2], game.core.sides[foe].board[0]):
        m.hp -= 2
    game.core.sides[foe].mana = 6
    lay(game, foe, "last_rites", "banner_bearer", "mercy_turned", "candle_priestess", "coal_thrower", "coal_thrower")
    lay(game, me, "field_marshal", "drill_captain", "coal_thrower", "candle_priestess", "muster", "banner_bearer")
    assert threat() >= atk("bell_ringer", "morning_star", "wandering_healer")

    # 6 was said before 9: six stood there, one fell on a wall, and the Retainer called into its place attacked at once.
    game, me, foe = table("Shaman", "Paladin")
    stand(game, me, "fox_spirit", "fox_spirit", "stone_spirit")
    stand(game, foe, "retainer", "fox_guard", "retainer", "retainer", "retainer", "frog")
    lay(game, foe, "field_marshal", "banner_bearer", "banner_bearer", "wandering_healer")
    assert seen(game)["you"]["threat_by_power"] > 0


def test_nothing_that_stands_there_deals_more_than_the_sword_says():
    """The class of those four: in positions out of a played match no blows, power and answers take more than the number on either hero."""
    rnd, looked, g = random.Random(5), 0, deal("Priest", "Hunter", 5).core
    bots = [Bot(seat, "regular", random.Random(seat)) for seat in (0, 1)]
    while not g.over:
        if g.phase == "main" and g.ask is None and rnd.random() < 0.15:
            board = GAME.board(Hearth(g), "p1")
            for seat, who in enumerate(("you", "foe")):
                start = g.clone()
                for s in start.sides:
                    s.hearth = [x._replace(down=False) for x in s.hearth]  # a trap nobody has seen is no part of the number
                if start.active == seat:
                    start.do(Move("end"))
                left = lambda g: g.sides[seat].life + g.sides[seat].armor
                for _ in range(0 if start.over else 12):
                    w = start.clone()
                    while not w.over and (can := [m for m in w.legal() if m.kind in ("attack", "power", "pick")]):
                        w.do(rnd.choice(can))
                    assert left(start) - left(w) <= board[who]["threat"], (g.turn, who)
                    looked += left(start) > left(w)
        g.do(bots[g.seat].move(g))
    assert looked


def test_the_flame_says_what_one_open_card_in_their_fire_adds():
    """A player with a small lead was killed from a fire he could read (23rd); the flame and the power are paid out of the same mana."""
    game, me, foe = table("Warrior", "Paladin")
    s = game.core.sides[foe]

    def adds():
        you = seen(game)["you"]
        return you["threat_from_their_hearth"], you["threat_from_their_hearth_by"]

    lay(game, foe, "old_river", "horned_king")
    assert adds() == (0, None), "more than they can pay"
    lay(game, foe, "aimed_shot")
    bare, by = adds()
    assert bare > 0 and by == "Aimed Shot"
    stand(game, foe, "hound")  # it deals more beside a Beast
    assert adds()[0] > bare
    s.hearth[-1] = s.hearth[-1]._replace(down=True)
    assert adds() == (0, None), "nobody has seen it"
    s.hearth[-1] = s.hearth[-1]._replace(down=False)
    make(game, "end")
    assert adds()[0] > bare, "in their own turn, until they have burned or taken back"
    s.tended = "burn"
    assert adds() == (0, None)

    game, me, foe = table("Warrior", "Hunter")  # whose Arrow costs mana too
    make(game, "end")
    lay(game, foe, "aimed_shot", *["old_river"] * 5)
    s, (shot, arrow) = game.core.sides[foe], (CARDS["aimed_shot"], seen(game)["you"]["threat_by_power"])
    s.mana = shot.cost + 2
    assert seen(game)["you"]["threat"] == arrow and adds()[0] == bare
    s.mana -= 1
    assert adds()[0] == bare - arrow, "not both: the better of the two"

    game, me, foe = table("Mage", "Druid")
    stand(game, me, "trapper")
    lay(game, foe, "green_star", *["old_river"] * 8)
    s = game.core.sides[foe]
    s.hearth[0] = s.hearth[0]._replace(card=s.hearth[0].card._replace(less=6))
    assert adds()[0] == 0, "what a die decides is no part of it"


# --- The end of a match ------------------------------------------------------------------------------------------------------------------

def test_a_killing_blow_is_taken():
    """The blow was refused as a fault of the game: the board of the ended match asked what they could still do, or what a card that counts
    would do now (live, one match in 79; 23rd, 24th). And heroes ended on -1 and -2 (22nd)."""
    for key in COUNTS:
        game, me, foe = table()
        for seat in (0, 1):
            hold(game, seat, key), lay(game, seat, key)
        game.core.sides[foe].life = 1
        make(game, f"attack:{stand(game, me, 'horned_king')}:{game.core.sides[foe].hero_id}")
        assert game.core.over and seen(game)["foe"]["life"] == seen(game, foe)["you"]["life"] == 0
    # A blow is shown with whoever it kills still there: the hero, and their Hearth Keeper who had let them take a stone back.
    game, me, foe = table("Mage", "Hunter")
    lay(game, foe, "old_river", "horned_king", "aimed_shot")
    make(game, "end")
    s = game.core.sides[foe]
    s.tended, s.mana, keeper = "burn", 9, game.core.minion(stand(game, foe, "hearth_keeper"))[1]
    flame = lambda: seen(game)["you"]["threat_from_their_hearth"]
    assert flame() > 0
    keeper.hp = 0
    assert flame() == 0
    keeper.hp, game.core.sides[me].life = 1, 0
    assert not game.core.over and flame() == 0


# --- Burning, mana and numbers -----------------------------------------------------------------------------------------------------------

def test_a_card_burned_off_the_deck_is_shown_and_its_ember_is_aimed():
    """Red Sky Dragon came off the deck into the fire, "Ember: Deal 2 damage to any target" did nothing without a word, and nobody was shown which
    card it had been (a player, 2026-12-29)."""
    game, me, foe = table("Druid", "Mage")
    s = game.core.sides[me]
    s.mana, dragon = 9, game.core.make("red_sky_dragon")
    s.deck.append(dragon)
    before, power = Hearth(game.core.clone()), legal(game)[f"power:{s.power_id}"]
    make(game, power.id)
    beats = GAME.beats(before, game, power, SEATS[me])
    assert [b["shows"] for b in beats if b.get("shows")] == [str(dragon.id)] and dragon.d.name in beats[-1]["says"] and lies(game, dragon.id) == "hearth"
    hero, life = game.core.sides[foe].hero_id, game.core.sides[foe].life
    make(game, f"pick:{hero}")
    assert game.core.sides[foe].life < life and seen(game)["active"] == "you"


def test_a_burn_more_is_spent_first_however_it_came():
    """After the Rogue's power a burn took the turn's one act, and nothing could come back (23rd); a Hearth Keeper called out of the hearth
    gave none in that turn (22nd)."""
    for last in ("burn", "take"):
        game, me, _ = table("Rogue", "Mage")
        s = game.core.sides[me]
        s.mana = 9
        cards, (back, *stones) = hold(game, me, "old_river", "ember_mountain", "anvil_brute"), lay(game, me, "sleight", "red_cut", "roof_runner")
        make(game, f"power:{s.power_id}:{back}")
        make(game, f"burn:{cards.pop()}")
        make(game, f"{last}:{(cards if last == 'burn' else stones).pop()}")
        assert refused(game, f"take:{stones[0]}") and refused(game, f"burn:{cards[0]}"), "no third"
    game, me, foe = table("Warlock", "Mage")
    game.core.sides[me].mana = 9
    first, second, lord = hold(game, me, "coal_thrower", "old_river", "demon_gate")
    make(game, f"burn:{first}:{game.core.sides[foe].hero_id}")
    [keeper] = lay(game, me, "hearth_keeper")
    assert refused(game, f"burn:{second}")
    make(game, f"play:{lord}")
    make(game, f"pick:{keeper}")
    make(game, "pick")  # nobody else
    make(game, f"burn:{second}")


def test_the_next_turn_begins_as_the_board_told():
    """With an empty deck the oldest stones come back: the board still told of their mana, and of a hurt hero (22nd)."""
    game, me, _ = table("Mage", "Hunter")
    s = game.core.sides[me]
    lay(game, me, "old_river", "ember_mountain", "trapper")
    s.deck = s.deck[:1]
    for left in (3, 1, 0):
        s.hearth = s.hearth[:left]
        told, life = seen(game)["you"], s.life
        make(game, "end")
        make(game, "end")
        assert (s.mana, len(s.hearth), s.life < life) == (told["mana_next_turn"], left - told["next_turn_draw_takes"], told["next_turn_draw_hurts"] > 0)


def test_a_card_lost_to_a_full_hand_is_shown():
    """Ten cards in hand, the pile of gone cards one higher, and nothing had said which card it was or why (player, 27th)."""
    game, me, foe = table("Mage", "Warrior")
    make(game, "end")
    s = game.core.sides[me]
    hold(game, me, *["old_river"] * 9)
    lost, before, end = s.deck[-2], Hearth(game.core.clone()), legal(game)["end"]
    make(game, "end")
    [beat] = [b for b in GAME.beats(before, game, end, SEATS[me]) if b["kind"] == "full"]
    assert beat["shows"] == str(lost.id) and lost.d.name in beat["says"] and lost.id in {c.id for c in s.grave}
    assert not [b for b in GAME.beats(before, game, end, SEATS[foe]) if b["kind"] == "full"]


def test_who_was_aimed_at_and_then_strikes_is_told_of_too():
    """Two Mercy Turned took 8 Armor when a healer was played on one of them, and the list said 4 (a player, 2026-12-29)."""
    game, me, foe = table("Priest", "Warrior")
    turned = [stand(game, me, "mercy_turned") for _ in range(2)]
    game.core.minion(turned[0])[1].hp -= 4
    [healer] = hold(game, me, "wandering_healer")
    game.core.sides[me].mana = 9
    before, play = Hearth(game.core.clone()), next(a for a in legal(game).values() if a.source == str(healer) and str(turned[0]) in a.targets)
    make(game, play.id)
    side = [x.core.sides[foe] for x in (before, game)]
    told = [int(n) for b in GAME.beats(before, game, play, SEATS[me]) for n in re.findall(r"their hero \u2212(\d+)", b["says"] or "")]
    assert len(told) == 2 and sum(told) == side[0].life + side[0].armor - side[1].life - side[1].armor


def test_the_last_board_is_drawn_whatever_is_held_as_the_hero_falls():
    """A match was won with Forest Kirin and three others beside the last blow, and their hero stood whole with 7 Health behind "You won": a card that
    summons was tried out for room in a match that was over, and the board before it stayed (a player, 2026-12-29)."""
    keys = [k for k, d in CARDS.items() if d.kind not in ("hero", "power")]
    for low in range(0, len(keys), 9):
        for standing in (3, 5):
            game, me, foe = table("Druid", "Rogue")
            hold(game, me, *keys[low:low + 9])
            lay(game, me, *keys[low:low + 9])
            hold(game, foe, *keys[low:low + 9])
            lay(game, foe, *keys[low:low + 9])
            for side in (me, foe):
                stand(game, side, *["loyal_hound" if "loyal_hound" in CARDS else "hound"] * standing)
            game.core.sides[me].mana, game.core.sides[foe].life = 30, 1
            last = next(a for a in legal(game).values() if a.kind == "attack" and str(game.core.sides[foe].hero_id) in a.targets)
            make(game, last.id)
            assert game.core.over
            assert GAME.at_end(game, SEATS[me])["foe"]["life"] == GAME.at_end(game, SEATS[foe])["you"]["life"] == 0


def test_mirror_maiden_is_seen_before_she_is_a_copy():
    """She came out of their hand as the copy she had become, and nobody could tell where that one was from (player, 28th)."""
    game, me, foe = table("Mage", "Shaman")
    make(game, "end")
    [maiden], other = hold(game, foe, "mirror_maiden"), stand(game, me, "temple_guardian")
    game.core.sides[foe].mana = 9
    before, play = Hearth(game.core.clone()), next(a for a in legal(game).values() if a.source == str(maiden) and str(other) in a.targets)
    make(game, play.id)
    lands, turns = GAME.beats(before, game, play, SEATS[me])
    assert (lands["kind"], lands["set"][f"cards.{maiden}"]["name"]) == ("lands", "Mirror Maiden")
    assert (turns["kind"], turns["set"][f"cards.{maiden}"]["name"], turns["says"]) == ("copy", "Temple Guardian", "Mirror Maiden is now a copy of Temple Guardian")


COUNTED = {  # what is there beside the card
    "aimed_shot": lambda game, me, foe: stand(game, me, "hound"),
    "red_cut": lambda game, me, foe: setattr(game.core.sides[me], "played", 1),
    "shield_rush": lambda game, me, foe: setattr(game.core.sides[me], "armor", 7),
    "last_fire": lambda game, me, foe: lay(game, me, "old_river", "trapper", "old_river"),
    "iron_wall": lambda game, me, foe: stand(game, foe, "trapper", "trapper", "trapper"),
    "loose_the_hounds": lambda game, me, foe: stand(game, foe, "trapper", "trapper"),
    "strike_force": lambda game, me, foe: setattr(game.core.sides[me], "taken", 3),
    "ember_blade": lambda game, me, foe: setattr(game.core.sides[me], "melted", 2),
    "lone_shadow": lambda game, me, foe: setattr(game.core.sides[me], "played", 2),
}


@pytest.mark.parametrize("key", COUNTS)
def test_what_a_card_comes_to_is_what_it_then_does(key):
    """Ember Blade showed 2 in the hand and lay there with 3; nothing told how many Shades Out of the Dark would bring (22nd, 23rd)."""
    game, me, foe = table("Mage", "Warrior")
    game.core.sides[me].mana = 9
    [card] = hold(game, me, key)
    COUNTED[key](game, me, foe)
    before = seen(game)
    shown = before["cards"][str(card)]
    ways = [id for id in legal(game) if id.startswith(f"play:{card}")]
    make(game, next((id for id in ways if id.endswith(f":{game.core.sides[foe].hero_id}")), ways[0]))
    after = seen(game)
    came = {"hurt": lambda: after["foe"]["damage_this_turn"] - before["foe"]["damage_this_turn"], "armor": lambda: after["you"]["armor"] - before["you"]["armor"],
            "board": lambda: len(after["you"]["minions"]) - len(before["you"]["minions"])}
    if COUNTS[key] in came:
        assert came[COUNTS[key]]() == shown["now"] > 0
    else:
        assert all(after["cards"][str(card)][k] == shown[k] for k in ("attack", "health"))


@pytest.mark.parametrize("life", (9, 4))
def test_a_card_that_was_played_says_what_it_came_to(life):
    """The last page showed Red Cut with the 2 it deals alone, and it had dealt 4 (player, 27th); held up as the enemy's it said no number."""
    game, me, foe = table("Rogue", "Paladin")
    game.core.sides[me].mana, game.core.sides[me].played, game.core.sides[foe].life = 9, 1, life
    [card] = hold(game, me, "red_cut")
    before = Hearth(game.core.clone())
    make(game, f"play:{card}:{game.core.sides[foe].hero_id}")
    look = GAME.at_end if game.core.over else GAME.board
    for seat in SEATS:
        assert look(game, seat)["cards"][str(card)]["now"] == 4 == before.core.sides[foe].life - game.core.sides[foe].life
    if not game.core.over:
        make(game, "end")
        assert "now" not in seen(game)["cards"][str(card)], "that was then"


def test_the_last_fire_tells_its_whole_blow():
    """At 7 life a blow of 14 was told as 7, the life that was left, and all of it in one flame (22nd)."""
    game, me, foe = table("Warlock", "Rogue")
    [card], stones = hold(game, me, "last_fire"), lay(game, me, *["old_river"] * 7)
    game.core.sides[me].mana, game.core.sides[foe].life = 8, 7
    said, match = seen(game)["cards"][str(card)]["now"], seated(game)
    assert match.act(f"play:{card}") is None
    step = match.steps[-2]
    assert [b["source"] for b in step.beats] == [str(s) for s in stones], "each stone lands by itself"
    assert (step.board["foe"]["damage_this_turn"], step.board["foe"]["life"]) == (said, 0) and said > 7


CHOOSE = sorted({k for k, d in CARDS.items() if d.target in ("own:stone", "foe:stone")} | {"pour", "feed_the_fire", "blood_rite", "star_charts", "grandmaster", "demon_gate"})


@pytest.mark.parametrize("key", CHOOSE)
def test_what_a_stone_wears_is_what_choosing_it_does(key):
    """Molten Steel asked for a stone, and each wore what it costs taken back (2, 0, 3) and not the blow (5, 2, 4) (24th)."""
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana = 9
    for seat in (me, foe):
        lay(game, seat, "old_river", "coal_thrower", "moon_spark", "ember_mountain")  # a dear and a cheap minion, a spell with an Ember, a dear one
    lay(game, me, "jaws")
    hold(game, me, "smelt", "old_river", "moon_spark")
    prey, [card] = stand(game, foe, "old_river"), hold(game, me, key)
    says = seen(game)["cards"][str(card)].get("does")
    if aimed := CARDS[key].target in ("own:stone", "foe:stone"):
        picks = {a.targets[0]: id for id, a in legal(game).items() if a.targets and a.source == str(card)}
    else:
        ways = [id for id in legal(game) if id.startswith(f"play:{card}")]
        make(game, next((id for id in ways if id.endswith(f":{prey}")), ways[0]))
        says = seen(game)["ask"]["does"]
        picks = {(a.targets or (a.source,))[0]: id for id, a in legal(game).items() if a.kind == "pick"}
    if key in ("stone_breaker", "trapper"):
        assert aimed and says is None, "melted for them, or set again: nothing is counted"
        return
    assert says and set(says) <= set(picks)
    was = seen(game)
    for id, does in says.items():
        after = game.copied()
        make(after, picks[id])
        now, of = seen(after), was["cards"][id]
        gained = lambda k: now["you"][k] - was["you"][k]
        on = [now["cards"][m] for m in now["you"]["minions"]]
        left = next((now["cards"][m]["health"] for m in now["foe"]["minions"] if m == str(prey)), None)
        match does["as"]:
            case "damage": assert left in (CARDS["old_river"].hp - does["n"], None)
            case "hurts": assert does["n"] == gained("damage_this_turn")
            case "armor": assert does["n"] == gained("armor")
            case "attack": assert CARDS[key].atk + does["n"] == now["cards"][str(card)]["attack"]
            case "body": assert (does["attack"], does["health"]) in {(m["attack"], m["health"]) for m in on}
            case "cost": assert does["n"] in {now["cards"][c]["cost"] for c in [*now["you"]["hand"], *now["you"]["hearth"]] if now["cards"][c]["name"] == of["name"]}
            case other: assert other == "ember" and does["n"] > 0


def test_what_a_number_is_made_of_sums_to_it():
    """A card that a trap had sent back cost 2 more, in the gold of a gain, and nothing said why (23rd)."""
    game, me, _ = table("Paladin", "Druid")
    [card], s = hold(game, me, "drill_captain"), game.core.sides[me]
    why = lambda: seen(game)["cards"][str(card)].get("why")
    assert why() is None
    s.hand[0] = s.hand[0]._replace(less=-2)
    assert "a trap sent it back" in why()
    changed = 0
    for i, cls in enumerate(("Paladin", "Druid", "Shaman")):
        game, dice = deal(cls, "Warlock", 40 + i), random.Random(i)
        g = game.core
        while not g.over:
            for seat, s in enumerate(g.sides):
                for c in s.hand:
                    parts = [n for n, _ in _cheaper(g, seat, c)]
                    assert c.d.cost - sum(parts) == g.cost(seat, c), c
                    changed += bool(parts)
                for m in (m for m in s.board if CARDS[m.key].size is None):
                    parts = _stronger(g, seat, m)
                    assert max(0, CARDS[m.key].atk + sum(a for a, _, _ in parts)) == g.attack_of(seat, m) and CARDS[m.key].hp + sum(h for _, h, _ in parts) == m.top, m.key
                    changed += bool(parts)
            make(game, min(legal(game).values(), key=lambda a: (a.kind == "end", dice.random())).id)
    assert changed


# --- What a card says --------------------------------------------------------------------------------------------------------------------

@pytest.mark.parametrize("cls, key", [("Priest", "last_rites"), ("Warrior", "hammer_ring"), ("Priest", "ash_gleaner"), ("Mage", "mirror_maiden")])
def test_what_would_only_hurt_your_own_can_be_refused(cls, key):
    """Ruling (22nd): with only your own standing there, an Ember had to hit one of them, and Mirror Maiden had to become a lesser one."""
    game, me, _ = table(cls)
    mine, [card, *_] = stand(game, me, "temple_guardian"), hold(game, me, key, "last_rites")
    game.core.sides[me].mana = 7
    if key == "ash_gleaner":  # it burns another card, and that one's Ember asks
        make(game, f"play:{card}:{lay(game, me, *['lantern_goblin'] * 6)[0]}")
        make(game, next(id for id, a in legal(game).items() if a.label == "Burn Last Rites"))
        make(game, next(id for id, a in legal(game).items() if not a.targets))
    else:
        id = f"{'play' if key == 'mirror_maiden' else 'burn'}:{card}"
        ways, look = [a for a in legal(game).values() if a.id.startswith(id)], seated(game).preview(id)["board"]
        assert len(ways) == 2, "on your own, or on nobody"
        make(game, id)
        assert look["cards"][str(mine)]["health"] == CARDS["temple_guardian"].hp
    assert game.core.minion(mine)[1].hp == CARDS["temple_guardian"].hp and game.core.ask is None
    assert key != "mirror_maiden" or game.core.minion(card)[1].key == key


def test_a_card_speaks_to_the_one_who_reads_it():
    """Their Old Fox said "Your other Beasts have +1 Attack" and meant theirs; Echo did not say that burning it deals 1 (23rd). On every card whoever is
    "you" where it is printed is "they" across the table, and an enemy there is "you"."""
    named = lambda text, who: len(re.findall(rf"\b(?:{who})\b", text, re.I))
    for d in CARDS.values():
        across = d.across or d.text
        assert named(across, "they|them|their") >= named(d.text, "you|your") and named(across, "you|your") >= named(d.text, "enemy|enemies"), d.name
        assert not named(across, "enemy|enemies"), d.name
        says = printed(d, across=True)
        assert (says["ember"] is not None, says["trap"] is not None) == (d.ember is not None, d.is_trap), d.name
        assert says["glow"] is not None or (d.glow is None and d.glow_aura is None), d.name
    game, me, foe = table("Warlock", "Hunter")
    stand(game, me, "banner_bearer"), stand(game, foe, "pack_leader"), lay(game, foe, "stone_breaker")
    said = lambda seat: {c["name"]: c.get("across", c["text"]) for c in seen(game, seat)["cards"].values()}
    mine, theirs = said(me), said(foe)
    assert mine["Old Fox"] == "Beast. Their other Beasts have +1 Attack." and theirs["Old Fox"] == CARDS["pack_leader"].text
    assert mine["Stone Breaker"] == "When played: They melt a stone in your hearth." and mine["Banner Bearer"] == CARDS["banner_bearer"].text
    lay(game, foe, "jaws", down=True)
    assert {t["name"]: t["across"] for t in seen(game)["foe"]["traps_unseen"]}["Jaws"].startswith("When you play a minion, they")


def test_what_they_can_deal_counts_the_ember_their_power_burns_again():
    """The Rogue took Red Sky Dragon back and burned it again for 2 in every turn, and "They can deal 12" left it out (player, 29 December 2026)."""
    game, me, foe = table("Mage", "Rogue")
    [dragon] = lay(game, foe, "red_sky_dragon")
    said = seen(game, me)["you"]
    assert (said["threat"], said["threat_from_their_hearth"], said["threat_from_their_hearth_burned"]) == (0, 2, "Red Sky Dragon")
    make(game, "end")
    make(game, next(a.id for a in legal(game).values() if a.kind == "power" and str(dragon) in a.targets))
    make(game, f"burn:{dragon}:{game.core.sides[me].hero_id}")
    assert game.core.sides[me].life == LIFE - 2


def test_a_card_lies_where_the_board_names_it_first():
    """The page takes the first place that names a card for the place it lies in. What the tutorial points at stood before the sides' own rows: a minion that died had only
    "moved", did not break, and was missing in "What happened" (two players, 29 December 2026)."""
    def first_places(value, path=""):
        if isinstance(value, str) and value in board["cards"]:
            places.setdefault(value, path)
        elif isinstance(value, list):
            for v in value:
                first_places(v, path)
        elif isinstance(value, dict):
            for key, v in value.items():
                if key != "cards" or path:
                    first_places(v, f"{path}.{key}" if path else key)
    rng, seen_in = random.Random(3), set()
    for seed in range(4):
        game = table(*CLASSES[seed * 2:seed * 2 + 2])[0]
        while not game.core.over and game.core.turn < 24:
            for seat in (0, 1):
                board, places = seen(game, seat), {}
                first_places(board)
                seen_in |= {re.sub(r"^(you|foe)\.", "", p) for p in places.values()}
            make(game, rng.choice(list(legal(game))))
    assert seen_in <= {"hero", "power", "weapon", "hearth", "hand", "minions", "graveyard", "ask.cards"}, seen_in

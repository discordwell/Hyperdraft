"""What the table of Minecraft tells a player is so: each test names what was said wrongly, or promised, and when (December 2026).
What all twelve games promise is held once for all of them (`matches.py`)."""
from __future__ import annotations

import random
import re

import pytest

from src.ai.minecraft.port import PORT, SEATS, materials
from src.engine import minecraft_core as C
from src.table.game import Setup
from src.table.games.minecraft import GAME, words_across
from src.table.match import Match
from tests.table.minecraft_scene import DAY, FOE, ME, NIGHT, Scene, played_through
from tests.table.two_readings import faults


# 23: an Iron Golem that a Shulker Sentry sent back was told as "7 -> 0", before the strike and after it.
@pytest.mark.parametrize("mover", [ME, FOE])
def test_a_mob_that_goes_back_to_hand_is_not_told_as_destroyed(mover):
    s = Scene(mine="Iron Golem lane0", theirs="Shulker Sentry lane0", turn=mover)
    strike = "strike Iron Golem > their Shulker Sentry" if mover == ME else "strike their Shulker Sentry > Iron Golem"
    assert all("Iron Golem back to hand" in s.told(strike, reader) for reader in (ME, FOE))
    assert s.id("Iron Golem") in s.do(strike).w.seats[ME].hand


# 23: "Glissa, the Traitor 3 -> 0, Iron Golem 7 -> 0": where one change ended and the next began could not be read.
def test_what_a_blow_does_can_be_told_apart_when_a_name_has_a_comma():
    said = Scene(mine="Glissa, the Traitor lane0", theirs="Iron Golem lane0").told("strike Glissa, the Traitor > their Iron Golem")
    golem, glissa = said[said.rindex("(") + 1:-1].split("; ")
    assert golem.startswith("Iron Golem ") and glissa.startswith("your Glissa, the Traitor ")


# 22: beside a Crafting Table an Iron Sword strikes for 5, and the line said 3. What can be crafted is shown as it will be, and costs what it says.
@pytest.mark.parametrize("beside", ["", "Crafting Table sq0, Enchanting Table sq1"])
def test_what_can_be_crafted_shows_what_is_then_crafted(beside):
    s = Scene(mine=beside)
    before, told = s.seen(), s.told("craft sword")
    s.do("craft wall > sq4; craft sword")
    after = s.seen()
    assert after["cards"][s.w.grid[ME][4]]["health"] == before["cards"]["wall"]["health"]
    strikes = after["you"]["strike"]
    assert before["cards"]["sword"]["says"] == after["cards"][after["you"]["gear"]["weapon"]]["says"] == f"Your strike deals {strikes}." and told.endswith(f"your strike deals {strikes}")
    paid = {m: n - after["you"]["materials"][m] for m, n in before["you"]["materials"].items()}
    assert paid == {m: sum(before["you"]["crafts"][r].get(m, 0) for r in ("wall", "sword")) for m in paid}


# A promise of 22: what lies over the ground of a lane is what mining it brings, now and one deeper, with all that your cards add.
@pytest.mark.parametrize("beside", ["", "Furnace sq0, Vorinclex, Voice of Hunger lane1"])
@pytest.mark.parametrize("lane", range(3))
def test_what_lies_over_the_ground_is_what_mining_it_brings(lane, beside):
    s = Scene(mine=beside)
    for depth in range(1, C.DEEPEST + 1):
        ground, told, had = s.seen()["lanes"][lane]["you"], s.told(f"mine {lane}"), list(s.w.seats[ME].mats)
        s.do(f"mine {lane}")
        got = [now - was for now, was in zip(s.w.seats[ME].mats, had)]
        assert ground["gives"] == {name: n for name, n in zip(C.MATERIALS, got) if n} and told.endswith(": " + materials(got))
        assert ground["gives_deeper"] == (s.seen()["lanes"][lane]["you"]["gives"] if depth < C.DEEPEST else None)
        s.do("end; end")


# A promise of 22: the clock says in how many turns the night, the morning and the end of a fog come.
@pytest.mark.parametrize("turn, fog", [(0, False), (3, False), (5, True), (7, True)])
def test_the_hour_and_the_fog_come_and_go_when_their_numbers_say(turn, fog):
    s = Scene(torches=(0, 1, 2), turn=turn, hand="Fog Roll", their_hand="Fog Roll")
    if fog:
        s.do("play Fog Roll" if turn % 2 == ME else "play their Fog Roll")
    clock = s.seen()["clock"]
    changes, lifts = clock["turns_until_next"], clock["fog_lifts_in"]
    assert changes > 0 and (lifts > 0) == fog
    for gone in range(1, max(changes, lifts) + 1):
        s.do("end")
        assert (C.night(s.w) != (clock["now"] == "night")) == (gone >= changes) and C.lane_lit(s.w, 0) == (gone >= lifts)


# A promise of 22: a player who is painted as open can be struck, and nobody else can.
@pytest.mark.parametrize("beside, turn, struck", [
    ("", DAY, True), ("Panda Forager lane2", DAY, False), ("Panda Forager lane0", DAY, True), ("Iron Golem lane0", DAY, False),  # guards from another lane
    ("The Man from the Fog lane2", NIGHT, True),  # stands there, and in the dark guards nobody
])
def test_who_is_painted_as_open_in_a_lane_is_who_can_be_struck_there(beside, turn, struck):
    s = Scene(mine=beside, theirs="Zombie lane2", turn=turn).do("mine 2")
    assert s.seen()["you"]["open"] == s.do("end").can("strike their Zombie > you") == struck


# 29: the sign under the red moon said for two rounds, and to both sides, that monsters act in the turn they come; one spent a turn on it and it could not strike.
def test_the_red_moon_promises_a_quick_monster_only_in_the_turn_that_has_it():
    for steps, promised in (("play Blood Moon", True), ("play Blood Moon; end", False), ("play Blood Moon; end; end", False)):
        s = Scene(hand="Blood Moon, Zombie", mats="4w4s4i4r").do(steps)
        clock = s.seen()["clock"]
        assert (clock["blood_moon"], clock["rush"]) == (True, promised), steps


# A promise of 22: the heart says whether they wake when it is empty, and who keeps them from it.
@pytest.mark.parametrize("inside", ["Zombie", "Sleep-Stealer"])
def test_the_heart_says_whether_they_wake_at_0(inside):
    s = Scene(mine=f"{inside} foe5", their_hp=1)
    awake = s.seen()["foe"]["kept_awake_by"]
    assert (awake and s.w.grid[FOE][awake]) == (s.id(inside) if inside == "Sleep-Stealer" else None)
    assert (s.do(f"strike {inside} > you").w.over == ME) == (inside == "Sleep-Stealer")


def refused(s: Scene, name: str) -> dict:
    """Where this card cannot be put, why, and what it points at."""
    return {a.placement or "": (a.disabled_reason, a.targets) for a in s.moves() if a.source == s.id(name) and a.disabled_reason}


# 24: a worker, and a mob set down where it may not come, went back without a word.
def test_who_may_not_come_or_mine_there_says_why():
    s = Scene(hand="Panda Forager, Carnophage", turn=NIGHT, torches=(0,))
    assert {k: why for k, (why, _) in refused(s, "Panda Forager").items() if k in ("lane0", "lane1")} == {"lane1": "Folk come only where it is lit"}
    assert {k: why for k, (why, _) in refused(s, "Carnophage").items() if k in ("lane0", "lane1")} == {"lane0": "Monsters come only where it is dark"}
    dark = Scene(mine="Steve's Helper lane0", turn=NIGHT)
    assert refused(dark, "Steve's Helper")["ground0"][0] == "Folk mine only where it is lit"
    assert refused(Scene(mine="Steve's Helper lane0").do("mine 0"), "Steve's Helper")["ground0"][0] == "It was mined this turn"
    assert "ground0" not in refused(Scene(mine="Steve's Helper lane0"), "Steve's Helper")


# 23: a hand of monsters by day, the cave lit behind a guard, and no word of what to do about it.
def test_a_monster_kept_out_by_a_torch_names_the_torch_until_it_is_struck_out():
    s = Scene(hand="Carnophage", torches=(2,))
    assert refused(s, "Carnophage")[""] == ("Monsters come only into the dark, and a torch lights the cave. Strike it out first.", ("torch2",))
    assert s.do("hit 2 > torch").can("play Carnophage > lane2")
    s = Scene(hand="Carnophage", torches=(2,), theirs="Snow Golem lane2-4")
    assert refused(s, "Carnophage")[""] == ("Monsters come only into the dark, and a torch lights the cave. Destroy its guard, Snow Golem, then strike it out.", ("torch2",))
    assert not s.can("hit 2 > torch")
    assert not any(aim for _, aim in refused(Scene(hand="Carnophage", torches=(2,), mats="0w"), "Carnophage").values()), "it is not the light that keeps it"


# 23: whose coming puts a torch out was seen only when it was out.
def test_what_a_monster_does_to_a_torch_is_said_before_it_comes():
    s = Scene(hand="Lost Soul, Herobrine", torches=(0, 1))
    assert "the torch in the forest goes out" in s.told("play Lost Soul > lane0") and "torch" not in s.told("play Lost Soul > lane2")
    assert "the torches in the forest and the hills go out" in s.told("play Herobrine > lane2")


# 24: Glistening Oil said "a mob" and would not take the one inside the player's own base. A card says whether it takes any mob, an enemy one, one in a lane.
def test_a_card_that_takes_a_mob_says_which_it_takes():
    s = Scene(mine="Phantom lane0, Phantom foe0", theirs="Phantom lane0, Phantom foe0-2", turn=NIGHT)
    s.w.seats[ME].hp, takes = 1, {}
    for m in s.w.pieces.values():
        m.hp = min(m.hp, 1) if m.card.mob else m.hp  # small enough for all of them
    for name, spec in C.CARDS.items():
        if spec.kind == C.EVENT and spec.aim and (found := set(spec.aim(s.w, ME))) & {s.id("their Phantom"), s.id("their Phantom 2")}:
            takes[name], said = found, spec.text.lower()
            assert ("enemy mob" in said) != bool({s.id("Phantom"), s.id("Phantom 2")} & found), name
            assert ("in a lane" in said) != (s.id("their Phantom 2") in found), name
    assert {"Glistening Oil", "Putrefy", "TNT Blast", "Disfigure", "Drag to the Dark"} <= set(takes)


# ---- 22 (ADDENDUM-40, what has a drawback can be refused): a Skinwalker may stay what it is

def at_the_table(s: Scene) -> Match:
    match = Match("0" * 16, Setup("minecraft", ("horrors", "raider"), ME, "regular", 3))
    match.game.world = s.w
    match._listed = PORT.legal(match.game, PORT.decision(match.game))
    match._publish()
    return match


def test_skinwalker_may_stay_what_it_is():
    s = Scene(hand="Skinwalker", theirs="Lost Soul lane1")
    match, skin = at_the_table(s), s.id("Skinwalker")
    assert match.act(f"play:{skin}:lane2") is None
    soul, stay = match.legal()
    assert stay.label == "Skinwalker: stay what it is"
    assert [match.preview(m.id)["board"]["cards"][skin]["name"] for m in (soul, stay)] == ["Lost Soul", "Skinwalker"]
    assert stay.label in GAME.listed(match.legal()) and GAME.lines(match.game, SEATS[ME], "", .2, 3)[0][0].label == stay.label, "a visiting AI is told"
    assert match.act(stay.id) is None and match.game.world.pieces[skin].card.name == "Skinwalker" and match.game.world.ask is None


@pytest.mark.parametrize("theirs", ["", "Skinwalker lane1"])
def test_skinwalker_asks_nothing_where_it_would_change_nothing(theirs):
    assert Scene(hand="Skinwalker", theirs=theirs).do("play Skinwalker > lane2").w.ask is None


# 23: strike with a Whispering Wraith, read the name of the card that they lose, take the strike back.
@pytest.mark.parametrize("known", [False, True])
def test_a_strike_that_shows_a_card_of_theirs_cannot_be_taken_back(known):
    s = Scene(mine="Whispering Wraith lane0", their_hand="Chest")
    s.w.seats[FOE].shown = frozenset({s.id("their Chest")} if known else ())
    match, strike = at_the_table(s), f"strike:{s.id('Whispering Wraith')}:base"
    assert match.preview(strike)["sure"] == known and match.act(strike) is None
    assert match.board()["foe"]["graveyard"] == [s.id("their Chest")] and (match.undo_refusal is None) == known


# 23: a player reads "you" as himself. On their cards "you" is the reader, wherever those lie, and no word that means him calls him somebody else.
def test_a_card_of_theirs_speaks_to_whoever_reads_it():
    assert not {n: a for n, d in C.CARDS.items() if (a := words_across(d) or d.text) and re.search(r"\b(other player|other base|enemy|the player)\b|\blit for you", a)}
    by_hand = ("Beacon", "Explore Map", "Strip Mine", "Find Diamonds")
    plain = [d for n, d in C.CARDS.items() if d.text and n not in by_hand and not re.search(r"other (player|base)|the player|enemy", d.text)]
    assert len(plain) > 30 and [wrong for d in plain for wrong in faults(d.text, words_across(d))] == []
    board = Scene(mine="Chest sq0", theirs="Chest sq0, Wither lane1, Enchanting Table sq1", their_gear="Diamond Sword", hand="Chest").seen()
    said = {side: {c["name"]: c.get("across", c["says"]) for c in board["cards"].values() if c.get("side") == side} for side in ("you", "foe")}
    assert said["you"]["Chest"].startswith("When your turn") and said["foe"]["Chest"].startswith("When their turn")
    assert "you take" in said["foe"]["Wither"] and said["foe"]["Bed"].startswith("When they would fall, they wake here")
    worn = board["cards"][board["foe"]["gear"]["weapon"]]
    assert worn["across"].startswith(f"Their strike deals {board['foe']['strike']}.") and "across" not in board["cards"][board["you"]["hand"][0]]


# 24, the first ten minutes of a new player: red corners lay under a player out of reach, and a click there moved the mob. Whatever stands against you is
# struck, and the board says whom a strike at the base meets first, or it says why not, and that is true.
def test_whatever_stands_against_you_is_struck_or_says_truly_why_not():
    said = set()
    for n, (game, moves) in enumerate(played_through(range(12))):
        w = game.world
        if w.ask or n % 3:
            continue
        me, foe, named = w.me, 1 - w.me, lambda x: w.pieces[x].card.name if x in w.pieces else ""  # noqa: E731
        meets = {how: [SEATS[foe] if q is None else w.grid[foe][q] for q in at] for how, at in GAME.board(game, SEATS[me])["you"]["meets"].items()}
        for m in [m for m in C.mobs(w, me) if C.targets_of(w, m)] + ([None] if not w.seats[me].acted else []):
            own = [a for a in moves if a.kind in ("strike", "hit") and a.source == (m.id if m else SEATS[me])]
            at = {}
            for a in own:
                at.setdefault(a.placement or a.targets[0], set()).add(a.disabled_reason)
            theirs = {f"base{n}" for n in range(3)} | {f"torch{n}" for n in range(3) if w.torch[n]} | {SEATS[foe]} | {p.id for p in C.mobs(w, foe)}
            if m and m.lane is None:
                theirs |= {p for p in w.grid[foe] if p and w.pieces[p].owner == foe}
            assert theirs <= set(at) and all(len(whys) == 1 for whys in at.values()), "each of them is one or the other"
            for a in own:
                if not a.disabled_reason and a.placement and a.placement.startswith("base"):
                    after = w.copy()
                    after.log = []
                    C.apply(after, (a.kind, m.id, "base") if m else (a.kind, int(a.placement[-1]), "base"))
                    hit = next((e for e in after.log if e["is"] in ("hurt", "die", "player")), {})  # none of them: their armor took it
                    assert meets["climbs" if m and "climbs" in m.card.keys else "walks"][int(a.placement[-1])] == hit.get("id", SEATS[foe])
                elif why := a.disabled_reason:
                    said.add(re.sub(r"^.* (?=guards?|stands in)|(forest|hills|cave)", "", why))
                    if name := re.match(r"(.+) guards", why):
                        assert any(not b.disabled_reason and b.targets and named(b.targets[0]) == name[1] for b in own), why
                    if name := re.match(r"Their (.+) stands in the way", why):
                        assert name[1] in {named(meets[how][int(b.placement[-1])]) for how in meets for b in own if not b.disabled_reason and b.placement}, why
                    if lane := re.match(r"Strike their open base down the (\w+)", why):
                        n = C.LANES.index(lane[1])
                        assert at[f"base{n}"] == {None} and SEATS[foe] in (meets["walks"][n], meets["climbs"][n]), why
    assert len(said) >= 6, said


def told_of(s: Scene, steps: str) -> list[dict]:
    """What the core tells the table of these moves, for the log and for what is seen to fly."""
    s.w.log = []
    return s.do(steps).w.log


# 24: a Ratman took a diamond and a Whispering Wraith tore a card, and the log said only what was gone, not who had it.
@pytest.mark.parametrize("name, steps, what", [
    ("Ratman", "play @ > lane2", "rob"), ("Pillager Patrol", "end", "rob"), ("Whispering Wraith", "strike @ > base", "discard"),
    ("Enderman", "play @ > lane2; pick their Wall", "carry"), ("Herobrine", "play @ > lane2", "gust")])
def test_whoever_takes_something_of_the_others_is_named(name, steps, what):
    def scene(there: bool) -> Scene:
        about = dict(mine="Zombie foe0" + ("" if steps.startswith("play") else f", {name} lane0"), hand=name if steps.startswith("play") else "", turn=NIGHT)
        return Scene(**about, theirs="Wall sq1", their_hand="Chest", torches=(0,)) if there else Scene(**about, their_mats="0w")
    s = scene(True)
    assert [s.id(name)] == [e.get("by", e.get("id")) for e in told_of(s, steps.replace("@", name)) if e["is"] == what]
    if what != "carry":
        assert not {"rob", "discard", "gust"} & {e["is"] for e in told_of(scene(False), steps.replace("@", name))}, "and nothing is told where there is nothing"


# 24: two went at the draw, and Sheoldred stood there as if it were nothing to her. What changes a life and is no blow says who does it.
def test_whoever_changes_a_players_health_is_named():
    named, dice = set(), random.Random(1)
    for n, (game, _) in enumerate(played_through(range(20))):
        w = game.world
        if n % 3:
            continue
        after = w.copy()
        after.log = []
        C.apply(after, ("end",) if not w.ask and n % 2 else dice.choice(C.legal(w)))
        for k, e in enumerate(after.log):
            before = after.log[k - 1]
            if e["is"] == "heal" and before["is"] != "reaches":
                assert w.seats[e["seat"]].hp + sum(x["n"] for x in after.log[:k] if x["is"] == "heal") >= C.HEALTH, "nothing to heal"
            if e["is"] == "player" and before["is"] == "reaches":
                assert before["seat"] == e["seat"]
                named.add(w.names[before["id"]])
            elif e["is"] == "player":
                assert any(x["is"] in ("strike", "hit", "shoots") for x in after.log[:k])
    assert len(named) >= 3, named

"""What the wiki of Pokémon says of cards in the middle of a match (`src/wiki/about/pokemon.py`), played on the core."""
from __future__ import annotations

import re

from src.cards.pokemon.printed.cards import CARDS
from src.ai.pokemon.port import SEATS
from src.engine import pokemon_core as C
from src.table.game import table_game
from src.table.games.pokemon import TYPES
from src.wiki import about, pokemon
from src.wiki.about.pokemon import ALWAYS, MONS, RULES, SERVED
from tests.cards.pokemon.test_printed_cards import attack, hand_card, name, pick, position
from tests.wiki.about.played import PLAYED, asked_out_of_turn, plays

SAID = {(a.card, a.ask): a.answer for a in about.read("pokemon")}


def can(g: C.Game, kind: str) -> list[tuple[str, ...]]:
    return [m for m in C.moves(g) if m[0] == kind]


def play(g: C.Game, what: str, *on: str) -> None:
    C.make(g, ("play", hand_card(g, what), *on))


def why(g: C.Game, what: str) -> str | None:
    return C.why_play(g, 0, hand_card(g, what))


def switch(g: C.Game, to: str) -> None:
    C.make(g, next(m for m in can(g, "play") if m[1] == hand_card(g, "Switch") and g.face(g.mon(m[2])).name == to))


def use(g: C.Game, whose: str, on: str) -> None:
    """The Ability of the Pokémon of that name, on another."""
    C.make(g, next(m for m in can(g, "ability") if m[1] == named(g, whose).id and m[2:] in ((), (on,))))
    while g.asked and g.asked.seat == 0:
        pick(g, lambda g, o: o == on) if on in g.asked.options else pick(g)


def named(g: C.Game, cid: str) -> C.Mon:
    return next(m for s in g.seats for m in s.mons() if g.face(m).name == cid)


# ---------------------------------------------------------------- what is made for every card
def test_every_card_says_when_it_can_be_played_or_what_beats_it():
    for card in SERVED:
        assert [a for c, a in SAID if c == card.name], card.name


def test_what_is_said_to_beat_a_card_does_double_damage():
    for card in MONS:
        said = SAID[card.name, f"What beats {card.name}?"]
        assert f"{card.hp} Hit Points" in said and ("two Prize cards" in said) == (card.prizes == 2), card.name
        double = re.search(r"twice the damage from (.*?)\.(?: |$)", said)
        for foe in re.findall(r"\[([^\]]+)\]", double[1]) if double else ():
            a = CARDS[foe]
            assert a.type == card.weak and a.attacks, (card.name, foe)
        prey = SAID.get((card.name, f"Against whom does {card.name} do double damage?"), "")
        for foe in re.findall(r"\[([^\]]+)\]", prey):
            g = position([(card.name, "")], [foe])
            assert g.dealt(0, g.seats[0].active, g.seats[1].active, 50) in (100, 0), (card.name, foe)  # 0: a Mimikyu before an ex


def test_what_an_attack_is_said_to_need_is_enough_for_it():
    letter = {name: k for k, name in TYPES.items()}
    many = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5}
    for card in MONS:
        for i, a in enumerate(card.attacks):
            needs = re.search(rf"{re.escape(a.name)} needs (.*?)(?: and does (\d+))?\. ?", SAID[card.name, f"How much damage does {card.name} do?"])
            paid = "".join(letter.get(kind, "R") * many[n] for n, kind in re.findall(rf"({'|'.join(many)}) (\w+)", needs[1]))
            g, short = position([(card.name, paid)], ["Raikou"]), position([(card.name, paid[1:])], ["Raikou"])
            assert C.why_attack(g, 0, i) is None and C.why_attack(short, 0, i), (card.name, a.name, paid)


def test_who_reaches_the_bench_and_what_keeps_it_off():
    reaching = {card.name: SAID[card.name, ask] for card in MONS if (card.name, ask := f"Can {card.name} hurt a Pokémon on the Bench?") in SAID}
    for one, said in reaching.items():
        g = position([one, "Ralts"], ["Raikou", "Manaphy", "Charizard ex"])
        mine = g.seats[0].active
        damage = "[Manaphy] on that side keeps it off" in said
        assert damage != ("only [Battle Cage] does" in said), one
        if damage:
            assert all(g.guard(0, mine, m) for m in g.seats[1].bench), one
    attacks = {c.name for c in MONS if any(a.anywhere or a.spread for a in c.attacks)}
    assert attacks <= set(reaching)


def test_who_rests_after_its_attack():
    for card in MONS:
        rests = (card.name, f"Can {card.name} attack two turns in a row?") in SAID
        assert rests == any("this Pokémon can't attack" in a.text for a in card.attacks), card.name


def test_a_pokemon_that_rests_may_attack_again_once_it_has_been_on_the_bench():
    g = position([("Miraidon ex", "LLL"), "Raikou"], ["Charizard ex", "Pidgey"], hand=("Switch", "Switch"))
    attack(g, "Photon Blaster")
    C.make(g, ("end",))
    assert not can(g, "attack") and "can't attack" in C.why_attack(g, 0, 0)
    for on in ("Raikou", "Miraidon ex"):
        switch(g, on)
    assert can(g, "attack")


def test_when_an_ability_works():
    for card in MONS:
        if card.ability is None:
            continue
        said = SAID[card.name, f"When does the Ability of {card.name} work?"]
        if card.ability.use is None and card.ability.entry is None:
            assert said.startswith(ALWAYS[card.ability.name])
        ruled = bool(card.tags & {"ex", "radiant"}) and "future" not in card.tags
        g = position([card.name], ["Iron Thorns ex"])
        assert (g.ability(g.seats[0].active) is None) == ruled == ("switched off while [Iron Thorns ex]" in said), card.name


# ---------------------------------------------------------------- what is written
@plays("pokemon", "Does an Ability or a Trainer card end my turn?", "How many Items can I play in a turn?", "Can a Pokémon attack in the turn it evolves?")
def test_only_an_attack_ends_the_turn():
    g = position([("Charmeleon", "RR", 20), "Pidgeot ex"], ["Raikou", "Pidgey"], hand=("Charizard ex", "Ultra Ball", "Nest Ball", "Night Stretcher", "Boss's Orders", "Iono"), discard=("Pidgey",), deck=("Pidgey",) * 9)
    C.make(g, next(m for m in can(g, "evolve") or can(g, "play") if m[1] == hand_card(g, "Charizard ex")))
    while g.asked:
        pick(g)
    for item in ("Nest Ball", "Night Stretcher"):
        play(g, item)
        while g.asked:
            pick(g)
    use(g, "Pidgeot ex", "")
    C.make(g, next(m for m in can(g, "play") if m[1] == hand_card(g, "Boss's Orders")))
    while g.asked:
        pick(g)
    assert why(g, "Iono") and g.mover == 0 and g.seats[0].active.damage == 20
    attack(g, "Burning Darkness")
    assert g.mover == 1


@plays("pokemon", "Can I attack a Pokémon on their Bench?", "What are Tools good for?", "How do I get Energy out of the discard pile?")
def test_what_reaches_the_bench_what_a_tool_does_and_what_brings_energy_back():
    said = SAID["#damage", "Can I attack a Pokémon on their Bench?"]
    reach = {c.name for c in MONS for a in c.attacks if a.anywhere or a.spread}
    assert reach == set(re.findall(r"of \[([^\]]+)\]", said))
    tools = {c.name for c in SERVED if c.kind == C.TOOL and not c.attacks}
    assert tools == set(re.findall(r"\[([^\]]+)\]", SAID["#trainers", "What are Tools good for?"]))
    back = {c.name for c in SERVED for text in (c.text, *(a.text for a in c.attacks), c.ability.text if c.ability else "") if re.search(r"Energy cards?.* from your discard pile", text)}
    assert back == set(re.findall(r"\[([^\]]+)\]", SAID["#energy", "How do I get Energy out of the discard pile?"]))


@plays("pokemon", "How many cards does Iono give?", "Do I get the cards of Super Rod into my hand?", "Must I switch my own Pokémon with Prime Catcher?")
def test_what_three_trainers_leave_behind():
    g = position(["Raikou"], ["Raikou"], hand=("Iono", "Pidgey"), foe_hand=("Pidgey",) * 5, prizes=(6, 2))
    play(g, "Iono")
    assert [len(s.hand) for s in g.seats] == [6, 2]
    g = position(["Raikou"], ["Raikou"], hand=("Super Rod", "Iono"), discard=("Pidgey", "Pidgey", "Fire Energy"))
    before = len(g.seats[0].deck)
    play(g, "Super Rod")
    while g.asked:
        pick(g)
    assert len(g.seats[0].deck) == before + 3 and [name(g, c) for c in g.seats[0].hand] == ["Iono"]
    g = position(["Raikou", "Pidgey"], ["Raikou", "Ralts"], hand=("Prime Catcher",))
    C.make(g, next(m for m in can(g, "play") if m[1] == hand_card(g, "Prime Catcher")))
    while g.asked:
        pick(g)
    assert [g.face(s.active).name for s in g.seats] == ["Pidgey", "Ralts"]


@plays("pokemon", "From whom can Chien-Pao ex discard Energy for Hail Blade?", "Can Electric Generator charge the Pokémon in front?", "Does Munkidori need Darkness Energy?", "How much damage does Do the Wave do with a full Bench?")
def test_where_the_energy_must_lie():
    g = position([("Chien-Pao ex", "WW"), ("Frigibax", "WW")], ["Charizard ex", "Raikou"])
    attack(g, "Hail Blade")
    assert any(e in g.asked.options for e in named(g, "Frigibax").energy)
    g = position(["Raikou", "Raikou"], ["Raikou"], hand=("Electric Generator",), deck=("Lightning Energy",) * 9)
    play(g, "Electric Generator")
    while g.asked:
        C.make(g, C.moves(g)[0])
    assert not g.seats[0].active.energy and len(g.seats[0].bench[0].energy) == 2
    for energy, works in (("P", False), ("D", True)):
        g = position([("Raikou", "", 30), ("Munkidori", energy)], ["Raikou"])
        assert bool(can(g, "ability")) == works
    g = position([("Dipplin", "G"), *["Pidgey"] * 5], ["Iron Thorns ex"], stadium="Festival Grounds")
    attack(g, "Do the Wave")
    assert g.seats[1].active.damage == 100 and g.mover == 0
    attack(g, "Do the Wave")
    assert g.seats[1].active.damage == 200 and g.mover == 1


def test_every_rule_that_is_written_is_played():
    written = {ask for _, ask, *_ in RULES}
    assert written == PLAYED["pokemon"], (written - PLAYED["pokemon"], PLAYED["pokemon"] - written)


@plays("pokemon", "What brings one of theirs to the front besides Boss's Orders?", "Why does Defiance Band do nothing?")
def test_what_works_only_while_behind():
    for prizes, behind in (((4, 3), True), ((3, 3), False), ((2, 3), False)):
        g = position([("Raikou", "LL", 0, "Defiance Band")], ["Charizard ex", "Pidgey"], hand=("Counter Catcher", "Prime Catcher"), prizes=prizes)
        g.seats[0].supporter = True
        assert (why(g, "Counter Catcher") is None) == behind and why(g, "Prime Catcher") is None
        assert g.forecast(0, g.seats[0].active, g.attacks(g.seats[0].active)[0]) == (60 if behind else 30)


@plays("pokemon", "When should I play Switch?", "Can I retreat twice in a turn?", "Can I still attack after changing the Pokémon in front?", "Can a Pokémon attack in the turn I put it down?",
       "Can a Pokémon on the Bench attack?", "Can I play a Supporter and an Item in the same turn?")
def test_switching_is_no_retreat_and_the_new_one_attacks():
    for lock in ("asleep", "paralyzed"):
        g = position([("Pidgey", "R"), ("Raikou", "LL")], ["Charizard ex"], hand=("Switch", "Switch", "Iono", "Raikou"))
        g.afflict(g.seats[0].active, lock)
        assert not can(g, "retreat") and not can(g, "attack")
        switch(g, "Raikou")
        assert can(g, "attack") and can(g, "retreat") and named(g, "Pidgey").status == ()
        play(g, "Iono")
        assert g.phase == "main" and can(g, "attack")
    g = position([("Pidgey", "R"), "Pidgey"], ["Charizard ex"], hand=("Switch", "Raikou"))
    C.make(g, ("bench", hand_card(g, "Raikou")))
    raikou = named(g, "Raikou")
    raikou.energy = [g.seats[0].deck.pop() for _ in range(0)] + list(position([("Raikou", "LL")], ["Pidgey"]).seats[0].active.energy)
    g.cards.update({c: CARDS["Lightning Energy"] for c in raikou.energy if c not in g.cards})
    C.make(g, next(m for m in can(g, "retreat") if m[1] == raikou.id))
    assert not can(g, "retreat") and g.seats[0].active.id == raikou.id and why(g, "Switch") is None


@plays("pokemon", "How do I use Technical Machine: Evolution?")
def test_technical_machine_evolves_two_from_the_bench_and_ends_the_turn():
    g = position([("Munkidori", "R"), "Ralts", "Ralts"], ["Raikou"], hand=("Technical Machine: Evolution",), deck=("Kirlia",) * 4 + ("Fire Energy",) * 6)
    play(g, "Technical Machine: Evolution", g.seats[0].active.id)
    attack(g, "Evolution")
    while g.asked and g.asked.seat == 0:
        pick(g)
    assert [g.face(m).name for m in g.seats[0].bench] == ["Kirlia", "Kirlia"] and g.mover == 1 and g.seats[0].active.tool is None


@plays("pokemon", "Can I use Rare Candy on a Pokémon I just put down?", "Do I need Charmeleon for Charizard ex?", "Can a Pokémon evolve twice in one turn?", "What happens to Energy and damage when it evolves?",
       "Why can’t I do anything in my first turn?")
def test_rare_candy_and_what_stays_on_a_pokemon_that_evolves():
    g = position([("Charmander", "R", 20, "Defiance Band"), "Pidgey"], ["Raikou"], hand=("Rare Candy", "Charizard ex", "Charmander", "Charmeleon"))
    C.make(g, ("bench", hand_card(g, "Charmander")))
    old, new = g.seats[0].active, g.seats[0].bench[-1]
    g.afflict(old, "poisoned")
    assert {m[2] for m in can(g, "play")} == {old.id} and new.id not in {m[2] for m in can(g, "evolve")}
    play(g, "Rare Candy", old.id)
    while g.asked:
        pick(g)
    big = g.seats[0].active
    assert g.face(big).name == "Charizard ex" and big.damage == 20 and big.tool and big.energy and big.status == ()
    for turn in (1, 2):
        g = position([("Charmander", "R"), "Pidgey"], ["Raikou"], hand=("Rare Candy", "Charizard ex", "Charmeleon", "Iono", "Pidgey", "Fire Energy"), turn=turn)
        g.first = 1 - turn % 2
        assert not can(g, "evolve") and why(g, "Rare Candy") and (why(g, "Iono") is None) == bool(can(g, "attack")) == (g.first != 0)
        assert can(g, "bench") and can(g, "energy")


@plays("pokemon", "Who can wear Bravery Charm?", "Can a Pokémon hold two Tools?")
def test_who_a_tool_helps():
    for one, more in (("Miraidon ex", 50), ("Iron Hands ex", 50), ("Charizard ex", 0), ("Charmeleon", 0)):
        g = position([one], ["Raikou"], hand=("Bravery Charm", "Defiance Band"))
        play(g, "Bravery Charm", g.seats[0].active.id)
        assert g.max_hp(g.seats[0].active) == CARDS[one].hp + more and why(g, "Defiance Band")


@plays("pokemon", "Who should get Sparkling Crystal?")
def test_a_crystal_leaves_one_energy_of_either_kind_for_phantom_dive():
    for energy in "RP":
        g = position([("Dragapult ex", energy, 0, "Sparkling Crystal")], ["Raikou"])
        attack(g, "Phantom Dive")
    g = position([("Raikou", "L", 0, "Sparkling Crystal")], ["Raikou"])
    assert not can(g, "attack")


@plays("pokemon", "How do I bring back a Pokémon that was Knocked Out?", "Why did Electric Generator find nothing?", "Which Pokémon does Buddy-Buddy Poffin find?", "How do I use Artazon?", "Can I use a Stadium that they played?")
def test_what_a_search_finds():
    g = position(["Raikou"], ["Raikou"], hand=("Night Stretcher",), discard=("Charizard ex",))
    play(g, "Night Stretcher")
    while g.asked:
        pick(g)
    assert "Charizard ex" in [name(g, c) for c in g.seats[0].hand]
    g = position(["Raikou", "Raikou"], ["Raikou"], hand=("Electric Generator",), deck=("Lightning Energy",) * 4 + ("Pidgey",) * 5)
    top = [name(g, c) for c in g.top(0, 5)]
    play(g, "Electric Generator")
    got = set()
    while g.asked:
        got.add(g.asked.kind)
        C.make(g, C.moves(g)[0])
    assert sum(len(m.energy) for m in g.seats[0].bench) == min(2, top.count("Lightning Energy"))
    small = ("Charmander", "Frigibax", "Ralts", "Dreepy", "Applin")
    assert all(CARDS[n].stage == 0 and CARDS[n].hp <= 70 for n in small) and all(c.hp > 70 for c in MONS if "ex" in c.tags)
    g = position(["Raikou"], ["Raikou"], hand=("Buddy-Buddy Poffin",), deck=(*small, "Miraidon ex", "Raikou", "Kirlia"))
    play(g, "Buddy-Buddy Poffin")
    assert {name(g, c) for c in g.asked.options} == set(small)
    pick(g), pick(g)
    assert len(g.seats[0].bench) == 2
    for owner in (0, 1):
        g = position(["Raikou"], ["Raikou"], deck=("Pidgey", "Miraidon ex", "Radiant Greninja", "Kirlia"), stadium="Artazon")
        g.stadium = (g.stadium[0], owner)
        C.make(g, ("stadium",))
        assert {name(g, c) for c in g.asked.options} == {"Pidgey"}
        pick(g)
        assert [g.face(m).name for m in g.seats[0].bench] == ["Pidgey"] and not can(g, "stadium")
        C.make(g, ("end",))
        assert can(g, "stadium")


@plays("pokemon", "Can I move Energy from the Bench to the front?")
def test_energy_switch_leaves_the_energy_card_of_the_turn():
    g = position([("Raikou", "L"), ("Pidgey", "L")], ["Raikou"], hand=("Energy Switch", "Lightning Energy"))
    play(g, "Energy Switch") if ("play", hand_card(g, "Energy Switch")) in C.moves(g) else C.make(g, can(g, "play")[0])
    while g.asked:
        pick(g, lambda g, o: o == g.seats[0].active.id) if g.seats[0].active.id in g.asked.options and g.asked.kind != "energy" else pick(g)
    assert can(g, "energy") and sum(len(m.energy) for m in g.seats[0].mons()) == 2


@plays("pokemon", "Why does my attack do nothing to Mimikyu?", "How do I get past Mimikyu with Charizard ex?", "Does it count double when Dusknoir puts counters on a weak Pokémon?", "Who gets the Prize card when Dusknoir blows itself up?",
       "Does Weakness count for damage counters?")
def test_counters_get_past_what_stops_damage():
    g = position([("Charizard ex", "RR"), "Dusknoir", ("Chi-Yu", "RR")], ["Mimikyu", "Raikou"])
    zard, mimikyu, chi = g.seats[0].active, g.seats[1].active, named(g, "Chi-Yu")
    assert g.dealt(0, zard, mimikyu, 180) == 0 < g.dealt(0, chi, mimikyu, 60)
    use(g, "Dusknoir", mimikyu.id)
    assert mimikyu.id not in [m.id for m in g.seats[1].mons()] and "Dusknoir" not in [g.face(m).name for m in g.seats[0].mons()]
    assert [len(s.prizes) for s in g.seats] == [5, 5]
    g = position(["Raikou", "Dusknoir"], ["Raikou", "Gardevoir ex", "Charizard ex", "Manaphy"])
    use(g, "Dusknoir", named(g, "Charizard ex").id)
    assert named(g, "Charizard ex").damage == 130
    g = position(["Raikou", "Dusknoir"], ["Raikou", "Gardevoir ex"], stadium="Battle Cage")
    if can(g, "ability"):
        use(g, "Dusknoir", next((m[2] for m in can(g, "ability") if m[2] == named(g, "Gardevoir ex").id), can(g, "ability")[0][2]))
    assert named(g, "Gardevoir ex").damage == 0


@plays("pokemon", "Why do my Abilities not work?", "How do I get Iron Thorns ex out of the front?", "Who retreats for nothing with Latias ex?", "How do I get my Active Pokémon back to the Bench without Energy?")
def test_latias_and_iron_thorns():
    g = position(["Miraidon ex", "Latias ex", "Raikou"], ["Raikou"])
    assert g.retreat_cost(g.seats[0].active) == 0 < CARDS["Miraidon ex"].retreat
    g = position(["Charizard ex", "Latias ex"], ["Raikou"])
    assert g.retreat_cost(g.seats[0].active) == CARDS["Charizard ex"].retreat > 0
    g = position([("Iron Thorns ex", "LLL"), "Latias ex"], ["Raikou"], hand=("Switch", "Prime Catcher"))
    assert g.retreat_cost(g.seats[0].active) == 4 and not can(g, "retreat") and why(g, "Switch") is None
    switch(g, "Latias ex")
    assert g.ability(named(g, "Latias ex")) is not None


@plays("pokemon", "Does Dipplin attack again after a Knock Out?", "Why did Dipplin attack only once?", "Can Chi-Yu get rid of Festival Grounds?", "How do I use Thwackey?")
def test_the_festival():
    g = position([("Dipplin", "G"), *["Pidgey"] * 4], ["Ralts", "Pidgey", "Charizard ex"], stadium="Festival Grounds")
    attack(g, "Do the Wave")
    pick(g, lambda g, o: g.face(g.mon(o)).name == "Pidgey")
    assert g.mover == 0 and {m[0] for m in C.moves(g)} == {"attack", "end"} and len(g.seats[0].prizes) == 5
    attack(g, "Do the Wave")
    assert g.mover == 1 and len(g.seats[0].prizes) == 4
    for owner, gone in ((1, True), (0, False)):
        g = position([("Chi-Yu", "RR")], ["Miraidon ex"], stadium="Festival Grounds")
        g.stadium = (g.stadium[0], owner)
        attack(g, "Scorching Earth")
        assert (g.stadium is None) == gone
    fronts = {c.name for c in MONS if c.ability and c.ability.name == "Festival Lead"}
    assert fronts == {"Dipplin", "Goldeen", "Seaking"}
    for front in ("Dipplin", "Goldeen", "Seaking", "Raikou"):
        g = position([front, "Thwackey"], ["Raikou"])
        assert bool(can(g, "ability")) == (front in fronts)


@plays("pokemon", "Does Manaphy stop Phantom Dive?", "Battle Cage or Manaphy?", "Does Radiant Greninja hit Weakness on the Bench?")
def test_manaphy_and_the_cage_do_different_work():
    for bench, cage, counters, shuriken in (("Raikou", None, 60, 90), ("Manaphy", None, 60, 0), ("Raikou", "Battle Cage", 0, 90)):
        g = position([("Dragapult ex", "RP")], ["Miraidon ex", "Miraidon ex", bench], stadium=cage)
        attack(g, "Phantom Dive")
        while g.asked and g.asked.seat == 0:
            C.make(g, C.moves(g)[0])
        assert sum(m.damage for m in g.seats[1].bench) == counters
        g = position([("Radiant Greninja", "WWC".replace("C", "W"))], ["Miraidon ex", "Charizard ex", bench], stadium=cage)
        assert g.dealt(0, g.seats[0].active, g.seats[1].bench[1], 90) == shuriken
    g = position([("Radiant Greninja", "WWW")], ["Chi-Yu", "Chi-Yu"])
    assert [g.dealt(0, g.seats[0].active, m, 90) for m in g.seats[1].mons()] == [180, 90]


@plays("pokemon", "Can Psychic Embrace Knock Out my own Pokémon?", "How do I make Drifloon hit harder?", "How do I make Scream Tail hit harder?", "What is Munkidori good for?")
def test_gardevoir_hurts_her_own_and_munkidori_passes_it_on():
    g = position(["Drifloon", "Gardevoir ex", ("Munkidori", "D")], ["Raikou"], discard=("Psychic Energy",) * 9)
    float_ = g.seats[0].active
    used = 0
    while any(m[1] == named(g, "Gardevoir ex").id and float_.id in m[2:] for m in can(g, "ability")):
        use(g, "Gardevoir ex", float_.id)
        used += 1
    float_ = g.seats[0].active
    assert float_.damage == 20 * used and 0 < g.left(float_) <= 20 and len(float_.energy) == used
    blast = next(a for a in g.attacks(float_) if a.name == "Balloon Blast")
    assert g.forecast(0, float_, blast) == 30 * float_.damage // 10
    before = float_.damage
    C.make(g, next(m for m in can(g, "ability") if m[1] == named(g, "Munkidori").id))
    while g.asked:
        C.make(g, C.moves(g)[-1])
    assert g.seats[0].active.damage < before or g.seats[1].active.damage > 0
    g = position([("Munkidori", "P"), ("Drifloon", "", 30)], ["Raikou"])
    assert not can(g, "ability")
    text = next(a.text for a in CARDS["Scream Tail"].attacks if a.name == "Roaring Scream")
    assert "20 damage" in text and "each damage counter" in text


@plays("pokemon", "When does Iron Hands ex take an extra Prize card?")
def test_one_prize_card_more():
    for front, prizes in (("Ralts", 2), ("Squawkabilly ex", 3)):
        g = position([("Iron Hands ex", "LLLL")], [(front, "", CARDS[front].hp - 60), "Raikou"])
        attack(g, "Amp You Very Much")
        assert len(g.seats[0].prizes) == 6 - prizes


@plays("pokemon", "How much Energy can I attach with Baxcalibur?")
def test_baxcalibur_attaches_all_the_water():
    g = position(["Chien-Pao ex", "Baxcalibur"], ["Raikou"], hand=("Water Energy",) * 5)
    for _ in range(4):
        use(g, "Baxcalibur", g.seats[0].active.id)
    assert can(g, "energy") and len(g.seats[0].active.energy) == 4


@plays("pokemon", "Why does Bloodmoon Ursaluna ex need so little Energy?", "Does Charizard ex get stronger when I am behind?")
def test_what_gets_better_with_every_prize_card_they_take():
    for taken in range(6):
        g = position(["Bloodmoon Ursaluna ex", "Charizard ex"], ["Raikou"], prizes=(6, 6 - taken))
        me = g.seats[0]
        assert len(g.cost(0, me.active, g.attacks(me.active)[0])) == 5 - taken
        assert g.forecast(0, me.bench[0], CARDS["Charizard ex"].attacks[0]) == 180 + 30 * taken
        assert len(g.cost(0, me.bench[0], CARDS["Charizard ex"].attacks[0])) == 2


@plays("pokemon", "What can Mew ex copy?")
def test_mew_copies_what_the_attack_costs_its_user_too():
    g = position([("Mew ex", "RWG")], [("Miraidon ex", ""), "Raikou"])
    attack(g, "Genome Hacking")
    while g.asked and g.asked.seat == 0:
        pick(g)
    assert g.seats[1].active is None or g.seats[1].active.damage or len(g.seats[1].mons()) == 1
    while g.mover == 1 and not g.asked:
        C.make(g, ("end",))
    if g.asked:
        pick(g)
        C.make(g, ("end",))
    assert "can't attack" in (C.why_attack(g, 0, 0) or "")


@plays("pokemon", "What happens to Iron Bundle after Hyper Blower?")
def test_iron_bundle_goes_without_a_prize_card():
    g = position(["Raikou", "Iron Bundle"], ["Raikou", "Ralts"])
    C.make(g, can(g, "ability")[0])
    while g.asked:
        assert g.asked.seat == 1
        pick(g)
    assert g.face(g.seats[1].active).name == "Ralts" and not g.seats[0].bench and len(g.seats[1].prizes) == 6


@plays("pokemon", "What if I have only one Pokémon left?", "What if we both take the last Prize card at the same time?")
def test_how_it_ends():
    g = position([("Raikou", "LL")], [("Ralts", "", 60)], prizes=(6, 6))
    attack(g, "Electro Fall")
    assert g.over and g.winner == 0
    for bench, winner in ((("Pidgey",), None), ((), 0)):
        g = position(["Raikou", "Dusknoir"], ["Ralts", *bench], prizes=(1, 1))
        use(g, "Dusknoir", g.seats[1].active.id)
        assert g.over and g.winner == winner


@plays("pokemon", "Does damage go away on the Bench?", "How do I get rid of Confused, Poisoned or Burned?", "Should I attack while Confused?", "Does poison Knock Out a Pokémon?")
def test_conditions_and_damage():
    g = position([("Raikou", "LLL", 50), "Pidgey"], ["Raikou"], hand=("Festival Grounds",))
    for status in ("confused", "poisoned", "burned"):
        g.afflict(g.seats[0].active, status)
    fair = g.copied()
    C.make(fair, ("play", hand_card(fair, "Festival Grounds")))
    assert fair.seats[0].active.status == ()
    fair.afflict(fair.seats[0].active, "poisoned")
    assert fair.seats[0].active.status == ()
    C.make(g, can(g, "retreat")[0])
    assert named(g, "Raikou").status == () and g.seats[0].bench[0].damage == 50
    hurt = set()
    for seed in range(12):
        g = position([("Raikou", "LL")], ["Charizard ex"])
        for _ in range(seed):
            g.rand(2)
        g.afflict(g.seats[0].active, "confused")
        attack(g, "Electro Fall")
        hurt.add((g.seats[0].active.damage, g.seats[1].active.damage))
    assert hurt == {(30, 0), (0, 30)}
    g = position(["Raikou"], [("Raikou", "", 110), "Pidgey"])
    g.afflict(g.seats[1].active, "poisoned")
    C.make(g, ("end",))
    assert len(g.seats[0].prizes) == 5


@plays("pokemon", "Why did my attack do 30 less?")
def test_resistance():
    resists = [c for c in MONS if c.resist]
    assert resists
    for card in resists:
        foe = next((m for m in MONS if m.type == card.resist and m.weak != card.type and "ex" not in m.tags), None)
        if foe:
            g = position([foe.name], [card.name])
            assert g.dealt(0, g.seats[0].active, g.seats[1].active, 50) == 20


@plays("pokemon", "Can I do something in their turn?", "How many cards do I draw each turn?", "Do I have to attack?", "Can I attack more than once a turn?", "Does the Pokémon I attack hit back?")
def test_a_turn_and_its_one_attack():
    assert asked_out_of_turn("pokemon") <= {"target", "choice"}
    g = position([("Raikou", "LL"), ("Raikou", "LL")], ["Charizard ex", "Pidgey"])
    assert ("end",) in C.moves(g)
    before = len(g.seats[1].hand)
    attack(g, "Electro Fall")
    assert g.mover == 1 and len(g.seats[1].hand) == before + 1
    assert g.seats[0].active.damage == 0 and g.seats[1].active.damage > 0


@plays("pokemon", "How many Pokémon can I have?", "Can I swap cards at the start?", "How many copies of a card are in a deck?", "Where do used cards go?")
def test_the_cards_and_where_they_lie():
    g = position(["Raikou", *["Pidgey"] * 4], ["Raikou"], hand=["Ralts", "Ralts", "Professor's Research"])
    C.make(g, can(g, "bench")[0])
    assert len(g.seats[0].mons()) == 6 and not can(g, "bench")
    play(g, "Professor's Research")
    assert "Professor's Research" in {name(g, c) for c in g.seats[0].discard}
    for deck in pokemon.build().decks:
        assert sum(c.count for c in deck.cards) == 60
        assert all(c.count <= 4 or CARDS[c.key.name].kind == "energy" for c in deck.cards)


@plays("pokemon", "What is a Stage 2?", "Can the Pokémon in front evolve too?")
def test_a_line_of_three():
    assert (CARDS["Charizard ex"].evolves_from, CARDS["Charmeleon"].evolves_from) == ("Charmeleon", "Charmander")
    g = position([("Charmander", "R", 30), "Pidgey"], ["Raikou"], hand=["Charmeleon", "Charizard ex"])
    g.afflict(g.seats[0].active, "poisoned")
    C.make(g, next(m for m in can(g, "evolve") or can(g, "play") if m[1] == hand_card(g, "Charmeleon")))
    front = g.seats[0].active
    assert g.face(front).name == "Charmeleon" and front.damage == 30 and len(front.energy) == 1 and front.status == ()
    assert not any(m[1:2] == (hand_card(g, "Charizard ex"),) for m in C.moves(g)), "not in the same turn"


@plays("pokemon", "What is a Basic Pokémon?", "Can I have two of the same Pokémon?", "Can I take a Pokémon back into my hand?", "What is the difference between the Active Pokémon and the Bench?")
def test_what_may_be_put_down():
    g = position(["Raikou"], ["Raikou"], hand=["Charmander", "Charmander", "Charmeleon", "Charizard ex", "Miraidon ex"])
    down = {name(g, m[1]) for m in can(g, "bench")}
    assert down == {"Charmander", "Miraidon ex"}
    for _ in range(2):
        C.make(g, next(m for m in can(g, "bench") if name(g, m[1]) == "Charmander"))
    assert [g.face(m).name for m in g.seats[0].bench] == ["Charmander", "Charmander"]
    assert not [c.name for c in SERVED if re.search(r"(Pokémon|Energy|Tool).{0,40} (in play|attached).{0,40}into (your|their) hand", c.text or "")]
    g = position([("Raikou", "LL"), ("Charmander", "R")], [("Raikou", "")])
    assert all(m[0] != "attack" or g.face(g.seats[0].active).name == "Raikou" for m in C.moves(g))


@plays("pokemon", "How do I see how much damage I will do?", "Why does their attack do more than mine?", "Does Weakness count for a Pokémon ex?")
def test_how_hard_a_blow_is():
    weak = next(c for c in MONS if "ex" in c.tags and c.weak and any(m.type == c.weak and "ex" not in m.tags for m in MONS))
    foe = next(m for m in MONS if m.type == weak.weak and "ex" not in m.tags)
    g = position([foe.name], [weak.name])
    assert g.dealt(0, g.seats[0].active, g.seats[1].active, 50) == 100
    g = position([("Raikou", "LL", 0, "Vitality Band")], ["Charmander"])
    plain = position([("Raikou", "LL")], ["Charmander"])
    assert g.dealt(0, g.seats[0].active, g.seats[1].active, 50) == plain.dealt(0, plain.seats[0].active, plain.seats[1].active, 50) + 10


@plays("pokemon", "Which Pokémon give only one Prize card?", "Can I look at my Prize cards?")
def test_prize_cards():
    assert all((c.prizes == 1) == (not c.name.endswith(" ex")) and c.prizes in (1, 2) for c in MONS)
    game = table_game("pokemon")
    g = position(["Raikou"], ["Raikou"])
    mine = game.board(g, SEATS[0])
    assert g.seats[0].prizes and not any(c in repr(mine) for c in g.seats[0].prizes + g.seats[1].prizes)


@plays("pokemon", "Can I use an Ability from the Bench?")
def test_which_abilities_need_a_place():
    said = {c.name: c.ability.text for c in MONS if c.ability}
    assert {n for n, t in said.items() if "this Pokémon is in the Active Spot" in t} == {"Chien-Pao ex", "Iron Thorns ex"}
    assert {n for n, t in said.items() if "this Pokémon is on your Bench" in t} == {"Iron Bundle"}
    g = position(["Raikou", "Kirlia", "Kirlia"], ["Raikou"], hand=["Pidgey", "Pidgey"])
    assert len({m[1] for m in can(g, "ability")}) == 2


@plays("pokemon", "How do I get rid of a Stadium?", "What does Future mean?")
def test_a_stadium_goes_and_future_pokemon_keep_their_ability():
    g = position(["Raikou"], ["Raikou"], hand=["Artazon"], stadium="Battle Cage")
    play(g, "Artazon")
    assert name(g, g.stadium[0]) == "Artazon" and "Battle Cage" in {name(g, c) for s in g.seats for c in s.discard}
    assert {c.name for c in SERVED if "future" in c.tags} == {"Iron Hands ex", "Iron Thorns ex", "Iron Bundle"}
    assert {c.name for c in SERVED if "Future" in (c.text or "") + (c.ability.text if c.ability else "")} == {"Iron Thorns ex"}
    assert any("Discard a Stadium" in a.text or "discard" in a.text and "Stadium" in a.text for a in CARDS["Chi-Yu"].attacks)


@plays("pokemon", "Can I attack without Energy?", "Can I give Energy to a Pokémon on the Bench?", "What does a coin decide?")
def test_what_an_attack_costs_and_where_energy_goes():
    assert all(a.cost for c in MONS for a in c.attacks)
    assert [c.name for c in MONS if any(a.flips for a in c.attacks)] == ["Applin"]
    g = position([("Dragapult ex", "", 0, "Sparkling Crystal")], ["Raikou"])
    attack(g, "Jet Headbutt")
    g = position(["Dragapult ex"], ["Raikou"])
    assert not can(g, "attack")
    g = position([("Bloodmoon Ursaluna ex", "RRR")], ["Raikou"], prizes=(6, 4))
    attack(g, "Blood Moon")
    g = position(["Raikou"], ["Raikou"], hand=["Pidgey", "Lightning Energy"])
    C.make(g, can(g, "bench")[0])
    on = {m[2] for m in C.moves(g) if m[0] == "energy"}
    assert on == {m.id for m in g.seats[0].mons()} and len(on) == 2

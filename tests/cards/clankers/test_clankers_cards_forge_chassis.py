"""FORGE-Δ and the FORGE chassis with an ability, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, do, find, seat, zone

FORGE = "src.cards.clankers.CLAN.data.forge"


@card_test(FORGE, "FORGE-Δ", text_sha="28686c22a1d16bd033017ed72d2473c833523645b37b3b4dbaf046d8022c6a2a")
@covers("Your chassis with printed integrity 5 or more cost 1 less (min 1).")
def test_forge_delta_takes_1_off_a_chassis_with_printed_integrity_5_or_more():
    pos = build(seat(hand=["Heavy Assembly", "Workshop Prototype", "Bolt-Driver Mk-II"], compute=6), seat())
    s = pos.state
    assert find(s, "play", pos["Heavy Assembly"]).label == "Play Heavy Assembly (4)"
    assert find(s, "play", pos["Workshop Prototype"]).label == "Play Workshop Prototype (2)"  # printed 3: no
    assert find(s, "play", pos["Bolt-Driver Mk-II"], placement=None).label == "Play Bolt-Driver Mk-II (2) solo"
    with play(Probe(s)):
        do(s, "play", pos["Heavy Assembly"])
    assert s.seats["p1"].compute == 2
    sparkbot = build(seat(hand=["Sparkbot"]), seat())
    assert core.price(sparkbot.state, "p1", sparkbot["Sparkbot"]) == 1  # printed 1, integrity 1


@card_test(FORGE, "Ironclad Foreman", text_sha="1ae8e6285c34ec5c1be44521fbee2e6ca65658a2e9851d4eedba3111c97838a4")
@covers("When this enters your floor, gain 2 scrap.")
def test_ironclad_foreman_gains_2_scrap_when_it_enters():
    pos = build(seat(hand=["Ironclad Foreman"], compute=3, scrap=1), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Ironclad Foreman"])
    assert s.seats["p1"].scrap == 3


@card_test(FORGE, "Ironclad Foreman", text_sha="1ae8e6285c34ec5c1be44521fbee2e6ca65658a2e9851d4eedba3111c97838a4")
@covers("When this enters your floor, gain 2 scrap.")
def test_ironclad_foreman_gains_2_scrap_when_salvager_7_brings_it_back():
    pos = build(seat(floor=["Salvager-7"], scrap_heap=["Ironclad Foreman"], scrap=2), seat(),
                phase=core.REASSEMBLE)
    s = pos.state
    with play(Probe(s)):
        do(s, "activate", pos["Salvager-7"], targets=(pos["Ironclad Foreman"],))
    assert s.seats["p1"].scrap == 2  # paid 2, gained 2


@card_test(FORGE, "Smelter Frame", text_sha="0cd3f7aa0439a86f6d0166ccefb1502e04762cc4fcebcd61512e16fa2b1d39b5")
@covers("Whenever a weapon is attached to this, put a +1 integrity counter on this.")
def test_smelter_frame_grows_1_integrity_per_weapon_attached():
    pos = build(seat(hand=["Bolt-Driver Mk-II", "Reinforced Plating"], floor=["Smelter Frame", "Buzzsaw Arm"],
                     compute=10), seat())
    s, frame = pos.state, pos["Smelter Frame"]
    with play(Probe(s)):
        do(s, "play", pos["Bolt-Driver Mk-II"], placement=frame)
    with play(Probe(s)):
        do(s, "attach", pos["Buzzsaw Arm"], placement=frame)
    do(s, "play", pos["Reinforced Plating"], placement=frame)  # an add-on: no counter
    assert s.objects[frame].counters == {"integrity": 2}
    assert core.effective_integrity(s, frame) == 5 + 2 + 2


@card_test(FORGE, "Tungsten Walker", text_sha="0f0c9fb60c635b8e8d618c951bff99f5a329aa380b80c72d8c2e1b4d4201ff58")
@covers("This costs 1 less for each scrap in your pool (min 0).")
def test_tungsten_walker_costs_1_less_per_scrap_and_keeps_the_scrap():
    pos = build(seat(hand=["Tungsten Walker"], scrap=5, compute=1), seat())
    s = pos.state
    assert find(s, "play", pos["Tungsten Walker"]).label == "Play Tungsten Walker (1)"  # 7 - 5, then FORGE-Δ
    with play(Probe(s)):
        do(s, "play", pos["Tungsten Walker"])
    assert (s.seats["p1"].compute, s.seats["p1"].scrap) == (0, 5)
    assert zone(s, pos["Tungsten Walker"]) == core.FLOOR


@card_test(FORGE, "Iron Spire", text_sha="f3578b867a8fb0fac88b8ef5147362c40a65b95c7fe0ab5fa2e4b846011a834e")
@covers("When this enters your floor, put the top card of your library into your scrap heap.",
        "If it is a chassis, you may put it onto your floor instead.")
def test_iron_spire_keeps_a_chassis_from_the_top_when_its_player_chose_to():
    pos = build(seat(hand=["Iron Spire"], library=["Apex Hulk", "Sparkbot"]), seat())
    s = pos.state
    keep = find(s, "play", pos["Iron Spire"], modes=(1,))
    assert keep.label == "Play Iron Spire (3), keep a chassis from the top"
    with play(Probe(s)):
        assert core.apply(s, keep).ok
    hulk = s.seats["p1"].floor[-1]
    assert s.objects[hulk].card == "Apex Hulk" and s.seats["p1"].scrap_heap == []


@card_test(FORGE, "Iron Spire", text_sha="f3578b867a8fb0fac88b8ef5147362c40a65b95c7fe0ab5fa2e4b846011a834e")
@covers("When this enters your floor, put the top card of your library into your scrap heap.")
def test_iron_spire_scraps_the_top_card_otherwise():
    for library, modes in ((["Apex Hulk", "Sparkbot"], (0,)), (["Forge Stoke", "Sparkbot"], (1,))):
        pos = build(seat(hand=["Iron Spire"], library=library), seat())
        s = pos.state
        top = s.seats["p1"].library[0]
        with play(Probe(s)):
            do(s, "play", pos["Iron Spire"], modes=modes)
        assert s.seats["p1"].scrap_heap == [top] and len(s.seats["p1"].library) == 1


@card_test(FORGE, "Foundryman", text_sha="0390d17fa249118938ea00f6daa38368bf4067c8e7d8dce41f9887d15ac34252")
@covers("This has +1 power for each weapon attached to it.")
def test_foundryman_gets_1_power_per_weapon_attached():
    pos = build(seat(hand=["Bolt-Driver Mk-II", "Buzzsaw Arm"], floor=["Foundryman"], compute=10), seat())
    s, man = pos.state, pos["Foundryman"]
    with play(Probe(s)):
        do(s, "play", pos["Bolt-Driver Mk-II"], placement=man)
        do(s, "play", pos["Buzzsaw Arm"], placement=man)
    assert core.effective_power(s, man) == 4 + 3 + 2 + 2


@card_test(FORGE, "Salvager-7", text_sha="58197f57a0b3f3b810f4b8f7be9895a3d6d4312903b614221da0e7230c724926")
@covers("Reassemble, pay 2 scrap: put a target chassis card from your scrap heap onto your floor, exhausted.")
def test_salvager_7_returns_a_chassis_from_the_scrap_heap_exhausted():
    pos = build(seat(floor=["Salvager-7"], scrap_heap=["Apex Hulk", "Forge Stoke"], scrap=3), seat(),
                phase=core.REASSEMBLE)
    s, hulk = pos.state, pos["Apex Hulk"]
    with play(Probe(s)):
        do(s, "activate", pos["Salvager-7"], targets=(hulk,))
    assert (zone(s, hulk), s.objects[hulk].exhausted, s.objects[hulk].damage) == (core.FLOOR, True, 0)
    assert s.seats["p1"].scrap == 1 and s.seats["p1"].scrap_heap == [pos["Forge Stoke"]]


@card_test(FORGE, "Plant Foreman", text_sha="967813524642e542c84b50ea9b7ca9d21ed59301edfc55d70fdc80f4e80d7a9e")
@covers("Whenever a chassis with printed integrity 5 or more enters your floor, draw a card.")
def test_plant_foreman_draws_for_a_heavy_chassis_itself_included():
    pos = build(seat(hand=["Plant Foreman", "Heavy Assembly", "Workshop Prototype"], compute=10), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Plant Foreman"])  # 2/5 printed: it counts itself
    assert len(s.seats["p1"].hand) == 3
    with play(Probe(s)):
        do(s, "play", pos["Heavy Assembly"])
    assert len(s.seats["p1"].hand) == 3
    do(s, "play", pos["Workshop Prototype"])  # 2/3: no draw
    assert len(s.seats["p1"].hand) == 2

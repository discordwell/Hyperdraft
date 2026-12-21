"""The ETHOS weapons and add-ons with an ability, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, find, labels, seat, zone

ETHOS = "src.cards.clankers.CLAN.data.ethos"


def names(state: core.State, ids) -> list[str]:
    return [state.objects[o].card for o in ids]


def attack(pos, attacker: str, blocker: str | None = None) -> core.Result:
    """p1 attacks with `attacker`; p2 blocks with `blocker` or not. The result of the step that deals the damage."""
    s = pos.state
    do(s, "declare_attacker", pos[attacker])
    result = do(s, "confirm_attack")
    if core.pending(s) is not None and core.pending(s).kind == "block":
        if blocker:
            do(s, "declare_blocker", pos[blocker], targets=(pos[attacker],))
        result = do(s, "confirm_blocks")
    return result


# ── Weapons ──────────────────────────────────────────────────────────────────


@card_test(ETHOS, "Logic Lance", text_sha="ad0f0ce2121adb507dfd110bffa8800a4688b3dcc04ae75eed271895452855e4")
@covers("Whenever this is attached to a chassis, scry 1.")
def test_logic_lance_scries_1_when_played_onto_a_chassis():
    pos = build(seat(hand=["Logic Lance"], floor=["Bulwark Frame"], library=["Apex Hulk", "Patch"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Logic Lance"], placement=pos["Bulwark Frame"])
        assert labels(s) == ["Keep Apex Hulk on top", "Scrap Apex Hulk"]
        choose(s, "Scrap Apex Hulk")
    assert names(s, s.seats["p1"].library) == ["Patch"] and core.effective_power(s, pos["Bulwark Frame"]) == 6


@card_test(ETHOS, "Logic Lance", text_sha="ad0f0ce2121adb507dfd110bffa8800a4688b3dcc04ae75eed271895452855e4")
@covers("Whenever this is attached to a chassis, scry 1.")
def test_logic_lance_scries_when_attached_from_solo_and_not_when_played_solo():
    pos = build(seat(hand=["Logic Lance"], floor=["Bulwark Frame"], library=["Apex Hulk", "Patch"]), seat())
    s = pos.state
    solo = next(a for a in core.legal_actions(s, "p1") if a.label == "Play Logic Lance (2) solo")
    assert core.apply(s, solo).ok and core.pending(s) == core.Pending("p1", "main")
    with play(Probe(s)):
        do(s, "attach", pos["Logic Lance"], placement=pos["Bulwark Frame"])
        choose(s, "Keep Apex Hulk on top")
    assert names(s, s.seats["p1"].library) == ["Apex Hulk", "Patch"]


@card_test(ETHOS, "Memory Blade", text_sha="8c627cba371e4fe17fd8b2244a9243b74dd3bc958ca2eb870416cb6e3596a436")
@covers("Whenever its host attacks, you may put the top card of your library into your scrap heap.",
        "If it is a transient, draw a card.")
def test_memory_blade_scraps_a_transient_off_the_top_and_draws():
    pos = build(seat(floor=[{"card": "Bulwark Frame", "parts": ["Memory Blade"]}],
                     library=["Patch", "Apex Hulk", "Sparkbot"]), seat(), turn=5, phase=core.ATTACK)
    s = pos.state
    with play(Probe(s)):
        do(s, "declare_attacker", pos["Bulwark Frame"])
        do(s, "confirm_attack")
        assert labels(s) == ["Keep your top card", "Scrap your top card"]
        choose(s, "Scrap your top card")
    assert names(s, s.seats["p1"].scrap_heap) == ["Patch"] and names(s, s.seats["p1"].hand) == ["Apex Hulk"]
    assert s.seats["p2"].integrity == 25 - 6


@card_test(ETHOS, "Memory Blade", text_sha="8c627cba371e4fe17fd8b2244a9243b74dd3bc958ca2eb870416cb6e3596a436")
@covers("Whenever its host attacks, you may put the top card of your library into your scrap heap.")
def test_memory_blade_draws_nothing_for_another_kind_and_may_be_declined():
    pos = build(seat(floor=[{"card": "Bulwark Frame", "parts": ["Memory Blade"]}], library=["Apex Hulk", "Patch"]),
                seat(), turn=5, phase=core.ATTACK)
    s = pos.state
    declined = core.clone(s)
    with play(Probe(s)):
        do(s, "declare_attacker", pos["Bulwark Frame"])
        do(s, "confirm_attack")
        choose(s, "Scrap your top card")
    assert names(s, s.seats["p1"].scrap_heap) == ["Apex Hulk"] and s.seats["p1"].hand == []
    do(declined, "declare_attacker", pos["Bulwark Frame"])
    do(declined, "confirm_attack")
    choose(declined, "Keep your top card")
    assert names(declined, declined.seats["p1"].library) == ["Apex Hulk", "Patch"]


@card_test(ETHOS, "Recursion Hook", text_sha="3d350539511d382e651eabe4d470edc72314867b798ff477e18748bb16216c79")
@covers("When this is destroyed, return a transient card from your scrap heap to your hand.")
def test_recursion_hook_asks_its_owner_which_transient_to_return_when_destroyed_blocking():
    """Open item 4's class: the old resolver took the first transient of the heap."""
    pos = build(seat(floor=["Apex Hulk"]),
                seat(floor=[{"card": "Heuristic Sentry", "parts": ["Recursion Hook"]}],
                     scrap_heap=["Patch", "Bulwark Frame", "Heuristic Loop", "Patch"]), turn=5, phase=core.ATTACK)
    s = pos.state
    with play(Probe(s)):
        attack(pos, "Apex Hulk", "Heuristic Sentry")
        assert core.pending(s) == core.Pending("p2", "choice") and s.active == "p1"
        assert labels(s) == ["Return Patch to your hand", "Return Heuristic Loop to your hand"]
        choose(s, "Return Heuristic Loop to your hand")
    assert names(s, s.seats["p2"].hand) == ["Heuristic Loop"] and zone(s, pos["Recursion Hook"]) == core.SCRAP_HEAP


@card_test(ETHOS, "Subroutine Driver", text_sha="45c4739b2a66614d9ecd002cb3a99224eaff0239ea386b833430b7db3bec2247")
@covers("Reclaim 1.")
def test_subroutine_driver_reclaims_1_when_destroyed_solo():
    pos = build(seat(floor=["Apex Hulk"]), seat(floor=["Subroutine Driver"]), turn=5, phase=core.ATTACK)
    s = pos.state
    with play(Probe(s)):
        attack(pos, "Apex Hulk", "Subroutine Driver")
    assert zone(s, pos["Subroutine Driver"]) == core.SCRAP_HEAP and s.seats["p2"].scrap == 1


@card_test(ETHOS, "Heuristic Lance", text_sha="79d4ddb553aedf7716dd35befe1f4837bafbbf7b99c393af21f829111a78b5b2")
@covers("Whenever you play a transient, this gets +1 power until end of turn.")
def test_heuristic_lance_gives_its_host_1_more_power_per_transient_until_end_of_turn():
    pos = build(seat(hand=["Forge Stoke", "Forge Stoke"], floor=[{"card": "Bulwark Frame", "parts": ["Heuristic Lance"]},
                                                                  "Heuristic Lance"], compute=5), seat())
    s, host, solo = pos.state, pos["Bulwark Frame"], pos["Heuristic Lance#2"]
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
        do(s, "play", pos["Forge Stoke#2"])
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (3 + 3 + 2, 1 + 2)
    while s.turn == 3:
        end_phases(s)
    assert (core.effective_power(s, host), core.effective_power(s, solo)) == (6, 1)


@card_test(ETHOS, "Decoder Spike", text_sha="566da3f8dd90efd896ce127305cf2b24ef4e6f0ef292e63457a3da505b50f6e6")
@covers("Whenever you play your first transient each turn, draw a card.")
def test_decoder_spike_draws_for_the_first_transient_each_turn_only():
    pos = build(seat(hand=["Forge Stoke", "Forge Stoke", "Forge Stoke"],
                     floor=[{"card": "Bulwark Frame", "parts": ["Decoder Spike"]}], compute=10), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
    assert len(s.seats["p1"].hand) == 3
    result = do(s, "play", pos["Forge Stoke#2"])
    assert "draw" not in [e["kind"] for e in result.events] and len(s.seats["p1"].hand) == 2
    while not (s.turn == 5 and core.pending(s).kind == "main"):
        end_phases(s)
    before = len(s.seats["p1"].hand)
    do(s, "play", pos["Forge Stoke#3"])
    assert len(s.seats["p1"].hand) == before  # the next turn's first transient draws again


@card_test(ETHOS, "Decoder Spike", text_sha="566da3f8dd90efd896ce127305cf2b24ef4e6f0ef292e63457a3da505b50f6e6")
@covers("Whenever you play your first transient each turn, draw a card.")
def test_decoder_spike_draws_solo_too():
    pos = build(seat(hand=["Forge Stoke"], floor=["Decoder Spike"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
    assert len(s.seats["p1"].hand) == 1


@card_test(ETHOS, "Cipher Rotor", text_sha="52a03dc3944a9419c71f83fe8e2b40c9f1722deb2ae23d7905465ba1a7fd952b")
@covers("Self-Mobile.")
def test_cipher_rotor_is_a_4_1_solo_and_gives_3_power_attached():
    pos = build(seat(floor=["Cipher Rotor", {"card": "Bulwark Frame", "parts": ["Cipher Rotor"]}]),
                seat(floor=["Sparkbot"]), turn=5, phase=core.ATTACK)
    s, solo, host = pos.state, pos["Cipher Rotor"], pos["Bulwark Frame"]
    assert [(core.effective_power(s, o), core.effective_integrity(s, o)) for o in (solo, host)] == [(4, 1), (6, 6)]
    with play(Probe(s)):
        attack(pos, "Cipher Rotor", "Sparkbot")
    assert zone(s, solo) == core.SCRAP_HEAP and zone(s, pos["Sparkbot"]) == core.SCRAP_HEAP  # 4 into a 2/1, 2 back


@card_test(ETHOS, "Containment Lance", text_sha="03065561249dccf758a149c733a115a83791d53ab478635b918dddc6aaa2fa18")
@covers("Whenever its host attacks, your opponent's add-ons don't ready at their next Boot.")
def test_containment_lance_keeps_the_defenders_add_ons_exhausted_at_its_next_boot_only():
    """Open item 5: the old Boot readies nothing at all under the lock; the card prints add-ons."""
    pos = build(seat(floor=[{"card": "Bulwark Frame", "parts": ["Containment Lance"]}]),
                seat(floor=[{"card": "Long-Memory Husk", "exhausted": True,
                             "parts": [{"card": "Containment Lattice", "exhausted": True}]},
                            {"card": "Logic Buffer", "exhausted": True}]), turn=5, phase=core.ATTACK)
    s = pos.state
    with play(Probe(s)):
        attack(pos, "Bulwark Frame")
    assert s.seats["p2"].integrity == 25 - 8 and s.seats["p2"].add_ons_locked
    while s.active == "p1":
        end_phases(s)
    assert not s.objects[pos["Long-Memory Husk"]].exhausted  # a chassis readies
    assert s.objects[pos["Containment Lattice"]].exhausted and s.objects[pos["Logic Buffer"]].exhausted
    while s.active == "p2":
        end_phases(s)
    while s.active == "p1":
        end_phases(s)
    assert not s.objects[pos["Containment Lattice"]].exhausted and not s.objects[pos["Logic Buffer"]].exhausted


# ── Add-ons ──────────────────────────────────────────────────────────────────


def blocked_by_armor(part: str, attacker: str = "Apex Hulk"):
    pos = build(seat(floor=[attacker]), seat(floor=[{"card": "Bulwark Frame", "parts": [part]}]),
                turn=5, phase=core.ATTACK)
    return pos


@card_test(ETHOS, "Containment Lattice", text_sha="ce972f6b8bb2b3d55b4e54029a15c3dd218c8a71bbf738ca944a04ef524b9dfe")
@covers("Armor 2.")
def test_containment_lattice_prevents_2_and_exhausts():
    pos = blocked_by_armor("Containment Lattice", "Workshop Prototype")
    s = pos.state
    assert core.effective_integrity(s, pos["Bulwark Frame"]) == 8
    with play(Probe(s)):
        result = attack(pos, "Workshop Prototype", "Bulwark Frame")
    assert [e["amount"] for e in result.events if e["kind"] == "prevent"] == [2]
    assert s.objects[pos["Bulwark Frame"]].damage == 0 and s.objects[pos["Containment Lattice"]].exhausted


@card_test(ETHOS, "Heuristic Layer", text_sha="cb4118656ce0e0dbda8a2a3f9caf0c4904d61261b589abb68ebd9e5229d05419")
@covers("Once each turn, when you play a transient, draw a card.")
def test_heuristic_layer_draws_for_one_transient_a_turn():
    pos = build(seat(hand=["Forge Stoke", "Forge Stoke"], floor=[{"card": "Bulwark Frame",
                                                                  "parts": ["Heuristic Layer"]}]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
    assert len(s.seats["p1"].hand) == 2
    do(s, "play", pos["Forge Stoke#2"])
    assert len(s.seats["p1"].hand) == 1


@card_test(ETHOS, "Logic Buffer", text_sha="b17f0203ea938e366529e0e8fc8242920c380a12464de7f6957671b3e711beef")
@covers("Armor 3.")
def test_logic_buffer_prevents_3_and_exhausts():
    pos = blocked_by_armor("Logic Buffer")
    s = pos.state
    with play(Probe(s)):
        result = attack(pos, "Apex Hulk", "Bulwark Frame")
    assert [e["amount"] for e in result.events if e["kind"] == "prevent"] == [3]
    host = pos["Bulwark Frame"]  # 4 of 7 land; exhausted, the Buffer keeps its +3 (row 51): a 3/9 with 4 damage
    assert s.objects[host].damage == 4 and core.effective_integrity(s, host) == 9 and zone(s, host) == core.FLOOR


@card_test(ETHOS, "Subroutine Dampener",
           text_sha="d9249e02bfb19f624ce534f0d4da2519c3791489ea45c534d48337bb478ca200")
@covers("Whenever you play a transient, its host gets +1 integrity until end of turn.")
def test_subroutine_dampener_gives_its_host_1_integrity_until_end_of_turn_and_nothing_solo():
    pos = build(seat(hand=["Forge Stoke"], floor=[{"card": "Bulwark Frame", "parts": ["Subroutine Dampener"]},
                                                   "Subroutine Dampener"]), seat())
    s, host, solo = pos.state, pos["Bulwark Frame"], pos["Subroutine Dampener#2"]
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
    assert (core.effective_integrity(s, host), core.effective_integrity(s, solo)) == (6 + 1 + 1, 1)
    while s.turn == 3:
        end_phases(s)
    assert core.effective_integrity(s, host) == 7


@card_test(ETHOS, "Recursive Tape", text_sha="0242941d59c6a9bd129f0cec151c36f9752b033b0cdff76f29dc46d15a4576d9")
@covers("When this is destroyed, draw 2 cards.")
def test_recursive_tape_draws_2_when_its_host_is_destroyed():
    pos = build(seat(floor=["Apex Hulk"]), seat(floor=[{"card": "Heuristic Sentry", "parts": ["Recursive Tape"]}]),
                turn=5, phase=core.ATTACK)
    s = pos.state
    with play(Probe(s)):
        attack(pos, "Apex Hulk", "Heuristic Sentry")
    assert zone(s, pos["Recursive Tape"]) == core.SCRAP_HEAP and len(s.seats["p2"].hand) == 2


@card_test(ETHOS, "Soft-Cycle Ridge", text_sha="9168ca667679223b1247f879dc3f689f335284984c2d36a6eb36b1b8a669b96f")
@covers("Armor 2.", "Whenever this prevents damage, draw a card.")
def test_soft_cycle_ridge_prevents_2_and_draws_a_card():
    pos = blocked_by_armor("Soft-Cycle Ridge", "Workshop Prototype")
    s = pos.state
    with play(Probe(s)):
        result = attack(pos, "Workshop Prototype", "Bulwark Frame")
    assert [e["amount"] for e in result.events if e["kind"] == "prevent"] == [2]
    assert s.objects[pos["Soft-Cycle Ridge"]].exhausted and len(s.seats["p2"].hand) == 1


@card_test(ETHOS, "Cooldown Harness", text_sha="81ab54a6d46685d77830b0b5228a11bc3cb7753d0ade28f1c457e391fa960e7d")
@covers("At the start of your Boot, ready an exhausted add-on of yours.")
def test_cooldown_harness_readies_a_locked_add_on_its_owner_picks():
    pos = build(seat(floor=[{"card": "Bulwark Frame", "parts": ["Containment Lance"]}]),
                seat(floor=[{"card": "Long-Memory Husk", "parts": [{"card": "Cooldown Harness", "exhausted": True},
                                                                   {"card": "Logic Buffer", "exhausted": True}]}],
                     hand=["Patch"] * 7), turn=5, phase=core.ATTACK)
    s = pos.state
    attack(pos, "Bulwark Frame")
    with play(Probe(s)):
        do(s, "end_phase")  # p1's turn ends; p2's Boot keeps its add-ons exhausted, then the Harness asks
        assert core.pending(s) == core.Pending("p2", "choice")
        assert labels(s) == ["Ready Cooldown Harness on Long-Memory Husk", "Ready Logic Buffer on Long-Memory Husk"]
        choose(s, "Ready Logic Buffer on Long-Memory Husk")
    assert not s.objects[pos["Logic Buffer"]].exhausted and s.objects[pos["Cooldown Harness"]].exhausted


@card_test(ETHOS, "Cooldown Harness", text_sha="81ab54a6d46685d77830b0b5228a11bc3cb7753d0ade28f1c457e391fa960e7d")
@covers("At the start of your Boot, ready an exhausted add-on of yours.")
def test_cooldown_harness_readies_itself_without_asking_when_it_is_the_only_one():
    pos = build(seat(floor=[{"card": "Bulwark Frame", "parts": ["Containment Lance"]}]),
                seat(floor=[{"card": "Long-Memory Husk", "parts": [{"card": "Cooldown Harness", "exhausted": True}]}],
                     hand=["Patch"] * 7), turn=5, phase=core.ATTACK)
    s = pos.state
    attack(pos, "Bulwark Frame")
    with play(Probe(s)):
        do(s, "end_phase")
    assert core.pending(s) == core.Pending("p2", "main") and not s.objects[pos["Cooldown Harness"]].exhausted


@card_test(ETHOS, "Patient Frame", text_sha="0bcb30f7a2fdc5358e19ac55477df85a481e665e52f35bb590c69ec3dc383488")
@covers("While its host has 4 or more damage, its host has +2 power.")
def test_patient_frame_gives_2_power_to_a_host_with_4_or_more_damage():
    pos = build(seat(floor=["Apex Hulk"]), seat(floor=[{"card": "Bulwark Frame", "parts": ["Patient Frame"]}]),
                turn=5, phase=core.ATTACK)
    s, host = pos.state, pos["Bulwark Frame"]
    assert (core.effective_power(s, host), core.effective_integrity(s, host)) == (3, 10)
    with play(Probe(s)):
        attack(pos, "Apex Hulk", "Bulwark Frame")  # 7 damage on 10 integrity
    assert s.objects[host].damage == 7 and core.effective_power(s, host) == 5
    assert s.objects[pos["Apex Hulk"]].damage == 3  # the damage it dealt back was dealt before it had 4


@card_test(ETHOS, "Memory Buffer", text_sha="e1568a1db8d48a81452adcd2e2e5b6da6a29d5e338c4fd4a9f9addda349c2d45")
@covers("Pay 2 compute, exhaust this: return a target transient card from your scrap heap to your hand.")
def test_memory_buffer_returns_a_target_transient_in_either_main_phase():
    pos = build(seat(floor=[{"card": "Bulwark Frame", "parts": ["Memory Buffer"]}],
                     scrap_heap=["Patch", "Apex Hulk", "Heuristic Loop"], compute=2), seat())
    s, buffer = pos.state, pos["Memory Buffer"]
    acts = [a for a in core.legal_actions(s, "p1") if a.kind == "activate"]
    assert [a.targets for a in acts] == [(pos["Patch"],), (pos["Heuristic Loop"],)]
    with play(Probe(s)):
        do(s, "activate", buffer, targets=(pos["Heuristic Loop"],))
    assert names(s, s.seats["p1"].hand) == ["Heuristic Loop"] and s.seats["p1"].compute == 0
    assert s.objects[buffer].exhausted
    assert find(s, "activate", buffer).disabled_reason == "Already exhausted"
    late = build(seat(floor=[{"card": "Bulwark Frame", "parts": ["Memory Buffer"]}], scrap_heap=["Patch"]), seat(),
                 phase=core.REASSEMBLE)
    do(late.state, "activate", late["Memory Buffer"], targets=(late["Patch"],))
    empty = build(seat(floor=["Memory Buffer"]), seat())
    assert find(empty.state, "activate", empty["Memory Buffer"]).disabled_reason == "No transient card in your scrap heap"

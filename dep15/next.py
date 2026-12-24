def test_hard_does_not_bring_its_flagship_up_for_next_to_nothing():
    """On 2026-12-24 it went up to Periscope and fired for 1 in eleven of fifteen first turns, and later up to the Surface to sink one of
    three Drones, and lay there in sight through the whole of my turn."""
    first = C.new_sea((FLEETS["deep"], FLEETS["carrier"]), 351933863)
    later = _stands(("deep", "carrier"), 6, SURFACE, ((2, 1), (0, 3)), (("Charge Pattern", "Implosion"), ("Crash Boat", "Hunter-Killer", "Air Cover", "Fleet Admiral")),
                    ((), ()), ((0, "f0", PERISCOPE, 20, "dark"), (0, "Salvage Diver", MID, 1, "dark"), (0, "Bathyscaphe", PERISCOPE, 2, "dark"),
                               (0, "Black Demon", MID, 1, "dark spent"), (1, "f1", DEEP, 14, "dark"), *[(1, "Drone", SURFACE, 1, "seen spent")] * 3))
    for s in (first, later):
        depth = s.boats["f0"].depth
        for seed in range(3):
            after = _turn_of("hard", s, seed)[0]
            assert after.boats["f0"].depth >= depth or not after.seen(after.boats["f0"])



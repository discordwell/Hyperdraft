exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
sub('tests/table/test_depths.py', [
('''        s.find(s.boats["Deep Lurker"])
        s.events = []
''','''        s.find(s.boats["Deep Lurker"])
        s.find(s.boats["Hammerhead"])
        s.events = []
'''),
('''def test_the_bot_takes_the_shot_that_wins():
''','''def test_a_card_that_would_do_nothing_is_refused_and_says_why():
    full = sea({name: SURFACE for name in ("Escort Frigate", "Light Carrier", "Fleet Carrier", "Hunter-Killer", "Wolf Cub", "Sea Scout")}, hand=("Drone Swarm",))
    twice = sea(hand=("Air Cover",))
    twice.sides[0].standing.append(Held("first", CARDS["Air Cover"]))
    bare = sea(hand=("Whisper Below",))
    for s in (full, twice, bare):
        game = DepthsGame(s)
        card = s.sides[0].hand[0].id
        [refused] = [a for a in PORT.legal(game, PORT.decision(game)) if a.source == card]
        assert refused.disabled_reason


def test_every_wolfpack_doctrine_counts():
    s = sea({"Hammerhead": MID, "Wolf Cub": MID})
    s.sides[0].shots = 2
    s.sides[0].standing += [Held(str(i), CARDS["Wolfpack Doctrine"]) for i in range(2)]
    assert [s.power(s.boats[n]) - CARDS[n].power for n in ("Hammerhead", "Wolf Cub")] == [4, 6]


@pytest.mark.parametrize("seed", range(8))
def test_the_aim_says_what_each_known_guard_takes_and_gives_back(seed):
    """What the page shows before a shot is what happens when that boat then steps in."""
    for game, d in _walk(seed, 60):
        shown = board(game, d.seat)
        for boat in (shown["cards"][i] | {"id": i} for i in shown["you"]["boats"]):
            for target, aim in boat.get("aims", {}).items():
                for guard, answer in aim["guards"].items():
                    assert (answer is None) == (not shown["cards"][guard]["known"])
                    if answer is None:
                        continue
                    s = game.sea.copy()
                    C.do(s, Move("fire", boat["id"], (target,)))
                    left = {i: s.boats[i].left for i in (boat["id"], guard)}
                    C.do(s, Move("guard", guard, (boat["id"],)))
                    after = {i: s.boats[i].left if i in s.boats else 0 for i in left}
                    assert after[guard] == max(0, left[guard] - answer["takes"]) or "Leviathan" in shown["cards"][guard]["name"]
                    assert after[boat["id"]] == max(0, left[boat["id"]] - answer["back"])
                    assert answer["sinks_it"] == (left[boat["id"]] <= answer["back"])


def test_a_shot_that_may_be_guarded_does_not_promise_its_damage():
    s = sea({"Hammerhead": MID}, {"Triton": MID})
    s.find(s.boats["Triton"])
    game = DepthsGame(s)
    fire = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "fire:Hammerhead:Triton")
    assert "unless" in fire.label and "unless" in heard(s, fire)
    s.boats["Triton"].loaded = s.boats["f1"].loaded = False
    fire = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "fire:Hammerhead:Triton")
    assert "unless" not in fire.label and "unless" not in heard(s, fire)


def test_no_guards_this_turn_ends_with_the_turn():
    s = sea(hand=("Saturation Strike",))
    C.do(s, Move("play", "Saturation Strike"))
    assert board(DepthsGame(s), "p1")["you"]["unguarded"]
    C.do(s, Move("end"))
    assert not board(DepthsGame(s), "p1")["you"]["unguarded"]


def test_the_bot_takes_the_shot_that_wins():
'''),
])

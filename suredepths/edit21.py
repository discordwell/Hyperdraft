p='src/ai/depths/think.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r("return after if after > -WIN else before - WIN","return after if after > -WIN else 0.1 * before - WIN")
open(p,'w').write(s)
p='tests/table/test_depths.py'; s=open(p).read()
i=s.index("def test_hard_does_not_leave_its_flagship_to_what_it_can_see"); j=s.index("def test_a_win_is_sure_only_if")
s=s[:i]+'''def test_hard_does_not_leave_its_flagship_to_what_it_can_see():
    """Out of a match: Umbra fires from the dark for 2 and Black Sea Doctrine does the rest, unless one dark boat fewer is left.
    Hard ended its turn at once."""
    s = _stands(("carrier", "silent"), 17, PERISCOPE, ((7, 2), (0, 6)), (("Light Carrier", "Hunter-Killer"), ("Phantom", "Magnetic Mine")),
                (("Air Cover",), ("Black Sea Doctrine", "Cold Layer")), (
        (0, "f0", PERISCOPE, 3, "seen"), (0, "Escort Frigate", SURFACE, 1, "seen"), (0, "Fleet Carrier", SURFACE, 7, "dark"),
        (0, "Drone", SURFACE, 1, "seen"), (0, "Drone", SURFACE, 1, "seen"), (0, "Drone", SURFACE, 1, "seen"), (0, "Fleet Admiral", SURFACE, 7, "dark"),
        (1, "f1", MID, 22, "dark spent"), (1, "Magnetic Mine", MID, 1, "shape"), (1, "Diesel Whisper", DEEP, 3, "shape")))
    s.cold = ((MID, 1),)
    assert doomed(s, 5000), "to end the turn at once is to lose"
    for seed in range(3):
        assert not doomed(_hards_turn(s, seed)[1], 5000)


'''+s[j:]
open(p,'w').write(s)

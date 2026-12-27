import sys; sys.path.insert(0,'~/lab/ask18')
from rep import rep
rep("tests/wiki/about/test_about_depths.py",('''    reaches = []
    while len(reaches) < 5:
        if s.side == 0:
            reaches.append(s.power(s.boats["Drone"]))
        C.do(s, END)
    assert reaches == [1, 1, 1, 2, 2]
''','''    reaches = {}
    for s.turn in range(1, 12):
        s.relight()
        reaches[s.round] = s.power(s.boats["Drone"])
    assert reaches == {1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2}, "three rounds of nothing"
'''))

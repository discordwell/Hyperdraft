from tests.test_magic_rules import *
q="It'll Quench Ya!"
m=table({"board": ["Sapling Nursery", "Mountain"], "hand": ["Forest", "Shock"]}, {"board": ["Island"] * 2, "hand": [q]}, bot=lambda: Passer([f"Cast {q}"]))
do(m,"Stop after your own spells too"); print(labels(m)); do(m,"Play Forest"); print(labels(m), m.board()["stack"], names(m,"you","creatures")); print(m.board()["cards"].keys().__len__())

from pathlib import Path
import re
f = Path("~/lab/h-pokemon/mend1.py")
s = f.read_text()
a = s.index("    begun = 0"); b = s.index("def test_every_question_that_takes_cards_shows_them_and_takes_them():'''")
body = '''    waited = 0
    for seed in range(12):
        match = Match("m", Setup("pokemon", ("Miraidon", "Dragapult"), 0, "regular", seed))
        while match.board()["phase"] == "setup" and (match.foe_step() or [a.id for a in match.legal()] != ["stop"]):
            if match.legal():
                match.act(match.legal()[0].id)
        if match.board()["phase"] == "setup":
            assert match.undo() is None and len(match.legal()) > 1
            waited += 1
    assert waited


'''
f.write_text(s[:a] + body + s[b:])

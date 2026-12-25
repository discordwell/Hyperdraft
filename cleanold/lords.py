from tests.test_magic_rules import DECKS, CARDS
import re
for n in DECKS:
    t=(CARDS[n].text or '')
    if re.search(r'(reatures you control (get|have)|cost.{0,30}less|you control get)',t): print(n,'|',t[:200].replace('\n',' '))

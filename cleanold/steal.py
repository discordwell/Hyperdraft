from tests.test_magic_rules import DECKS, CARDS
import re
for n in DECKS:
    t=(CARDS[n].text or '')
    if re.search(r'gain control|random|ontroller|shuffle|flip|coin',t): print(n,'|',t[:220].replace('\n',' '))

import sys,types
sys.path.insert(0,"~/wt/mtg"); import src.ai; src.ai.__path__.append('~/lab/sure-mtg/old')
from src.ai.mtg_old import bot as O
import tests.ai.mtg.test_bot as T; T.Bot=O.Bot
for n in ("test_it_takes_the_win_that_lies_in_its_hand","test_it_counts_what_two_cards_do_together","test_it_kills_what_would_kill_it_with_two_cards_when_one_is_not_enough","test_it_sees_what_their_mana_adds_to_the_next_attack"):
    for lv in (("regular",),("hard",)) if "takes" in n else ((),):
        try: getattr(T,n)(*lv); print("old passes",n,lv)
        except AssertionError as e: print("old fails",n,lv,str(e)[:200])

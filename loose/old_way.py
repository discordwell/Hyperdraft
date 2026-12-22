from src.table.games.cats import Cats
Cats.worlds=lambda self,g,s: None
import sys; sys.path.insert(0,'tests/cards/cats')
import test_cat_house as T
bad=0
for s in range(12):
    try: T.test_what_a_preview_calls_sure_is_so.__wrapped__(s) if hasattr(T.test_what_a_preview_calls_sure_is_so,'__wrapped__') else T.test_what_a_preview_calls_sure_is_so(s)
    except AssertionError as e: bad+=1
print('fails the old way',bad,'of 12')

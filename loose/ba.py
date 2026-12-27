import sys; sys.path.insert(0,'~/wt/check-chair')
from tests.wiki.about.test_about_draft import *
s = Scene(hand=["Doom Blade", "Raise the Alarm", "Village Rites"], theirs=["Blood Artist"], colours="WB").cast("Raise the Alarm")
print(s.g.ask); print(s.g.life if hasattr(s.g,'life') else [x.life for x in s.g.seats])
s.cast("Village Rites"); print(s.g.ask)

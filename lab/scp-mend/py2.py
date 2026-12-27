p='~/wt/scp/src/ai/scp/bot.py'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
sub('''Hard sees their answer and its own next turn. Regular tries far fewer lines and sees less far: as guards to the end of
the thieves' answer, as thieves to the end of the break-in it is on.
''','''Regular looks no further than the end of its own turn; Hard sees their answer too, and its own next turn.
''')
sub('''    care: float = 0.0  # what guards who try few lines think it worth to have a door before every card they have laid
''','''    care: float = 0.0  # what guards who do not look on to the thieves' answer add for a door before every card they have laid
''')
sub('''# A guard who sees no further than his own turn and a thief who sees no further than this break-in are an even match.
LEVELS = {"regular": Budget(120, (0, -1), 1.0), "hard"''','''# Regular guards stop before the thieves come, so a bare cell looked as good to them as a guarded one, and a first match had
# no door in it: ``care`` is what they know of it without looking. Looking one turn on instead makes them as good as Hard.
LEVELS = {"regular": Budget(120, (0, -1), 1.0, care=.16), "hard"''')
open(p,'w').write(s)

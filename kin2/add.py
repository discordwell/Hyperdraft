p='/tmp/kin2/scenes.py'; s=open(p).read()
if '900016' not in s:
    i=s.rindex('}')
    s=s[:i]+'''    900016: lambda: scene(("twinblade", (E, E, S, S), 5), ("sizzle", (R,), 1), bench=["emberchick", ("downy", (E, S)), "musketeer", "gryphon"], foe_bench=[("coinfang", (R, M), 2), ("quillkit", (S,)), "snitch"], hand=["mending", "temper"], ghosts=["downy"], foe_ghosts=["stormchaser", "indexowl"], candles=(2, 1), turn=21, decks=("dawn", "storm")),
    900018: lambda: scene(("downy", (S,), 2), ("stormchaser", (R, E), 1), bench=[], hand=["mending", "temper", "dawnglass", "emberchick", "gryphon", "musketeer", "archive", "relight", "holdfast"], foe_bench=[("coinfang", (R, M), 2)], candles=(1, 3), turn=21, decks=("dawn", "storm")),
}
'''
open(p,'w').write(s)
p='/tmp/kin2/act.mjs'; s=open(p).read()
s=s.replace("900012: ['storm', 'thieves']","900012: ['storm', 'thieves'], 900016: ['dawn', 'storm'], 900018: ['dawn', 'storm']"); open(p,'w').write(s)

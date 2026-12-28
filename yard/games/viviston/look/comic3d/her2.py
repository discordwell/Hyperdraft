# Her for the game, in two halves each, so that the painter's largest picture is only half of her: blender -b -P her2.py -- bare|shut
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import her
W_ = 76.0; X = {'l': -31.0, 'r': 16.5}; Z = 3.2      # dots a unit of the clay: 1600/76
for kind in sys.argv[sys.argv.index('--')+1:]:
    clear(); MATS.clear(); her.FILL[:] = []; her.body('b', 'fight' if kind == 'bare' else 'fold', '', 0)
    for s, x in X.items(): camera((x, -300, Z), (x, 0, Z), 50, ortho=W_); render(f'{HERE}/her2/{kind}-{s}-clay.png', 1600, 900, sun=(-.3, -.5, .8), sky='#efe0c8')

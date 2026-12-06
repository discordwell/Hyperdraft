import sys; sys.path.insert(0, __file__.rsplit('/',1)[0])
from blocks import *
p = ("Character model sheet for a 2D game: the same film-noir private detective drawn three times side by side at the same scale and height, left to right: front view, right-facing profile view, back view. Full body in every view, hat to shoes, standing straight with arms relaxed, evenly spaced with clear gaps between the views.\n"
     + DET + "\n" + FIG_STYLE + "\n"
     + "Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.")
open(sys.argv[1], 'w').write(p)

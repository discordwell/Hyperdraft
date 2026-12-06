import sys, json; sys.path.insert(0, __file__.rsplit('/',1)[0])
from blocks import *
sheet = ("Character model sheet for a 2D game: the same film-noir dockside thug drawn three times side by side at the same scale and height, left to right: front view, left-facing profile view, back view. Full body in every view, cap to boots, standing straight with arms relaxed, evenly spaced with clear gaps between the views.\n"
     + HOOD + "\n" + FIG_STYLE + "\n"
     + "Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.")
cult = (SPRITE_FRAME + " Pose: standing tall and still, facing screen-left in a three-quarter view, the robe falling straight to the floor.\n"
     + CULT + "\n" + FIG_STYLE + "\n" + TRANSP)
jobs = [{"prompt": sheet, "out": "raw/hoodlum_sheet.png"},
        {"prompt": cult, "out": "raw/cultist_idle.png", "transparent": True}]
json.dump(jobs, open(sys.argv[1], 'w'), indent=1)

import sys, json; sys.path.insert(0, __file__.rsplit('/',1)[0])
from blocks import *
poses = {
 "idle": "Pose: standing in a hunched, menacing stance facing screen-left in profile, the same angle as the side view on the sheet; feet apart, shoulders forward, the lead pipe in his right hand hanging low at his side, his left hand balled into a fist.",
 "attack": "Pose: swinging the lead pipe at someone, seen in profile facing screen-left; lunging forward on his front foot, his right arm brought down hard from above his head so the pipe is mid-swing out in front of him at head height, his left arm thrown back for balance, teeth bared.",
}
jobs = []
for name, pose in poses.items():
    p = HOOD_REF + "\n" + SPRITE_FRAME.replace("hat to shoes", "cap to boots") + " " + pose + "\n" + HOOD + "\n" + FIG_STYLE + "\n" + TRANSP
    jobs.append({"prompt": p, "out": f"raw/hoodlum_{name}.png", "refs": ["raw/hoodlum_sheet.png"], "transparent": True})
json.dump(jobs, open(sys.argv[1], 'w'), indent=1)

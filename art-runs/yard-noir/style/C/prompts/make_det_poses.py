import sys, json; sys.path.insert(0, __file__.rsplit('/',1)[0])
from blocks import *
poses = {
 "idle": "Pose: standing in a relaxed, weary ready stance facing screen-right in profile, the same angle as the side view on the sheet; weight on the back foot, shoulders slightly slumped, hands loose at his sides.",
 "punch": "Pose: throwing a big right haymaker punch toward screen-right, seen in profile facing screen-right; his right arm swung forward and extended at shoulder height with the fist clenched, his body leaning hard into the punch, the back foot planted, his left fist held up by his chin, the coat tails swinging out behind him.",
 "examine": "Pose: examining a clue, seen in profile facing screen-right; bent forward at the waist, holding a round magnifying glass in his right hand up to his eye at chest height and peering through it at something just off-frame to the right, his left hand resting on his knee.",
}
jobs = []
for name, pose in poses.items():
    p = REFSENT + "\n" + SPRITE_FRAME + " " + pose + "\n" + DET + "\n" + FIG_STYLE + "\n" + TRANSP
    jobs.append({"prompt": p, "out": f"raw/detective_{name}.png", "refs": ["raw/detective_sheet.png"], "transparent": True})
json.dump(jobs, open(sys.argv[1], 'w'), indent=1)

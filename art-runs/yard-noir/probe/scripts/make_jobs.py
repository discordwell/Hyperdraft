import json, pathlib
root = pathlib.Path('/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/probe')
STYLE_A = ("Style: flat graphic-novel ink illustration. Solid black ink masses, hard-edged shadow shapes, cream paper tones "
           "and one spot colour, sodium amber. Bold black outlines around every shape. No gradients, no texture, no rim light, no glow.")
STYLE_D = ("Style: shadow-theatre cut-paper silhouette. The figure is a solid flat black cutout, like a jointed shadow puppet, "
           "with only a few small cream and sodium-amber details cut into it. Crisp hard edges. No gradients, no texture, no rim light, no glow, no smoke.")
FRAME = "Full body in frame, centred, filling about 80% of the canvas height, with clear margins."
LIGHT = ("One full-body 2D game character sprite: a nightclub singer facing screen-right in a three-quarter view, standing with one hand raised. "
         "She wears a long pale cream satin gown and long cream evening gloves; pale skin; platinum-blonde hair in finger waves with a single "
         "sodium-amber flower; a cream feather fan in her lowered hand. The figure is mostly cream and pale tones, outlined in black. " + FRAME + " " + STYLE_A)
DARK = ("One full-body 2D game character sprite: a hulking mob enforcer facing screen-right in profile, in a wide fighting stance with fists raised. "
        "He wears a long black overcoat and a black fedora and reads almost entirely as a solid black silhouette; the only light details are a thin "
        "cream hatband, a cream shirt collar, a cream cigarette and sodium-amber brass knuckles. " + FRAME + " " + STYLE_D)
TRANSPARENT = "Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection or glow."
def key_bg(name, hexv):
    return (f"Background: a perfectly flat solid {name} ({hexv}), one uniform colour edge to edge, with nothing else in frame: "
            "no floor, ground line, cast shadow, reflection, vignette, gradient, text or letters.")
KEYS = {"grey": ("light grey", "#C4C4C4"), "magenta": ("magenta", "#FF00FF"), "blue": ("pure blue", "#0000FF")}
jobs = []
for subj, text in (("light", LIGHT), ("dark", DARK)):
    for n in (1, 2, 3):
        jobs.append({"out": f"alpha/{subj}_{n}.png", "prompt": text + "\n" + TRANSPARENT, "transparent": True})
    for k, (name, hexv) in KEYS.items():
        jobs.append({"out": f"key/{subj}_{k}.png", "prompt": text + "\n" + key_bg(name, hexv)})

sheet = (root / "identity/sheet.prompt.txt").read_text().splitlines()
APPEAR = sheet[1].removeprefix("The detective: ")
POSES = {
    "idle": "standing in a relaxed ready stance facing screen-right in profile, weight on the back foot, hands loose at her sides",
    "punch": "throwing a hard straight punch with her gloved right fist toward screen-right, body twisted into the blow, back foot pushing off",
    "recoil": "recoiling from a blow to the jaw, staggering backward away from screen-right, head snapped back, arms flung out for balance, still facing screen-right",
    "investigate": "crouching on one knee facing screen-right, peering through a magnifying glass held in her bare left hand at something on the ground",
}
REF = ("The reference image is a character model sheet showing one detective from the front, side and back. Draw that same character, "
       "matching her face, hair, hat, coat, belt, tie, gloves, shoes, pin, colours and proportions exactly. This is a new image, not an edit of the reference.")
BG = key_bg("light grey", "#C4C4C4")
FRAME_ID = "One full-body 2D game character sprite, one figure only. Full body in frame, hat to shoes, centred, filling about 80% of the canvas height, with clear margins."
def pose_prompt(arm, pose):
    parts = []
    if arm in ("R", "RT"): parts.append(REF)
    parts.append(f"{FRAME_ID} Pose: {POSES[pose]}.")
    if arm in ("T", "RT"): parts.append("The detective: " + APPEAR)
    parts += [STYLE_A, BG]
    return "\n".join(parts)
for arm in ("R", "T", "RT"):
    for pose in POSES:
        for n in ((1, 2) if pose in ("idle", "punch") else (1,)):
            j = {"out": f"identity/{arm}_{pose}_{n}.png", "prompt": pose_prompt(arm, pose)}
            if arm in ("R", "RT"): j["refs"] = ["identity/sheet.png"]
            jobs.append(j)
(root / "jobs.json").write_text(json.dumps(jobs, indent=1) + "\n")
print(len(jobs))
print(jobs[-1]["prompt"])

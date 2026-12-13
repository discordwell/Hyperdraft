"""The kept style's files, held together: `python3 test_style.py` (it reads what is on disk and generates nothing).

Each test names what it holds. Those marked "regression" fail without the fix of a defect this round found: in a
draft, by a judge, or in the kept style's own first paintings.
"""
import colorsys
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
STYLE = HERE.parent
RUN = STYLE.parent.parent
REPO = RUN.parent.parent
FINAL = RUN / "final" / "hot-rose"
CATALOG = RUN / "catalog" / "hot-rose"
SCREENS = STYLE / "screens"
GAME = REPO / "yard" / "games" / "only-skating"
DOCS = REPO / "docs" / "yard" / "only-skating" / "style"
sys.path.insert(0, str(REPO / "yard" / "tools" / "art" / "check"))
import measure as M  # noqa: E402  the art check's own measure

NAME = re.compile(r"^(char\.[a-z0-9_]+\.[a-z0-9_]+|bg\.[a-z0-9_]+\.[a-z0-9_]+|card\.[a-z0-9_]+|relic\.[a-z0-9_]+|panel\.[a-z0-9_]+)$")
FOES = ("trooper", "unbending", "brute", "attendant")


def finals():
    return sorted(f for f in FINAL.iterdir() if f.suffix in (".png", ".webp"))


def prompts():
    jobs = [j for n in ("sheets.json", "jobs.json") for j in json.loads((CATALOG / n).read_text())]
    return {j["key"]: j["prompt"] for j in jobs}


def share(name, lo, hi, sat=0.55, val=0.6):
    """The share of a figure's pixels whose hue is in [lo, hi) degrees, strongly coloured and bright."""
    with Image.open(FINAL / f"{name}.webp") as f:
        im = np.asarray(f.convert("RGBA")).astype(float) / 255
    px = im[im[..., 3] > 0.5][::5, :3]
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in px])
    h = hsv[:, 0] * 360
    return float(((h >= lo) & (h < hi) & (hsv[:, 1] > sat) & (hsv[:, 2] > val)).mean())


class Style(unittest.TestCase):
    def test_the_manifest_names_the_kept_style_and_its_references(self):
        art = json.loads((GAME / "game.json").read_text())["art"]
        self.assertEqual(art, {"run": "art-runs/yard-only-skating", "style": "hot-rose", "references": "docs/yard/only-skating/style/references.json", "table": "content"})
        self.assertTrue((DOCS / "packet-hot-rose.md").exists())
        self.assertTrue((REPO / art["references"]).exists())

    def test_the_packet_is_in_the_one_format(self):
        code = "import('./yard/tools/art/packets.ts').then(m=>{const r=m.readPacket('docs/yard/only-skating/style/packet-hot-rose.md','hot-rose');for(const a of[1,2,3]){r.cleared.stage(a,false);r.style('scenery',a,{hero:false,accent:''});}r.style('figure',1,{hero:true,accent:''});r.style('card',1,{hero:false,accent:''});r.style('icon',1,{hero:false,accent:''});for(const n of['Scuff','Velvet','Wheels','A trooper of the Levy','One of the Unbending','A brute of the Greedyguts','An Attendant'])if(r.paint(n)===null)throw new Error('no colours for '+n);console.log('ok')})"
        r = subprocess.run(["node", "-e", code], cwd=REPO, capture_output=True, text=True)
        self.assertEqual(r.stdout.strip(), "ok", r.stderr)

    def test_the_pose_plan_is_one_the_harness_reads(self):
        # regression: the second draft's plan threw in the harness's parser (pose names with a hyphen, moves listed as poses)
        code = "import('./yard/tools/art/check/game.ts').then(m=>{const p=m.posePlanOf('only-skating');if(!p.from.endsWith('poses.json'))throw new Error(p.from);console.log(JSON.stringify(p.painted))})"
        r = subprocess.run(["node", "-e", code], cwd=REPO, capture_output=True, text=True)
        self.assertEqual(r.stdout.strip(), '["idle","attack","hit"]', r.stderr)

    def test_every_final_is_named_as_the_catalog_names_it(self):
        names = [f.stem for f in finals()]
        self.assertGreaterEqual(len(names), 33)
        for n in names:
            self.assertRegex(n, NAME)

    def test_every_foe_of_the_sample_has_the_plan_s_painted_poses_and_faces_left(self):
        plan = json.loads((GAME / "style" / "poses.json").read_text())
        chars = json.loads((FINAL / "manifest.json").read_text())["characters"]
        for foe in FOES:
            self.assertEqual(sorted(chars[foe]["poses"]), sorted(plan["painted"]), foe)
            self.assertEqual(chars[foe]["facing"], "left", foe)
        self.assertEqual(chars["player"]["facing"], "right")

    def test_no_final_is_near_black(self):
        # regression: asked for black line, the image tool painted black masses (the second draft's cast read 35.8%
        # near-black before a private key-plate step). The kept packet asks for a slate key ink, and no step follows.
        for f in finals():
            with Image.open(f) as im:
                alpha = im.mode in ("RGBA", "LA")
                c = M.colour(M.colour_pixels(im.convert("RGBA" if alpha else "RGB"), alpha, (0, 1, 0, 1), False))
            self.assertLess(c["black"], 0.02, f"{f.name}: {c['black']:.1%} near-black")

    def test_every_plate_is_calm_where_figures_stand(self):
        # regression: the first Act 1 plate stood its balustrade in the figure band (10.6% edges there) and the second
        # dome plate its ropes (7.1%); the line is the accepted screens' busiest plate, read from the references.
        line = json.loads((DOCS / "references.json").read_text())["accepted"]["edgeBandMax"]
        plates = [f for f in finals() if f.name.startswith("bg.")]
        self.assertEqual(len(plates), 4)
        for f in plates:
            with Image.open(f) as im:
                band = M.plate_edges(im)["edge_share_band"]
            self.assertLessEqual(band, line, f"{f.name}: {band:.1%} edges in the figure band")

    def test_hot_rose_is_on_no_foe_and_not_on_velvet(self):
        # regression: the first probe of Velvet came back with a rose lining in his coat. Rose is Scuff's.
        for who in (*FOES, "villain"):
            for pose in json.loads((FINAL / "manifest.json").read_text())["characters"][who]["poses"]:
                s = share(f"char.{who}.{pose}", 300, 350, sat=0.6, val=0.8)
                self.assertLess(s, 0.005, f"char.{who}.{pose}: {s:.1%} hot rose")
        self.assertGreater(share("char.player.idle", 300, 350, sat=0.6, val=0.8), 0.1)

    def test_ultraviolet_is_on_no_figure_but_velvet(self):
        for who in (*FOES, "player", "mentor"):
            for pose in json.loads((FINAL / "manifest.json").read_text())["characters"][who]["poses"]:
                s = share(f"char.{who}.{pose}", 250, 290)
                self.assertLess(s, 0.005, f"char.{who}.{pose}: {s:.1%} ultraviolet")

    def test_the_brute_is_green_all_over(self):
        # regression: the first brute's hands and feet were left paper, by the rule for faces and hands
        for pose in ("idle", "attack", "hit"):
            self.assertGreater(share(f"char.brute.{pose}", 90, 150, sat=0.35, val=0.5), 0.25, pose)

    def test_no_party_is_asked_for_a_cue_that_is_another_game_s(self):
        # regression (LN281; the judges on the third draft's brute and the second draft's bone Attendants): the bars
        # stay in every prompt of the figure they hold.
        p = prompts()
        bars = {
            "unbending": ["no big round shoulder plates", "nothing on his back", "no eye slit, no grille and no beak", "no badge, emblem, skull, eagle, wing, numeral or heraldry", "he has no gun"],
            "trooper": ["No mask, no breathing hose, no goggles, no badge, no emblem, no eagle and no skull"],
            "brute": ["no tusks", "No fungus, no horns, no glyphs, no checks, no paint marks, no tattoos, no hair and no torn shorts"],
            "attendant": ["a skull built of polished metal plates", "never bone-white", "No glowing eyes, no light inside it, no weapon, no staff and no symbol"],
        }
        for who, lines in bars.items():
            for pose in ("idle", "attack", "hit"):
                for line in lines:
                    self.assertIn(line, p[f"char/{who}/{pose}"], f"char/{who}/{pose}")

    def test_her_deck_carries_an_arrow_and_no_star(self):
        # regression: the first model sheet drew the deck's star as a pentagram
        for key, prompt in prompts().items():
            if key.startswith(("sheet/player", "char/player")):
                self.assertIn("there is no star, no circle and no other mark on the board or on her", prompt, key)

    def test_every_kept_screen_has_its_mask_at_both_sizes(self):
        listed = json.loads((SCREENS / "screens.json").read_text())
        self.assertEqual(len(listed["kept"]), 10)
        self.assertEqual(len(listed["beyond"]), 4)
        self.assertEqual(len(listed["beside"]), 2)
        for f in listed["kept"]:
            with Image.open(SCREENS / f) as a, Image.open(SCREENS / "masks" / f) as b:
                self.assertEqual(a.size, b.size, f)
        for f in listed["beyond"] + listed["beside"]:
            self.assertTrue((SCREENS / f).exists(), f)
            self.assertFalse((SCREENS / "masks" / f).exists(), f"{f}: a step beyond records no line")

    def test_the_names_that_belong_to_others_are_in_no_prompt(self):
        files = [DOCS / "packet-hot-rose.md", GAME / "art" / "tables.ts", *sorted(CATALOG.glob("*.json")), *sorted(HERE.glob("*.py"))]
        r = subprocess.run([sys.executable, "yard/tools/research/belongs.py", "check", "--dir", "docs/yard/only-skating/research", *[str(f.relative_to(REPO)) for f in files]], cwd=REPO, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_no_text_file_names_an_account_s_folder(self):
        home = "/" + "Users" + "/"  # spelled in parts, so this file does not hold what it looks for
        for root in (STYLE, CATALOG, RUN / "raw" / "hot-rose", RUN / "rejected" / "hot-rose", FINAL, DOCS, GAME / "art", GAME / "style"):
            for f in root.rglob("*"):
                if f.is_file() and f.suffix in (".json", ".py", ".mts", ".ts", ".md", ".txt"):
                    self.assertFalse(home in f.read_text(errors="replace"), f"{f.relative_to(REPO)} names a home folder")

    def test_the_references_are_what_the_script_writes(self):
        r = subprocess.run(["node", str(HERE / "refs.mts"), "--check", "--workers", "4"], cwd=REPO, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)


if __name__ == "__main__":
    unittest.main(verbosity=2)

"""The kept style's files, held together: `python3 test_style.py` (it reads what is on disk and generates nothing).

Each test names what it holds. The figure test is the regression for the judges' finding on every draft of this round:
no draft's fight held a figure at the figure gate's line, half the figure band (harness/checks/screen/figure-size).
"""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
STYLE = HERE.parent
RUN = STYLE.parent.parent
REPO = RUN.parent.parent
FINAL = RUN / "final" / "night-line"
SCREENS = STYLE / "screens"
GAME = REPO / "yard" / "games" / "last-train"
DOCS = REPO / "docs" / "yard" / "last-train" / "style"
sys.path.insert(0, str(HERE))

# Half the art check's figure band (rows 430 to 880 of 1080): the least a fight's tallest figure stands.
FIGURE_LEAST = (880 - 430) / 1080 / 2
FIGHTS = ["1-the-Low-Country-fight", "2-the-Steerworks-fight", "3-Over-the-Moon-fight", "6-one-beyond-the-engine", "7-one-beyond-the-train-fires", "8-the-long-train"]
NAME = re.compile(r"^(char\.[a-z0-9_]+\.[a-z0-9_]+|sheet\.[a-z0-9_]+|bg\.[a-z0-9_]+\.[a-z0-9_]+|card\.[a-z0-9_]+|relic\.[a-z0-9_]+|panel\.[a-z0-9_]+)$")


class Style(unittest.TestCase):
    def test_the_manifest_names_the_kept_style_and_its_references(self):
        art = json.loads((GAME / "game.json").read_text())["art"]
        self.assertEqual(art, {"run": "art-runs/yard-last-train", "style": "night-line", "references": "docs/yard/last-train/style/references.json", "table": "content"})
        self.assertTrue((DOCS / "packet-night-line.md").exists())
        self.assertTrue((REPO / art["references"]).exists())

    def test_every_final_is_named_as_the_catalog_names_it(self):
        names = [f.stem for f in FINAL.iterdir() if f.suffix in (".png", ".webp")]
        self.assertGreater(len(names), 40)
        for n in names:
            self.assertRegex(n, NAME)

    def test_every_figure_of_the_manifest_has_its_idle(self):
        chars = json.loads((FINAL / "manifest.json").read_text())["characters"]
        for cid, c in chars.items():
            self.assertIn("idle", c["poses"], cid)
            for pose in c["poses"]:
                self.assertTrue(any((FINAL / f"char.{cid}.{pose}.{e}").exists() for e in ("png", "webp")), f"char.{cid}.{pose}")

    def test_every_enemy_of_the_sample_has_the_plan_s_painted_poses(self):
        plan = json.loads((GAME / "style" / "poses.json").read_text())
        self.assertEqual(plan["painted"], ["idle", "attack", "hit"])
        self.assertFalse(set(plan["painted"]) & set(plan["code"]))
        for p in plan["painted"] + plan["code"]:
            self.assertRegex(p, r"^[a-z][a-z0-9_]*$")
        chars = json.loads((FINAL / "manifest.json").read_text())["characters"]
        for foe in ("brand_hand", "model_one", "hound", "devil_rider"):
            self.assertEqual(sorted(chars[foe]["poses"]), sorted(plan["painted"]), foe)

    def test_every_enemy_and_the_hero_face_left_with_the_train(self):
        chars = json.loads((FINAL / "manifest.json").read_text())["characters"]
        for cid in ("player", "engine", "brand_hand", "model_one", "hound", "devil_rider", "villain"):
            self.assertEqual(chars[cid]["facing"], "left", cid)

    def test_every_plate_s_rail_is_on_one_row(self):
        from plates import PLATES, RAIL, main
        self.assertEqual(main(["--check"]), 0)
        for name in PLATES:
            with Image.open(FINAL / f"{name}.webp") as f:
                im = f.convert("RGB")
            self.assertEqual(im.size, (1672, 941))
            # the rail's pale steel: the brightest row of the roadbed, within two rows of RAIL
            a = np.asarray(im).astype(float).mean(axis=(1, 2))
            y = round(RAIL * im.height)
            self.assertLessEqual(abs(int(np.argmax(a[y - 6:y + 8])) + y - 6 - y), 4, name)

    def test_every_screen_has_its_mask_at_both_sizes(self):
        listed = json.loads((SCREENS / "screens.json").read_text())["screens"]
        self.assertEqual(len(listed), 16)
        for f in listed:
            self.assertTrue((SCREENS / f).exists(), f)
            self.assertTrue((SCREENS / "masks" / f).exists(), f)
            with Image.open(SCREENS / f) as a, Image.open(SCREENS / "masks" / f) as b:
                self.assertEqual(a.size, b.size)

    def test_a_fight_s_tallest_figure_stands_at_least_half_the_figure_band(self):
        for name in FIGHTS:
            for size in ("1024x768", "2560x1440"):
                with Image.open(SCREENS / "masks" / f"{name}.{size}.png") as im:
                    m = np.asarray(im.convert("L")) > 127
                lbl, n = ndimage.label(m)
                tallest = max(sl[0].stop - sl[0].start for sl in ndimage.find_objects(lbl))
                self.assertGreaterEqual(tallest / m.shape[0], FIGURE_LEAST, f"{name}.{size}: the tallest figure is {tallest} px")

    def test_the_long_train_holds_eight_cars_and_the_caboose(self):
        fit = json.loads((SCREENS / "train.fit.json").read_text())["fights"]
        for size in ("1024x768", "2560x1440"):
            self.assertEqual(fit[f"8-the-long-train.{size}"]["cars"], 9)

    def test_the_packet_is_in_the_one_format(self):
        r = subprocess.run(["node", "-e", "import('./yard/tools/art/packets.ts').then(m=>{const r=m.readPacket('docs/yard/last-train/style/packet-night-line.md','night-line');for(const a of[1,2,3]){r.cleared.stage(a,false);r.style('scenery',a,{hero:false,accent:''});}r.style('figure',1,{hero:true,accent:''});r.style('card',1,{hero:false,accent:''});r.style('icon',1,{hero:false,accent:''});if(r.paint('The Devil')===null||r.paint('Daisy')===null)throw new Error('no colours');console.log('ok')})"], cwd=REPO, capture_output=True, text=True)
        self.assertEqual(r.stdout.strip(), "ok", r.stderr)

    def test_raspberry_is_on_no_figure_of_daisy_s(self):
        # The Devil's colour (rose and magenta bands) stays off the hero and her cars: under 1% of a figure's pixels.
        import colorsys
        for name in ("char.player.idle", "char.car_coal_shovel.idle", "char.car_steam_hammer.idle", "char.car_dining_car.idle", "char.car_double_shift.idle"):
            with Image.open(FINAL / f"{name}.webp") as f:
                im = np.asarray(f.convert("RGBA")).astype(float) / 255
            px = im[im[..., 3] > .5][:, :3]
            hsv = np.array([colorsys.rgb_to_hsv(*p) for p in px[::7]])
            pink = ((hsv[:, 0] > .86) & (hsv[:, 0] < .97) & (hsv[:, 1] > .55) & (hsv[:, 2] > .4)).mean()
            self.assertLess(pink, .01, f"{name}: {pink:.3f} of its pixels are raspberry")

    def test_no_text_file_names_an_account_s_folder(self):
        for root in (STYLE, RUN / "catalog", RUN / "raw" / "night-line", RUN / "rejected" / "night-line", FINAL, DOCS, GAME / "art", GAME / "style"):
            for f in root.rglob("*"):
                if f.is_file() and f.suffix in (".json", ".md", ".py", ".ts", ".mts", ".txt"):
                    t = f.read_text(errors="replace")
                    self.assertNotRegex(t, r"/Users/[A-Za-z]|/home/[a-z]", str(f.relative_to(REPO)))


if __name__ == "__main__":
    unittest.main()

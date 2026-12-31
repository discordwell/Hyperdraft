#!/usr/bin/env python3
"""Writes the picture orders for the whole game in one hand, for tools/art/codex_image.py batch.

  python3 orders.py HAND.json CAST.json --into DIR [--kinds figures,places,story,changed,cards,parts,things,maps,cover] [--only KEY,KEY] [--list]

HAND.json     {"id", "hand": one paragraph on the material, the light and the lens, "stage": a finished picture of a fight from the side,
              "scene": a finished picture in the round, "base": how it is said that a figure stands on nothing, "plinth": what whoever is out of the lord's glass cases stands on (people.json "exhibit"), "cloth": how a plain
              coloured ground looks in this hand, "far": how what lies behind looks}
CAST.json     what the cast's table says (cast/cast.md): {"people": {key: who, for a painter}, "swaps": [[words of the older orders, what stands
              there now]], "cards" | "story" | "parts" | "places": {key: the whole subject, where the table changes it},
              "sober": [cards on which she does not grin]}

What is painted stands in the tables beside this file: people.json (each one's poses), places.json, things.json (board parts, gifts, things of
the pages, maps, the cover), cards.json (cards whose older order is not there); and in art-runs/yard-only-skating/asks (165 cards, the story, the
bosses' ends), whose subjects each have an eye, a distance and a moment of their own and are kept, with the people of today in them.

DIR gets one file a wave: 1-*.json first; whatever takes a picture of the first wave as its model stands in 2-*.json. Nothing is painted by this
script. Every order names its picture DIR/raw/<key>.png.
"""
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
ASKS = ROOT / "art-runs/yard-only-skating/asks"
KINDS = ("figures", "places", "story", "changed", "cards", "parts", "things", "maps", "cover")
load = lambda p: json.loads(Path(p).read_text())

# What the older orders say of the way it is painted, sentence by sentence: that was another hand.
OLD_HAND = re.compile(r"cut out of paper|like cut paper|The place behind|Warm light from|Strong warm light|The light |bright edge|glow|The thing itself stands between|is only ground|only ground|tones of one|Paint it the way|searchlight", re.I)
SMALL = {"men": "THREE", 2: "TWO", 3: "THREE", 4: "FOUR", 5: "FIVE", 6: "SIX", 8: "EIGHT"}
END = " No letters, no numbers, no frame, no signature."
NUMBER = " No letters anywhere and no number but the one burnt into the armour plate, no frame, no signature."
# The one light that burns in this hand: painted, as a painter of miniatures does it.
LAMPS = " The green in his eyes and in whatever else is green on him is bright green enamel, as a painter of miniatures does a lamp: nearly white green in the middle, deeper green towards the rim, a little green brushed on the metal right beside it. No beam, no halo, no haze."
OWN = " Everybody is an adult. Every design is new and belongs to no existing game, film or book."


def sentences(t): return re.split(r"(?<=[.!?])\s+(?=[A-Z])", t)


class Orders:
    def __init__(self, hand, cast, into):
        self.h, self.c, self.into = hand, cast, Path(into)
        self.waves = {n: {k: [] for k in KINDS} for n in (1, 2, 3)}
        self.people, self.places, self.things, self.cards = (load(HERE / f"{n}.json") for n in ("people", "places", "things", "cards"))
        self.base = Path(hand["_at"])

    # ---- what every order has ----
    def raw(self, key): return str(self.into / "raw" / f"{key}.png")
    def model(self, *names): return [str((self.base / self.h[n]).resolve()) for n in names]
    def who(self, key):
        p = self.people[key]; own = self.c["people"].get(key) or p["who"]
        return f"{self.who(p['like'])}. This one is another: {own}" if "like" in p else own
    def add(self, wave, kind, key, prompt, refs, clear=False, square=False, lamps=False):
        job = {"key_": key, "out": self.raw(key), "prompt": prompt + (" SQUARE 1:1." if square else " WIDE 3:2."), "refs": refs, "key": False, "same": "One hand on purpose; each has a subject, an eye and a light of its own."}
        if clear: job["transparent"] = True
        if lamps: job["about_light"] = True
        self.waves[wave][kind].append(job)
    def now(self, text):
        """An older order's subject with today's people in it and none of its old hand."""
        t = " ".join(s for s in sentences(text) if not OLD_HAND.search(s))
        for old, new in self.c.get("swaps", []): t = re.sub(old, new, t)
        return t
    def seen(self, text):
        """Who of the cast is in a subject, by the names the table gives: their first sheet goes along, so that they are the same person everywhere."""
        return [self.raw(p["sheet"]) for p in self.people.values() if p.get("called") and re.search(p["called"], text)][:4]

    # ---- the kinds ----
    def figures(self):
        for key, p in self.people.items():
            sheets, like = p["sheets"], p.get("like")
            for n, s in enumerate(sheets):
                name = f"{key}-{n+1}"; two = len(s["poses"]) > 3
                facing = s.get("facing", p.get("facing", "facing left"))
                stands = p.get("stands", self.h["plinth"] if p.get("exhibit") else self.h["base"])
                laid = f"laid out in two rows of {len(s['poses'])//2}, wide clear empty space round each" if two else "side by side in one row, all standing on one and the same level line, clear empty space between them"
                order = ["FIRST", "SECOND", "THIRD", "FOURTH", "FIFTH", "SIXTH"]
                poses = " ".join(f"{order[i]}, {t}" for i, t in enumerate(s["poses"].values()))
                prompt = (f"The pictures you are given are the model for the hand{' and, the first of them, for who this is' if n or like or 'portrait' in p else ' and, the first of them, for his people, of whom he is another one' if p.get('kin') else ''}: {self.h['hand']} Everything is in focus from head to foot. "
                          f"Paint a SHEET OF {SMALL[len(s['poses'])]} PHOTOGRAPHS OF ONE AND THE SAME FIGURE: {self.who(key)}{'. ' + stands if stands else ''}. Cut out on a fully transparent background, {laid}, all in exactly the same scale, seen exactly from the side at the height of the hips, {facing}, each whole from top to bottom; nothing touches or overlaps. The same figure to the last detail in each, only the pose is another{'; two arms and two legs and no more' if p.get('man') else ''}. {'From the first picture comes only who this is; HERE ARE OTHER POSES THAN THERE: ' if n or like or 'portrait' in p else ''}{poses} "
                          f"{'' if re.search('label|tag|document', self.who(key)) else 'No paper label and no tag hangs on anything: those in the model belong to somebody else. '}No ground, no scenery, no cast shadow on the ground.{LAMPS if p.get('lamps') else ''}{OWN}")
                first = f"{key}-1" if n else p["portrait"] if "portrait" in p else f"{like}-1" if like else p.get("kin")   # himself, whoever he is but in other clothes, or one of his people
                self.add(2 if first else 1, "figures", name, prompt + (NUMBER if p.get("number") else END), ([self.raw(first)] if first else []) + (([self.raw(p["portrait"])] if n else []) if "portrait" in p else self.model("stage", "scene")), clear=True, lamps=bool(p.get("lamps")))

    def spots(self):
        for key, p in self.places["places"].items():
            p = {**p, **self.c.get("places", {}).get(key, {})}
            if "of" in p:   # the same place at another hour, or broken: from the finished one
                self.add(2, "places", key, f"The FIRST picture stays as it is, in the same hand, camera and focus: the same place, at another time. What is different now: {p['now']} {self.h['far']} Nobody is in the picture.", [self.raw(p["of"])] + self.model("stage"))
                self.waves[2]["places"][-1]["prompt"] = self.waves[2]["places"][-1]["prompt"].replace(" WIDE 3:2.", END + " WIDE 3:2.")
                continue
            prompt = (f"The picture you are given is the model for the hand alone, not for the place: {self.h['hand']} Now build ANOTHER PLACE in that hand, as the empty stage of a game that is seen exactly from the side. THE PLACE: {p['is']} "
                      f"THE EYE: {p['eye']} THE GREAT SHAPE one knows it by from far away: {p['shape']} THE LIGHT: {p['light']} "
                      f"ALONG THE WHOLE WIDTH, at exactly half the height of the picture, runs {p['ledge']}, dead level, seen from its front edge and sharp; below it only {p['below']}, plain and dark. Everything behind that edge lies further off: {self.h['far']} THE WHOLE LEFT HALF ABOVE THAT EDGE IS WHERE A SMALL FIGURE IN BROWN AND GREEN WILL RIDE AND JUMP, AND SHE HAS TO BE SEEN THERE AT ONCE: up to the picture's upper edge it lies far off, well out of focus and in shade, clearly darker than a lit figure, in one calm tone, with NOTHING THERE AS SMALL AS SHE IS, no tins, no windows, no rows of little things, and nothing that shines; what the place is known by stands in the right half and in the middle. {'Nobody living is in the picture.' if p.get('peopled') else 'NOBODY is in the picture, no person, no body, no face.'}")
            room = p.get("room", False)
            if room: prompt += f" It is a room of the museum in the SECOND picture, built of the same things: worn grey-white marble, blue tiles along the cornice, thick red ropes on brass posts, blank brass labels, tall cases of dull green glass with a piece of a battle stopped dead in each, and in the walls niches with steel skeletons, two small green lamps for eyes.{LAMPS.replace('on him', 'there').replace('in his eyes', 'of the cases and the lamps')}"
            self.add(1, "places", key, prompt + END, self.model("stage") + ([self.raw("museum")] if room else []), lamps=room)
        # One picture is the whole place (lay.py `together`): what is far and the floor are cut out of it, and what she rides in three of them is one sheet.
        for name, all_ in self.places["rides"].items():
            P = self.places["places"]; pieces = " ".join(f"{('FIRST', 'SECOND', 'THIRD', 'FOURTH')[i]}, for the {('first', 'second', 'third', 'fourth')[i]} picture: {P[k]['rides']}; its right end: {P[k].get('ends', 'ends in a worn, broken edge')}." for i, k in enumerate(all_))
            self.add(2, "places", f"rides-{name}", f"The pictures you are given are {SMALL[len(all_)].lower()} stages of one game, and the model for the hand, the material, the colours and the light. Paint a SHEET OF {SMALL[len(all_)]} long low PIECES OF GROUND, one for each of them, cut out on a fully transparent background, in {SMALL[len(all_)].lower()} rows one under the other, each as wide as the picture and about seven times as long as it is high, wide clear empty space between them, seen EXACTLY from the side with no top surface to be seen, everything sharp. Each is what a skateboard rolls along: solid from its upper to its lower edge, its UPPER EDGE one dead level line worn bright by wheels, nothing stands on it or sticks up over it, its lower edge level too and flat on the ground; at the left it is simply cut off. {pieces} Nothing else: no floor under them, no wall behind them, no cast shadow. Nobody is in it." + END, [self.raw(k) for k in all_], clear=True)
        for name, things in self.places["moves"].items():
            self.add(2, "places", f"moves-{name}", self.sheet_of(things["things"], things.get("rows")), [self.raw(p) for p in things["at"]][:3] or self.model("stage"), clear=True)

    def sheet_of(self, things, rows=None):
        rows = rows or ("two rows of two" if len(things) == 4 else "two rows of three" if len(things) == 6 else "two rows of four" if len(things) == 8 else "one row")
        return (f"The pictures you are given are the model for the hand: {self.h['hand']} Paint a SHEET OF {SMALL[len(things)]} PHOTOGRAPHS OF THINGS off the same terrain board, cut out on a fully transparent background, laid out in {rows}, wide clear empty space round each, seen exactly from the side, everything sharp. " + " ".join(f"{i+1}: {t}" for i, t in enumerate(things)) + " Nobody is in it, no ground, no cast shadow." + END)

    def subject(self, kind, key, what):
        return self.c.get(kind, {}).get(key) or self.now(what)

    def story(self):
        for f in ("2026-12-24-story.json", "2026-12-25-falls.json"):
            for s in load(ASKS / f)["subjects"]:
                what = self.subject("story", s["key"], s["what"])
                prompt = (f"The pictures you are given are the model for the hand{' and for who the people are, not for how they stand' if self.seen(what) else ''}: {self.h['hand']} Now ONE MOMENT OF A STORY in that hand, seen as it says and not from the side: {what} "
                          f"Behind them: {self.h['far']} Faces, hands and what they hold stand in the upper two thirds and not close to the edges; the lowest quarter is only ground. Nobody else is in the picture.{OWN}")
                self.add(2, "story", s["key"], prompt + END, self.model("scene") + self.seen(what))

    def changed(self):
        # The gods' marks are cut out of this one and laid over the plain one, each by itself, as she has it.
        for f in ("2026-12-24-story.json", "2026-12-25-falls.json"):
            for s in load(ASKS / f)["subjects"]:
                if re.search(r"Scuff", self.subject("story", s["key"], s["what"])) is None: continue
                self.add(3, "changed", f"{s['key']}.changed", "The picture stays exactly as it is, every person, thing, colour and light in its place, with ONE CHANGE, on the small woman in the dark teal parka alone: fine forking black cracks, as in old glaze, run up one of her bare hands and over that sleeve to the shoulder; a grey crust as hard as plate lies over one elbow and one knee; both her eyes are black all through; the fingers of both her hands are a joint too long, thin and black at the tips. None of it shines." + END, [self.raw(s["key"])])

    def every_card(self):
        old = {s["key"]: s for f in ("2026-12-24-deck.json", "2026-12-24-say.json") for s in load(ASKS / f)["subjects"] if s["key"].startswith("card.")}
        for key, s in {**{k: {"what": v["what"], "ground": v["ground"]} for k, v in self.cards.items()}, **old}.items():
            what = self.subject("cards", key, s["what"]); ground = s.get("ground") or "magenta pink"
            if key not in self.c.get("sober", []) and re.search(r"Scuff|messy black hair|\bshe\b", what): what = re.sub(r",? ?(the |her )?(lips pressed together|mouth shut tight|mouth shut)", "", what) + " Where one sees her face, she grins with all her teeth: nobody in this war has as much fun as she has."
            prompt = (f"The pictures you are given are the model for the hand{' and for who she is, not for how she stands' if self.seen(what) else ''}: {self.h['hand']} Now ONE SMALL PICTURE FOR A PLAYING CARD in that hand, one thing, large and close, that says at the size of a thumb what happens: {what} "
                      f"BEHIND IT nothing but {self.h['cloth'].format(colour=ground)}. THE PICTURE WILL BE CUT TO TWICE AS WIDE AS HIGH: leave the upper sixth and the lower sixth of it quite empty, nothing there but that ground, no hair, no wheel; whoever is seen has his whole head under that upper line. Nobody else is in the picture.{OWN}")
            self.add(2, "cards", key, prompt + END, self.model("scene") + self.seen(what))

    def parts(self):
        for key, what in self.things["parts"].items():
            what = self.c.get("parts", {}).get(key) or what
            self.add(1, "parts", f"relic.{key}", f"The picture you are given is the model for the hand: {self.h['hand']} Now ONE THING ALONE in that hand, so close that it fills the picture, seen from a little above unless it says otherwise: {what} It is known by its outline at the size of a fingernail. BEHIND IT nothing but {self.h['cloth'].format(colour='slate, nearly black')}. No person, no hand but where one is named." + END, self.model("scene"), square=True)

    def pages(self):
        for key, what in self.things["things"].items():
            self.add(1, "things", f"thing.{key}", f"The picture you are given is the model for the hand: {self.h['hand']} Now ONE THING ALONE in that hand, cut out on a fully transparent background, whole, seen straight from in front: {what} No person, no ground, no cast shadow." + END, self.model("scene"), clear=True)

    def maps(self):
        for key, what in self.things["maps"].items():
            self.add(1, "maps", key, f"The picture you are given is the model for the hand: {self.h['hand']} Now THE MAP OF A COUNTRY in that hand, for pieces to be moved on: the whole terrain board of it, seen from straight above, so that nothing hides anything: {what} It is a ground and not a picture to look at: few large shapes, two or three dull earthy tones close to each other, evenly lit, hardly any detail, no bright colour, nothing pretty, for forty small figures and the roads between them will stand on it and have to be the clearest things there. Everything is in focus. Nobody is in it." + END, self.model("scene"))

    def cover(self):
        for key, what in self.things["cover"].items():
            t = self.c.get("cover", {}).get(key) or what
            self.add(2, "cover", key, f"The pictures you are given are the model for the hand and for who the people are, not for how they stand: {self.h['hand']} {t}{OWN}" + END, self.model("scene") + self.seen(t))

    def write(self, kinds, only):
        make = {"figures": self.figures, "places": self.spots, "story": self.story, "changed": self.changed, "cards": self.every_card, "parts": self.parts, "things": self.pages, "maps": self.maps, "cover": self.cover}
        for k in kinds: make[k]()
        (self.into / "raw").mkdir(parents=True, exist_ok=True); count = {}
        for wave, by in self.waves.items():
            for kind, jobs in by.items():
                jobs = [j for j in jobs if not only or j["key_"] in only]
                count[kind] = count.get(kind, 0) + len(jobs)
                f = self.into / f"{wave}-{kind}.json"
                if jobs: f.write_text(json.dumps([{k: v for k, v in j.items() if k != "key_"} for j in jobs], indent=1))
                elif f.exists() and not only: f.unlink()
        return count


def main():
    a = sys.argv[1:]
    if len(a) < 2 or "--into" not in a: sys.exit(__doc__)
    opt = lambda n: a[a.index(n) + 1] if n in a else None
    hand = load(a[0]); hand["_at"] = str(Path(a[0]).resolve().parent)
    o = Orders(hand, load(a[1]), Path(opt("--into")).resolve())
    kinds = (opt("--kinds") or ",".join(KINDS)).split(","); only = set((opt("--only") or "").split(",")) - {""}
    count = o.write(kinds, only)
    print(", ".join(f"{k} {n}" for k, n in count.items() if n), "| together", sum(count.values()))
    if "--list" in a:
        for by in o.waves.values():
            for jobs in by.values():
                for j in jobs: print(j["key_"])


if __name__ == "__main__": main()

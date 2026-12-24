// List 102, thought over on 23 December: each order says where on the leaf the picture lives and from where one looks, so that a set of
// second poses is not one side view nineteen times. Runs on 102.json as it stands and can be run again: what it adds, it first takes out.
import { readFileSync, writeFileSync } from "node:fs";
const at = new URL("./102.json", import.meta.url);
const P = {
  "wallfish/dart": ["on the lower line, as high as the whole column of words", "from a little in front of it and from low down: the mouth of the shell is half turned to us, and the dart runs out past us to the left"],
  "annis/done": ["at the foot of the page, sitting on its lower line as one sits on a kerb", "from in front and a little above, as somebody standing over her: both knees towards us, her face three quarters to the left, the raised claw nearest"],
  "watchman/charge": ["coming down out of the upper margin", "from the ground under it: its belly, the six open claws and the undersides of the wings are what one sees, the head lowest and nearest"],
  "trapjaw/shut": ["thrown back along the lower line, its hind feet already over the outer edge", "from behind its shoulder and a little above, along the two shut jaws to the left"],
  "trapjaw/sting": ["in the place of a great letter C that opens to the left", "level and strictly from the side: the outline is everything here, one ring from the head round to the sting"],
  "corpse-carrier/stab": ["climbing up the side of the column of words, its front feet half its own height above its hind feet", "from below: the beak comes first and the heap of dead stands tall behind it"],
  "bombardier/spray": ["beside the column of words, close to it, its back turned on it", "from near the ground in front of the nozzle, a little to one side: the nozzle is large and near, the head small behind it"],
  "sexton/bite": ["in the lower margin under everything else, long and flat like a line drawn under the words", "level, with the eye no higher than its feet"],
  "sexton/lift": ["under the last line of the words, lifting it", "from the side and a little from behind, so that the raised hind part is nearest"],
  "pismire/bite": ["holding on to the edge of the words with its jaws", "from above, as one looks down at a thing that has hold of one's own leg"],
  "snail-hunter/reach": ["in the outer margin, reaching over the bare gutter into the words", "level and from the side: the length of the neck is the picture"],
  "squire/down": ["at the foot of the page, his back against its outer edge", "from in front and above, as somebody who has just put him there: the soles of his feet nearest, his face three quarters to the left"],
  "antlion/snap": ["coming up through the lower edge of the page", "from the rim of the pit, looking down on it: the shut jaws are nearest"],
  "stag/throw": ["over the whole height of the page, hind feet on the lower line and jaws in the upper margin", "from the ground, where whoever he threw was lying: belly and hooked legs towards us, the jaws far up"],
  "stag/land": ["coming head first out of the upper margin, the tips of the jaws already among the words", "from underneath and to one side of where he will come down"],
  "hornet/sting": ["hanging in the outer margin at half height, clear of the lower line", "three quarters from in front: the sting comes left and towards us and is the nearest thing, the face is behind it between the wings"],
  "hornet/carries": ["high up at the outer edge, one wing already over it", "from behind and below, as one looks after a thing that is leaving: the head is turned back to the left and the forearm hangs from the jaws, clear of the body"],
  "annis/windup": ["from the lower line to above the upper edge, where the claw is", "from the height of her knees, looking up: her legs are large and near, the claw is the highest thing in the picture"],
  "annis/crush": ["leaning in over the words from the outer edge, the claw shut on their last line", "from a step behind her and to one side, over her broad bent back and along the arm to the claw at the far left"],
};
const OPEN = " Where it lives on the page: ", END = " That is where it will stand; the picture itself is still this one figure, whole and cut out.";
const list = JSON.parse(readFileSync(at, "utf8"));
for (const o of list) {
  const id = o.out.slice("../book/foe/".length, -4), [place, from] = P[id];
  const old = o.prompt.indexOf(OPEN);
  if (old >= 0) o.prompt = o.prompt.slice(0, old) + o.prompt.slice(o.prompt.indexOf(END) + END.length);
  o.prompt = o.prompt
    // The five that were to be made again line for line keep what they show and lose their view.
    .replace(/Make the SECOND reference picture again from the beginning.*?drawn whole\./, "The SECOND reference picture shows who it is and what is happening, in an older manner. Keep the animal or person, its parts and its proportions; the view is a new one. Leave an empty margin of a sixteenth of the sheet on all four sides.")
    .replace("It faces LEFT, seen from the side, the whole of it in the picture.", "It is turned to the LEFT, the whole of it in the picture.")
    // Hornet with the forearm: a woman who is not in the picture needs no face; what the arm is made of has to be said.
    .replace(/ Her face is the one on the picture of her standing in her shell.*?small slender claw\. /, " The forearm is a piece of hard grown shell in the forms of fluted plate, ultramarine with ochre edges, never cloth. ")
    .replace(" Colours: ultramarine, green earth", `${OPEN}${place}. From where one looks: ${from}.${END} Colours: ultramarine, green earth`);
  if (!o.prompt.includes(END)) throw new Error(id);
}
writeFileSync(at, `${JSON.stringify(list, null, 1)}\n`);
console.log(list.length);

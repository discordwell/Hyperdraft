// Act 1's beasts in the poses that bending one picture cannot give, each painted from its own rest picture. A name is
// the pose the theatre asks for (yard/games/moult/client/stage/looks.ts).
import { KIN, cut, list } from "./style.mjs";

const SHEET = { stag: "foe/stag.png", sexton: "foe/sexton.png", "corpse-carrier": "foe/corpse-carrier.png" };
const pose = (id, name, words, size = "1536x1024", also = []) =>
  cut(`foe/${id}/${name}.png`, size, `${KIN} It faces LEFT, seen from the side, the whole of it in the picture. ${words}`, [SHEET[id] ?? `foe/${id}/rest.png`, ...also]);
const man = (id, name, words, size = "1536x1024", also = []) =>
  cut(`foe/${id}/${name}.png`, size, `The reference picture is this same person: keep the face, age, hair, clothes, build and colours exactly, painted by the same hand at the same scale. Only the pose is new. Facing LEFT, the whole figure in the picture. ${words}`, [`foe/${id}/rest.png`, ...also]);

// The eighteen a player reads the fight by, painted first: what a beast's rule has done to it, and the great blows.
const FIRST = ["watchman/back", "trapjaw/shut", "corpse-carrier/half", "corpse-carrier/bare", "sexton/lift", "squire/dressed", "squire/down", "antlion/snap", "slater/whole", "slater/bare", "annis/windup", "annis/crush", "stag/throw", "wallfish/dart", "wallfish/shut", "hornet/sting", "hornet/carries", "watchman/charge"];
const all = [
  pose("watchman", "open", "About to fly: feet planted, body tipped forward, both hard wing cases standing straight up and open like two raised shutters, and the long creased smoke-brown flying wings half unfolded from under them."),
  pose("watchman", "charge", "In the air and coming down on something to the left with its whole weight: body level and pitched head down, wing cases held out and up, the long flying wings stretched wide, all six legs hanging forward with the claws open."),
  pose("watchman", "back", "It lies on its round back with its underside up, helpless: the ridged violet-black belly to be seen, all six thick legs in the air bent at different angles, wing cases a little open under it, head hanging back."),

  pose("trapjaw", "shut", "The instant after it has bitten: its two long straight jaws have snapped shut in front of it, crossed at the tips, pointing LEFT; the force of it has thrown the whole animal backwards, head up, front two feet off the ground, back legs skidding."),
  pose("trapjaw", "sting", "It stings: the body bent double, the hind part swung forward between its legs and pointing LEFT with the sting out, head raised, the two long jaws half open."),
  pose("trapjaw", "dead", "Dead: it has tipped forward on to its closed jaws, head on the ground, the thin legs folded and crossed under it, the hind part still a little in the air."),

  pose("corpse-carrier", "stab", "It stabs: the front of the body thrust forward and up, the thick curved beak swung out from under the head to its full length and pointing straight LEFT like an opened clasp knife, the front pair of legs reaching out to hold. The heap of dead beasts on its back sways back."),
  pose("corpse-carrier", "half", "The same animal creeping, but most of its heap has been knocked off: only two hollow dead beasts, one ant and one blue beetle shell, still stuck to its back with torn silk."),
  pose("corpse-carrier", "bare", "The same animal with its whole heap gone: small, thin and narrow, a flat bare ridged dusty back with a few torn threads of silk and an old scar of glue on it, long hairy legs drawn in close, the beak tucked under, crouching."),
  pose("corpse-carrier", "dead", "The same animal with its whole heap gone, dead: small and thin, fallen on its side, all the long hairy legs pulled in tight against the body, the beak lying slack."),
  cut("foe/corpse-carrier/body.png", "1024x1024", "One of the dead beasts from the heap on the back of the animal in the reference picture, alone: a big dry hollow ant, brown and dusty, sucked empty, a hole in its side, legs stiff at odd angles, a few torn threads of silk hanging from it. Painted by the same hand.", ["foe/corpse-carrier.png"]),

  pose("bombardier", "spray", "It fires: all six legs braced wide, the head pulled down and back, the whole hind part bent right down and forward under the body, stretched out as far as it goes, its wet yellow-crusted nozzle pointing straight LEFT. No smoke or spray in the picture."),
  pose("bombardier", "dead", "Dead on its side, legs folded in, wing cases a little open, the hind part slack with a yellow stain round the nozzle."),

  pose("sexton", "bite", "A low rush to the left: body flat and stretched, front legs reaching, head wrenched sideways with the jaws wide open and closing on something."),
  pose("sexton", "lift", "It shoves something up from below: the head and the thick front legs pushed down and under as a shovel goes under a load, back legs straight and hind part high, everything lifting."),
  pose("sexton", "dead", "Dead: fallen on its side so that the banded wing cases face us, the legs drawn in and crossed, the head tucked, feelers slack; two pale mites walking off it."),

  pose("ked", "on", "Seen from above, flat, holding on: its long wings gone, only two short torn stumps left; six hooked legs spread wide and gripping, the small head sunk down with the beak driven in.", "1024x1024"),

  pose("pismire", "bite", "It has run in and holds on: body stretched low and long to the left, the jaws closed hard on something, the legs braced backwards, the tail curled forward underneath to spray the place."),
  pose("pismire", "dead", "Dead: curled up tight on its side, legs and feelers drawn in, jaws open.", "1024x1024"),

  pose("snail-hunter", "reach", "It reaches in: the fat pear-shaped body stays where it is with all its feet planted, and the long thin neck, head and tong-like jaws are stretched out straight to the LEFT as far as they will go, longer than the body, the feelers laid flat back."),
  pose("snail-hunter", "dead", "Dead: the thin front end has gone down flat on the ground, jaws open, and the fat hind end still stands up on its two back legs."),

  man("squire", "poke", "He pokes at something with the boathook: both arms out, the long ash pole level and its iron head as far to the LEFT as he can get it, his front foot barely forward and his body kept well back, ready to step away."),
  man("squire", "down", "He sits on the ground, beaten, holding his side with one hand, the boathook lying beside him, looking tired rather than hurt.", "1024x1536"),
  man("squire", "dressed", "He has climbed into the empty suit of blue shell in the second reference picture: his own thin bare neck and unshaven face stick up out of its broad empty collar, and all the rest of him is inside that deep lobster blue and horn yellow fluted shell, which is far too big for him, the huge crusher claw dragging on the ground beside him, the split down the back tied across with cord.", "1024x1536", ["cast/stand.png"]),
  man("squire", "dressed-swing", "He wears the empty suit of blue shell in the second reference picture, far too big for him, his own thin neck and face sticking up out of its collar, and swings its huge crusher claw at something on the LEFT with both his arms inside it, dragged half off his feet by the weight.", "1536x1024", ["cast/stand.png"]),

  pose("antlion", "sand", "It flings sand: the broad flat head jerked up and back like a shovel, jaws open and pointing at the sky, a thick sheet of dry pale sand leaving the head up and to the LEFT. The lower edge of the picture is the same low soft heap of sand, cut out with it."),
  pose("antlion", "snap", "The jaws have closed: the head lunged up out of the sand to the LEFT, as far out as it can come, the two huge curved toothed jaws shut and crossed. The lower edge of the picture is the same low soft heap of sand, cut out with it."),
  pose("antlion", "dead", "Dead: the head lies back, the two huge jaws gaping and still, and the dry sand has run down over it and half filled them."),

  pose("slater", "whole", "The same animal before it cast anything: every one of its overlapping plates old, thick, dark slate-grey and rough, standing a little higher on its legs."),
  pose("slater", "lean", "It leans on something to the LEFT: the front half of the long body raised off the ground and tipped forward, the many short legs of that half stretched out and gripping, the grey ribbed underside just seen, the back half still walking."),
  pose("slater", "bare", "The same animal just after it has cast the whole of its shell: every plate new, thin, smooth and pale as wax, a little wrinkled, faint grey in the folds."),
  pose("slater", "dead", "Dead: it has tried to roll itself into a ball and stopped halfway, lying on its side bent like a horseshoe, plates gaping along the back, the short legs loose."),

  man("annis", "windup", "She is about to split something: feet set wide, the heavy crusher claw swung right up and back over her shoulder behind her head, body turned, the long cutter claw held out in front to the LEFT to measure where."),
  man("annis", "crush", "The blow has just landed: she is bent forward from the hips with her feet still set, the heavy crusher claw at full stretch low in front of her to the LEFT, just shut, the cutter claw thrown back."),
  man("annis", "cut", "A long fast low thrust with the narrow sharp cutter claw, the arm at full stretch to the LEFT and the claw open, the crusher held back high by her shoulder."),
  man("annis", "done", "She has had enough: sitting heavily on nothing visible as on a log, legs apart, breathing hard, a long crack across the plate of her chest, the cutter claw raised open in front of her to say stop, her bored face unchanged.", "1024x1536"),

  pose("stag", "low", "He gets underneath: the front of the body pressed right down to the ground, the great branched jaws laid flat along the ground and pushed out to the LEFT under something, the hind part high, back legs deeply bent and ready to heave."),
  pose("stag", "throw", "He throws: the whole front end flung up, the body nearly upright on its straight hind legs, the great branched jaws at the very top and wide open, everything having just let go of a weight.", "1024x1536"),
  pose("stag", "land", "He comes down from above: the whole animal in the air, falling, pitched forward, all six legs spread with their hooks open, the great branched jaws pointing down and to the LEFT."),
  pose("stag", "dead", "Dead: the front has sunk until the tips of the great jaws rest on the ground and hold him up there; the legs have slid out sideways, the feelers hang, the hind part has come down."),

  pose("wallfish", "rear", "The whole front of the great wet body raised up high like a wet sail about to fall, taller than its shell, the pale ribbed underside of the foot turned to the LEFT, the horns drawn half in."),
  pose("wallfish", "dart", "The neck lifted and turned, and from an opening in its right side a long four-edged pointed dart of white chalk, as long as a spear, driven out straight to the LEFT, wet; the two long horns pulled right in."),
  pose("wallfish", "shut", "It has gone in and shut the door: nothing to be seen but the great banded coiled shell resting on the ground and, filling its mouth on the left, a thick rough round lid of white chalk.", "1536x1024"),

  pose("hornet", "sting", "It stings: the whole long body bent double in the air, the horn-yellow hind part swung forward under it and pointing straight LEFT with the long dark sting full out, wings beating, legs gripping something that is not there."),
  pose("hornet", "bite", "It has come in head first to the LEFT: body straight and level in the air, all six legs reaching forward to hold, the broad yellow face low and the jaws wide open sideways."),
  pose("hornet", "carries", "It backs away in the air with something in its jaws and front legs: a whole armoured forearm of ribbed deep lobster blue and horn-yellow shell ending in a small slender claw, like that of the woman in the second reference picture, bitten off clean at the elbow, dry, no blood. The forearm is joined to nothing and the woman is not in the picture.", "1536x1024", ["hero/idle.png"]),
  pose("hornet", "dead", "Down on the ground on its side, dying, body curled, one wing crumpled under it and the others still spread, legs drawn in."),
];
const first = all.filter((e) => FIRST.some((f) => e.out === `../in/foe/${f}.png`));
if (first.length !== FIRST.length) throw new Error(`${first.length} of ${FIRST.length} found`);
list(81, first);
list(8, all.filter((e) => !first.includes(e)));

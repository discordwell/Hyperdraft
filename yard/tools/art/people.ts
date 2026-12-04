// The bystanders: people a case's steps name, who stand in the picture behind
// the fight line and take no part in it (encounter v2 §2.6 and §7; the
// painter's sentences of design-v2/audit.md §5.5). Each is one full-length
// figure, `person.<id>`, painted in style B at the detective's scale on a
// clear ground with its feet on one baseline, facing the way its case stands
// it, and matching its portrait bust where one exists (the bust is passed to
// the generator by path, as a model sheet is to a pose). The client shows a
// bystander at about 85% of the manifest's height, with a slow sway.
//
// A figure whose case leaves no surface for it carries its own: June's bench,
// Tuesday's oil drum, Lottie's door post and Sorkin's counter are part of the
// figure, so it reads the same wherever the stage puts it.

import type { Facing } from "../../packages/client/src/shared/assets/catalog.ts";

export type Bystander = {
  /** The story's name for them (02-story.md §7, §8). */
  readonly name: string;
  /** Who they are in a painter's words, for one the catalog's portraits do not already describe. */
  readonly who?: string;
  /** The cases whose plates they stand on (encounter v2 §6). */
  readonly cases: readonly string[];
  /** Where they stand, as the case stages them (encounter v2 §6), which sets the way they face: toward the room. */
  readonly facing: Facing;
  /** The figure's alpha box height (its own bench, drum, post or counter included) as a share of the detective's idle. */
  readonly share: number;
  readonly why: string;
  /** The generator's canvas: a standing figure is portrait, one with a bench or counter beside it square. */
  readonly canvas: "portrait" | "square";
  /** What they wear and carry, in the colours of their bust, and what style B paints them in. */
  readonly look: string;
  /** What the body does, facing included. */
  readonly pose: string;
};

/** The sentence every bystander's prompt carries, so nothing in the figure reads as a fighter. */
export const BYSTANDER =
  "This person is a bystander to a fight, not part of it: no weapon, no raised fists, no fighting stance, nothing thrown or swung, the body still and drawn in.";

export const PEOPLE: Readonly<Record<string, Bystander>> = {
  bridget: {
    name: "Bridget",
    cases: ["wine_cellar"],
    facing: "right",
    share: 0.95,
    why: "a young woman standing, a little shorter than the tall detective",
    canvas: "portrait",
    look: "She wears the uniform of her portrait: a white ruffled maid's cap on dark brown waved hair, a navy-blue dress with short puffed sleeves and a small white collar, a long white bib apron over it to below the knee, dark stockings and plain black shoes.",
    pose: "standing still and frightened among wine casks that are not drawn, her hands pressed together at her chest, her shoulders drawn in, her eyes darting down to the floor, her feet close together, three-quarter view facing screen-right",
  },
  landlady: {
    name: "The landlady",
    who: "the landlady of a Flats rooming house, a woman in her fifties, an adult",
    cases: ["somebodys_been_in_her_room"],
    facing: "right",
    share: 0.93,
    why: "a stout woman in her fifties standing, shorter than the tall detective",
    canvas: "portrait",
    look: "A stout woman in her fifties with a broad, pale, heavy-jawed face, small sharp eyes and thin pressed lips, her grey hair pinned up under a brown hair net. A faded sage-green cotton housedress printed with small white flowers, its sleeves to the elbow, a long off-white apron tied over it, thick grey stockings and black lace-up shoes.",
    pose: "standing in a doorway that is not drawn, suspicious and scared: a big iron ring of keys clutched in one fist held at her waist, her other hand at her collar, her chin pulled in, her eyes on screen-right, three-quarter view facing screen-right",
  },
  lottie: {
    name: "Lottie Brandt",
    cases: ["smoke_over_tar_street"],
    facing: "left",
    share: 0.95,
    why: "a young woman standing beside a door post that comes up to the top of her kerchief, so the box is her height",
    canvas: "portrait",
    look: "She is the young woman of her portrait: brown hair tied up under a dusty violet kerchief knotted at the front. A long white cotton nightdress to mid-calf under a rose-pink knitted cardigan, both streaked with grey soot, and worn grey felt slippers.",
    pose: "leaning on a door post with one hand and coughing, her other hand pressed over her mouth, her shoulders hunched and her eyes squeezed half shut, three-quarter view facing screen-left. The door post is part of the figure: one plain upright post of dark brown wood, a little taller than she is, standing level with her feet at screen-right just behind her, her hand braced flat against it",
  },
  june: {
    name: "June Lacey",
    cases: ["night_court"],
    facing: "left",
    share: 0.76,
    why: "seated on a bench: the box is a seated woman, her head at the size of a standing woman's",
    canvas: "square",
    look: "She is the young woman of her portrait: a dark brown waved bob under a deep teal felt cloche hat, red lipstick, a royal-blue wool coat with its collar turned up, a cream silk scarf knotted at the throat, sheer stockings and navy-blue shoes, a small black handbag.",
    pose: "seated on a short plain wooden bench, upright at its middle with her knees together, her handbag held on her lap in both hands, her head turned to look at screen-left, wary, three-quarter view facing screen-left. The bench is part of the figure: a plain wooden bench of dark walnut brown, seen from the front at a slight angle, a little longer than she is wide, its legs standing level with her feet",
  },
  tuesday: {
    name: "Old Tuesday",
    cases: ["the_jungle_under_the_viaduct", "coffee_in_the_jungle_act1"],
    facing: "right",
    share: 0.93,
    why: "an old man standing bent a little over his drum: the box is his stooped height",
    canvas: "square",
    look: "He is the old man of his portrait: wild white hair, a black eyepatch, the long olive-drab army greatcoat to his shins with newspaper showing at the collar, a stub of yellow chalk behind his ear, worn brown boots.",
    pose: "standing bent a little forward over an oil drum, warming both hands over the small flames at its open top, his palms held out flat over it, calm, three-quarter view facing screen-right. The oil drum is part of the figure: a dented oil drum of plain grey steel, not rusted, as tall as his hip, its base level with his feet, in front of him at screen-right, with a few small flames at its top, white and pale lemon yellow, painted as flat shapes with no glow, no sparks and no smoke",
  },
  sorkin: {
    name: "Abe Sorkin",
    cases: ["sorkin_writes_everything_down"],
    facing: "left",
    share: 0.9,
    why: "an old man standing behind his counter: the box runs from his head to the counter's foot, his height; at 0.95 his face came out larger than the detective's (top-up look)",
    canvas: "square",
    look: "He is the old pawnbroker of his portrait: bald on top with grey hair at the sides, a grey moustache, round gold wire spectacles, a green celluloid eyeshade on a band round his head, a cream shirt with black sleeve garters on his upper arms, a dark red tie, a navy-blue bib apron, and a jeweller's loupe hanging on a black cord round his neck.",
    pose: "standing behind his pawnshop counter, one hand laid flat on an open green cloth-bound ledger on the counter top, the other hand holding the loupe on its cord, looking at screen-left over his spectacles, wary and unbudging, three-quarter view facing screen-left. The counter is part of the figure: a plain wooden counter of dark walnut brown, waist high and about as wide as his shoulders, its front one plain panel reaching down level with where his feet would be, hiding him below the waist",
  },
};

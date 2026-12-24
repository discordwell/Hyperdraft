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
// Tuesday's oil drum, Lottie's door post, Sorkin's counter, the desk
// sergeant's desk and the motorman's controller are part of the figure, so it
// reads the same wherever the stage puts it. A voice that says a line from
// out of the picture (rule 175) is painted here too, with a bust, so its line
// shows a face.

import type { Facing } from "../../../packages/client/src/shared/assets/catalog.ts";
import type { Thing } from "../../../tools/art/people.ts";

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
  /**
   * A portrait bust the art paints for one the client's busts (assets/cast.ts) lack, so a line they say shows a face
   * (rule 175; the screen's PersonFace cuts the face from `bust.<id>`). "first": the bust is painted first and the
   * figure from it, as every bystander with a bust is; "fromFigure": the figure came first (top-up 1's landlady), so
   * the bust is painted from the figure.
   */
  readonly bust?: "first" | "fromFigure";
  /**
   * Acts 2 and 3 (art-acts, 2026-12-05): a figure painted from another person's bust for the face alone, the clothes
   * as `look` gives them (Dot in each act's dress, from her Act 1 portrait; the inspector from `bust.ostrow`).
   */
  readonly face?: string;
  /**
   * The districts whose view stands this person at a station, beside the vignette of a lead they front (art-hub,
   * 2026-12-06; the hub design §3.4: a station is a doorway vignette with the lead's contact beside it).
   */
  readonly stations?: readonly ("flats" | "narrows" | "lantern_row" | "cut" | "crown_hill")[];
  /** The act whose core paints the figure (Act 3's weird pastels); Act 1's when absent. */
  readonly act?: 2 | 3;
  /**
   * A full-length figure of the same person the bystander is painted from, in place of a bust (art-acts: Hale at the
   * ball from his boss idle, which faces screen-left, after two figures from his bust faced right as the bust does).
   */
  readonly figure?: string;
  /**
   * Story v2 (2026-12-07): a figure painted again from its earlier picture, set aside in the style's rejected images
   * (redo.py reject), passed by path after the face's portrait so the height, stance and scale carry over and the clothes
   * are the look's (Dot made one person, art-list.md A1).
   */
  readonly repaint?: string;
  /**
   * Words-art 3 (2026-12-09): with `repaint`, for a person with no bust, the head-and-shoulders picture the face is painted
   * from, relative to the raw folder: a crop of the story picture they must match (the marked man from the Last Car's close).
   */
  readonly portrait?: string;
  /**
   * Words-art 2 (2026-12-09): a thing a fight scene stands in the picture on its own, staged as a bystander with no person
   * in it (tools/art/people.ts Thing): the black candle, Hale's portrait on its easel, the strikebreakers' wagon.
   */
  readonly thing?: Thing;
};

/** A voice with a portrait bust and no figure (art-acts: Act 2's shift boss, and the inspector's bust under his own name), painted ahead of the client. */
export type Voice = { readonly name: string; readonly who: string; readonly look: string; readonly act?: 2 | 3; readonly from?: VoiceFrom };

/**
 * Words-art (2026-12-09; BUILD-WORDS.md §4, Portraits): a bust painted from a picture of the same person that came
 * first, so a face beside a line is the face the stage shows. `file` is that picture's raw image, relative to the raw
 * folder: an enemy's idle figure or a person's figure (`figure`), the person's own earlier portrait (`portrait`: Augie
 * with Ida's paper, Strand with the statement), or a door-glass visitor's half-length figure (`half`). Words-art 3: or
 * the bust's own earlier picture among the style's rejected images (`earlier`), painted again in other clothes.
 */
export type VoiceFrom = { readonly file: string; readonly as: "figure" | "portrait" | "half" | "earlier" };

// The sentence every bystander's figure carries is the art tool's BYSTANDER (tools/art/people.ts).

const BYSTANDERS: Readonly<Record<string, Bystander>> = {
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
    // Top-up 2 (2026-12-04): she says the case's opening line, so the screen wants her face; her bust is painted from her figure.
    bust: "fromFigure",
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
  // Top-up 2 (2026-12-04), from the written cases (yard-core2 notes/art-topup-2.md, batch B3): two figures the cases
  // stage, and five voices whose lines show a face (each a bust first, the figure from it, so a later staging can stand them in the picture).
  driver: {
    name: "The driver",
    who: "the driver of a bakery truck, a heavy young man in his twenties, an adult",
    cases: ["a_truck_off_pier_nine_act1"],
    facing: "left",
    share: 0.97,
    why: "a heavy young man standing and swaying, his knees a little bent: a little shorter than the tall detective",
    canvas: "portrait",
    look: "A heavy, broad young man in his twenties with a round, pale, clean-shaven face, his eyes half shut, his short fair hair plastered flat. A white double-breasted baker's jacket with cloth buttons and white baker's trousers, soaked through and darkened to a wet grey-white by the harbour, a crumpled white baker's cap, a deep teal neckerchief knotted at his throat, plain black shoes.",
    pose: "standing and swaying, dazed and half drowned, a step behind where anyone fights: one arm hanging limp at his side, his other hand raised to shoulder height and closed round an iron ladder rung that is not drawn, his head lolling to one side, his knees a little bent, three-quarter view facing screen-left",
  },
  drifter: {
    name: "The drifter",
    who: "a drifter off a morning freight, a thin man in his forties who served in the war, an adult",
    cases: ["the_paddy_wagon_act1"],
    facing: "right",
    share: 0.95,
    why: "a thin man standing with his back to a wall, his hands raised no higher than his head: a little shorter than the tall detective",
    canvas: "portrait",
    look: "A thin man in his forties with a hollow, grey-stubbled face, a long nose and tired, hopeful eyes. A too-big army greatcoat of faded grey wool hanging to his shins, its dull grey buttons done up wrong, its sleeves over his wrists, a plain dark green wool cap with no badge, worn brown trousers and worn brown boots, his clothes soaked dark by the rain.",
    pose: "standing with his back flat against a wet tenement wall that is not drawn, both hands raised open to shoulder height, palms out, his shoulders hunched, his face turned to screen-right, half hopeful, as if calling to an old friend, three-quarter view facing screen-right. A small bindle, a bundle of faded blue cloth tied to a short stick, lies on the ground against his feet, part of the figure, level with his feet",
    bust: "first",
  },
  desk_sergeant: {
    name: "The desk sergeant",
    who: "the desk sergeant of a city night court in 1931, a heavy policeman in his fifties, an adult",
    cases: ["night_court"],
    facing: "left",
    share: 0.95,
    why: "a heavy man standing behind his high desk: the box runs from his cap to the desk's foot, his height",
    canvas: "square",
    look: "A heavy, jowled man in his fifties with a broad, weathered face, a thick grey walrus moustache and heavy-lidded, bored eyes. A police sergeant's peaked cap of dark police blue with a small silver badge on its front, a pale grey-blue shirt with its sleeves rolled to the elbow and its collar open, black braces, and a wooden pen tucked behind his ear.",
    pose: "standing behind a high desk, both forearms resting on an open ledger on the desk top, his head turned to look at screen-left over the ledger, bored and unhelpful, three-quarter view facing screen-left. The desk is part of the figure: a tall plain wooden desk of dark walnut brown, its top at the height of his chest and about as wide as his shoulders, its front one plain panel reaching down level with where his feet would be, hiding him below the chest",
    bust: "first",
  },
  brakeman: {
    name: "The brakeman",
    who: "a night brakeman of the railroad, a wiry man in his thirties, an adult",
    cases: ["chalk_on_the_water_tower"],
    facing: "left",
    share: 0.9,
    why: "a wiry man standing hunched over a glass: the box is his stooped height",
    canvas: "portrait",
    look: "A wiry, narrow-shouldered man in his thirties with a thin, sallow, unshaven face and frightened eyes. A railroad cap in grey-and-white hickory stripes, a short canvas work jacket stained oil-dark, nearly black-brown, over a faded blue work shirt, grey-and-white hickory-striped overalls and heavy black work boots.",
    pose: "standing hunched forward, both hands wrapped round a small shot glass held close at his chest, his eyes down on the glass, too frightened to look up, his shoulders drawn in, three-quarter view facing screen-left",
    bust: "first",
  },
  motorman: {
    name: "The motorman",
    who: "the motorman of a city trolley car, a stout man in his forties, an adult",
    cases: ["dips_on_the_trolley_act1"],
    facing: "left",
    share: 0.95,
    why: "a stout man standing beside his controller, which comes to his waist: a little shorter than the tall detective",
    canvas: "square",
    look: "A stout, ruddy man in his forties with a clipped brown moustache and a patient, weary face. A mid-grey motorman's uniform: a peaked grey cap with a small nickel badge, a buttoned grey jacket with nickel buttons, grey trousers, black shoes, and a nickel coin changer on a black leather belt at his waist.",
    pose: "standing beside his controller with one hand on its brass crank handle, turned to call back down the car to screen-left, his free hand cupped beside his mouth, three-quarter view facing screen-left. The controller is part of the figure: a waist-high round controller box of dark grey steel on a short pedestal, its base level with his feet, beside him at screen-right, its brass crank handle on top",
    bust: "first",
  },
  super: {
    name: "The super",
    who: "the superintendent of a Flats tenement, a stocky man in his fifties, an adult",
    cases: ["rats_in_the_coal_cellar_act1"],
    facing: "right",
    share: 0.93,
    why: "a stocky man standing, leaning back a little: shorter than the tall detective",
    canvas: "portrait",
    look: "A stocky, balding man in his fifties with a fleshy, unshaven face and a sour, scared mouth. A sleeveless white undershirt, grey-brown work trousers held up by black braces, and scuffed black boots.",
    pose: "standing at the top of a cellar stair that is not drawn, unwilling to go down, leaning back away from it, one hand holding up a dead, burnt-out match between finger and thumb at chest height, the other thumb hooked in one of his braces, three-quarter view facing screen-right",
    bust: "first",
  },
  housekeeper: {
    name: "The housekeeper",
    who: "the housekeeper of a rich man's house on Crown Hill, a tall woman in her sixties, an adult",
    cases: ["ashworth_study"],
    facing: "right",
    share: 0.95,
    why: "a tall, thin woman standing very straight: a little shorter than the tall detective",
    canvas: "portrait",
    look: "A tall, thin, upright woman in her sixties with a long, pale, severe face, thin lips and iron-grey hair drawn back in a tight bun. A plain long-sleeved black dress to her ankles with a high white collar and white cuffs, a ring of steel keys on a chain at her waist, black lace-up shoes.",
    pose: "standing very straight with her hands folded in front of her waist over the ring of keys, her chin raised, looking down her nose at screen-right, cold and disapproving, three-quarter view facing screen-right",
    bust: "first",
  },
  // Acts 2 and 3 (art-acts, 2026-12-05): act2-staged §10.3, act3-staged §8, run-whole §7.1 (eight people).
  // Story v2 (art-list.md A1, 2026-12-07): "Dot made one person", her one look in every act, in Act 1's core; painted again
  // from the Act 2 coat-check figure (art-acts), her face from her portrait. Its cases stay the staged ones until v2's land.
  dot: {
    name: "Dot Pruitt",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["last_call_at_the_gilded_bell", "the_reading_room"],
    facing: "right",
    share: 0.85,
    why: "story §7: small; a slight young woman a head shorter than the tall detective",
    canvas: "portrait",
    look: "She is the young woman of her portrait, the same face and her self-hacked short hair, a strong clear red, with no wig or hat. A boy's grey tweed coat too big at the shoulders, its sleeves turned back, over a plain dark green jumper; a dark grey skirt to the knee, dark stockings and scuffed black shoes with a strap. A flat green cigarette tin of lockpicks in her left hand.",
    pose: "standing very still and alert, chin up, the cigarette tin held at her side, her eyes watchful and sidelong, three-quarter view facing screen-right",
    face: "dot",
    repaint: "person.dot.a1.png",
  },
  rosa: {
    name: "Rosa Quill",
    cases: ["rosa_hears_things", "the_raid_wagon_act2"],
    facing: "right",
    share: 0.95,
    why: "a woman in her thirties standing, a little shorter than the tall detective",
    canvas: "portrait",
    look: "She is the woman of her portrait: dark auburn Marcel waves, red lipstick, an emerald-green beaded dress to mid-calf with the beads shown as a few flat highlights, a long white barman's apron tied over it, a white bar towel over one shoulder, sheer stockings and black shoes.",
    pose: "standing easy with one hip out, wiping a glass with a corner of the bar towel, her eyes on screen-right, knowing, three-quarter view facing screen-right",
    act: 2,
  },
  chairman: {
    name: "The chairman",
    who: "the old chairman of a tunnel diggers' union local, a man in his sixties, an adult",
    cases: ["union_hall_thursday_night"],
    facing: "left",
    share: 0.95,
    why: "an old man standing upright, a little shorter than the tall detective",
    canvas: "portrait",
    look: "An old man in his sixties, bald on top, with bushy white side-whiskers and a weathered, stubborn face. A collarless white shirt with its sleeves rolled to the elbow, black braces, dark grey trousers, black boots. A wooden gavel in his right hand.",
    pose: "standing upright at a meeting, holding the gavel raised a little in his right hand, his other hand open toward screen-left, stern, three-quarter view facing screen-left",
    bust: "first",
    act: 2,
  },
  inspector: {
    name: "Emil Ostrow",
    who: "Emil Ostrow, the city's tunnel inspector, a thin man in his fifties, an adult",
    cases: ["glass_plates"],
    facing: "right",
    share: 0.97,
    why: "a thin man standing, a little shorter than the tall detective",
    canvas: "portrait",
    look: "He is the man of his portrait: thin and bald, with a narrow, frightened face and wire spectacles. A white shirt with black sleeve garters on his upper arms, a grey waistcoat, dark grey trousers, black shoes. His hands are stained brown-black at the fingertips with developer.",
    pose: "standing pressed back in fear, both stained hands raised open at shoulder height, palms out, his eyes on screen-right, three-quarter view facing screen-right",
    face: "ostrow",
    act: 2,
  },
  men_in_the_forms: {
    name: "The men in the forms",
    who: "three working men standing together, adults",
    cases: ["pour_night"],
    facing: "right",
    share: 0.95,
    why: "three men standing in a timber form, its top at their shins: the box is a standing man's height",
    canvas: "square",
    look: "Three working men side by side in their shirtsleeves and caps, one in a faded blue shirt, one in a white undershirt and braces, one in a grey work shirt, all in dark trousers, their wrists bound in front of them with rope, their faces frightened. They stand shin-deep in wet grey concrete inside a low open box of rough timber planks, the box's front plank level along the bottom of the picture, the concrete hiding their feet.",
    pose: "the three standing close together inside the timber form, shin-deep in the concrete, their bound hands held in front of them, the middle one looking toward screen-right, all three still, three-quarter view facing screen-right",
    act: 2,
  },
  hale: {
    name: "Mayor Ambrose Hale",
    cases: ["the_civic_improvement_ball"],
    facing: "left",
    share: 1,
    why: "story §7: an ordinary adult's height",
    canvas: "portrait",
    look: "He is the man of his portrait, receiving at a ball: silver hair with soft grey shadows, perfect white teeth, a black evening tailcoat, a white tie and a white waistcoat, a broad red sash from shoulder to hip, a white carnation in his lapel, black trousers and black patent shoes. A champagne glass of clear glass in his right hand. No gavel.",
    pose: "standing at his ease, receiving his guests, the champagne glass held up a little in his right hand, smiling broadly at screen-left, three-quarter view facing screen-left",
    act: 3,
    figure: "char.hale.idle",
  },
  dot_league: {
    name: "Dot Pruitt in the League's coat",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["under_crown_hill"],
    facing: "left",
    share: 0.85,
    why: "story §7: small; a slight young woman a head shorter than the tall detective",
    canvas: "portrait",
    look: "She is the young woman of her portrait: the same face and her hacked short red hair, a strong clear red. A livery coat of pallid lilac with sick-ochre braid on its cuffs and collar, much too big for her, hanging to her shins, its sleeves rolled back over her wrists, dark stockings and black shoes. A flat green cigarette tin of lockpicks in her left hand. She is not bound.",
    pose: "standing on her own, chin up and defiant, her shoulders squared inside the too-big coat, the cigarette tin of lockpicks held in her left hand at her side, her eyes on screen-left, three-quarter view facing screen-left",
    face: "dot",
    act: 3,
  },
  // Words-art (2026-12-09; BUILD-WORDS §4 Act 1, act1.pictures.md "The plan's Act 1"): Dot at the back of each boss
  // form's first frame, behind the cage's wire, the vault's bars or in the last pigeon loft, painted from her one figure;
  // the wire, bars or loft front are part of the figure, as Tuesday's drum is. She steps out as person/dot.
  dot_cage: {
    name: "Dot Pruitt",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["the_ledger_cage"],
    facing: "left",
    share: 0.85,
    why: "her figure's height (story §7: small), the wire in front of her no taller than she is",
    canvas: "portrait",
    look: "She is the young woman of the reference: her hacked short red hair, a strong clear red, the boy's grey tweed coat too big at the shoulders over a dark green jumper, a dark grey skirt, dark stockings and scuffed black strap shoes; a flat green cigarette tin of lockpicks held at her side. In front of her, part of the figure, a panel of wire cage mesh in a grey steel frame, a little taller than she is and as wide as her shoulders, standing level with her feet, the grey wire's diamond mesh plain over her and the shape of her clear through it.",
    pose: "standing still behind the wire, chin up, unafraid, her free hand hooked in the mesh at her shoulder, her eyes on screen-left, three-quarter view facing screen-left",
    figure: "person.dot",
  },
  dot_vault: {
    name: "Dot Pruitt",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["sorkins_vault"],
    facing: "left",
    share: 0.85,
    why: "her figure's height (story §7: small), the bars in front of her no taller than she is",
    canvas: "portrait",
    look: "She is the young woman of the reference: her hacked short red hair, a strong clear red, the boy's grey tweed coat too big at the shoulders over a dark green jumper, a dark grey skirt, dark stockings and scuffed black strap shoes; a flat green cigarette tin of lockpicks held at her side. In front of her, part of the figure, a section of a vault's barred gate: five upright round iron bars of cool grey steel and two flat cross-bars, a little taller than she is and as wide as her shoulders, standing level with her feet, the bars in front of her and her shape clear between them.",
    pose: "standing still behind the bars, one hand round a bar at her shoulder, chin up, unafraid, her eyes on screen-left, three-quarter view facing screen-left",
    figure: "person.dot",
  },
  dot_loft: {
    name: "Dot Pruitt",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["the_roofs"],
    facing: "left",
    share: 0.85,
    why: "her figure's height (story §7: small), the loft's front no taller than she is",
    canvas: "portrait",
    look: "She is the young woman of the reference: her hacked short red hair, a strong clear red, the boy's grey tweed coat too big at the shoulders over a dark green jumper, a dark grey skirt, dark stockings and scuffed black strap shoes; a flat green cigarette tin of lockpicks held at her side. Round her, part of the figure, the open front of a small rooftop pigeon loft: a frame of weathered grey-blue boards with a pitched roof just above her head and a front of grey chicken wire, standing level with her feet, the wire over her and her shape clear through it, no pigeons.",
    pose: "standing still inside the pigeon loft behind its wire, both hands at the wire, chin up, unafraid, her eyes on screen-left, three-quarter view facing screen-left",
    figure: "person.dot",
  },
  // Words-art (2026-12-09; BUILD-WORDS §4 Act 1, act1.pictures.md): the fight scenes' additions that are people. Mrs.
  // Daly at the top of the wine cellar's stairs with her ladle (from her portrait); Bridget holding the study's kitchen
  // door in the housekeeper's place, Doc with his back turned in the morgue, and the newsstand man counting his week
  // twice, each from their own figure.
  daly: {
    name: "Mrs. Daly",
    who: "Mrs. Daly, the cook of a rich family on Crown Hill, a stout woman in her fifties, an adult",
    cases: ["wine_cellar"],
    facing: "right",
    share: 0.9,
    why: "a stout woman in her fifties standing, shorter than the tall detective",
    canvas: "portrait",
    look: "She is the woman of her portrait: a stout, red-cheeked cook with grey-streaked auburn hair under a white cotton cook's cap, a long-sleeved cotton dress of strong deep teal to mid-calf with its sleeves pushed up, a white bib apron dusted with flour, black stockings and black lace-up shoes. A big wooden ladle in her right hand.",
    pose: "standing at the top of a stair that is not drawn, pointing down it with the ladle held out at arm's length, her other hand on her hip, her mouth set, three-quarter view facing screen-right",
    face: "daly",
  },
  bridget_door: {
    name: "Bridget",
    cases: ["ashworth_study"],
    facing: "right",
    share: 0.95,
    why: "a young woman standing, a little shorter than the tall detective, the door's edge no taller than a door",
    canvas: "portrait",
    look: "She is the young maid of the reference: a white ruffled maid's cap on dark brown waved hair, a navy-blue dress with short puffed sleeves and a small white collar, a long white bib apron to below the knee, dark stockings and plain black shoes. Beside her, part of the figure, the edge of a tall panelled kitchen door of dark mahogany standing half open at screen-left, its foot level with her feet and its top above her cap.",
    pose: "standing in the half-open doorway, holding the door's edge open with one hand, her other hand beckoning toward screen-right, urgent and quiet, three-quarter view facing screen-right",
    figure: "person.bridget",
  },
  doc_back: {
    name: "Doc Lyle Hennessy",
    cases: ["a_clean_pair_of_hands"],
    facing: "left",
    share: 0.9,
    why: "a round man of sixty standing, shorter than the tall detective",
    canvas: "portrait",
    look: "He is the round old morgue attendant of the reference, seen from behind: his thin white hair, the strings of his long black rubber apron tied at his back over a white shirt with its sleeves rolled, dark grey trousers and black shoes.",
    pose: "standing with his back turned to us, his face away and not seen, his head bowed over the steel washbasin in front of him that is not drawn, minding his own business on purpose, seen from behind, turned a little toward screen-left",
    figure: "person.doc",
  },
  vendor_count: {
    name: "The newsstand man",
    cases: ["ninth_street_shakedown"],
    facing: "left",
    share: 0.97,
    why: "a man standing on one leg at his stand: a little shorter than the tall detective",
    canvas: "portrait",
    look: "He is the newsstand man of the reference: a worn flat cap of grey tweed, a worn navy-blue wool coat with a small striped Great War ribbon, mid-grey trousers, one leg, his left trouser leg pinned at the knee, a black boot. His wooden crutch leans beside him, part of the figure, its foot level with his foot.",
    pose: "standing on his one leg, leaning his hip on nothing, counting a few coins and a thin fold of bills from one hand into the other a second time, his eyes down on them, worried, three-quarter view facing screen-left",
    figure: "person.vendor",
  },
  foreman: {
    name: "The night foreman",
    who: "the night foreman of a newspaper's composing room, a man in his fifties, an adult",
    cases: ["stop_press"],
    facing: "right",
    share: 0.95,
    why: "a man standing behind his wicket: the box runs from his eyeshade to the wicket's foot, his height",
    canvas: "square",
    look: "A stocky, grey-haired man in his fifties with a tired, ink-smudged face. A green celluloid eyeshade on a band round his head, a white shirt with its sleeves rolled to the elbow, a long apron of dark ink blue-black. A composing stick of grey steel in his left hand.",
    pose: "standing behind a waist-high brass-caged wicket, one hand on its ledge and the composing stick held up in the other, looking at screen-right, wary, three-quarter view facing screen-right. The wicket is part of the figure: a waist-high counter of dark walnut brown with a cage of thin brass bars rising from its top to the height of his chest, about as wide as his shoulders, its front one plain panel reaching down level with where his feet would be, hiding him below the waist",
    act: 3,
  },
  // Top-up 4 (2026-12-07): the two people content (yard-join act2/people.ts) drew on another's painting or none. The owner,
  // BRIEF 5.14: "Every new monster needs a new skin"; a recurring person keeps one face. The old sandhog stood as the
  // Sandhog's idle at bystander scale (run-whole R12), a second man in the enemy's face. Story v2 (art-list.md A6) makes him
  // the old miner of the same picket line; his look here is that one's, so the two keys can be one man (`old_miner` is
  // painted from this figure). He stands at 0.07 and the detective, at 0.16, turns left to talk to him: he faces the room.
  old_sandhog: {
    name: "The old sandhog",
    who: "an old tunnel digger of sixty-five on a picket line, a man, an adult",
    cases: ["picket_coffee"],
    facing: "right",
    share: 0.95,
    why: "an old man standing bent a little over his drum, a little shorter than the detective (story v2 A6: 0.95 with his drum)",
    canvas: "square",
    look: "A stooped old working man of sixty-five with a white walrus moustache and a grimed, weathered face under a black cloth cap. A heavy grey wool jacket over a faded blue work shirt, dark trousers caked pale grey at the knees, black boots. A chipped white enamel tin cup of coffee in his hands.",
    pose: "standing at his oil drum, both hands holding the tin cup out over the drum's small flames for the warmth, not looking up, tired and patient, three-quarter view facing screen-right. The oil drum is part of the figure: a dented oil drum of plain grey steel, as tall as his hip, its base level with his feet, in front of him at screen-right, two potatoes in their skins lying on its rim, with a few small flames at its open top, white and pale lemon yellow, painted as flat shapes with no glow, no sparks and no smoke",
    act: 2,
  },
  // Top-up 4's look (2026-12-07): try 1 faced right (amendments.json); try 2's clay came gold-ochre (hue.py red+orange 51%, the
  // plate's own clay 7%), unlike the plate it lies on; the clay is now named as the plate's.
  // Content: "painted into the Section Four plate, as Act 1's truck driver is painted into his", staged at 0.72, the
  // subject of The tapping (Augie at 0.52 in the crouch, facing him). The plate's own fall shows an arm and a helmet high
  // in the earth; this is one of the four men under it, at the floor, alive and tapping, so the step has a face.
  trapped_sandhog: {
    name: "The trapped sandhog",
    who: "a tunnel digger trapped by a cave-in, a man in his thirties, an adult",
    cases: ["section_four"],
    facing: "left",
    share: 0.5,
    why: "a man lying pinned under a fallen timber with his head and shoulders raised: the box is about half a standing man's height, his head the size of a standing adult's",
    canvas: "square",
    look: "A broad tunnel digger in his thirties with a grimed, sweating, heavy-browed face, his dented steel helmet knocked askew, its carbide lamp dark. A faded blue work shirt torn at one shoulder and smeared with pale grey mud. He lies on his front pinned from the chest down under a fallen square timber beam of brown wood and a heap of the tunnel's clay and broken boards: the clay a cool pale lemon yellow, a little greenish, never gold, ochre or orange; the beam and the clay are part of the figure, their base level along the bottom.",
    pose: "pinned flat under the beam and the clay, raised on one elbow with his head and shoulders free, his free hand knocking a short steel spanner against the iron air line that runs along the floor beside him, his face turned up toward screen-left, his mouth open, calling for help, frightened and alive, three-quarter view facing screen-left",
    act: 2,
  },
  // Story v2 (docs/yard/noir/story-v2/art-list.md A6, 2026-12-07), painted ahead of its build: new people, people who stood
  // on someone else's picture, and two enemies standing as people (a bystander holds no weapon, so each is painted from
  // its own figure, as Hale at the ball was).
  nell: {
    name: "Nell Pacek",
    who: "Nell Pacek, a coal miner's wife of thirty-eight, an adult",
    cases: ["down_number_nine"],
    facing: "right",
    share: 0.92,
    why: "story v2 art-list A6: a woman standing, a little shorter than the tall detective",
    canvas: "portrait",
    look: "She is the woman of her portrait: a lean, hard-faced woman of thirty-eight, her dark hair pinned back under a knotted headscarf of strong cornflower blue, steady grey eyes, a man's black pit coat too big for her with its collar turned up, a pencil behind her ear, a dark grey skirt and black boots. A dented tin coffee can held in both hands.",
    pose: "standing at the cage's gate with the coffee can held in both hands, waiting, her eyes on screen-right, three-quarter view facing screen-right",
    bust: "first",
    act: 2,
  },
  strikers: {
    name: "The striking miners",
    who: "four striking coal miners standing together, adults",
    cases: ["black_water"],
    facing: "left",
    share: 0.95,
    why: "story v2 art-list A6: four men standing, the box a standing man's height",
    canvas: "square",
    look: "Four miners side by side with their arms linked at the elbow, in shirtsleeves and cloth caps, their faces grimed and set: one in a faded red flannel shirt, one in a white undershirt and black braces, one in a grey work shirt, one older man in a brown cardigan; dark canvas trousers and work boots, all soaked dark to the chest. Painted full length; the water is drawn over their legs later.",
    pose: "standing still together with their arms linked, chins up, looking toward screen-left, three-quarter view facing screen-left",
    act: 2,
  },
  // The same man as the old sandhog (story v2 renames the sandhogs miners), painted from his figure, facing as v2 stands him.
  old_miner: {
    name: "The old miner",
    who: "an old coal miner of sixty-five on a picket line, a man, an adult",
    cases: ["picket_coffee"],
    facing: "left",
    share: 0.95,
    why: "story v2 art-list A6: an old man standing at his drum, a little shorter than the detective",
    canvas: "square",
    look: "He is the old man of the reference: a stooped old miner of sixty-five with a white walrus moustache and a grimed, weathered face under a black cloth cap, a heavy grey wool jacket over a faded blue shirt, dark trousers caked pale grey at the knees, black boots. Beside him, part of the figure, a dented oil drum of plain grey steel as tall as his hip, its base level with his feet, at screen-left in front of him, with small flat flames of white and pale lemon yellow at its top, no glow, no sparks and no smoke.",
    pose: "standing at his drum with both hands held over it for warmth, not looking up, three-quarter view facing screen-left",
    act: 2,
    figure: "person.old_sandhog",
  },
  laundry_driver: {
    name: "The laundry driver",
    who: "the driver of a laundry truck, a thin man of thirty, an adult",
    cases: ["a_truck_off_pier_nine_act3"],
    facing: "left",
    share: 0.97,
    why: "story v2 art-list A6: a thin man standing dazed, a little shorter than the detective",
    canvas: "portrait",
    look: "A thin, pale man of thirty with a frightened face and wet dark hair plastered flat. A laundry company's driver's jacket of a strong lilac-grey drill buttoned to the neck, dark trousers and black shoes, all soaked through and dripping. Both palms are marked with a pale yellow chalked door, a plain rectangle with a small stick figure in it.",
    pose: "standing dazed, a step behind where anyone fights, both hands held open at his chest with the palms turned toward us, staring down at them, three-quarter view facing screen-left",
    act: 3,
  },
  ashworth: {
    name: "Corwin Ashworth at the ball",
    who: "Alderman Corwin Ashworth at a memorial ball, a lean gentleman in his fifties, an adult",
    cases: ["the_civic_improvement_ball"],
    facing: "left",
    share: 1.03,
    why: "story v2 art-list A6: his figure's height",
    canvas: "portrait",
    look: "He is the man of his figure, at a memorial ball: a lean gentleman in his fifties with a long, pale, handsome face and a clipped grey moustache, bare-headed, his grey hair brushed back; a black evening tailcoat, a white tie and a white waistcoat, a black mourning band on his left sleeve, grey gloves, black patent shoes; a few folded sheets of notes in his left hand. No mirror glass and no hat.",
    pose: "standing at his ease, the folded notes held at his chest, a thin, courteous smile toward screen-left, three-quarter view facing screen-left",
    act: 3,
    figure: "char.ashworth.idle",
    // Harrow art (2026-12-20): he speaks (cast.ts SPEAKERS) and his figure came first, so his bust is painted from it;
    // without it the bust's job passed no picture of the man its words call "the man of his figure".
    bust: "fromFigure",
  },
  dunne: {
    name: "Harlan Dunne",
    who: "Harlan Dunne, a big, florid union boss in his fifties, an adult",
    cases: ["union_hall_thursday_night"],
    facing: "left",
    share: 1.05,
    why: "story v2 art-list A6: his figure's height",
    canvas: "portrait",
    look: "He is the man of his figure: a big, florid union boss in his fifties with a red, fleshy face, a thick grey moustache and slicked grey hair, no hat; a three-piece suit of a strong bottle green with a gold watch chain across the waistcoat, a white shirt and a red tie, the trousers tucked into black rubber hip waders. No valve key.",
    pose: "standing with his feet apart and his arms folded across his chest, smug, looking toward screen-left, three-quarter view facing screen-left",
    act: 2,
    figure: "char.dunne.idle",
    // Harrow art (2026-12-20): he speaks (cast.ts SPEAKERS) and his figure came first, so his bust is painted from it.
    bust: "fromFigure",
  },
  // Words-art 2 (2026-12-09; the W13 painter's not-reached list, words-art-report.md): the fight scenes' additions that are a
  // figure of their own, each painted from the person's figure where one exists. Dot's room: the landlady in her doorway
  // caught mid-word (BUILD-WORDS §4 Act 1, its first frame).
  landlady_word: {
    name: "The landlady",
    who: "the landlady of a Flats rooming house, a woman in her fifties, an adult",
    cases: ["somebodys_been_in_her_room"],
    facing: "right",
    share: 0.93,
    why: "her figure's height (person.landlady): the same woman in the same doorway",
    canvas: "portrait",
    look: "She is the woman of the reference: a stout woman in her fifties with a broad, pale, heavy-jawed face, her grey hair pinned up under a brown hair net, a faded sage-green cotton housedress printed with small white flowers, a long off-white apron, thick grey stockings and black lace-up shoes; the big iron ring of keys in one fist.",
    pose: "standing in a doorway that is not drawn, caught in the middle of a word: her mouth open on it, her eyebrows up, one hand raised beside her shoulder with its forefinger up as she talks, the ring of keys held at her waist in the other fist, three-quarter view facing screen-right",
    figure: "person.landlady",
  },
  // Section Four (act2.pictures.md): at the gate at the left, a company guard and Strand in plain clothes. A bystander carries
  // no weapon (BYSTANDER), so the guard's rifle the section names is left out: his cap, greatcoat and badge say guard.
  company_guard: {
    name: "The company guard",
    who: "a company guard at a coal mine's gate in 1931, a heavy man in his forties, an adult",
    cases: ["section_four"],
    facing: "right",
    share: 1,
    why: "a heavy man standing square, the detective's height",
    canvas: "portrait",
    look: "A heavy, hard-faced man in his forties with a grey moustache and small suspicious eyes. A peaked cap of olive drab with a small brass badge on its front, a long double-breasted greatcoat of olive drab to the knees, belted at the waist, a brass company badge pinned on its chest, khaki trousers and black boots.",
    pose: "standing square at a gate that is not drawn, his hands clasped behind his back, his chin up, looking at screen-right, unmoved, three-quarter view facing screen-right",
    act: 2,
  },
  // Words-art 3 (2026-12-09; words-art-check-2.md): the grey felt hat with a dark band in his hand was the gentleman in
  // gray's mark on a man in grey; painted again from his figure, bare-headed and empty-handed.
  strand: {
    name: "Lt. Abel Strand",
    cases: ["section_four"],
    facing: "right",
    share: 1,
    why: "a lean man standing, the detective's height",
    canvas: "portrait",
    look: "He is the man of his portrait, in plain clothes: a lean, grey man in his fifties with grey hair brushed back and wire spectacles, a well-cut mid-grey three-piece suit, a white shirt and a dark blue tie, black shoes. He has no hat at all, neither on his head nor in his hand, and holds nothing: no hat, no gloves, no pen.",
    pose: "standing upright and still at a gate that is not drawn, one hand in his trouser pocket and the other hanging empty at his side, its fingers open and holding nothing, looking at screen-right, cool and watchful, three-quarter view facing screen-right",
    act: 2,
    repaint: "person.strand.a1.png",
  },
  // The Last Rally (act2.pictures.md): Gorski in the chair, Dot at the clerk's table with her papers.
  // Words-art 2: twice painted looking to screen-right (x2, x3), so he sits where the case's later beat stands him, at the
  // hall's left (content act2/spine.ts, the chairman at x 0.08), facing the room.
  chairman_seated: {
    name: "The chairman",
    who: "Matt Gorski, the old chairman of a miners' union local, a man in his sixties, an adult",
    cases: ["union_hall_thursday_night"],
    facing: "right",
    share: 0.78,
    why: "seated in his chair: the box is a seated man, his head at the size of a standing man's",
    canvas: "square",
    look: "He is the old man of the reference: bald on top with bushy white side-whiskers and a weathered, stubborn face, a collarless white shirt with its sleeves rolled to the elbow, black braces, dark grey trousers and black boots; the wooden gavel in his right hand. He sits in a tall wooden chairman's chair of dark oak with arms, part of the figure, its legs standing level with his feet.",
    pose: "seated upright in the chair, his body turned three-quarters toward screen-right and his head and eyes turned to screen-right too, the gavel resting on the chair's arm in his right hand, his other hand flat on his knee, stern and steady, three-quarter view facing screen-right",
    act: 2,
    figure: "person.chairman",
  },
  // Words-art 2: painted looking to screen-right (x2), so she sits at the hall's left, on the detective's side, facing the room.
  dot_clerk: {
    name: "Dot Pruitt",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["union_hall_thursday_night"],
    facing: "right",
    share: 0.75,
    why: "seated at a table: the box is a slight seated woman, her head at the size of a standing woman's",
    canvas: "square",
    look: "She is the young woman of the reference: her hacked short red hair, a strong clear red, the boy's grey tweed coat too big at the shoulders over a dark green jumper, a dark grey skirt, dark stockings and scuffed black strap shoes. She sits on a plain wooden chair behind a small clerk's table of dark walnut, part of the figure, its legs standing level with her feet: on it a neat stack of folded papers and one open in front of her, a pencil in her hand, the papers plain with no letters, words or numbers.",
    pose: "seated at the table, one hand flat on the open paper, the pencil held up in the other, looking up at screen-right, sharp and alert, three-quarter view facing screen-right",
    figure: "person.dot",
  },
  // The Ball (act3.pictures.md): Ashworth at a lectern before the tall gilt mirror, his eulogy in his gloved hands.
  ashworth_lectern: {
    name: "Corwin Ashworth at the lectern",
    who: "Alderman Corwin Ashworth at a memorial ball, a lean gentleman in his fifties, an adult",
    cases: ["the_civic_improvement_ball"],
    facing: "left",
    share: 1.03,
    why: "his figure's height (person.ashworth), the lectern no taller than his chest",
    canvas: "portrait",
    look: "He is the man of the reference: a lean gentleman in his fifties with a long, pale, handsome face and a clipped grey moustache, bare-headed, his grey hair brushed back; a black evening tailcoat, a white tie and a white waistcoat, a black mourning band on his left sleeve, grey kid gloves. In front of him, part of the figure, a tall lectern of dark polished mahogany, its slanted top at the height of his chest and its base level with his feet, hiding him below the waist; a few folded sheets of notes lie open on its top under his gloved hands, plain with no letters, words or numbers.",
    pose: "standing at the lectern, both grey-gloved hands resting on the notes, looking out at screen-left with a thin, grave smile, three-quarter view facing screen-left",
    act: 3,
    figure: "person.ashworth",
  },
  // The Reading Room (act3.pictures.md): Dot at the long table with the Trust's ledgers stacked in front of her.
  dot_ledgers: {
    name: "Dot Pruitt",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["the_reading_room"],
    facing: "right",
    share: 0.75,
    why: "seated at a table: the box is a slight seated woman, her head at the size of a standing woman's",
    canvas: "square",
    look: "She is the young woman of the reference: her hacked short red hair, a strong clear red, the boy's grey tweed coat too big at the shoulders over a dark green jumper, a dark grey skirt, dark stockings and scuffed black strap shoes. She sits on a library chair at the end of a long reading table of dark wood, part of the figure, its legs standing level with her feet; on the table in front of her a tall stack of big ledgers bound in dark red leather and one open, its pages ruled with soft grey marks and no letters, words or numbers.",
    pose: "seated at the table, leaning over the open ledger, one finger running down its page, her other hand on the stack, intent, three-quarter view facing screen-right",
    figure: "person.dot",
  },
  // The Athenaeum Choir (act3.pictures.md): one more robe at the back of the risers, a lit window for a face.
  forty_first: {
    name: "The forty-first",
    who: "the forty-first singer of a society choir, a robed figure the height of a grown man, with no face",
    cases: ["the_athenaeum_choir"],
    facing: "left",
    share: 1,
    why: "a robed figure the height of a grown man, as the choir's singers are",
    canvas: "portrait",
    look: "The choir's robe every singer wears: a white surplice with wide sleeves over a long cassock of seafoam green to the floor, a stiff white collar. Where the face should be, a small lit window: a square of four glass panes in a thin dark wooden frame, lit from inside, each pane a flat pale cream with no glow round it, nothing seen through it and no eyes, nose or mouth. No hands show at the ends of the sleeves.",
    pose: "standing very still and upright, the empty sleeves hanging at its sides, the lit window turned toward screen-left, three-quarter view facing screen-left",
    act: 3,
  },
  // The Last Car Up the Hill (act3.pictures.md): the marked passenger, a chalk mark on his hat band.
  // Words-art 3 (2026-12-09; words-art-check-2.md): he is the man of the Last Car's close (close.last_car), not a younger
  // clerk with a moustache, and his chalk is the close's rough smear. Painted again from his figure for the stance, his
  // face from the close: raw/B/parts/close.last_car.marked_man.png is close.last_car.png cropped to (180, 440, 550, 810).
  marked_man: {
    name: "The marked man",
    who: "a passenger on the last trolley up Crown Hill, a worn-out man in his fifties, an adult",
    cases: ["the_last_car_up_the_hill_act3"],
    facing: "left",
    share: 0.97,
    why: "a thin man standing, a little shorter than the tall detective",
    canvas: "portrait",
    look: "A gaunt man in his fifties with a long face, hollow cheeks, a long nose, heavy-lidded tired eyes and dark hair, clean-shaven with no moustache. A worn brown wool overcoat buttoned up, a brown felt hat with a brown band, and on the band a rough smear of lemon-yellow chalk rubbed on loosely, a blurred patch, not a neat stroke, cross or letter; dark trousers and black shoes.",
    pose: "standing still with his hands in his coat pockets, his head bowed a little, his eyes on the floor, unaware of anyone, three-quarter view facing screen-left",
    act: 3,
    repaint: "person.marked_man.a1.png",
    portrait: "parts/close.last_car.marked_man.png",
  },
  // Words-art 2 (2026-12-09): the fight scenes' additions that are a thing of their own (act2/act3.pictures.md), staged as
  // a bystander is. Every Death in Harrow: the County Recorder writes by a black candle.
  black_candle: {
    name: "The black candle",
    who: "a tall black candle on an iron stand, lit, in a county recorder's office",
    cases: ["every_death_in_harrow"],
    facing: "left",
    share: 0.7,
    why: "a floor candle stand about chest high to a man, the candle's flame at the height of his face",
    canvas: "portrait",
    look: "A tall, thick candle of dull black wax, lit, its small flame a flat, hard-edged shape of white and pale lemon yellow with no glow and no halo, a few drips of black wax down its side, standing in the cup of a plain wrought-iron floor stand with a thin upright shaft and three splayed feet, the iron a dull grey with a white highlight.",
    pose: "standing upright on its three feet, seen a little from the side, three-quarter view",
    act: 3,
    thing: {},
  },
  // The Ball: Hale's portrait on an easel, draped in black crepe, the memorial the ball is.
  hale_crepe: {
    name: "Hale's portrait in crepe",
    who: "a memorial portrait of a mayor on a tall easel, draped in black crepe, at a ball",
    cases: ["the_civic_improvement_ball"],
    facing: "left",
    share: 1,
    why: "a tall easel, the portrait's top at the height of a man's head",
    canvas: "portrait",
    look: "A large gilt-framed portrait of a smiling silver-haired man in white tie and a red sash, painted head and shoulders, standing on a tall easel of dark polished wood with three legs; black crepe is draped over the frame's top corners and hangs in two long swags down its sides, and a black crepe bow is tied at the top. The frame's foot rests on the easel's ledge, and the easel's three legs stand on the floor.",
    pose: "standing upright on its three legs, the portrait turned a little toward screen-left, three-quarter view",
    act: 3,
    thing: { ref: { file: "bust.hale.png", sentence: "The reference image is a head-and-shoulders portrait of a man; it is not part of the scene. The face in the framed portrait on the easel is his, smiling as he smiles there. Nothing else in the picture comes from the reference. This is a new painting, not an edit of the reference." } },
  },
  // Coffee on the Picket Line: the strikers' coffee, in a milk can, up on the strikebreakers' wagon, so Get the coffee back points at it.
  coffee_wagon: {
    name: "The strikebreakers' wagon",
    who: "the back of a coal company's flatbed wagon with the strikers' coffee up on it in a tall milk can, at a picket line",
    cases: ["picket_coffee"],
    facing: "left",
    share: 0.9,
    why: "a wagon's bed at a man's waist, the can on it to the height of a man's head",
    canvas: "square",
    look: "The tail end of a plain wooden flatbed wagon of weathered grey-brown boards, its tailboard up, standing on two big spoked wooden wheels with iron rims, the wheels' feet on the ground; up on its bed a tall dented steel milk can, narrow at the neck and open, with no lid and no tap, a ladle hung on its rim, a few chipped white enamel tin cups beside it, and a coil of rope. No horse and nobody on the wagon.",
    pose: "standing still, the tail end of the wagon toward us and a little toward screen-left, three-quarter view",
    act: 2,
    thing: {},
  },
};

// The screens between cases (art-hub, 2026-12-06; the hub design §10.1): "Full figures for district stations: Doc
// Hennessy, round, rubber apron, flask; Ida Pruitt, 46 looking sixty, blue housedress and a man's cardigan, the
// knotted handkerchief; the Ninth Street vendor, a one-legged veteran on a crutch with a bundle of papers." Each stands
// at the right of its lead's vignette, so faces it, screen-left. Doc and Ida from the client's busts; the vendor's
// bust is painted first (`bust/vendor`, "the newsstand man on Ninth: weathered, cap, a Great War ribbon on his coat").
export const STATION_PEOPLE: Readonly<Record<string, Bystander>> = {
  doc: {
    name: "Doc Lyle Hennessy",
    cases: ["a_clean_pair_of_hands"],
    stations: ["narrows"],
    facing: "left",
    share: 0.9,
    why: "a round man of sixty standing, shorter than the tall detective",
    canvas: "portrait",
    look: "He is the morgue attendant of his portrait, sixty, now seen whole as a round, heavy man with a big belly: thin white hair, the long black rubber apron with a grey sheen hanging from his chest to his shins over a white shirt with its sleeves rolled to the elbow, dark grey trousers and black shoes; a small flat steel hip flask in one hand.",
    pose: "standing easy and tired, his weight on one leg, the flask held loosely at his chest in one hand and the other hand in the pocket of his trousers under the apron, looking at screen-left with a kind, worn face, three-quarter view facing screen-left",
  },
  ida: {
    name: "Ida Pruitt",
    cases: ["smoke_over_tar_street"],
    stations: ["flats"],
    facing: "left",
    share: 0.88,
    why: "a worn, slight woman standing a little bent: well shorter than the tall detective",
    canvas: "portrait",
    look: "She is the woman of her portrait, forty-six and looking sixty, now seen whole: her hair pinned up, a faded slate-blue cotton housedress to mid-calf under a man's grey cardigan too big for her, thick tan cotton stockings and worn black lace-up shoes; her cracked red hands hold a small knotted white handkerchief.",
    pose: "standing still with her shoulders a little bent, both cracked red hands holding the small knotted handkerchief together at her waist, looking at screen-left, tired and hoping, three-quarter view facing screen-left",
  },
  vendor: {
    name: "The newsstand man",
    who: "the newsstand man on Ninth Street, a weathered veteran of the Great War in his late thirties, an adult",
    cases: ["ninth_street_shakedown"],
    stations: ["flats"],
    facing: "left",
    share: 0.97,
    why: "a man standing on one leg on his crutch: a little shorter than the tall detective",
    canvas: "portrait",
    look: "A weathered man in his late thirties with a lean, lined, clean-shaven face and steady eyes. A worn flat cap of grey tweed, a worn navy-blue wool coat buttoned up, with a small striped Great War ribbon pinned on its chest, mid-grey trousers; he has one leg: his left trouser leg is folded up and pinned at the knee, and his one foot wears a black boot. A wooden crutch under his right arm, and a bundle of folded newspapers held under his left arm.",
    pose: "standing on his one leg, leaning on the wooden crutch under his arm, the bundle of folded newspapers held under the other arm, looking at screen-left, steady and unafraid, three-quarter view facing screen-left",
    bust: "first",
  },
};

/**
 * Words-art (2026-12-09; docs/yard/noir/words/BUILD-WORDS.md §4, Portraits): the faces the new words put beside a
 * line, on a lead card's corner or at a receipt's head, each a bust in the busts' framing and ground. A person the stage
 * or the office already paints is painted from that picture (`from`), so the face is one; everyone else from words, a
 * face of their own. Keys are §4's. Nobody here is a child: the road kid and Fulton Street's kid are youths in their
 * late teens, said so in their words.
 */
const WORDS_FACES: Readonly<Record<string, Voice>> = {
  // Act 1's lines.
  augie_paper: {
    name: "Augie Sloane with Ida's paper",
    who: "the detective, Augie Sloane, 41, at his desk in 1931, a tall, lean man, an adult",
    look: "He holds Ida's paper up at his chest in both big hands, read close, his eyes down on it, tired and still: a thin lilac-grey carbon copy of a printed form folded in thirds, opened flat between his fingers, with no letters, words or numbers on it. His golden tan overcoat, his hat and his tie are those of his portrait.",
    from: { file: "bust.augie.png", as: "portrait" },
  },
  big_sal: {
    name: "Big Sal",
    who: "Big Sal, a huge, heavy loan collector in his fifties, an adult",
    look: "He is the man of his figure: a broad, jowled, clean-shaven face with small hard eyes and a thin, amused mouth, a grey felt fedora, a wine-red three-piece suit, a dark tie, a pale cream camel-hair overcoat over his shoulders, a gold watch chain across the waistcoat; his thick thumbs hooked in the waistcoat's armholes at his chest.",
    from: { file: "char.big_sal.idle.png", as: "figure" },
  },
  ragman: {
    name: "The Ragman",
    who: "Silas Fenn, the Ragman, an old moneylender of the slums, a man in his sixties, an adult",
    look: "He is the old man of his figure: a narrow, sharp, grey-stubbled face with a long nose and a sly grin, a worn flat cap, a great heap of many old patched coats worn one over another in faded blue, green, wine, ochre and violet. A small black ledger book on a steel chain locked to his wrist, held up at his chest in his thin fingers.",
    from: { file: "char.ragman.idle.png", as: "figure" },
  },
  peacoat: {
    name: "The Peacoat",
    who: "the Peacoat, a big brawling sailor in his thirties, an adult",
    look: "He is the sailor of his figure: a broad, ruddy, heavy-jawed face, a red knitted watch cap, a thick cream cable-knit sweater with a roll neck under a royal-blue double-breasted peacoat with brass buttons. One big hand is pressed to the side of his jaw, holding it, his face screwed up in pain and his laugh gone sour.",
    from: { file: "char.peacoat.idle.png", as: "figure" },
  },
  professor: {
    name: "The Professor",
    who: "the Professor, an old master of a pickpockets' school, a thin man in his seventies, an adult",
    look: "He is the old man of his figure: a thin, clever, lined face with small round spectacles on a long nose and wisps of white hair, a black mortarboard with a yellow tassel, a dusty-violet academic gown worn into holes over a grey waistcoat and a white wing collar; a thin wooden pointer raised in one hand, and a knowing, patient smile.",
    from: { file: "char.professor.idle.png", as: "figure" },
  },
  daly: {
    name: "Mrs. Daly",
    who: "Mrs. Daly, the cook of a rich family on Crown Hill, a stout woman in her fifties, an adult",
    look: "A stout, red-cheeked woman in her fifties with a broad, kind, worried face and grey-streaked auburn hair pinned up under a white cotton cook's cap. A long-sleeved cotton dress of strong deep teal, its sleeves pushed up her floury forearms, a white bib apron dusted with flour. A big wooden ladle held up in one hand at her shoulder, pointing down with it.",
  },
  kowalczyk: {
    name: "Mrs. Kowalczyk",
    who: "Mrs. Kowalczyk, a mother from the Flats, a stout, upright woman in her fifties, an adult",
    look: "She is the woman of the reference, in her church hat: a small round black felt hat with a short brim and a little bunch of rose-pink cloth flowers at its side, a dark plum wool coat buttoned to the neck, a green leather handbag held high at her chest in both hands; a broad, proud, anxious face.",
    from: { file: "parts/office.glass.kowalczyk.png", as: "half" },
  },
  neighbor: {
    name: "The neighbor",
    who: "a neighbor from Tar Street in the slums, a wiry man of about thirty, an adult",
    look: "A wiry man of about thirty with a lean, unshaven face smudged with soot and his mouth wide open, shouting up. A collarless shirt of strong cobalt blue with its sleeves rolled to the elbow, black braces, a brown tweed flat cap pushed back on his head. One hand cupped beside his mouth, his eyes turned up toward screen-right, urgent.",
  },
  cobbler: {
    name: "Feld the cobbler",
    who: "Feld the cobbler, an old shoemaker who keeps the shop under the detective's office, a short, broad man in his sixties, an adult",
    look: "He is the man of the reference: a short, broad old man with a heavy grey moustache and a kind, shrewd face, a brown flat cap, a blue work shirt with its sleeves rolled up, a stiff brown leather apron over his chest on a strap round his neck. A folded evening newspaper held up in one hand, its front page a plain pale band with no letters, words or numbers.",
    from: { file: "parts/office.glass.cobbler.png", as: "half" },
  },
  // Words-art 2 (2026-12-09; check-a.md, open item 5): the chalk boy is "the boy from Tuesday's fire", never the jungle's
  // road kid (a Pickpocket in a grey newsboy cap over dark hair). His first bust wore that cap over black hair, so the two
  // could be taken for one at a lead card's corner: he is bare-headed and straw-blond now. The key stays §4's.
  road_kid: {
    name: "The boy from Tuesday's fire",
    who: "a youth who rides the freight trains, sleeps at an old hobo's fire and carries his chalk, a lanky youth of eighteen, in his late teens and plainly not a child",
    look: "A lanky youth of eighteen with a long, thin face thick with freckles, a sharp chin and a crooked grin, bare-headed with no cap or hat, his shaggy straw-blond hair falling over his forehead and ears. A too-big jacket of worn brown corduroy over a faded bottle-green shirt. A stub of yellow chalk held up between finger and thumb at his chest, his fingertips dusty yellow.",
  },
  fulton_kid: {
    name: "Fulton Street's kid",
    who: "one of a crew of young pickpockets in the slums, a slight youth of eighteen, in his late teens and plainly not a child",
    look: "A slight youth of eighteen with a narrow, pale, sharp face, dark curly hair, a split lip and wary eyes, his chin down, cornered. A worn dark brown wool jacket with patched elbows over a grey jersey, and a girl's long knitted scarf of strong emerald green wound twice round his neck.",
  },
  harbor_cop: {
    name: "The harbor policeman",
    who: "a harbor policeman of a lake city in 1931, a weathered man in his fifties, an adult",
    look: "A weathered man in his fifties with wind-burned cheeks, a square grey beard and steady pale eyes. A peaked police cap of navy blue with a small brass anchor badge, a navy-blue police tunic with brass buttons, and over his shoulders a short oilskin cape of deep bottle green, wet and shining with lake water; a coil of wet rope over one shoulder.",
  },
  sal_boy: {
    name: "Sal's boy",
    who: "one of a loan collector's young toughs, a man of about twenty-two, an adult",
    look: "A young tough of about twenty-two with a lean, pock-marked face, a broken nose, a cocky half-smile and slicked-back black hair, no hat, a matchstick in the corner of his mouth. A collarless white shirt with its sleeves rolled, wine-red braces, a cheap grey waistcoat left open. One hand held out at his chest, palm up, asking to be paid.",
  },
  // Act 2's Benny Lusk at his close, holding his jaw (act2.read.md: "Benny's portrait beside his words, holding his jaw").
  benny_jaw: {
    name: "Sergeant Benny Lusk, holding his jaw",
    who: "Sergeant Benny Lusk of the police, a heavy man in his forties, an adult",
    look: "He is the man of his portrait, in his police uniform and cap, now holding his jaw: one big hand pressed to the side of his jaw, his face screwed up in pain, his gold tooth showing, sullen.",
    act: 2,
    from: { file: "bust.benny.png", as: "portrait" },
  },
  // Acts 2 and 3's lines.
  miner: {
    name: "The old miner",
    who: "an old coal miner of sixty-five, a man, an adult",
    look: "He is the old man of his figure: a stooped old miner with a white walrus moustache and a grimed, weathered, honest face under a black cloth cap, a heavy grey wool jacket over a faded blue shirt; a chipped white enamel tin cup of coffee held at his chest in both hands.",
    act: 2,
    from: { file: "person.old_miner.png", as: "figure" },
  },
  pour_man: {
    name: "The man in the forms",
    who: "a working man in his thirties, one of three a crooked contractor meant to bury in concrete, an adult",
    look: "A working man in his thirties with a gaunt, frightened, grateful face, short dark hair and a grey cloth cap. A white undershirt and black braces, grey wet concrete splashed up his chest and arms; his wrists still tied together with a length of rope, held at his chest.",
    act: 2,
  },
  night_man: {
    name: "The night man",
    who: "the night watchman of a savings bank, a big former prizefighter in his fifties, an adult",
    look: "A big, heavy-shouldered man in his fifties with a flattened boxer's nose, a thick cauliflower ear, a shaved head and a dazed, sheepish face. A grey watchman's uniform jacket with nickel buttons buttoned to the neck. One big hand rubbing the back of his head, as a man does who has just sat up off the floor.",
    act: 2,
  },
  // Words-art 3 (2026-12-09; words-art-check-2.md): at 96 px his first bust (red plaid, a tool on the shoulder) was the
  // Miner's plate bust's twin; painted again from it, his face, cap, scar and hook kept, a jersey and pea jacket his own.
  stevedore: {
    name: "The stevedore",
    who: "a stevedore on the lake piers, a big dock worker in his forties, an adult",
    look: "A big, broad dock worker in his forties with a square, scarred, stubbled face and a wary look, the scar across his cheek. A plain brown flat cap. A navy-blue knit jersey with a roll neck under a heavy double-breasted pea jacket of very dark navy wool, darker than the jersey, worn open, with dark horn buttons; no plaid, no check and no vest. His cargo hook of grey steel with its wooden handle hangs from his broad leather belt at his hip, not over his shoulder, its curved hook showing at the bottom of the portrait.",
    act: 2,
    from: { file: "bust.stevedore.a1.png", as: "earlier" },
  },
  pit_miner: {
    name: "The miner off the night shift",
    who: "a coal miner just off the night shift, a man in his thirties, an adult",
    look: "A coal miner in his thirties with his face black with coal dust but for pale rings round his eyes, white teeth in a tired grin, a dented leather miner's cap with a small brass carbide lamp on its front, unlit. A soaked work shirt of faded blue, a coil of rope over one shoulder.",
    act: 2,
  },
  foreman: {
    name: "The night foreman",
    who: "the night foreman of a newspaper's composing room, a man in his fifties, an adult",
    look: "He is the man of his figure: a stocky, grey-haired man with a tired, ink-smudged face, a green celluloid eyeshade on a band round his head, a white shirt with its sleeves rolled to the elbow and a long apron of dark ink blue-black. A composing stick of grey steel held up in one hand.",
    act: 3,
    from: { file: "person.foreman.png", as: "figure" },
  },
  graves: {
    name: "Graves",
    who: "Graves, the butler of a rich house on Crown Hill, a tall, thin old man, an adult",
    look: "He is the butler of his figure: a long, pale, severe, clean-shaven face, thin white hair brushed back, a black tailcoat, a white waistcoat, a white wing collar and a white tie; white gloves, one of them holding a small brass service bell at his chest.",
    act: 3,
    from: { file: "char.butler.idle.png", as: "figure" },
  },
  vail: {
    name: "Honoria Vail",
    who: "Honoria Vail, a society choir mistress, a tall, gaunt woman in her fifties, an adult",
    look: "She is the woman of her figure: a gaunt, pale, haughty face with dark marcelled hair, a long pale lilac gown with a high collar, one hand raised beside her shoulder holding a thin conductor's baton, her mouth open on a held note.",
    act: 3,
    from: { file: "char.vail.idle.png", as: "figure" },
  },
  yard_man: {
    name: "The yard man",
    who: "a railroad yard man, a worker in a railroad freight yard, a man in his forties, an adult",
    look: "A rangy man in his forties with a long, bony, weathered face and a drooping moustache, his mouth open calling up. A railroad cap in grey-and-white hickory stripes pushed back, a short wool work jacket of strong bottle green over grey-and-white hickory-striped overalls, a red bandanna knotted at his throat. One hand cupped beside his mouth, his eyes turned up toward screen-right.",
    act: 3,
  },
  truck_driver: {
    name: "The laundry truck's driver",
    who: "the driver of a laundry truck, a thin man of thirty, an adult",
    look: "He is the man of his figure: a thin, pale, frightened face, wet dark hair plastered flat, a laundry driver's jacket of a strong lilac-grey drill buttoned to the neck, soaked through and dripping. Both hands held open at his chest with the palms turned toward us, each palm marked with a pale yellow chalked door, a plain rectangle with a small stick figure in it.",
    act: 3,
    from: { file: "person.laundry_driver.png", as: "figure" },
  },
  strand_statement: {
    name: "Lieutenant Abel Strand with the statement",
    who: "Lieutenant Abel Strand of the police, a lean, grey man in his fifties, an adult",
    look: "He sits at a bare table in a green-walled interrogation room, squaring a typed statement: a thin sheaf of plain white pages held upright in both hands and knocked straight on the table edge, the pages blank, with no letters, words or numbers on them. His eyes are on the pages, his mouth set. His grey suit, his tie and his face are those of his portrait.",
    from: { file: "bust.strand.png", as: "portrait" },
  },
};


/**
 * Words-art 2 (2026-12-09; BUILD-WORDS §4 The chrome, yard-words chrome.pictures.md, the maintainer's ruling): the name
 * plates keep their period names, and each enemy kind's portrait shows what its name means, so no line has to: Jungle
 * Buzzard with his bottle, Mack with his razor, Yard Bull with a railroad badge and lantern, the Nightbird under a street
 * lamp whistling, Torpedo with a gun, the Precinct Dick with his badge at a raid, the Flatfoot on the Take with his and the
 * bill he takes; Miner, a lamp on his cap. Each is a bust under the kind's id, painted from the kind's idle figure, so the
 * face is the stage's (an enemy's painting is never a friend's). The client's plate draws a kind's face from its idle
 * today (Face.tsx EnemyFace); these wait for the wiring unit.
 */
export const PLATE_FACES: Readonly<Record<string, Voice>> = {
  jungle_buzzard: {
    name: "Jungle Buzzard",
    who: "a hobo camp's bully, an old tramp who preys on the other tramps at their fire, a man in his sixties, an adult",
    look: "He is the old tramp of his figure: wild grey hair and a long grey beard, a hooked nose and hard, hungry eyes, a ragged red blanket over a torn grey-blue coat; a brown glass bottle clutched to his chest in one fist, his shoulders hunched up round his neck over it like a buzzard's.",
    from: { file: "char.jungle_buzzard.idle.png", as: "figure" },
  },
  mack: {
    name: "Mack",
    who: "a slick young pimp of the slums who carries a razor, a man in his late twenties, an adult",
    look: "He is the slick young man of his figure: black hair slicked back, a narrow handsome face with a cold half-smile, a pale blue pinstriped double-breasted suit, a yellow tie and a white pocket square; a closed straight razor with a pearl handle held up at his chest between two fingers, its blade folded away.",
    from: { file: "char.mack.idle.png", as: "figure" },
  },
  yard_bull: {
    name: "Yard Bull",
    who: "a railroad policeman of the freight yards, a heavy man in his fifties, an adult",
    look: "He is the railroad policeman of his figure: a heavy, jowled, red face, a dark navy peaked cap, a long black rubber raincoat buttoned to the neck with a brass railroad police badge pinned on its chest; a brass railroad lantern held up at his chest, lit, its small flame a flat white shape with no glow.",
    from: { file: "char.yard_bull.idle.png", as: "figure" },
  },
  nightbird: {
    name: "Nightbird",
    who: "a woman of the night streets who distracts a man and whistles up another, a woman in her late twenties, an adult",
    look: "She is the woman of her figure: a pale face with dark red lips and a black bob under a pale grey cloche hat, a long scarlet coat with a big grey fur collar; two fingers of one gloved hand at her lips, whistling, her eyes sidelong, her face lit from straight above as a street lamp lights a woman standing under it.",
    from: { file: "char.nightbird.idle.png", as: "figure" },
  },
  torpedo: {
    name: "Torpedo",
    who: "a hired gunman, a lean man in his thirties, an adult",
    look: "He is the hired gunman of his figure: a lean, hard face with a thin moustache, a grey fedora with a black band pulled low, a grey pinstriped double-breasted suit, a black shirt and a white tie; the drum-fed submachine gun of his figure held upright against his chest in both hands, its muzzle pointing up past his shoulder.",
    act: 2,
    from: { file: "char.torpedo.idle.png", as: "figure" },
  },
  flatfoot: {
    name: "Flatfoot on the Take",
    who: "a beat patrolman who takes bribes, a fat man in his forties, an adult",
    look: "He is the fat patrolman of his figure: a round, red, smug face, a navy police cap with a brass badge, a royal-blue police tunic with brass buttons and a brass shield badge on his chest; a folded banknote held up between two fingers at his chest as he slips it into his breast pocket, where a white envelope already pokes out, smiling.",
    act: 2,
    from: { file: "char.flatfoot.idle.png", as: "figure" },
  },
  precinct_dick: {
    name: "Precinct Dick",
    who: "a plain-clothes detective of the city police at a liquor raid, a heavy man in his forties, an adult",
    look: "He is the detective of his figure: a heavy, sour, clean-shaven face, a black bowler hat, a belted trench coat of strong violet over a grey suit and a black tie; his detective's gold shield badge held up open in a black leather wallet at his chest, shown to someone off the picture.",
    act: 2,
    from: { file: "char.precinct_dick.idle.png", as: "figure" },
  },
  sandhog: {
    name: "Miner",
    who: "a coal miner, a broad man in his thirties, an adult",
    look: "He is the miner of his figure: a broad, weathered, stubbled face, a dented grey steel miner's helmet with a small brass carbide lamp on its front, lit, its small flame a flat white shape with no glow, a red plaid flannel shirt grimed grey; the pickaxe of his figure resting on his shoulder, its wooden handle held at his chest.",
    act: 2,
    from: { file: "char.sandhog.idle.png", as: "figure" },
  },
};

/** The voices with a bust and no figure (Act 2's): the inspector's portrait under his name, and the shift boss's (act2-staged §10.4). */
export const VOICES: Readonly<Record<string, Voice>> = {
  ostrow: {
    name: "Emil Ostrow",
    who: "Emil Ostrow, the city's tunnel inspector, a thin man in his fifties, an adult",
    look: "Thin and bald, a narrow, frightened, intelligent face, wire spectacles, a white shirt with black sleeve garters on his upper arms and a grey waistcoat; one hand raised to his chest, its fingertips stained brown-black with developer.",
    act: 2,
  },
  shift_boss: {
    name: "The shift boss",
    who: "the shift boss of a tunnel dig, a foreman in his forties, an adult",
    look: "A hard, weathered foreman in his forties with a square, stubbled face and narrowed eyes. A battered white hard hat streaked with ochre clay, a canvas work jacket of faded dark blue, a grey shirt. He holds a small tin lantern up under his chin in one hand, its flame a flat white shape with no glow, lighting his face from below.",
    act: 2,
  },
  ...WORDS_FACES,
  ...PLATE_FACES,
};

/** Every bystander: the cases' people, and the district stations' (art-hub). */
export const PEOPLE: Readonly<Record<string, Bystander>> = { ...BYSTANDERS, ...STATION_PEOPLE };

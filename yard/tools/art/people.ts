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
};

/** A voice with a portrait bust and no figure (art-acts: Act 2's shift boss, and the inspector's bust under his own name), painted ahead of the client. */
export type Voice = { readonly name: string; readonly who: string; readonly look: string; readonly act?: 1 | 2 | 3 };

/** The sentence every bystander's prompt carries, so nothing in the figure reads as a fighter. */
export const BYSTANDER =
  "This person is a bystander to a fight, not part of it: no weapon, no raised fists, no fighting stance, nothing thrown or swung, the body still and drawn in.";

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
  dot: {
    name: "Dot Pruitt",
    who: "Dot Pruitt, nineteen, a small, slight young woman, an adult",
    cases: ["last_call_at_the_gilded_bell", "the_reading_room"],
    facing: "right",
    share: 0.85,
    why: "story §7: small; a slight young woman a head shorter than the tall detective",
    canvas: "portrait",
    look: "She is the young woman of her portrait, now a coat-check girl at a speakeasy: the same face, with a black bobbed wig pulled on over her hacked red hair, strands of strong clear red showing at her temples and the nape of her neck. A short-sleeved black satin coat-check girl's dress to the knee with a small white collar, dark stockings and black shoes with a strap. A little black book held to her chest in both hands.",
    pose: "standing very still with the little black book held tight to her chest in both hands, her shoulders drawn in, her chin down and her eyes watchful, sidelong, three-quarter view facing screen-right",
    face: "dot",
    act: 2,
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

/** The voices with a bust and no figure (Act 2's): the inspector's portrait under his name, and the shift boss's (act2-staged §10.4). */
export const VOICES: Readonly<Record<string, Voice>> = {
  // office-and-city.md §10.1: the newsstand man on Ninth, the face on Ninth Street's pin and station.
  vendor: {
    name: "The newsstand man on Ninth",
    who: "the newsstand man on Ninth Street, a one-legged veteran of the Great War in his forties, an adult",
    look: "A weathered, lean face under a flat cloth cap, a few days' stubble, a frayed dark wool coat with a Great War ribbon pinned to its breast, a bundle of folded newspapers under one arm.",
    act: 1,
  },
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
};

/** Every bystander: the cases' people, and the district stations' (art-hub). */
export const PEOPLE: Readonly<Record<string, Bystander>> = { ...BYSTANDERS, ...STATION_PEOPLE };

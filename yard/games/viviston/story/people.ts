// Thirty people, each somebody one would know again, with one change that was chosen (WORLD.md, "Us"). Twenty-eight have a rule
// (content/people.ts) and can come aboard; Doreen Akintola and Nasrin Vahidi have none yet. A player reads the name and `was`, and nothing
// else that stands here: `was` is their trade in six words at most, and by itself it explains what they do in the rules (asked for so,
// 2026-12-23; the whole reason is in REASONS.md). `look` and `pic` are for whoever paints them. `great` are the four who come only from a
// boss or a signal.

export type Person = {
  readonly name: string
  readonly was: string
  readonly from: "hard" | "boss" | "signal" | "anywhere"
  readonly great?: true
  /** One sober sentence on the person. */
  readonly look: string
  readonly pic: string
}

export const PEOPLE = {
  // Locked up in the nine hard ships.
  tam: {
    name: "Tam Ferrier", was: "charged dock engines with her arms", from: "hard",
    look: "Both arms are batteries, from the shoulder down, and her hair stands on end.",
    pic: "Tam Ferrier, who charged the engines of the docks with her own arms, a friendly, freckled, wind-burned woman of twenty-six with a gap between her front teeth. The one change: both her arms, from the shoulder to the fingertips, are electric organ, as a torpedo ray's is: half as broad again as ordinary arms and a little flattened, deep slate blue, smooth and wet-looking, with hundreds of pale six-sided cells standing close together under the clear skin like a honeycomb behind glass, and one clean edge at the shoulder where the freckled skin begins. Her fair hair stands straight out from her head on every side, every hair of it, as wide as her shoulders. No light and no sparks. The garment has no sleeves at all, in a dull orange-brown; both arms are held well away from her body, the hands open.",
  },
  pim: {
    name: "Pim de Graaf", was: "threw cargo from hull to hull", from: "hard",
    look: "Her skin is sealed against vacuum, so she works outside without a suit.",
    pic: "Pim de Graaf, who worked outside and threw cargo from hull to hull, a woman of twenty-eight, strong and barefoot, without any hair. The one change: her skin, black and close and faintly satin, sealed against vacuum from head to foot. An orange harness with a coiled line over a grey vest and shorts, a steel bolt in one hand, the other raised.",
  },
  ulla: {
    name: "Ulla Brandt", was: "moored ships with her own arms", from: "hard",
    look: "A terrato, a rigger: long, lean, all reach, and ships were tied up to her.",
    pic: "Ulla Brandt, who moored ships with her own arms for eleven years, at cards after the shift with three friends, and winning: a terrato, a rigger, long and lean, all reach, three narrow eyes and a wide grin under a green card player's visor, heavy grey curls, built for heavy work in hard vacuum: hide like a tyre with tread where it grips, one mouth, eyes where a load can come from under lids that shut airtight, fins that give off heat, nothing for show; mauve. She holds one hand of cards, spread, in the curl of one tentacle and drinks from a can through a straw. Cards, crisps and cans drift. Across from her a terrato with a red beard and a checked shirt throws his head back and laughs, a thin tentacle with an eye at its tip on its way round the lamp to her cards. The other two, one with six arms round a short trunk and no legs, one with a plain machine arm, look at their own.",
  },
  keepDry: {
    name: "Keep Dry", was: "carried containers, two at a time", from: "hard",
    look: "A Melk who asked for a human body, with two pairs of shoulders to carry with.",
    pic: "Keep Dry, who was born one of a warlike alien people, deserted, asked for a human body and carried containers with it, two at a time; it is brand new, and he is very careful with it: a gigantic, broad, gentle young man with dark bronze skin without a single line or scar, a shaven head, a strong jaw and astonished light eyes. The one change: four arms, two complete pairs of mighty shoulders one below the other, perfectly made, because he did not see why anybody would stop at two. A rough brown jersey that somebody has knitted with four sleeves. On three of his hands he balances a stencilled freight crate without legible text; with the fourth he touches his own new ear.",
  },
  sixtieth: {
    name: "The Sixtieth", was: "told Bitaxi ships when to strike", from: "hard",
    look: "A Bitaxi, as she was hatched. The other end of the line round her waist is in her own hand.",
    pic: "The Sixtieth, no human being but one of the Bitaxi, an alien people of nomads who descend from flying creatures, as a bird of prey and a heron might after a hundred million years of thinking: tall, narrow, very upright, hollow-boned and light, a long neck, a narrow head with large, forward-looking, intelligent dark eyes and a short, blunt, ivory beak as part of a mobile face that can show regret; close, fine, slate-blue plumage like short velvet; long thin arms folded like wings, with three long fingers. She wears what a family of travellers has worn for sixty generations: a long, light, dark green wrapped coat with many small pockets, a seedling in one of them, and a loose tether round the waist, whose other end she holds in her own hand and has just untied.",
  },
  lunt: {
    name: "Miss Lunt", was: "heard where a hull was thin", from: "anywhere",
    look: "Ears like folded sails, which hear an engine being made ready.",
    pic: "Miss Lunt, who read other people's ships by their sound for a living, fifty-five, tall, thin, very well-mannered, pale and freckled, her grey hair pinned up. The one change: her ears. Two large, thin, beautifully folded sails of living skin and fine cartilage, each as tall as her head and ribbed like a fan, rosy where the light comes through, one turned towards us, one towards something far away. A severe, elegant dark green coat with a wide open collar that leaves them room, and buttoned gloves. One finger raised: she has just heard something.",
  },
  bashir: {
    name: "Bashir Noor", was: "carried light into dark quarters", from: "hard",
    look: "The palms of his hands give light.",
    pic: "Bashir Noor, who carried light into the dark quarters of the city, a gentle, tired man of forty-five with a short black beard, light brown skin and rings under his eyes. The one change: his hands. The palms and the insides of the fingers give a soft, warm, living, honey-coloured light, as some creatures of the deep sea do, from fine glands under the skin; it lights his own face from below as he holds them half closed before his chest, like somebody sheltering a match. A long, plain, dark coat, buttoned to the neck.",
  },
  colin: {
    name: "Colin", was: "grew green skin for burns wards", from: "hard",
    look: "His skin is green and lives on light, and it can be laid on a wound.",
    pic: "Colin, who grew green skin for burns wards, and wears it himself, a long, lean, idle, blissful man of fifty with copper-red curls. The one change: he is green: his skin is a leaf's, a deep ivy green, a little paler along the fine branching veins, translucent at the ears and between the fingers where the sun comes through, so that he never needs to eat again. An open striped dressing gown, bathing shorts, slippers. Eyes shut, face and belly turned to the sun, he lifts one hand to say good day.",
  },
  esperanza: {
    name: "Esperanza Quiroga", was: "midwife, who delivered arms as well", from: "boss",
    look: "A second, smaller pair of arms under the first, for whatever is just arriving.",
    pic: "Esperanza Quiroga, a midwife who has delivered four hundred people, and grown arms as well; fifty, broad, strong and unhurried, brown skin, black hair with one white streak in a heavy knot. The one change: four arms. Below her strong, ordinary arms a second pair grows from her ribs, bare, slender and half as long, perfectly made, with small, fine, clean hands, made for the smallest work. The two large arms hang open at her sides, a little out from the body; the two small ones are held in front of her, bare to the shoulder, the small hands lightly cupped as if to take something that is just arriving. All four arms are seen whole and are of the same skin. The garment, a clean washed-out blue, is cut for four arms. She looks at us, and is satisfied with how we are doing.",
  },

  // The great ones.
  // Terratos: a body thought out for heavy work in hard vacuum and free fall, one mouth, some with a human face, seen doing ordinary things, and nobody
  // finds them strange. Asked for so by the owner, 2026-12-23 (WORLD.md has the words). The other three are Ulla, Fourth Gate and Little Norm.
  bernadette: {
    name: "Bernadette Sloan", was: "rigger, lifted whole ships by herself", from: "hard", great: true,
    look: "A terrato, a lifter: a barrel, with two tentacles that can stop a ship.",
    pic: "Bernadette Sloan, a rigger who lifts whole ships by herself, at lunch with four of her crew, all in a row on a beam above a dock: a terrato, a lifter, a barrel of a body with two tentacles far thicker than the others and a broad, broken-nosed human face, built for heavy work in hard vacuum: hide like a tyre with tread where it grips, one mouth, eyes where a load can come from under lids that shut airtight, fins that give off heat, nothing for show; grey-violet with old white scars. One tentacle holds on to the beam, a thin one passes somebody the salt. She is telling a story with her mouth full, and the crew laugh.",
  },
  // The name and the fingers: asked for so by the owner, 2026-12-23.
  obuya: {
    name: "Doctor Weight", was: "the surgeon who grew us", from: "boss", great: true,
    look: "Fingers that divide, and divide again, down to the width of a nerve.",
    pic: "Doctor Weight, a xenosurgeon of about sixty, a tall, spare, very upright woman with dark brown skin, close-cropped white hair and a calm, exact face. The one change: her hands. The fingers are half as long again as ours, each with one joint more, and at the last joint every finger divides into three finer ones. She holds both hands before her chest. A long, plain surgical coat of steel grey with a high collar, sleeves to the elbow.",
  },
  usher: {
    name: "Low Fever", was: "Court officer who runs too warm", from: "signal", great: true,
    look: "He had a human body made for himself, and it is warmer than the Court allows.",
    pic: "Low Fever, an officer of an ancient, cold, alien court, who had a human body made for himself and was put off his ship because it is too warm: a very tall, very straight, ageless man with skin of an exact, even, pale platinum colour, silver-white hair drawn back without one strand out of place, and a face so symmetrical that one looks twice. The one change is that he is warm, and it shows from across a room: from the breastbone up through the throat, and in the ears, the nose, the lips and all ten fingers, a deep rose light glows through the skin from inside, as through a hand held before a strong lamp, with the fine branching of the veins dark in it, while the brow, the cheekbones and the shoulders stay pale platinum; a faint steam rises from his shoulders in the cold, and his eyes are half closed with pleasure. A severe, pale gold robe of state, open at the throat and breast, and round it, clutched with both hands, an enormous, cheap, tartan wool blanket.",
  },
  wilf: {
    name: "Wilf Okafor", was: "left us and came back", from: "signal", great: true,
    look: "Two arms, two legs, knees: a single human body, and quite new.",
    pic: "Wilf Okafor, who was one of four hundred people in one single great body, and stepped out of it, and has gone back to being one man: thirty-one, slight, shy, dark brown skin, short hair, a very ordinary, very kind face. The one change is that he has none: two arms, two legs, ten fingers, the most ordinary human body there is, and quite new: he has one trouser leg rolled up and is looking at his own knee with quiet amazement, and then at us. A cardigan, a shirt buttoned one button wrong.",
  },

  // In escape pods and at docks.
  maud: {
    name: "Maud", was: "hired out arms, let none idle", from: "anywhere",
    look: "Her left arm is a young man's, out of her own stock.",
    pic: "Maud, who hires out arms, a frail, white-haired, very ladylike woman of seventy-five with pale papery skin and an absent smile. The one change: her left arm, which is somebody else's: a young, dark brown, splendidly muscled arm with a blue swallow tattooed on the forearm and a leather strap round the wrist, joined at the shoulder without a seam and worn as one wears a good handbag. A lilac dress with a lace collar and no sleeves, so that it can be seen, a string of pearls. The strong hand holds a tiny teacup very delicately.",
  },
  doreen: {
    name: "Doreen Akintola", was: "purser on the moon run", from: "anywhere",
    look: "Pearls grow in her plaits, and she counts on them.",
    pic: "Doreen Akintola, purser on the moon run, a stately, precise Yoruba woman of sixty with a strict mouth and merry eyes. The one change: her hair grows pearls: dozens of long, thin, grey-black plaits to the waist, and every few centimetres in each of them a real pearl has grown in the hair itself, cream, grey, pink and black, hundreds in all, like the beads of an abacus; she is running one plait through her fingers and counting. A dark blue ship's purser's jacket with worn gold braid. A blue book under her arm.",
  },
  szabo: {
    name: "Ferenc Szabo", was: "cooked wrecks for food and iron", from: "anywhere",
    look: "Hands glazed like a dish, which feel no heat.",
    pic: "Ferenc Szabo, who cooked wrecks for food and iron, a big, stooping, melancholy man of sixty with a grey moustache and heavy eyebrows. The one change: his hands and forearms, which feel no fire. To above the elbow the skin is smooth, thick and glossy like the finest old pale green celadon, with a net of hair-fine crackle and one tiny chip at a knuckle, warm and alive and moving like skin. A white cook's jacket with the sleeves rolled up over it, a cloth through the apron string. In his bare palms he holds a small iron pan that glows dull red, and offers it to us.",
  },
  // The suit and the wolf's fur: asked for so by the owner, 2026-12-23.
  petty: {
    name: "Graham Petty", was: "assessed wounds for insurers", from: "anywhere",
    look: "A wolf's winter coat where others have hair, and a three-piece suit.",
    pic: "Graham Petty, who assesses wounds for insurers, a slim, correct man of forty in an immaculate three-piece charcoal suit, white shirt, silver tie. The one change: instead of hair he has the winter fur of a wolf, thick, silver-grey with black guard hairs, from a sharp line above the forehead over his head, down before the ears like whiskers, down the nape into his collar and out again at the cuffs over the backs of his hands, brushed and quite real. The face is a bare, pale, patient human face with light grey eyes. He holds a slim folder and a pen.",
  },
  luis: {
    name: "Luis Marte", was: "wrestler, got up after every fall", from: "hard",
    look: "His wrestler's mask is his own skin.",
    pic: "Luis Marte, a professional wrestler who got up after every fall, a huge, soft, good-natured man of forty-six with cauliflower ears and a broken nose. The one change: his wrestler's mask, which he can no longer lose, because it is his own skin: from the crown of the shaven head to the jaw his face is patterned with great sharp-edged flames in scarlet, white and gold round the eyes and the mouth, smooth, living skin with stubble and laughter lines in it. A worn, short, quilted satin gown over a bare chest, a towel round his neck, taped wrists, both hands out to be shaken.",
  },
  agnieszka: {
    name: "Agnieszka Dudek", was: "night nurse, held every wound herself", from: "anywhere",
    look: "Eyes made for a ward at night.",
    pic: "Agnieszka Dudek, a night nurse, who always goes to the worst first, thirty-nine, pale, narrow-faced, kind and brisk, light brown hair cut very short all over. The one change: her eyes, made for the dark: enormous, twice as high and twice as wide as anybody's, round, set in a skull that has made room for them, all pupil, black and wet and deep, with a hair-thin ring of silver round each and one point of sun in it. A small nose and a small, ordinary, friendly mouth under them; the head held a little to one side, like somebody who has heard a sleeper turn over. Quiet and tender, not a doll, not a cartoon, not an animal and not one of the grey visitors of the films: a real woman with real skin and tired lines. She rolls a white bandage without looking at it. Pale grey clothes.",
  },
  abernathys: {
    name: "The Abernathys", was: "family of six, salvaged drifting cargo", from: "anywhere",
    look: "Six people whose hair has grown into one plait. What one of them knows, all of them know.",
    pic: "The Abernathys, a family of six who salvage drifting cargo, together in one formal family portrait, close to each other: a grandmother, a father, a mother, two half-grown girls and a small boy, freckled, long-faced, all in their best clothes, greys and browns. The one change: their hair, thick and copper-red, white at the grandmother's temples, grows together into one single plait, as thick as an arm, which goes from head to head, over shoulders and round all six of them, and holds them in one thought: all six heads are tilted to the same side at the same angle, with the same half-smile, just about to say the same word.",
  },
  nasrin: {
    name: "Nasrin Vahidi", was: "collected debts for banks", from: "anywhere",
    look: "A snow leopard's tail, worn over the arm like a stole.",
    pic: "Nasrin Vahidi, who collected debts for banks, a small, immaculate Persian woman of forty-eight, black hair cut like a ruler, very fine dark eyebrows, a friendly smile that waits. The one change: the tail of a snow leopard, as long as she is, thick, silver-white with smoky black rosettes, which comes out under the back of her coat through a slit a good tailor has made for it, and lies over her left arm like a stole, its tip moving. A long, narrow, pearl-grey coat with covered buttons, grey gloves, a very small notebook.",
  },
  ngaire: {
    name: "Ngaire Tautari", was: "netted loose cargo into one bundle", from: "anywhere",
    look: "Arms down to the knee, and seven fingers on each hand, for nets.",
    pic: "Ngaire Tautari, who netted loose cargo for forty years, a small, weathered, square, cheerful woman of sixty-eight, brown skin, short white hair. The one change: her arms and hands, made for nets: the forearms are half as long again as anybody's, lean and sinewy, so that her hands hang below her knees, and each hand is long and broad and has seven fingers, five long brown knotted fingers with a thumb on either side of them, as evenly and naturally made as if everybody's were. One arm hangs down its whole length at her side, the open hand spread flat towards us so that all seven fingers can be counted; the other is raised beside her and holds out to us the loose end of an orange cord, a small piece of orange net over that wrist. Sleeves end at the elbow. Thick, much-mended dark blue clothes.",
  },
  lucian: {
    name: "Lucian Abbey", was: "forged cargo marks on scrap iron", from: "anywhere",
    look: "Each finger of his right hand ends in a brush, each brush in its own colour.",
    pic: "Lucian Abbey, a sign-writer who forged cargo marks on scrap iron, thirty-five, thin, elegant, exacting, dark brown skin, a small pointed beard, one eye narrowed at us as if we were spelled wrong. The one change: the fingertips of his right hand, each of which runs out into a fine, pointed brush of his own sable-black hair, and each brush is wet with its own colour, which comes from within the finger: signal red, white, cobalt blue, black and gold. An old velvet jacket, spotless but for the right cuff.",
  },
  ifeoma: {
    name: "Great-Aunt Ifeoma", was: "retired admiral, ships still wait for her", from: "anywhere",
    look: "The pattern of her gown goes on over her skin.",
    pic: "Great-Aunt Ifeoma, a retired admiral, an immense, magnificent lady past eighty, one hand on her hip, looking at us as at somebody who is late. The one change: the pattern of her gown goes on over her skin without a break, fine gold figures on dark brown, over face, neck, arms and hands. A wide gown and a huge tied head-wrap of the same cloth, violet, orange and gold, gold rings, gold sandals.",
  },
  // The bartender with feathers: asked for so by the owner, 2026-12-23.
  fatoumata: {
    name: "Samira Haddad", was: "barkeeper, found hands for a cut", from: "anywhere",
    look: "Feathers, where other people have hair.",
    pic: "Samira Haddad, who keeps a bar, and finds hands for whoever needs them, for a cut, a woman in her thirties with one hand on her hip and an innocent smile. The one change: feathers in place of hair, a high crest of dark plumes with a copper and green sheen, going down the sides of her neck, and again at the elbows. A white shirt with the sleeves rolled up, a black waistcoat, black trousers, a steel shaker in one hand.",
  },
  warden: {
    name: "Fourth Gate", was: "a living gate at the Court", from: "anywhere",
    look: "A terrato, who lay across a gate of the Court for sixty years and kept it shut.",
    pic: "Fourth Gate, who served the Court for sixty years as a living gate, reading a bedtime story to a child of his, in a different voice for each animal: a terrato, broad and flat as a round door and ridged like a bulkhead, built for heavy work in hard vacuum: hide like a tyre with tread where it grips, one mouth, eyes where a load can come from under lids that shut airtight, fins that give off heat, nothing for show; rust red, worn smooth along the edge where the gate closed. A child lies against him, nearly asleep; one tentacle holds a small picture book before the nearest eyes, another has the blanket, a third holds on to the wall.",
  },
  sunny: {
    name: "Sunny Ramaswamy", was: "bookmaker, bets that we are slow", from: "anywhere",
    look: "Antlers, in velvet, with the stakes hung on them.",
    pic: "Sunny Ramaswamy, a bookmaker who pays when fights go badly, a plump, splendid, amused Tamil woman of fifty with one eyebrow up. The one change: a pair of tall, slim, finely branching antlers that rise from her piled-up black hair, still in soft dark brown velvet, and hung with thin gold chains and dozens of tiny brass tags without writing. A close-draped evening gown of heavy aubergine silk, rings on every finger. She holds up three fingers.",
  },
  // The feet: asked for so by the owner, 2026-12-23.
  junho: {
    name: "Jun-ho Baek", was: "circus catcher, never missed a throw", from: "anywhere",
    look: "Four hands: his feet are the second pair.",
    pic: "Jun-ho Baek, a catcher in a circus who never missed a throw, a lean, patient, good-looking Korean man of thirty-eight with a crooked nose. The one change: his feet, which are hands. Bare below cropped trousers, long, supple and strong, with long toes and a thumb, as clever as any hand, one of them held out open to us with chalk on the palm, two plain rings on its toes. An old, close-fitting circus jacket in dark red and cream, darned at the shoulder. He sits in the air with his knees drawn up, quite at ease.",
  },
  wiebke: {
    name: "Wiebke Harms", was: "butcher, split every wreck in two", from: "anywhere",
    look: "The nail of one forefinger is a boning knife, as long as her forearm.",
    pic: "Wiebke Harms, a butcher who splits wrecks, a tall, rosy, strong woman of forty-four with thick blonde plaits pinned round her head and a level look. The one change: the nail of her right forefinger is a boning knife, and it is as long as her whole forearm: one straight, slim blade of clear, honey-coloured horn, two fingers wide where it leaves the finger, tapering to a point, honed to an edge one can see, the sun shining right through it so that it glows amber along its whole length. She holds that hand up in front of her breast and the blade lies slantwise across her dark clothes from one side of her body to the other, wholly visible, its flat towards us, as calmly as one shows a good tool. Every other nail is short and scrubbed. Dark ox-blood clothes, and over them a plain heavy white cloth wrapped once round the hips.",
  },
  norm: {
    name: "Little Norm", was: "shoved ships about in dry dock", from: "anywhere",
    look: "A terrato, and the largest there is.",
    pic: "Little Norm, who shoves ships about in dry dock, in the shower after his shift: a terrato, a pusher, short, square, all shoulder, a dark, bearded human face set deep between them, eyes shut, smiling, built for heavy work in hard vacuum: hide like a tyre with tread where it grips, one mouth, eyes where a load can come from under lids that shut airtight, fins that give off heat, nothing for show; red brown. Foam and beads of water hang about him, as they do without a down. With the tip of one immense tentacle he holds, very carefully, a dainty pink bottle of hair care with a flower on it, and has a small white crown of foam.",
  },
} as const satisfies Record<string, Person>

/** Two who never come aboard, for their pictures. */
export const VOICES = {
  provost: {
    name: "The Provost", was: "commands the siege",
    pic: "Not human and never was: the Provost, of the Lishanist Court, the last one aboard a vast ship built for nine hundred. One very long, slow, ribbon-like body of silver-grey translucent tissue, thirty metres of it, as thin as a curtain and finely pleated, lying in wide exhausted folds one over the other, frost along one side of every pleat and along the other a dull orange inner heat that he plainly suffers from; towards one end, where the pleats draw together, one smooth blunt fold with one single dark vertical seam. No face, no eyes. Upright, spent, dignified.",
  },
  adeyemi: {
    name: "Mrs. Adeyemi", was: "Berthing, Viviston",
    pic: "Mrs. Adeyemi, who talks to every ship in port at once: she is small, hardly more than a metre high, a compact upright body of deep-brown skin that goes over everywhere, at the crown, the shoulders and the fingertips, into fine, rose-brown, coral-like branches, which spread out into a fan eight metres wide, far larger than she is; every last twig ends in a small ear or a small pair of lips, some of them speaking. In the middle of it all, low down, the dark, dry, kind face of a woman of sixty-six, looking up, and up. A thin worn grey working film, one flat black slate held in two small hands.",
  },
} as const

export type PersonId = keyof typeof PEOPLE

// Thirty people who can come aboard. `habit` is for whoever gives them a rule, `face` is the body each of them chose, for
// whoever paints it; the player never reads either. Four of them (Keep Dry, the Sixtieth, Low Fever, Fourth Gate) were born
// among the others and asked for a human body.
// `great` are the five who come only from a boss or a signal. `aboard` is never more than 14 words.

export type Person = {
  readonly name: string
  readonly was: string
  readonly from: "hard" | "boss" | "signal" | "anywhere"
  readonly great?: true
  readonly habit: string
  readonly aboard: string
  readonly leaves: string
  readonly onHer: string
  readonly face: string
}

export const PEOPLE = {
  // Locked up in the nine hard ships.
  tam: {
    name: "Tam Ferrier", was: "kept the dock breakers charged", from: "hard",
    habit: "Counts to three under her breath, and then discharges.",
    aboard: "Don't shake hands. No, really. Don't shake hands.",
    leaves: "She said goodbye from across the room. We appreciated that.",
    onHer: "A stack of grey plates behind the racks. It hums before it goes.",
    face: "Tam Ferrier, a stocky young woman of twenty-six with a freckled, wind-burned, friendly face, short ginger hair and a gap between her front teeth. From the collarbones down she had herself built for one purpose: her torso is a tall, thick stack of broad, smooth, grey-violet living plates, like the organ of an electric ray made person-sized, some forty of them, each edged with a pale line, bulging outward like a barrel; faint blue-white light runs between the lowest plates. Her two arms are ordinary and freckled and she holds them well away from her own body. Two sturdy legs, bare rubbery feet with thick insulating soles. A worn leather tool belt is slung round the plates.",
  },
  pim: {
    name: "Pim de Graaf", was: "threw rocks at the siege", from: "hard",
    habit: "Throws whatever is nearest. Can't hold on to a thing for long.",
    aboard: "He threw a bolt at us. Then he asked if he could come.",
    leaves: "He'd like his bolt back.",
    onHer: "A long whip of an arm that never quite stops swinging.",
    face: "Pim de Graaf, a wiry, sunburnt boy's face of seventeen with badly self-cut fair hair and a chipped front tooth, looking slightly past us at something he could hit. His whole body is built round one throw: a slight, narrow trunk in a faded T-shirt, short springy legs folded under him, a small ordinary left arm, and a right arm nearly five metres long with four elbows, slim and ropy with muscle, coiled back behind him in a big loose spiral like a whip about to be cracked, with a small rock held in its ordinary hand.",
  },
  ulla: {
    name: "Ulla Brandt", was: "was a mooring point, eleven years", from: "hard",
    habit: "Never lets go of anything first.",
    aboard: "She shook our hand at four o'clock. It's gone six.",
    leaves: "She had hold of the airlock for two days.",
    onHer: "A fist of bone round the main spine, shut.",
    face: "Ulla Brandt, a square, calm woman's face of fifty with a broken nose, grey plait and pale eyes, set low between enormous shoulders. She has no legs; her whole body narrows down into one single gigantic hand, as tall as she is, of ivory bone, grey tendon and thick calloused skin, its five heavy fingers closed for good round a broken-off steel girder. Her two upper arms are folded comfortably across a dark blue knitted jumper.",
  },
  keepDry: {
    name: "Keep Dry", was: "a Poured, who asked to be made again", from: "hard",
    habit: "Carries twice what anybody else can and puts it down very gently.",
    aboard: "He got his name off a container. We haven't told him.",
    leaves: "He carried his own bag. We'd never seen him carry only one.",
    onHer: "A second pair of shoulders under the racks.",
    face: "Keep Dry, who was born one of the others and asked for a human body, and could not choose. A very young, very ordinary, slightly worried round face with neatly parted brown hair, plainly brand new, on a body nearly four metres high and almost as wide: four long column-thick arms and four short column-thick legs, all exactly alike, skin black-brown and glossy like cooled lava, with frozen flow lines and a dull red warmth deep in a few pores along the back. He holds two steel shipping containers stacked on one pair of palms, very gently. KEEP DRY is written across his chest in wobbly white paint.",
  },
  sixtieth: {
    name: "The Sixtieth", was: "a Drawn, sixtieth in her line", from: "hard",
    habit: "Is the first of her line to let go of anything. For a moment nobody knows what to do.",
    aboard: "I let go. Nobody in my line has ever let go.",
    leaves: "She tied herself to the airlock, and then she untied it.",
    onHer: "A thin dark line down her side with nothing at the other end.",
    face: "The Sixtieth, who was born one of the others, a knot in a line, and asked for a human face. A narrow, pale, grave young woman's face with very large dark eyes and no hair, new and unlined, and below it no solid body at all: a tall slender figure loosely wound from kilometres of thin dark wet-looking line, in the shape of a standing person as somebody would knot one from memory, open and see-through, with a small amber warmth glowing where a heart would be and six long fingers of line on each hand. One single loose end trails from her heel, and she is looking at it.",
  },
  lunt: {
    name: "Miss Lunt", was: "listened to other people's ships", from: "hard",
    habit: "Hears what a ship means to do a turn before it does it.",
    aboard: "They're talking about you. Do you want to know, or not?",
    leaves: "She'd packed before we'd decided.",
    onHer: "A thin dish, always turned towards whoever is speaking.",
    face: "Miss Lunt, a listener. A narrow, dry, attentive face of seventy with thin lips, white hair pinned up tightly and a pearl earring, set small in the exact middle of a great shallow dish of living membrane four metres across, thin as an ear held against the light, pink-gold and finely veined where the sun comes through it, stretched between long fine curved cartilage rays like the fin of a flying fish. From its rim hundreds of fine white whiskers stand out in every direction. Below the dish a slender, very upright body in a neat grey wool dress buttoned to the chin, two folded thin hands, and three thin bird-light legs.",
  },
  bashir: {
    name: "Bashir Noor", was: "carried light into dark quarters", from: "hard",
    habit: "Keeps count of the lights. Works harder the fewer there are.",
    aboard: "There were forty lit when I left. How many is it now?",
    leaves: "He went to the darkest quarter. He'll be needed there.",
    onHer: "Five long fingers near the front that glow in the evenings.",
    face: "Bashir Noor, a thin man's face of forty-five, deep brown skin, trimmed grey-black beard, tired kind eyes. From the ribs down his body is one long, tall, translucent column of living tissue like a deep-sea siphonophore, ten metres of clear bells and hanging threads in rows, and inside every bell a soft steady warm golden light of his own making; some of the bells near the bottom have gone dark. He wears an old grey municipal jacket, open, and holds his two glowing hands cupped in front of him.",
  },
  colin: {
    name: "Colin", was: "a cook, who got tired of cooking", from: "hard",
    habit: "Slow. There's a little more of him every day, and most where the sun is.",
    aboard: "That's Colin. He only needs the sun on him. He's no trouble.",
    leaves: "We rolled him up, very carefully, with the green side in.",
    onHer: "Green down the sunny side. There's more of it every day.",
    face: "Colin, who wanted never to have to cook again. A mild, long, slightly embarrassed man's face of about forty with a soft beard and kind tired eyes, near the top of a body that is one single broad sheet of living green tissue, three metres wide and four metres tall, thick as a hand, hanging and gently folded like a heavy leaf or a manta's wing, bright green and glowing where the sunlight passes through it, with a branching network of darker veins and a soft mossy fringe along the lower hem. Two long thin ordinary arms come out of the upper edge, sleeves of an old brown knitted jumper pulled over them, one hand raised in a small wave.",
  },
  esperanza: {
    name: "Esperanza Quiroga", was: "delivers people, four hundred so far", from: "hard",
    habit: "Whatever's growing comes on faster with her about. Sometimes it's twins.",
    aboard: "You're further along than you think.",
    leaves: "She washed her hands, and as many of ours as she could reach.",
    onHer: "Soft buds down the left side. We haven't asked what they'll be.",
    face: "Esperanza Quiroga, a short strong woman's face of fifty-eight, brown skin, black hair in a net, looking us over as a midwife would. She has two ordinary legs in rubber boots, two strong bare forearms, and below them six more pairs of arms down both sides of a long, sturdy, upright trunk, each pair smaller and finer than the one above, the last pair no larger than a newborn child's; all of the hands are very clean, and most are folded. A plain green surgical apron covers her front.",
  },

  // The great ones.
  bernadette: {
    name: "Bernadette Sloan", was: "lifts, Viviston docks, licensed", from: "boss", great: true,
    habit: "One lift, of anything, however heavy. Then she has her break.",
    aboard: "They had me down as equipment.",
    leaves: "There's work going on the east dock, she says.",
    onHer: "Four great arms folded along her back.",
    face: "Bernadette Sloan, a load-handler who is twenty metres tall and works outside in the vacuum. A small, round, freckled, cheerful woman's face of fifty with reading glasses pushed up into grey curls, sitting on the front of an immense body that is mostly shoulders: four enormous arms, each thick as a tree, with grey seal-like vacuum hide, pale scars and broad padded hands of six fingers; no legs at all but a long, strong, muscular tail that ends in two more gripping hands. In one of her hands she holds a full-size steel shipping container, as easily as one holds a shoebox, which shows how large she is. A tiny orange work vest has been sewn together out of tarpaulins to fit her.",
  },
  obuya: {
    name: "Dr. Henrike Obuya", was: "grew us, years ago", from: "boss", great: true,
    habit: "Looks at a thing that's finished and finds something to improve.",
    aboard: "I did your spine. I'd do it differently now.",
    leaves: "Stand up straight. No. All of you.",
    onHer: "The long seam down her back, opened and sewn again in small neat stitches.",
    face: "Dr. Henrike Obuya, a stooped woman's face of seventy, very dark skin, close white hair, half-moon glasses, a critical look. Her body is her own notebook: a tall, spare frame on which every part is a different trial, each neatly labelled in small white handwriting on the skin: one leg of bare ivory bone lattice, one of sleek seal-grey muscle, one arm feathered with fine cartilage, one young and smooth, a window of clear skin over a beautifully arranged set of working organs, a long second spine that arches out behind her like the handle of a jug and ends in a delicate three-fingered hand holding a pencil. A cardigan, buttoned one hole out.",
  },
  usher: {
    name: "Low Fever", was: "a Still, once very cold and very high", from: "signal", great: true,
    habit: "Gives a thing up at once, and has it back before anybody has missed it.",
    aboard: "I'd like to be warm, please. I was told one only had to ask.",
    leaves: "He left the heating on for us.",
    onHer: "A row of thin black vanes, folded, warm to the touch.",
    face: "Low Fever, who was born one of the others, the people who fear warmth, and asked for a human body. A long, mild, elderly face with flushed pink cheeks, plainly enjoying the heat, silver hair, eyes half closed. Below the neck a very tall, very narrow upright figure made of some forty paper-thin velvet-black vanes standing close together like the pages of a half-open book, a hair-thin orange glow along their edges, melting frost dripping from the lowest; two long thin human hands, pink with warmth, hold a thick red blanket round all of it.",
  },
  wilf: {
    name: "Wilf Okafor", was: "one of us, before", from: "signal", great: true,
    habit: "Comes back. So does whatever he's carrying.",
    aboard: "I went home. It was very quiet.",
    leaves: "He says he'll give it another go. We've kept his place.",
    onHer: "His old place, amidships. It had healed over. It's opened again.",
    face: "Wilf Okafor, a stocky man's face of fifty-odd, brown skin, bald, in a good new coat. The right half of him is an ordinary seated man with one hand on his knee; the left half was never quite finished being one person again: it opens smoothly into a wide fan of rose-grey ship's tissue, tendon, fine branching vessels and pale rib, as tall as he is, like the torn edge of something far larger, healed and clean, ending in soft searching threads. He looks as if he is pleased with the knee.",
  },
  maud: {
    name: "Maud", was: "somebody's sister, we think", from: "signal", great: true,
    habit: "Can't see a hand idle. Gives it something to do.",
    aboard: "One of you still has my left arm.",
    leaves: "She took an arm. It wasn't hers.",
    onHer: "Three arms that don't match, keeping busy.",
    face: "Maud, a rangy woman's face of sixty, weathered olive skin, headscarf. Her body has plainly been put together over many years out of what other people had to spare: seven arms of seven different people, ages, sizes and colours, one hairy and tattooed, one a child's, one grey and seal-skinned with six fingers, one as thick as a tree, each attached with a neat old scar round a broad patchwork trunk in a worn anorak; three legs, no two alike. All the hands are busy: one mends another's cuff, one points at us.",
  },

  // In escape pods and at docks.
  doreen: {
    name: "Doreen Akintola", was: "purser on the moon run", from: "anywhere",
    habit: "Counts everything twice. Can't bear a container going that nobody wrote down.",
    aboard: "Don't tell me how many. I'll count.",
    leaves: "It's all in the blue book. The red one's private.",
    onHer: "A row of small dark fingertips along the racks, one for each container.",
    face: "Doreen Akintola, a broad woman's face of sixty, dark skin, cropped grey hair, one pair of glasses on her nose and another pushed up on her head. From the waist up a solid, comfortable woman in a cardigan under an old uniform jacket; her two forearms each divide again and again like the branches of a tree into some three hundred fine fingers, each ending in a tiny soft fingertip, spread out wide to both sides, all of them counting. She sits on a wide soft base of folded skin like the foot of a sea snail.",
  },
  szabo: {
    name: "Ferenc Szabo", was: "cooked for two hundred", from: "anywhere",
    habit: "Makes a little go round. There's always a second helping.",
    aboard: "Hands up who hasn't eaten. One hand each.",
    leaves: "There's soup for a week. After that it's up to us.",
    onHer: "A second stomach, low down. It's always warm there.",
    face: "Ferenc Szabo, a small round pink man's face of fifty-five with a black moustache. His body is one huge, warm, nearly spherical stomach three metres across, of thick translucent amber-pink skin with fine veins, held up on six short sturdy legs with bare feet; through the skin one sees dark lumps of torn hull metal and ore slowly dissolving in a golden glow. Two short strong arms with rolled-up white sleeves, a clean white apron tied round as much of it as it will reach.",
  },
  petty: {
    name: "Graham Petty", was: "assessed damage for insurers", from: "anywhere",
    habit: "Counts every wound. Each one's worth something later.",
    aboard: "I'll need to see where it hurts. Then I'll need it in writing.",
    leaves: "He says we were never covered for any of this.",
    onHer: "A small number beside every scar.",
    face: "Graham Petty, a pale man's face of forty with thinning ginger hair and no eyebrows, who has the look of being shouted at on doorsteps. He is flat: a tall, extremely thin man in a short-sleeved shirt and tie whose whole body, seen half from the side, is no thicker than a hand, so that he can get into cracks, with long flat many-jointed fingers like feelers and rows of small clear lenses of living tissue set along his forearms and shins, each with a neat number beside it on the skin.",
  },
  luis: {
    name: "Luis Marte", was: "lost wrestling matches professionally", from: "anywhere",
    habit: "Good at being thrown. Gets up better than he went down.",
    aboard: "I've lost six hundred fights. I'm very good at it.",
    leaves: "He let the hatch hit him on the way out. For us.",
    onHer: "Thick grey callus all along her underside.",
    face: "Luis Marte, a heavy man's gentle smiling face of forty-eight, light brown skin, cauliflower ears, a gold front tooth. He is almost as wide as he is tall and rests on the knuckles of two huge arms: his shoulders, back and forearms are one enormous soft-edged cushion of thick, tough, warm brown skin and muscle, like the forehead of a bull seal, half a metre deep, covered with old smooth dents, scars and calluses from thousands of blows, some of the dents still slowly filling out; two short bowed legs, a faded sequinned cape gone at the edges over one shoulder.",
  },
  agnieszka: {
    name: "Agnieszka Dudek", was: "night nurse, burns ward", from: "anywhere",
    habit: "Goes round last thing and sits with whichever wound's the worst.",
    aboard: "Which one's bleeding? Which one's bleeding most?",
    leaves: "She did her round before she went.",
    onHer: "Two small hands on one long wrist. They fold when there's nothing to do.",
    face: "Agnieszka Dudek, a spare woman's face of thirty-five, white skin, shadows under her eyes, fair hair pinned flat, a watch pinned upside down on her chest. Below the collar of a plain white nurse's tunic her body is long, low and soft-footed: a slim, supple, four-metre trunk covered in short pale-grey down, carried on eight quiet, slender human arms that stand on their padded palms, raised in front so that her face is at the height of ours, with one more pair of small immaculate hands folded in front.",
  },
  abernathys: {
    name: "The Abernathys", was: "a family of six, once", from: "anywhere",
    habit: "There are about forty of them now. Each one fetches something small.",
    aboard: "Some of them are outside. Some of them are still arriving.",
    leaves: "They all went at once, except one. Then that one went.",
    onHer: "Small finned things along every rib. They turn their heads together.",
    face: "The Abernathys, one family of six who are now some forty small bodies: a loose, turning shoal of smooth, soft, pale brown-pink swimmers of the vacuum, each no longer than a forearm, shaped like young seals or flying fish, with two broad translucent fins of thin skin that catch the sun and one tiny pair of human hands, and each with one of six ordinary human family faces the size of a plum: a tired father's with a moustache, a mother's, a grandmother's with glasses, two teenagers', a small girl's with a ribbon. All forty look at us at the same moment. No insects.",
  },
  nasrin: {
    name: "Nasrin Vahidi", was: "collected debts for banks", from: "anywhere",
    habit: "What's taken from us comes back, and a bit over.",
    aboard: "Who owes you? Start with the small ones.",
    leaves: "She says we're straight. We'd been worried about that.",
    onHer: "A thin arm folded flat that opens when somebody takes something.",
    face: "Nasrin Vahidi, a slight, neat woman's face of forty-four, olive skin, dark bob with one white streak, a patient smile. She stands in a well-cut grey suit, and out of the back of the jacket come two pairs of very long, slim, boneless arms of smooth olive skin, nine metres each, carried rolled up in neat flat spirals like fire hoses, ending in narrow human hands held palm up. One of them has unrolled and is already reaching a long way past the edge of her own shadow towards us.",
  },
  ngaire: {
    name: "Ngaire Tautari", was: "mended cargo nets, forty years", from: "anywhere",
    habit: "Ties things together, so one hand can hold two.",
    aboard: "Hold this end.",
    leaves: "She tied off what she was doing. We don't dare undo it.",
    onHer: "Netting between the ribs, with knots in it the size of doors.",
    face: "Ngaire Tautari, a net maker. A broad, handsome, weathered Maori woman's face of sixty-two with long grey hair and a moko kauae on her chin, calm and amused. From the shoulders down she is some sixty long, strong, slender brown arms and tendrils instead of a trunk and legs, plaited together into one thick braid where a waist would be and opening out again below like the roots of a great tree, each ending in a small, deft, ordinary human hand with one joint too many in every finger. Several of the hands are knotting a dark line between them without her looking.",
  },
  lucian: {
    name: "Lucian Abbey", was: "painted names on hulls", from: "anywhere",
    habit: "Paints a thing as something else, and for a while it is.",
    aboard: "You're spelled wrong. Did you know you were spelled wrong?",
    leaves: "He's signed us. It's quite small.",
    onHer: "Her name in fresh white, with all three O's.",
    face: "Lucian Abbey, a lanky man's face of thirty, very dark skin, one eye shut to check a straight line. His long thin body is one continuous picture: skin like a cuttlefish's, on which sharp bright bands, letters, stripes and hazard patterns in white, vermilion and turquoise move and stand, half of them hull markings, half of them pure delight. He has four very long arms with fine brush-like tufts of bristle for fingertips, dripping white, and long narrow gripping feet.",
  },
  ifeoma: {
    name: "Great-Aunt Ifeoma", was: "retired, and staying retired", from: "anywhere",
    habit: "Sleeps through everything. Once, when it's very bad, she gets up.",
    aboard: "Wake me if it's serious.",
    leaves: "We carried her out between us. She didn't wake up.",
    onHer: "A shut eyelid, very large. We walk past it quietly.",
    face: "Great-Aunt Ifeoma, a very old, very large woman's sleeping face, black skin, magnificent orange headwrap, on a mountain of a body asleep: she was once a warship and never had it taken out. Great smooth folds of dark skin over folded ivory ram-plates, eight colossal scarred arms laid across each other like sleeping dogs, rows of closed, healed-over muzzles of muscle along her flanks, everything grown soft and round with age, a crocheted blanket spread over a small part of it. Two medals are pinned to the blanket at the back.",
  },
  fatoumata: {
    name: "Fatoumata Diallo", was: "moved things at night", from: "anywhere",
    habit: "There's always room for one more than the papers say.",
    aboard: "You've room for one more. Don't look behind the pump.",
    leaves: "She says there was never anything behind the pump.",
    onHer: "A bulge behind the pump.",
    face: "Fatoumata Diallo, a woman's bright innocent face of thirty-three, dark brown skin. She has opened her big quilted coat a little to show that it is not a coat: it is her own skin, thick, soft, folded and quilted, with some thirty deep pockets of living tissue in it in neat rows, most of them closed with a pursed lip of muscle and bulging with something square; slim arms come out of two of the pockets and draw it shut again. Bare feet, six of them, very quiet.",
  },
  warden: {
    name: "Fourth Gate", was: "a Poured, cast to stand in one place", from: "anywhere",
    habit: "Stands in front of one thing and can't be moved off it.",
    aboard: "Where do I stand? I'd like to be told where to stand.",
    leaves: "He asked who'd be standing there. We said we would.",
    onHer: "A round black shield over the middle rib. He has the place by heart.",
    face: "Fourth Gate, who was born one of the others, cast in one piece to stand in one place, and asked for a human face and for legs. A broad, serious, honest man's face of thirty with a very new haircut, set in the upper edge of a single round curved shield of black-brown volcanic glass three metres across, polished in one spot where he has leaned on a wall for nineteen years, dull red deep in its pores. Below it, new, pale, bare and a little unsteady, two ordinary human legs in grey shorts, on which he is standing very carefully.",
  },
  sunny: {
    name: "Sunny Ramaswamy", was: "bookmaker, barred from nine moons", from: "anywhere",
    habit: "Takes a bet on every fight, and pays out when it goes badly.",
    aboard: "I've got money on you. Not a lot.",
    leaves: "She paid everybody out. None of us could remember betting.",
    onHer: "A row of coloured spots that change. She says they mean something.",
    face: "Sunny Ramaswamy, a plump woman's face of fifty, brown skin, one eyebrow up. Round her head and shoulders stands a tall fan of thin, stiff, iridescent skin like a peacock spider's or a lizard's frill, covered with hundreds of small round coloured spots, red, green, yellow and white, arranged in columns that are plainly odds, some of them just changing. Below it a comfortable body in a checked jacket with four quick arms: one takes notes, one holds up three fingers, one receives, one pays.",
  },
  junho: {
    name: "Jun-ho Baek", was: "catcher in a circus, dropped nobody", from: "anywhere",
    habit: "Catches. If it's in the air, whoever threw it, it's his.",
    aboard: "Somebody jump off something. I want to get my eye in.",
    leaves: "We threw him his bag. Obviously he caught it.",
    onHer: "One long arm, hanging, with the hand open.",
    face: "Jun-ho Baek, a lean man's patient face of thirty-eight, black hair standing away from his head, seen upside down. His body is radial like a brittle star's: his head and a small compact chest in the middle in plain grey, and round it nine long, slim, extremely strong arms standing out in all directions like the spokes of a wheel, wrists as thick as ankles, chalk on all nine open hands, ready to catch whatever comes from wherever.",
  },
  wiebke: {
    name: "Wiebke Harms", was: "butcher, like her mother", from: "anywhere",
    habit: "Gets one more cut out of anything.",
    aboard: "Show me what you've been throwing away.",
    leaves: "She left us the knives. She took the good one.",
    onHer: "A blade of bone that folds away into its own groove.",
    face: "Wiebke Harms, a raw-boned woman's face of forty-two, white skin, cropped fair hair, a considering look. Tall, with a clean striped apron; each of her red, strong hands has nine long fingers, and every finger ends in a slim, curved, translucent ivory edge of its own shape for its own cut, like a surgeon's set of instruments grown from bone, half of them folded back flat into smooth grooves along the forearms; her legs are long, back-bent and springy like a runner's.",
  },
  norm: {
    name: "Little Norm", was: "pushes ships, by choice", from: "anywhere",
    habit: "Shoves. Nothing's too big if he can get round behind it.",
    aboard: "I'm only small but I can shove.",
    leaves: "He did a lap round us on the way out.",
    onHer: "A blunt nose of muscle, grown in at the back. He pushes when he's happy.",
    face: "Little Norm, who pushes ships for a living and chose this. A round, delighted, red-cheeked man's face of forty with a gingery moustache, at the front of one single blunt twelve-metre muscle: a barrel-shaped body with thick rust-red vacuum hide, scarred and polished in front from pushing, broad calloused bumper ridges like the forehead of a sperm whale round his face, four short strong steering fins of skin and cartilage, and at the far end three puckered muscular jet openings with frost round them. A small knitted scarf is tied round what may be his neck.",
  },
} as const satisfies Record<string, Person>

/** Two who never come aboard, for their pictures. */
export const VOICES = {
  provost: {
    name: "The Provost", was: "commands the siege",
    face: "The Provost, one of the others, not human: the last one aboard a vast dark ship. A very long, slow, ribbon-like body of silver-grey translucent tissue, thirty metres of it, thin as a curtain and finely pleated, flowing out of one narrow black slit and into the next, frost along one side and along the other a dull orange inner heat he plainly suffers from; toward the front end, where the pleats draw together, a smooth blunt fold with one single dark vertical seam. Exhausted, upright, dignified.",
  },
  adeyemi: {
    name: "Mrs. Adeyemi", was: "Berthing, Viviston",
    face: "Mrs. Adeyemi, a very small woman's face of sixty-six, dark brown skin, grey braids pinned up, looking up, and up. Two cardigans, fingerless gloves, a slate under one arm; and behind her, grown from her own back and shoulders and spreading out like a great fan coral six metres wide, hundreds of fine rose-brown branches, each ending in a small ear or a small pair of lips, for she talks to every ship in the port at once.",
  },
} as const

export type PersonId = keyof typeof PEOPLE

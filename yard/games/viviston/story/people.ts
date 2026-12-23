// Thirty people who can come aboard. `habit` is for whoever gives them a rule, and the wiki shows it. `face` is the body each of
// them chose, for whoever paints it; the player never reads that. Keep Dry was born a Melk, the Sixtieth a Bitaxi, Low Fever and
// Fourth Gate at the Lishanist Court; they asked for a human body.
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
    face: "Tam Ferrier, a living accumulator, eight metres long: some two hundred broad, thin, translucent slate-grey plates of living tissue, each as wide as a table, standing close one behind the other like the pages of a book, all threaded on one thick, pale, gently curved cord of nerve; between the farthest plates creeps a fine, sharp, blue-white light. The plate nearest to us is smaller and thick like the ball of a thumb, and in the middle of it, flush with it, is the freckled, wind-burned, friendly face of a woman of twenty-six with a gap between her front teeth. Just behind it two slim arms come from the cord, held carefully wide apart from each other, in long, scorched, thick grey insulating sleeves.",
  },
  pim: {
    name: "Pim de Graaf", was: "threw rocks at the siege", from: "hard",
    habit: "Throws whatever is nearest. Can't hold on to a thing for long.",
    aboard: "He threw a bolt at us. Then he asked if he could come.",
    leaves: "He'd like his bolt back.",
    onHer: "A long whip of an arm that never quite stops swinging.",
    face: "Pim de Graaf, who throws: he is one arm. Eleven metres of slim, ropy, sunburnt arm with seven elbows, wound back in one big loose spiral like a spring about to be let go, and at its end one large long-fingered human hand closed round a lump of raw iron ore. At the other end, where a shoulder would be, only a round knot of muscle as large as a barrel, with three short gripping hands, and in the middle of that knot the sharp, chipped-toothed face of a boy of seventeen, looking past us at something he could hit. A worn grey tether harness round the knot.",
  },
  ulla: {
    name: "Ulla Brandt", was: "was a mooring point, eleven years", from: "hard",
    habit: "Never lets go of anything first.",
    aboard: "Tie up to me, if you like. I'm not going anywhere.",
    leaves: "She'd taken root by the airlock. It took us two days.",
    onHer: "A fist of bone round the main spine, shut.",
    face: "Ulla Brandt, who was a mooring point for eleven years: one single colossal closed hand, six metres high, of ivory bone, grey tendon and thick calloused skin, its fingers shut for good round a broken-off steel girder. Its wrist ends in a broad root of pale bone like a tree stump torn out of a wall, with a few lumps of grey concrete still held in it. Deep between the two great tendons on the back of the hand is the square, calm, broken-nosed face of a woman of fifty with pale eyes.",
  },
  keepDry: {
    name: "Keep Dry", was: "a Melk, who came for a container and stayed", from: "hard",
    habit: "Carries twice what anybody else can and puts it down very gently.",
    aboard: "He got his name off it. KEEP DRY, it says. We haven't told him.",
    leaves: "He carried his own bag. We'd never seen him carry only one.",
    onHer: "A second pair of shoulders under the racks.",
    face: "Keep Dry, who was born a Melk, and asked for a human body, and did not know how many of anything one has. A broad, low, heavy body like a thick slab, of glossy black-brown skin like cooled lava with frozen flow lines and a dull red warmth deep in a few pores, and eight limbs as thick as columns, all exactly alike, each ending in the same broad, new, pale human palm. On four of them, held up very gently, rest two dented freight containers. In the front edge of the slab, a little too low, brand new, is the round, smooth, slightly worried face of a young man. KEEP DRY is stencilled beside it in worn white paint.",
  },
  sixtieth: {
    name: "The Sixtieth", was: "a Bitaxi, sixtieth of her line on one keel", from: "hard",
    habit: "Is the first on her keel to let go of anything. For a moment nobody knows what to do.",
    aboard: "I let go. Nobody on our keel has ever let go.",
    leaves: "She tied herself to the airlock, and then she untied it.",
    onHer: "A thin dark line down her side with nothing at the other end.",
    face: "The Sixtieth, who was born a Bitaxi, and asked only for a human face. A loose, open, see-through globe four metres wide, wound from kilometres of thin, dark, wet-looking line, in many layers, with a small amber warmth in its middle; and held in the front of it, like a stone in a net, the narrow, pale, grave, hairless face of a young woman with very large dark eyes, new and unlined. In one place the lines come together into six long, careful fingers. One single loose end drifts away, and she is looking at it.",
  },
  lunt: {
    name: "Miss Lunt", was: "listened to other people's ships", from: "hard",
    habit: "Hears what a ship means to do a turn before it does it.",
    aboard: "They're talking about you. Do you want to know, or not?",
    leaves: "She'd packed before we'd decided.",
    onHer: "A thin dish, always turned towards whoever is speaking.",
    face: "Miss Lunt, a listener: one enormous, thin, slightly dished disc of rose-coloured membrane, twelve metres across, seen half from the side, stretched by a hundred fine pale ribs of cartilage, its branching veins lit from behind by the sun, its rim trembling and edged with fine white down. In the exact middle, a little sunk, where all the ribs run together, very small in all that, is the narrow, severe, attentive face of a woman of seventy with close-cropped white hair. Behind the disc one long, slim, grey stalk of muscle turns it, and ends in three quiet hands that hold on to a thin tether.",
  },
  bashir: {
    name: "Bashir Noor", was: "carried light into dark quarters", from: "hard",
    habit: "Keeps count of the lights. Works harder the fewer there are.",
    aboard: "There were forty lit when I left. How many is it now?",
    leaves: "He went to the darkest quarter. He'll be needed there.",
    onHer: "Five long fingers near the front that glow in the evenings.",
    face: "Bashir Noor, who carries light into dark places: one long, tall, transparent column, fourteen metres of clear bells of living tissue threaded one below the other on a fine stem, with trailing threads, and in every bell a soft, steady, warm golden light of his own making; a few of the lowest have gone dark. In the uppermost and largest bell, seen through its clear wall and lit from inside, is the thin, deep-brown face of a man of forty-five with a trimmed grey-black beard and tired, kind eyes. Two slim glowing hands hang below it, cupped.",
  },
  colin: {
    name: "Colin", was: "a cook, who got tired of cooking", from: "hard",
    habit: "Slow. There's a little more of him every day, and most where the sun is.",
    aboard: "That's Colin. He only needs the sun on him. He's no trouble.",
    leaves: "We rolled him up, very carefully, with the green side in.",
    onHer: "Green down the sunny side. There's more of it every day.",
    face: "Colin, who lives on sunlight: one single living leaf, nine metres long, thick, velvety, deep green, curved towards the sun like a sail, with raised veins as thick as arms, a red pulse shimmering through the largest, old tears that have healed, and frost along the edge. Where its great veins run together, flush with the green, is the face of a man of forty with a short beard, eyes half closed, entirely content, his skin going over into green at the temples. The midrib runs out at the far end into one single long tendril with an open human hand.",
  },
  esperanza: {
    name: "Esperanza Quiroga", was: "delivers people, four hundred so far", from: "hard",
    habit: "Whatever's growing comes on faster with her about. Sometimes it's twins.",
    aboard: "You're further along than you think.",
    leaves: "She washed all forty hands, and as many of ours as she could reach.",
    onHer: "Soft buds down the left side. We haven't asked what they'll be.",
    face: "Esperanza Quiroga, who delivers people: a body like a great cradle or an open rib-cage, five metres long, one strong arched back of warm brown skin and muscle, and from both sides of it two rows of arms curve inwards round an empty, warm, sheltered space, forty of them, the first pair as large as doors, each pair smaller and finer than the one before, the last no larger than a newborn child's; all hands very clean, open, waiting, in thin blue-grey surgical film up to the elbow. At the top of the arch, looking us over, the short, strong face of a woman of fifty-eight with black hair cut close.",
  },

  // The great ones.
  bernadette: {
    name: "Bernadette Sloan", was: "lifts, Viviston docks, licensed", from: "boss", great: true,
    habit: "One lift, of anything, however heavy. Then she has her break.",
    aboard: "They had me down as equipment.",
    leaves: "There's work going on the east dock, she says.",
    onHer: "Four great arms folded along her back.",
    face: "Bernadette Sloan, a load-handler who is twenty metres tall and works outside in the vacuum. A small, round, freckled, cheerful woman's face of fifty with cropped grey curls, sitting on the front of an immense body that is mostly shoulders: four enormous arms, each thick as a tree, with grey seal-like vacuum hide, pale scars and broad padded hands of six fingers; no legs at all but a long, strong, muscular tail that ends in two more gripping hands. In one of her hands she holds a full-size steel shipping container, as easily as one holds a shoebox, which shows how large she is.",
  },
  obuya: {
    name: "Dr. Henrike Obuya", was: "grew us, years ago", from: "boss", great: true,
    habit: "Looks at a thing that's finished and finds something to improve.",
    aboard: "I did your spine. I'd do it differently now.",
    leaves: "Stand up straight. No. All of you.",
    onHer: "The long seam down her back, opened and sewn again in small neat stitches.",
    face: "Dr. Henrike Obuya, who grew ships, and whose body is her own notebook: an upright, open lattice of living ivory bone, five metres high and three wide, a hand's length deep, grown in one piece and quite regular, with thirty square compartments in it, and in every compartment one trial piece, each different and each alive: a sleek pad of seal-grey muscle, a small fan of cartilage, a window of clear skin over a beautifully arranged small set of organs, a hand with three fingers, a hand with nine, a patch of new young skin stretched like a drum, a coil of pale nerve; beside each a few tiny white handwritten marks on the bone. In one compartment near the middle, filling it, the stern, very dark face of a woman of seventy with close white hair and one clear lens grown over her left eye, reading. From the side of the lattice reach two thin, very steady, very dark old human arms with fine three-fingered hands, sewing at one of the compartments with a white thread. It stands on nothing, it hangs a little aslant.",
  },
  usher: {
    name: "Low Fever", was: "very high at the Lishanist Court, once", from: "signal", great: true,
    habit: "Gives a thing up at once, and has it back before anybody has missed it.",
    aboard: "I'd like to be warm, please. I was told one only had to ask.",
    leaves: "He left the heating on for us.",
    onHer: "A row of thin black vanes, folded, warm to the touch.",
    face: "Low Fever, who was born high at the Lishanist Court, and asked for a body that may be warm. A tall, narrow stack, four metres high, of some forty paper-thin, velvet-black vanes folded close together, a hair-thin orange glow along their edges, melting frost on the lowest. In one gap between the vanes, like something kept between the pages of a book, the long, mild, elderly face of a man with flushed pink cheeks, eyes half closed, plainly enjoying the heat; lower down, out of another gap, one brand-new pink hand is held out into the sunlight. Round the lower half a crumpled heat blanket of thin silver foil.",
  },
  wilf: {
    name: "Wilf Okafor", was: "one of us, before", from: "signal", great: true,
    habit: "Comes back. So does whatever he's carrying.",
    aboard: "I went home. It was very quiet.",
    leaves: "He says he'll give it another go. We've kept his place.",
    onHer: "His old place, amidships. It had healed over. It's opened again.",
    face: "Wilf Okafor, who was once a part of a great living ship, and is again on the way to it: a broad curved piece of a ship's flank, four metres wide, mauve-grey hide outside, rose-coloured inside, with two pale ribs, fine branching vessels and soft searching threads all round its healed edge; and out of the inner side of it, like a figure not yet quite freed from the stone, comes the right half of a stocky, bald, brown-skinned man of fifty: his face, one shoulder, one arm, one bent knee, and the hand resting on that knee, with which he is very pleased.",
  },
  maud: {
    name: "Maud", was: "somebody's sister, we think", from: "signal", great: true,
    habit: "Can't see a hand idle. Gives it something to do.",
    aboard: "One of you still has my left arm.",
    leaves: "She took an arm. It wasn't hers.",
    onHer: "Three arms that don't match, keeping busy.",
    face: "Maud, who is put together out of what other people had to spare: one long, crooked chain of arms, twelve metres of it, eleven arms of eleven different people grown end to end, shoulder to wrist, of all ages, sizes and colours, one hairy and tattooed, one a child's, one grey and smooth with six fingers, one as thick as a tree, every join a neat old scar; all along it their free hands are busy, one mending the next one's skin. The first and largest arm ends in a great open palm, and in that palm is the weathered, olive-skinned face of a woman of sixty, looking at us as if we had something of hers.",
  },

  // In escape pods and at docks.
  doreen: {
    name: "Doreen Akintola", was: "purser on the moon run", from: "anywhere",
    habit: "Counts everything twice. Can't bear a container going that nobody wrote down.",
    aboard: "Don't tell me how many. I'll count.",
    leaves: "It's all in the blue book. The red one's private.",
    onHer: "A row of small dark fingertips along the racks, one for each container.",
    face: "Doreen Akintola, a purser, who counts: one short, thick, dark-brown trunk that divides, and divides again, like the branches of a lung, into some three thousand fine twigs, a crown eight metres wide, and every last twig ends in a tiny soft human fingertip, all of them just touching something that is not there. In the trunk, below the first fork, the broad, comfortable face of a woman of sixty with cropped grey hair, her lips moving, a clear lens grown over each eye. A row of small worn orange tags is tied round some of the branches.",
  },
  szabo: {
    name: "Ferenc Szabo", was: "cooked for two hundred", from: "anywhere",
    habit: "Makes a little go round. There's always a second helping.",
    aboard: "Hands up who hasn't eaten. One hand each.",
    leaves: "There's soup for a week. After that it's up to us.",
    onHer: "A second stomach, low down. It's always warm there.",
    face: "Ferenc Szabo, who cooked for two hundred: one huge, warm, nearly spherical stomach, five metres across, of thick translucent amber-pink living tissue with fine branching veins; through its wall one sees dark lumps of torn hull metal and ore slowly dissolving in a golden glow. Near the top it opens in a deep, folded ring of strong muscle, and six short powerful arms in grey heat sleeves stand round that opening; just below it, between two folds, is the small, round, shining face of a man of fifty-five with a black moustache, tasting.",
  },
  petty: {
    name: "Graham Petty", was: "assessed damage for insurers", from: "anywhere",
    habit: "Counts every wound. Each one's worth something later.",
    aboard: "I'll need to see where it hurts. Then I'll need it in writing.",
    leaves: "He says we were never covered for any of this.",
    onHer: "A small number beside every scar.",
    face: "Graham Petty, who assesses damage and has to get into every crack: he folds. One single sheet of pale, freckled, leathery human skin, four metres by three, nowhere thicker than a finger, with the sharp straight creases of a large map that has been folded to the size of a hand a thousand times, thin cartilage along the folds; half of it is spread open towards us, the other half is still folded in flat panels, one over the other. Over the open panels, in neat rows, some sixty small, round, clear lenses of living tissue set flush in the skin, each with a tiny number beside it. At each of the four corners one long, flat, pale human hand, two of them pulling the sheet open. In the middle panel, flat as the head on a coin and flush with the skin, the pale, patient face of a man of forty with no eyebrows and thin ginger hair. No fringe, no legs, no tail.",
  },
  luis: {
    name: "Luis Marte", was: "lost wrestling matches professionally", from: "anywhere",
    habit: "Good at being thrown. Gets up better than he went down.",
    aboard: "I've lost six hundred fights. I'm very good at it.",
    leaves: "He had us throw him out. He's keeping the dent.",
    onHer: "Thick grey callus all along her underside.",
    face: "Luis Marte, who takes the blows: one single massive, rounded boulder of a body, four metres high, of immensely thick, tough, light-brown callus and muscle, dented all over like beaten metal with thousands of old smooth dents and scars, a few of them quite new and still slowly filling out. Low down, deep in one soft protected fold, which two short, thick, careful hands hold open, is the heavy, gentle, smiling face of a man of forty-eight with cauliflower ears and one gold front tooth.",
  },
  agnieszka: {
    name: "Agnieszka Dudek", was: "night nurse, burns ward", from: "anywhere",
    habit: "Goes round last thing and closes round whichever wound's the worst.",
    aboard: "Which one's bleeding? Which one's bleeding most?",
    leaves: "She did her round before she went.",
    onHer: "A grey padded ring with small folded hands inside.",
    face: "Agnieszka Dudek, night nurse on the burns ward: a body made to close round a wound. One broad, closed, softly padded ring, three metres across, like a cuff for the arm of a giant, with no beginning and no end, covered on the outside in short, fine, pale-grey down; it hangs at a slant, so that we look into it. All round the inner side, in two even rows, thirty small, immaculate, pale human hands, their palms turned inward, half of them folded, half of them just opening. In the outer side of the ring, turned to us, let into the grey down and flush with it, the spare face of a woman of thirty-five with shadows under her eyes, wide awake. A thin line of warm light beats slowly under the skin beside her cheek and runs on round the ring.",
  },
  abernathys: {
    name: "The Abernathys", was: "a family of six, once", from: "anywhere",
    habit: "There are about forty of them now. Each one fetches something small.",
    aboard: "Some of them are outside. Some of them are still arriving.",
    leaves: "They all went at once, except one. Then that one went.",
    onHer: "Small four-handed people along every rib. They turn their faces together.",
    face: "The Abernathys, one family of six who are now some forty small bodies: a loose cloud of them tumbling in depth, a few near and large, most farther off and small, every one turned another way. Each body is a cross of four human hands, joined at the wrists, warm brown-pink, quite clean of anything else, no longer than a forearm from fingertip to fingertip; and in the middle, where the four wrists meet, a small, sober human face, looking out between them. They have no front and no back, no fins, no tail, no legs. The same six faces return again and again: a tired father, a mother, a grandmother, two half-grown children and a small girl. Some of the hands hold something small that they have fetched: a steel bolt, a coil of wire, a chip of rust-red container wall, a spoon. A narrow band of faded orange heat film round one wrist of each.",
  },
  nasrin: {
    name: "Nasrin Vahidi", was: "collected debts for banks", from: "anywhere",
    habit: "What's taken from us comes back, and a bit over.",
    aboard: "Who owes you? Start with the small ones.",
    leaves: "She says we're straight. We'd been worried about that.",
    onHer: "A thin arm folded flat that opens when somebody takes something.",
    face: "Nasrin Vahidi, who collected debts: she is all reach. In the middle one small, round, compact hub of olive skin and muscle, hardly larger than a human chest, and in it the neat, patient face of a woman of forty-four with one white streak in her cropped dark hair. Out of the hub come four boneless arms, twenty metres each, smooth, slim, the same olive skin; three of them are carried rolled up in perfectly flat, tight spirals like hoses, a narrow human hand in the centre of each. The fourth has unrolled in one long curve straight towards us, and its hand, palm up, is by far the largest thing in the picture.",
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
    face: "Lucian Abbey, who paints names on hulls: a body like one long brush. Ten metres of slim, supple, very dark trunk, bent in a free curve, its whole skin alive like a cuttlefish's with sharp bands, bars, arrows and hazard stripes in white, vermilion and turquoise that are just moving along it; at one end it opens into a great tuft of thousands of fine, soft living bristles, wet with white paint. A third of the way along, half of it under a white stripe, is the lanky face of a man of thirty with one eye shut to check a straight line, and beside it two long, thin arms with steady hands.",
  },
  ifeoma: {
    name: "Great-Aunt Ifeoma", was: "retired, and staying retired", from: "anywhere",
    habit: "Sleeps through everything. Once, when it's very bad, she gets up.",
    aboard: "Wake me if it's serious.",
    leaves: "We carried her out between us. She didn't wake up.",
    onHer: "A shut eyelid, very large. We walk past it quietly.",
    face: "Great-Aunt Ifeoma, who was a warship and never had it taken out: a sleeping hill of a body, fourteen metres long, great smooth folds of black-brown skin over old, blunted ivory ram plates, eight colossal, scarred human arms laid quietly across one another, along the flank a row of closed, healed-over muzzles of muscle, everything grown soft and round with age. In the deepest and softest fold, very small, the sleeping face of a very old woman, entirely at peace. A few worn orange tethers with soft loops keep her from drifting away.",
  },
  fatoumata: {
    name: "Fatoumata Diallo", was: "moved things at night", from: "anywhere",
    habit: "There's always room for one more than the papers say.",
    aboard: "You've room for one more. Don't look behind the pump.",
    leaves: "She says there was never anything behind the pump.",
    onHer: "A bulge behind the pump.",
    face: "Fatoumata Diallo, who moved things at night: a big, thick, soft body five metres long like a folded quilt, all of her own deep-brown skin, stitched by nature into some hundred deep pockets in neat rows, each closed with a pursed seam of muscle, and most of them bulging with something square. Out of two of them come slim arms that are just drawing a third one shut. Out of another pocket, between its two lips of skin, looks the bright, wide-awake, perfectly innocent face of a woman of thirty-three.",
  },
  warden: {
    name: "Fourth Gate", was: "the Court's fourth gate, for sixty years", from: "anywhere",
    habit: "Stands in front of one thing and can't be moved off it.",
    aboard: "Where do I stand? I'd like to be told where to stand.",
    leaves: "He asked who'd be standing there. We said we would.",
    onHer: "A round black disc over the middle rib. He has the place by heart.",
    face: "Fourth Gate, who was born to stand in one place, the fourth gate of the Lishanist Court, and asked for a human face and for hands. One single round, curved shield of black-brown volcanic glass, four metres across, with rippled broken edges, dull red deep in its pores, polished bright in one spot where he leaned for sixty years. In the middle of it, set flush into the glass, new and pale, the broad, serious, honest face of a man of thirty; and round its lower rim, new and a little unsure, a dozen strong, pale human hands, open, looking for something to hold.",
  },
  sunny: {
    name: "Sunny Ramaswamy", was: "bookmaker, barred from nine moons", from: "anywhere",
    habit: "Takes a bet on every fight, and pays out when it goes badly.",
    aboard: "I've got money on you. Not a lot.",
    leaves: "She paid everybody out. None of us could remember betting.",
    onHer: "A row of coloured spots that change. She says they mean something.",
    face: "Sunny Ramaswamy, bookmaker: one broad, closed ring of living skin, seven metres across and as wide as a man is tall, standing open in space like a hoop; its whole inner side is covered with thousands of small, sharp, round coloured spots, red, green, yellow and white, in straight columns, some of them just changing; its outer side is plain warm brown skin with fine tendons. In one place in the ring, among the columns, the plump, amused face of a woman of fifty, one eyebrow up, and along the edge four quick arms: one hand holds up three fingers, one receives, one pays, one writes on the skin.",
  },
  junho: {
    name: "Jun-ho Baek", was: "catcher in a circus, dropped nobody", from: "anywhere",
    habit: "Catches. If it's in the air, whoever threw it, it's his.",
    aboard: "Somebody jump off something. I want to get my eye in.",
    leaves: "We threw him his bag. Obviously he caught it.",
    onHer: "One long arm, hanging, with the hand open.",
    face: "Jun-ho Baek, who caught people in a circus and dropped nobody: a body like the hub and spokes of a wheel. In the middle no head and no chest, only one round, tight knot of muscle the size of a cushion, and in it the lean, patient face of a man of thirty-eight; from the rim of the knot nine long, slim, extremely strong arms, five metres each, stand out in all directions, in front and behind as well, wrists as thick as ankles, grey grip bands round them, white chalk on all nine wide-open hands.",
  },
  wiebke: {
    name: "Wiebke Harms", was: "butcher, like her mother", from: "anywhere",
    habit: "Gets one more cut out of anything.",
    aboard: "Show me what you've been throwing away.",
    leaves: "She left us a blade. She says it isn't the good one.",
    onHer: "A blade of bone that folds away into its own groove.",
    face: "Wiebke Harms, a butcher like her mother: a body like a surgeon's case. One long, slender, slightly curved trunk of pale, raw-boned muscle, three metres long, with deep, smooth, exactly fitting grooves in it, and out of these grooves, to one side only, unfold some eighteen long fingers, and every one ends in a slim, translucent ivory edge of its own shape for its own cut; half of them are folded back flat into the grooves. At the near end, looking down along them, the considering face of a woman of forty-two with cropped fair hair. Two broad, red, strong hands beside it.",
  },
  norm: {
    name: "Little Norm", was: "pushes ships, by choice", from: "anywhere",
    habit: "Shoves. Nothing's too big if he can get round behind it.",
    aboard: "I'm only small but I can shove.",
    leaves: "He did a lap round us on the way out.",
    onHer: "A blunt nose of muscle, grown in at the back. He pushes when he's happy.",
    face: "Little Norm, who pushes ships for a living and chose this. A round, delighted, red-cheeked man's face of forty with a gingery moustache, at the front of one single blunt twelve-metre muscle: a barrel-shaped body with thick rust-red vacuum hide, scarred and polished in front from pushing, broad calloused bumper ridges like the forehead of a sperm whale round his face, four short strong steering fins of skin and cartilage, and at the far end three puckered muscular jet openings with frost round them.",
  },
} as const satisfies Record<string, Person>

/** Two who never come aboard, for their pictures. */
export const VOICES = {
  provost: {
    name: "The Provost", was: "commands the siege",
    face: "Not human and never was: the Provost, of the Lishanist Court, the last one aboard a vast ship built for nine hundred. One very long, slow, ribbon-like body of silver-grey translucent tissue, thirty metres of it, as thin as a curtain and finely pleated, lying in wide exhausted folds one over the other, frost along one side of every pleat and along the other a dull orange inner heat that he plainly suffers from; towards one end, where the pleats draw together, one smooth blunt fold with one single dark vertical seam. No face, no eyes. Upright, spent, dignified.",
  },
  adeyemi: {
    name: "Mrs. Adeyemi", was: "Berthing, Viviston",
    face: "Mrs. Adeyemi, who talks to every ship in port at once: she is small, hardly more than a metre high, a compact upright body of deep-brown skin that goes over everywhere, at the crown, the shoulders and the fingertips, into fine, rose-brown, coral-like branches, which spread out into a fan eight metres wide, far larger than she is; every last twig ends in a small ear or a small pair of lips, some of them speaking. In the middle of it all, low down, the dark, dry, kind face of a woman of sixty-six, looking up, and up. A thin worn grey working film, one flat black slate held in two small hands.",
  },
} as const

export type PersonId = keyof typeof PEOPLE

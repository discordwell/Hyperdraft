// Thirty people who can come aboard: each somebody one would know again, with one change that was chosen (WORLD.md, "Us"). `habit` is for
// whoever gives them a rule, and the wiki shows it with `look`. `pic` is the person for whoever paints them; the player never reads that.
// `great` are the five who come only from a boss or a signal. `aboard` is never more than 14 words.

export type Person = {
  readonly name: string
  readonly was: string
  readonly from: "hard" | "boss" | "signal" | "anywhere"
  readonly great?: true
  readonly habit: string
  readonly aboard: string
  readonly leaves: string
  /** One sober sentence on the person, for the wiki. */
  readonly look: string
  readonly pic: string
}

export const PEOPLE = {
  // Locked up in the nine hard ships.
  tam: {
    name: "Tam Ferrier", was: "kept the dock breakers charged", from: "hard",
    habit: "Counts to three under her breath, and then discharges.",
    aboard: "Don't shake hands. No, really. Don't shake hands.",
    leaves: "She said goodbye from across the room. We appreciated that.",
    look: "Grey plates down both arms, under the skin, like cells in a battery. They are.",
    pic: "Tam Ferrier, who kept the harbour breakers charged, a friendly, freckled, wind-burned woman of twenty-six with a gap between her front teeth. The one change: her arms. From the shoulder to the wrist a row of flat, smooth, slate-grey plates lies close under translucent skin, one behind the other like the pages of a book, as electric rays have them; her short fair hair stands a little away from her head, all of it. A dockyard overall with the sleeves cut off, thick insulating gloves tucked in her belt, both bare hands held carefully away from everything.",
  },
  pim: {
    name: "Pim de Graaf", was: "threw rocks at the siege", from: "hard",
    habit: "Throws whatever is nearest. Never holds on to it for long.",
    aboard: "He threw a bolt at us. Then he asked if he could come.",
    leaves: "He'd like his bolt back.",
    look: "One arm half as long again as the other, with a second elbow in it.",
    pic: "Pim de Graaf, a sunburnt, sharp-faced boy of nineteen with a chipped tooth, who threw rocks at the siege and hit it. The one change: his right arm, half as long again as his left, ropy and beautifully muscled, with a second elbow, drawn back over his shoulder and loosely coiled, a fist-sized lump of iron ore resting in the long fingers. A patched pressure jacket with that one sleeve taken off, a sling bag of stones. He is looking past us at something he could hit.",
  },
  ulla: {
    name: "Ulla Brandt", was: "was a mooring point, eleven years", from: "hard",
    habit: "Never lets go of anything first.",
    aboard: "She shook our hand at four o'clock. It's gone six.",
    leaves: "She had hold of the airlock for two days.",
    look: "A terrato. For eleven years ships were tied up to her.",
    pic: "a terrato, Ulla Brandt, who for eleven years was a mooring point and held ships fast to a quay by herself, sixty: a human head and torso, very large and upright, and four great tentacles for limbs, two from the shoulders and two from below, worn smooth in deep rings where the hawsers ran. A long, weathered, stubborn, handsome face, a thick grey plait. A heavy, dark blue, quilted long waistcoat with horn buttons. Two of the tentacles are wound, turn over turn, round a thick length of old steel hawser; she has not noticed that it is not tied to anything.",
  },
  keepDry: {
    name: "Keep Dry", was: "a Melk, who came for a container and stayed", from: "hard",
    habit: "Carries twice what anybody else can and puts it down very gently.",
    aboard: "He got his name off it. KEEP DRY, it says. We haven't told him.",
    leaves: "He carried his own bag. We'd never seen him carry only one.",
    look: "He asked for a human body, and did not see why anybody would stop at two arms.",
    pic: "Keep Dry, who was born one of a warlike alien people, deserted, and asked for a human body; it is brand new, and he is very careful with it: a gigantic, broad, gentle young man with dark bronze skin without a single line or scar, a shaven head, a strong jaw and astonished light eyes. The one change: four arms, two complete pairs of mighty shoulders one below the other, perfectly made, because he did not see why anybody would stop at two. A rough brown jersey that somebody has knitted with four sleeves. On three of his hands he balances a stencilled freight crate without legible text; with the fourth he touches his own new ear.",
  },
  sixtieth: {
    name: "The Sixtieth", was: "a Bitaxi, sixtieth of her line on one keel", from: "hard",
    habit: "Is the first on her keel to let go of anything. For a moment nobody knows what to do.",
    aboard: "I let go. Nobody on our keel has ever let go.",
    leaves: "She tied herself to the airlock, and then she untied it.",
    look: "A Bitaxi, as she was hatched. She saw no reason to change.",
    pic: "The Sixtieth, no human being but one of the Bitaxi, an alien people of nomads who descend from flying creatures, as a bird of prey and a heron might after a hundred million years of thinking: tall, narrow, very upright, hollow-boned and light, a long neck, a narrow head with large, forward-looking, intelligent dark eyes and a short, blunt, ivory beak as part of a mobile face that can show regret; close, fine, slate-blue plumage like short velvet; long thin arms folded like wings, with three long fingers. She wears what a family of travellers has worn for sixty generations: a long, light, dark green wrapped coat with many small pockets, a seedling in one of them, and a loose tether round the waist, whose other end she holds in her own hand and has just untied.",
  },
  lunt: {
    name: "Miss Lunt", was: "listened to other people's ships", from: "hard",
    habit: "Hears what a ship means to do a turn before it does it.",
    aboard: "They're talking about you. Do you want to know, or not?",
    leaves: "She'd packed before we'd decided.",
    look: "Ears like folded sails. She closes them to be polite.",
    pic: "Miss Lunt, who listened to other people's ships for a living, fifty-five, tall, thin, very well-mannered, pale and freckled, her grey hair pinned up. The one change: her ears. Two large, thin, beautifully folded sails of living skin and fine cartilage, each as tall as her head and ribbed like a fan, rosy where the light comes through, one turned towards us, one towards something far away. A severe, elegant dark green coat with a wide open collar that leaves them room, and buttoned gloves. One finger raised: she has just heard something.",
  },
  bashir: {
    name: "Bashir Noor", was: "carried light into dark quarters", from: "hard",
    habit: "Keeps count of the lights. Works harder the fewer there are.",
    aboard: "There were forty lit when I left. How many is it now?",
    leaves: "He went to the darkest quarter. He'll be needed there.",
    look: "His hands give light. He keeps them in his pockets when people want to sleep.",
    pic: "Bashir Noor, who carried light into the dark quarters of the city, a gentle, tired man of forty-five with a short black beard, light brown skin and rings under his eyes. The one change: his hands. The palms and the insides of the fingers give a soft, warm, living, honey-coloured light, as some creatures of the deep sea do, from fine glands under the skin; it lights his own face from below as he holds them half closed before his chest, like somebody sheltering a match. A long, plain, dark coat, buttoned to the neck.",
  },
  colin: {
    name: "Colin", was: "a cook, who got tired of cooking", from: "hard",
    habit: "Slow. Does a little more every day, and most where the sun is.",
    aboard: "That's Colin. He only needs the sun on him. He's no trouble.",
    leaves: "He's found a window that gets the sun until four.",
    look: "Green, by choice. He has not had to cook since.",
    pic: "Colin, a cook who got tired of cooking, a large, idle, blissful man of fifty with a double chin and a few fair curls. The one change: he is green: his skin is a leaf's, a deep, fresh, living green, a little paler along the fine branching veins, translucent at the ears and between the fingers where the sun comes through, so that he never needs to eat again. An open striped dressing gown, bathing shorts, slippers. Eyes shut, face and belly turned to the sun, he lifts one hand to say good day.",
  },
  esperanza: {
    name: "Esperanza Quiroga", was: "delivers people, four hundred so far", from: "hard",
    habit: "Whatever's growing comes on faster with her about. Sometimes it's twins.",
    aboard: "You're further along than you think.",
    leaves: "She washed her hands, and as many of ours as she could reach.",
    look: "Eyes that see warmth. She can tell you where it hurts, and what is coming.",
    pic: "Esperanza Quiroga, a midwife who has delivered four hundred people, one of them twice; fifty, broad, strong and unhurried, brown skin, black hair with one white streak in a heavy knot. The one change: her eyes, made to see warmth: large, without any white, deep dark amber with a slow golden ring, calm as a seal's, under heavy lids. Sleeves rolled up over strong forearms, a clean, washed-out blue tunic that wraps and ties at the side, a towel over the shoulder. She looks not at our face but a little below it, at how we are doing, and is satisfied.",
  },

  // The great ones.
  // Terratos, and the word: asked for so by the owner, 2026-12-23.
  bernadette: {
    name: "Bernadette Sloan", was: "lifts, Viviston docks, licensed", from: "boss", great: true,
    habit: "One lift, of anything, however heavy. Then she has her break.",
    aboard: "They had me down as equipment.",
    leaves: "There's work going on the east dock, she says.",
    look: "A terrato: four tentacles of eight metres, and a licence for each.",
    pic: "a terrato, Bernadette Sloan, who lifts in the docks, fifty-five: a human head and torso, very large, broad and deep-chested, and four great tentacles for limbs, two from the shoulders and two from below, each thicker than a man where it begins and tapering to a tip as clever as a hand, the gripping side worn pale. A round, sun-lined, amused face, cropped grey curls. A docker's harness of worn orange webbing over a sleeveless canvas jacket, patched many times. One tentacle holds a dented freight container as others hold a parcel, one scratches her chin.",
  },
  // The name and the fingers: asked for so by the owner, 2026-12-23.
  obuya: {
    name: "Doctor Weight", was: "the surgeon who grew us", from: "boss", great: true,
    habit: "Can't look at finished work without finding something to improve.",
    aboard: "I did your spine. I'd do it differently now.",
    leaves: "Stand up straight. No. All of you.",
    look: "Fingers that divide, and divide again, down to the width of a nerve.",
    pic: "Doctor Weight, a xenosurgeon of about sixty, slight, upright, very calm, close-cropped grey hair, deep brown skin, a dry and attentive look. The one change: the hands. Long slender fingers with one joint more than ours, and at the last joint each finger divides into three finer ones, tipped as thin as a hair, all under perfect control. They are held up in front, apart, as surgeons hold them. A plain, beautifully cut, high-collared bone-white surgeon's coat, fastened at the side, sleeves to the elbow.",
  },
  usher: {
    name: "Low Fever", was: "very high at the Lishanist Court, once", from: "signal", great: true,
    habit: "Gives up what he has at once, and has it back before anybody has missed it.",
    aboard: "I'd like to be warm, please. I was told one only had to ask.",
    leaves: "He left the heating on for us.",
    look: "He asked for a body that is warm. He has not taken the blanket off since.",
    pic: "Low Fever, who was very high at an ancient, cold, alien court and asked for a human body, because he had been told they are warm: a very tall, very straight, ageless man with skin of an exact, even, pale platinum colour, silver-white hair drawn back without one strand out of place, and a face so symmetrical that one looks twice. The one change is that he is warm, a few degrees more than anybody: a deep, rosy, living flush over cheeks, nose, ears, throat and fingertips, a faint steam rising from her shoulders in the cold, and eyes half closed with pleasure. A severe, high, pale gold robe of state, and round it, clutched with both hands, an enormous, cheap, tartan wool blanket.",
  },
  wilf: {
    name: "Wilf Okafor", was: "one of us, before", from: "signal", great: true,
    habit: "Comes back. So does whatever he's carrying.",
    aboard: "I went home. It was very quiet.",
    leaves: "He says he'll give it another go. We've kept his place.",
    look: "Two arms, two legs, knees. It is the only body like it aboard, and people stare.",
    pic: "Wilf Okafor, who was one of four hundred people in one single great body, and stepped out of it, and has gone back to being one man: thirty-one, slight, shy, dark brown skin, short hair, a very ordinary, very kind face. The one change is that he has none: two arms, two legs, ten fingers, the most ordinary human body there is, and quite new: he has one trouser leg rolled up and is looking at his own knee with quiet amazement, and then at us. A cardigan, a shirt buttoned one button wrong.",
  },
  maud: {
    name: "Maud", was: "somebody's sister, we think", from: "signal", great: true,
    habit: "Can't see a hand idle. Gives it something to do.",
    aboard: "One of you still has my left arm.",
    leaves: "She took an arm. It wasn't hers.",
    look: "Her left arm is somebody else's. It suits her. She changes them.",
    pic: "Maud, somebody's sister, we think, a frail, white-haired, very ladylike woman of seventy-five with pale papery skin and an absent smile. The one change: her left arm, which is somebody else's: a young, dark brown, splendidly muscled arm with a blue swallow tattooed on the forearm and a leather strap round the wrist, joined at the shoulder without a seam and worn as one wears a good handbag. A lilac dress with a lace collar and no sleeves, so that it can be seen, a string of pearls. The strong hand holds a tiny teacup very delicately.",
  },

  // In escape pods and at docks.
  doreen: {
    name: "Doreen Akintola", was: "purser on the moon run", from: "anywhere",
    habit: "Counts the cargo twice. Can't bear a container going that nobody wrote down.",
    aboard: "Don't tell me how many. I'll count.",
    leaves: "It's all in the blue book. The red one's private.",
    look: "Pearls grow in her plaits, one for every person she has brought home. She knows how many.",
    pic: "Doreen Akintola, purser on the moon run, a stately, precise Yoruba woman of sixty with a strict mouth and merry eyes. The one change: her hair grows pearls: dozens of long, thin, grey-black plaits to the waist, and every few centimetres in each of them a real pearl has grown in the hair itself, cream, grey, pink and black, hundreds in all, like the beads of an abacus; she is running one plait through her fingers and counting. A dark blue ship's purser's jacket with worn gold braid. A blue book under her arm.",
  },
  szabo: {
    name: "Ferenc Szabo", was: "cooked for two hundred", from: "anywhere",
    habit: "Makes a little go round. There's always a second helping.",
    aboard: "Hands up who hasn't eaten. One hand each.",
    leaves: "There's soup for a week. After that it's up to us.",
    look: "Hands glazed like a good dish. He takes the pan out of the fire with them.",
    pic: "Ferenc Szabo, who cooked for two hundred, a big, stooping, melancholy man of sixty with a grey moustache and heavy eyebrows. The one change: his hands and forearms, which feel no fire. To above the elbow the skin is smooth, thick and glossy like the finest old pale green celadon, with a net of hair-fine crackle and one tiny chip at a knuckle, warm and alive and moving like skin. A white cook's jacket with the sleeves rolled up over it, a cloth through the apron string. In his bare palms he holds a small iron pan that glows dull red, and offers it to us.",
  },
  // The suit and the wolf's fur: asked for so by the owner, 2026-12-23.
  petty: {
    name: "Graham Petty", was: "assessed damage for insurers", from: "anywhere",
    habit: "Writes down every wound. Each one's worth something later.",
    aboard: "I'll need to see where it hurts. Then I'll need it in writing.",
    leaves: "He says we were never covered for any of this.",
    look: "A wolf's winter coat, brushed, and a three-piece suit. In that order, he says.",
    pic: "Graham Petty, who assesses damage for insurers, a slim, correct man of forty in an immaculate three-piece charcoal suit, white shirt, silver tie. The one change: instead of hair he has the winter fur of a wolf, thick, silver-grey with black guard hairs, from a sharp line above the forehead over his head, down before the ears like whiskers, down the nape into his collar and out again at the cuffs over the backs of his hands, brushed and quite real. The face is a bare, pale, patient human face with light grey eyes. He holds a slim folder and a pen.",
  },
  luis: {
    name: "Luis Marte", was: "lost wrestling matches professionally", from: "anywhere",
    habit: "Good at being thrown. Gets up better than he went down.",
    aboard: "I've lost six hundred fights. I'm very good at it.",
    leaves: "He had us throw him out. He landed beautifully.",
    look: "He lost his mask six hundred times. So he had it grown.",
    pic: "Luis Marte, who lost wrestling matches professionally, a huge, soft, good-natured man of forty-six with cauliflower ears and a broken nose. The one change: his wrestler's mask, which he can no longer lose, because it is his own skin: from the crown of the shaven head to the jaw his face is patterned with great sharp-edged flames in scarlet, white and gold round the eyes and the mouth, smooth, living skin with stubble and laughter lines in it. A worn, short, quilted satin gown over a bare chest, a towel round his neck, taped wrists, both hands out to be shaken.",
  },
  agnieszka: {
    name: "Agnieszka Dudek", was: "night nurse, burns ward", from: "anywhere",
    habit: "Goes round last thing, and stays with whichever wound's the worst.",
    aboard: "Which one's bleeding? Which one's bleeding most?",
    leaves: "She did her round before she went.",
    look: "Half of her sleeps while the other half does the round.",
    pic: "Agnieszka Dudek, a night nurse on a burns ward, thirty-nine, pale, narrow-faced, kind and brisk, light brown hair under a plain cap. The one change: only half of her sleeps at a time. One half of her face is fast asleep, the eye closed, the cheek soft, that corner of the mouth fallen, the hand on that side hanging loose; the other half is wide awake, clear grey eye, eyebrow up, looking straight at us, and the hand on that side is already rolling a bandage. Quite natural and very peaceful. A plain, exact, pale grey nurse's uniform of a later century, a watch pinned to it upside down.",
  },
  abernathys: {
    name: "The Abernathys", was: "a family of six, once", from: "anywhere",
    habit: "Six of them, and one mind made up. Each one fetches something small.",
    aboard: "We're all coming. We haven't really got the choice.",
    leaves: "They all went at once. They have to.",
    look: "Six people and one plait. What one of them hears, all of them know.",
    pic: "The Abernathys, a family of six, together in one formal family portrait, close to each other: a grandmother, a father, a mother, two half-grown girls and a small boy, freckled, long-faced, all in their best clothes, greys and browns. The one change: their hair, thick and copper-red, white at the grandmother's temples, grows together into one single plait, as thick as an arm, which goes from head to head, over shoulders and round all six of them, and holds them in one thought: all six heads are tilted to the same side at the same angle, with the same half-smile, just about to say the same word.",
  },
  nasrin: {
    name: "Nasrin Vahidi", was: "collected debts for banks", from: "anywhere",
    habit: "What's taken from us comes back, and a bit over.",
    aboard: "Who owes you? Start with the small ones.",
    leaves: "She says we're straight. We'd been worried about that.",
    look: "A snow leopard's tail, worn over the arm like a stole. People pay quite quickly.",
    pic: "Nasrin Vahidi, who collected debts for banks, a small, immaculate Persian woman of forty-eight, black hair cut like a ruler, very fine dark eyebrows, a friendly smile that waits. The one change: the tail of a snow leopard, as long as she is, thick, silver-white with smoky black rosettes, which comes out under the back of her coat through a slit a good tailor has made for it, and lies over her left arm like a stole, its tip moving. A long, narrow, pearl-grey coat with covered buttons, grey gloves, a very small notebook.",
  },
  ngaire: {
    name: "Ngaire Tautari", was: "mended cargo nets, forty years", from: "anywhere",
    habit: "Ties two together, so one hand can hold both.",
    aboard: "Hold this end.",
    leaves: "She tied off what she was doing. We don't dare undo it.",
    look: "Two thumbs on each hand, one on either side. She has never dropped a stitch.",
    pic: "Ngaire Tautari, who mended cargo nets for forty years, a small, weathered, square, cheerful woman of sixty-eight with short white hair and reading glasses pushed up on her forehead. The one change: her hands, each with two thumbs, one on either side of four long, brown, knotted fingers, as evenly and naturally made as if everybody's were. They are busy with a net of orange cord, and one of the thumbs holds out the loose end to us. A thick, much-mended blue pullover, a netting needle behind her ear.",
  },
  lucian: {
    name: "Lucian Abbey", was: "painted names on hulls", from: "anywhere",
    habit: "Paints iron as cargo, and for a while it is.",
    aboard: "You're spelled wrong. Did you know you were spelled wrong?",
    leaves: "He's signed us. It's quite small.",
    look: "Each finger ends in a brush, each brush in its own colour.",
    pic: "Lucian Abbey, a sign-writer who paints names on hulls, thirty-five, thin, elegant, exacting, dark brown skin, a small pointed beard, one eye narrowed at us as if we were spelled wrong. The one change: the fingertips of his right hand, each of which runs out into a fine, pointed brush of his own sable-black hair, and each brush is wet with its own colour, which comes from within the finger: signal red, white, cobalt blue, black and gold. An old velvet jacket, spotless but for the right cuff.",
  },
  ifeoma: {
    name: "Great-Aunt Ifeoma", was: "retired, and staying retired", from: "anywhere",
    habit: "Sleeps through all of it. Once, when it's very bad, she gets up.",
    aboard: "Wake me if it's serious.",
    leaves: "We carried her out between us. She didn't wake up.",
    look: "Her skin goes on where the gown leaves off. She had it matched.",
    pic: "Great-Aunt Ifeoma, eighty-eight, an immense old Igbo lady with more money than sense, asleep sitting up, her chin on her chest, magnificently. The one change: her skin carries on the pattern of her gown: the dense indigo, gold and vermilion figures of the cloth go on without a break over her throat, face, arms and hands, in living pigment, fine as the best print, faded a little at the elbows. A huge, stiff, beautifully tied head-wrap and a wide gown of the same cloth, three rows of coral beads, a folded fan on her lap.",
  },
  // The bartender with feathers: asked for so by the owner, 2026-12-23.
  fatoumata: {
    name: "Fatoumata Diallo", was: "kept a bar, and moved things at night", from: "anywhere",
    habit: "There's always room for one more than the papers say.",
    aboard: "You've room for one more. Don't look behind the pump.",
    leaves: "She says there was never anything behind the pump.",
    look: "Feathers, where other people have hair. She has them done on Thursdays.",
    pic: "the bartender: Fatoumata Diallo, who keeps a bar and moves things at night, a tall, handsome West African woman of thirty-three with very dark skin and a perfectly innocent look. The one change: feathers in place of hair, a high, sleek crest of long, narrow, blue-black feathers with a copper sheen, lying back from the forehead and getting shorter down the nape of the neck, groomed with great care. A sleeveless, high-buttoned, wine-red waistcoat, a long, narrow, spotless apron, a cloth over the shoulder. One hand polishes a small glass.",
  },
  warden: {
    name: "Fourth Gate", was: "one of the Court's gates, for sixty years", from: "anywhere",
    habit: "Stands in front of one rib and can't be moved off it.",
    aboard: "Where do I stand? I'd like to be told where to stand.",
    leaves: "He asked who'd be standing there. We said we would.",
    look: "A terrato. He stood in a door at the Court for sixty years, and was the door.",
    pic: "a terrato called Fourth Gate, who served a foreign court for sixty years as a gate, and was good at it, ninety and perfectly upright: a human head and torso, very large, and four great tentacles for limbs, two from the shoulders and two from below, crossed before him exactly symmetrically, as a gate is shut. A long, dark, grave, close-shaven face with white eyebrows, looking straight ahead. The remains of a high-collared livery in pale platinum grey, without a badge, brushed every morning. Only the tip of one tentacle has come loose and does not know where to go.",
  },
  sunny: {
    name: "Sunny Ramaswamy", was: "bookmaker, barred from nine moons", from: "anywhere",
    habit: "Takes a bet on every fight, and pays out when it goes badly.",
    aboard: "I've got money on you. Not a lot.",
    leaves: "She paid everybody out. None of us could remember betting.",
    look: "Antlers, in velvet, with the stakes hung on them.",
    pic: "Sunny Ramaswamy, a bookmaker barred from nine moons, a plump, splendid, amused Tamil woman of fifty with one eyebrow up. The one change: a pair of tall, slim, finely branching antlers that rise from her piled-up black hair, still in soft dark brown velvet, and hung with thin gold chains and dozens of tiny brass tags without writing. A close-draped evening gown of heavy aubergine silk, rings on every finger. She holds up three fingers.",
  },
  // The feet: asked for so by the owner, 2026-12-23.
  junho: {
    name: "Jun-ho Baek", was: "catcher in a circus, dropped nobody", from: "anywhere",
    habit: "Catches. If it's in the air, whoever threw it, it's his.",
    aboard: "Somebody jump off something. I want to get my eye in.",
    leaves: "We threw him his bag. Obviously he caught it.",
    look: "Four hands. He says the lower two are the better pair.",
    pic: "Jun-ho Baek, a catcher in a circus who never dropped anybody, a lean, patient, good-looking Korean man of thirty-eight with a crooked nose. The one change: his feet, which are hands. Bare below cropped trousers, long, supple and strong, with long toes and a thumb, as clever as any hand, one of them held out open to us with chalk on the palm, two plain rings on its toes. An old, close-fitting circus jacket in dark red and cream, darned at the shoulder. He sits in the air with his knees drawn up, quite at ease.",
  },
  wiebke: {
    name: "Wiebke Harms", was: "butcher, like her mother", from: "anywhere",
    habit: "Gets one more cut out of anything.",
    aboard: "Show me what you've been throwing away.",
    leaves: "She left us a blade. She says it isn't the good one.",
    look: "The nail of one forefinger is a boning knife. She keeps it for good.",
    pic: "Wiebke Harms, a butcher like her mother, a tall, rosy, strong woman of forty-four with thick blonde plaits pinned round her head and a level look. The one change: the nail of her right forefinger, which is a boning knife: straight, slim, as long as the hand itself, of honey-coloured translucent horn, honed to an edge one can see, with a small leather sheath for it hanging from her belt. Otherwise two ordinary, scrubbed, red hands. A striped butcher's jacket and a long white apron, clean this morning.",
  },
  norm: {
    name: "Little Norm", was: "pushes ships, by choice", from: "anywhere",
    habit: "Shoves. Nothing's too big if he can get round behind it.",
    aboard: "Is there anything you'd like moved? It can be big.",
    leaves: "He did a lap round us on the way out.",
    look: "A terrato, the largest there is. He was called Little before.",
    pic: "a terrato called Little Norm, who pushes ships about for a living and likes it, the largest of them: a human head and torso, enormous, with shoulders like a hill, and four great tentacles for limbs, two from the shoulders and two from below, spread wide, braced on nothing. A broad, shy, kind, ruddy face of forty with a ginger beard and a flattened nose. A knitted cap, a faded safety-orange waistcoat that somebody has sewn for him out of tarpaulin, the shoulder of it worn through.",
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

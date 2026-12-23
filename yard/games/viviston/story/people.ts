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
    look: "Both arms are batteries, from the shoulder down. Her hair has stood up ever since.",
    pic: "Tam Ferrier, who kept the harbour breakers charged, a friendly, freckled, wind-burned woman of twenty-six with a gap between her front teeth. The one change: both her arms, from the shoulder to the fingertips, are electric organ, as a torpedo ray's is: half as broad again as ordinary arms and a little flattened, deep slate blue, smooth and wet-looking, with hundreds of pale six-sided cells standing close together under the clear skin like a honeycomb behind glass, and one clean edge at the shoulder where the freckled skin begins. Her fair hair stands straight out from her head on every side, every hair of it, as wide as her shoulders. No light and no sparks. The garment has no sleeves at all, in a dull orange-brown; both arms are held well away from her body, the hands open.",
  },
  pim: {
    name: "Pim de Graaf", was: "a hull walker, who threw rocks at the siege", from: "hard",
    habit: "Throws whatever is nearest. Never holds on to it for long.",
    aboard: "She threw a bolt at us. Then she asked if she could come.",
    leaves: "She'd like her bolt back.",
    look: "Her skin is sealed. She works a whole shift outside, and has never owned a suit.",
    pic: "Pim de Graaf, a hull walker, a woman of twenty-eight, strong and barefoot, without any hair. The one change: her skin, black and close and faintly satin, sealed against vacuum from head to foot. An orange harness with a coiled line over a grey vest and shorts, a steel bolt in one hand, the other raised.",
  },
  ulla: {
    name: "Ulla Brandt", was: "was a mooring point, eleven years", from: "hard",
    habit: "Never lets go of anything first. That goes for winnings.",
    aboard: "She shook thirty of our hands at once. Four of us owe her money.",
    leaves: "She had hold of the airlock for two days, until we'd finished the game.",
    look: "A terrato. For eleven years ships were tied up to her, and she still knows every crew by name.",
    pic: "Ulla Brandt, who for eleven years was a mooring point, in the middle of a card game and winning: a terrato, a great living knot of dozens of tentacles five metres across, thick and thin, roughly in the shape of a person, four immense ones reaching out of it, and deep in the coils the sly, grinning face of a woman of fifty with one eyebrow raised. Three fine tips hold a fan of playing cards close to the knot, a coil lies round a heap of betting chips, another holds a thin cigar well away from us. Ivory and slate hide, a dark red silk scarf tied round one of the great tentacles.",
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
    pic: "Colin, a cook who got tired of cooking, a long, lean, idle, blissful man of fifty with copper-red curls. The one change: he is green: his skin is a leaf's, a deep ivy green, a little paler along the fine branching veins, translucent at the ears and between the fingers where the sun comes through, so that he never needs to eat again. An open striped dressing gown, bathing shorts, slippers. Eyes shut, face and belly turned to the sun, he lifts one hand to say good day.",
  },
  esperanza: {
    name: "Esperanza Quiroga", was: "delivers people, four hundred so far", from: "hard",
    habit: "Whatever's growing comes on faster with her about. Sometimes it's twins.",
    aboard: "You're further along than you think.",
    leaves: "She washed her hands, and as many of ours as she could reach.",
    look: "A second pair of arms under the first, smaller, for the small ones.",
    pic: "Esperanza Quiroga, a midwife who has delivered four hundred people; fifty, broad, strong and unhurried, brown skin, black hair with one white streak in a heavy knot. The one change: four arms. Below her strong, ordinary arms a second pair grows from her ribs, bare, slender and half as long, perfectly made, with small, fine, clean hands, made for the smallest work. The two large arms hang open at her sides, a little out from the body; the two small ones are held in front of her, bare to the shoulder, the small hands lightly cupped as if to take something that is just arriving. All four arms are seen whole and are of the same skin. The garment, a clean washed-out blue, is cut for four arms. She looks at us, and is satisfied with how we are doing.",
  },

  // The great ones.
  // Terratos, and the word, and what one is: "like a humanoid ball of tentacles", deeply inhuman, still a person, and visibly
  // having a good time. Asked for so by the owner, 2026-12-23. The other three are Ulla, Fourth Gate and Little Norm.
  bernadette: {
    name: "Bernadette Sloan", was: "a rigger, Viviston docks, licensed", from: "boss", great: true,
    habit: "One lift, of anything, however heavy, and she laughs all the way through it. Then she has her break.",
    aboard: "They had me down as equipment. Best month I've had.",
    leaves: "She hugged all four hundred of us at once. She can.",
    look: "A terrato: some sixty tentacles, five metres across, and a broad face in the middle that's enjoying all of it.",
    pic: "Bernadette Sloan, a rigger after her shift: a terrato, a great living knot of dozens of tentacles five metres across, thick and thin, roughly in the shape of a person, four immense ones reaching out of it, and deep in the coils the broad, broken-nosed face of a woman of forty-five, thrown back and laughing out loud. Four thin tentacles hold four different full glasses, and one of them is held out to us. Grey-violet hide with old white scars, a few steel tether rings and work tags on wires.",
  },
  // The name and the fingers: asked for so by the owner, 2026-12-23.
  obuya: {
    name: "Doctor Weight", was: "the surgeon who grew us", from: "boss", great: true,
    habit: "Can't look at finished work without finding something to improve.",
    aboard: "I did your spine. I'd do it differently now.",
    leaves: "Stand up straight. No. All of you.",
    look: "Fingers that divide, and divide again, down to the width of a nerve.",
    pic: "Doctor Weight, a xenosurgeon of about sixty, a tall, spare, very upright woman with dark brown skin, close-cropped white hair and a calm, exact face. The one change: her hands. The fingers are half as long again as ours, each with one joint more, and at the last joint every finger divides into three finer ones. She holds both hands before her chest. A long, plain surgical coat of steel grey with a high collar, sleeves to the elbow.",
  },
  usher: {
    name: "Low Fever", was: "very high at the Lishanist Court, once", from: "signal", great: true,
    habit: "Gives up what he has at once, and has it back before anybody has missed it.",
    aboard: "I'd like to be warm, please. I was told one only had to ask.",
    leaves: "He left the heating on for us.",
    look: "He asked for a body that is warm. He has not taken the blanket off since.",
    pic: "Low Fever, who was very high at an ancient, cold, alien court and asked for a human body, because he had been told they are warm: a very tall, very straight, ageless man with skin of an exact, even, pale platinum colour, silver-white hair drawn back without one strand out of place, and a face so symmetrical that one looks twice. The one change is that he is warm, and it shows from across a room: from the breastbone up through the throat, and in the ears, the nose, the lips and all ten fingers, a deep rose light glows through the skin from inside, as through a hand held before a strong lamp, with the fine branching of the veins dark in it, while the brow, the cheekbones and the shoulders stay pale platinum; a faint steam rises from his shoulders in the cold, and his eyes are half closed with pleasure. A severe, pale gold robe of state, open at the throat and breast, and round it, clutched with both hands, an enormous, cheap, tartan wool blanket.",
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
    look: "Eyes made for a ward at night. She has never woken anybody with a lamp.",
    pic: "Agnieszka Dudek, a night nurse on a burns ward, thirty-nine, pale, narrow-faced, kind and brisk, light brown hair cut very short all over. The one change: her eyes, made for the dark: enormous, twice as high and twice as wide as anybody's, round, set in a skull that has made room for them, all pupil, black and wet and deep, with a hair-thin ring of silver round each and one point of sun in it. A small nose and a small, ordinary, friendly mouth under them; the head held a little to one side, like somebody who has heard a sleeper turn over. Quiet and tender, not a doll, not a cartoon, not an animal and not one of the grey visitors of the films: a real woman with real skin and tired lines. She rolls a white bandage without looking at it. Pale grey clothes.",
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
    look: "Arms down to the knee, and hands to go with them. She has never dropped a stitch.",
    pic: "Ngaire Tautari, who mended cargo nets for forty years, a small, weathered, square, cheerful woman of sixty-eight, brown skin, short white hair. The one change: her arms and hands, made for nets: the forearms are half as long again as anybody's, lean and sinewy, so that her hands hang below her knees, and each hand is long and broad and has seven fingers, five long brown knotted fingers with a thumb on either side of them, as evenly and naturally made as if everybody's were. One arm hangs down its whole length at her side, the open hand spread flat towards us so that all seven fingers can be counted; the other is raised beside her and holds out to us the loose end of an orange cord, a small piece of orange net over that wrist. Sleeves end at the elbow. Thick, much-mended dark blue clothes.",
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
    pic: "Great-Aunt Ifeoma, an immense, magnificent lady past eighty, one hand on her hip, looking at us as at somebody who is late. The one change: the pattern of her gown goes on over her skin without a break, fine gold figures on dark brown, over face, neck, arms and hands. A wide gown and a huge tied head-wrap of the same cloth, violet, orange and gold, gold rings, gold sandals.",
  },
  // The bartender with feathers: asked for so by the owner, 2026-12-23.
  fatoumata: {
    name: "Samira Haddad", was: "kept a bar, and moved things at night", from: "anywhere",
    habit: "There's always room for one more than the papers say.",
    aboard: "You've room for one more. Don't look behind the pump.",
    leaves: "She says there was never anything behind the pump.",
    look: "Feathers, where other people have hair. She has them done on Thursdays.",
    pic: "Samira Haddad, who keeps a bar and moves things at night, a woman in her thirties with one hand on her hip and an innocent smile. The one change: feathers in place of hair, a high crest of dark plumes with a copper and green sheen, going down the sides of her neck, and again at the elbows. A white shirt with the sleeves rolled up, a black waistcoat, black trousers, a steel shaker in one hand.",
  },
  warden: {
    name: "Fourth Gate", was: "one of the Court's gates, for sixty years", from: "anywhere",
    habit: "Stands in front of one rib and can't be moved off it. He dances on the spot.",
    aboard: "Sixty years I stood still for them. Do you mind if I dance?",
    leaves: "He waved with everything he's got. It went on for an hour.",
    look: "A terrato. For sixty years he was a gate of the Court's, shut. He has been open ever since, and he sings.",
    pic: "Fourth Gate, who served the Court for sixty years as a gate, dancing by himself: a terrato, a great living knot of dozens of tentacles five metres across, thick and thin, roughly in the shape of a person, four immense ones reaching out of it, and deep in the coils an old, creased, blissful face with shut eyes, singing. Every tentacle, from the thickest to the thinnest, is in the middle of a movement and spread out wide. Rust-red hide, pale on the inner sides, brass bracelets and coloured rings on dozens of the tips.",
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
    look: "The nail of one forefinger is a boning knife, as long as her forearm. She keeps it for good.",
    pic: "Wiebke Harms, a butcher like her mother, a tall, rosy, strong woman of forty-four with thick blonde plaits pinned round her head and a level look. The one change: the nail of her right forefinger is a boning knife, and it is as long as her whole forearm: one straight, slim blade of clear, honey-coloured horn, two fingers wide where it leaves the finger, tapering to a point, honed to an edge one can see, the sun shining right through it so that it glows amber along its whole length. She holds that hand up in front of her breast and the blade lies slantwise across her dark clothes from one side of her body to the other, wholly visible, its flat towards us, as calmly as one shows a good tool. Every other nail is short and scrubbed. Dark ox-blood clothes, and over them a plain heavy white cloth wrapped once round the hips.",
  },
  norm: {
    name: "Little Norm", was: "a foreman, who pushes ships because he likes it", from: "anywhere",
    habit: "Shoves. Nothing's too big for him, and the big ones make his day.",
    aboard: "Anything big want moving? Watch this.",
    leaves: "He went out spinning one of our containers. He did bring it back.",
    look: "A terrato and a foreman at thirty, and the largest there is. He was called Little before, and he still enjoys that.",
    pic: "Little Norm, a foreman, at work and showing off: a terrato, a great living knot of dozens of tentacles five metres across, thick and thin, roughly in the shape of a person, four immense ones reaching out of it, and deep in the coils the dark, bearded, delighted face of a man of about thirty, whooping. On the tip of one immense tentacle he spins a battered orange steel container, and the others are flung out wide for balance. Olive-black hide, a band of worn orange safety webbing round the knot.",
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

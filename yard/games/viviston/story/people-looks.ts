// How the people of people.ts look, for whoever paints them; no player reads it, and the game does not take it along: it was 9 KB of what
// comes before the first page (measured 2026-12-24).

import type { PersonId } from "./people.ts"

// Where a text and somebody's large painting (look/art/who-*) differ, the painting is right: by it a player meets them. The comic's figure and the text
// follow it, in build, face, hair and the color of skin and hide.

/** `look`: one sober sentence on the person. `pic`: what the painter is told. */
type Looks = { readonly look: string; readonly pic: string }

export const LOOKS = {
  // Locked up in the hard ships.
  tam: {
    look: "Both arms are batteries, from the shoulder down, and her hair stands on end.",
    pic: "Tam Ferrier, who charged the engines of the docks with her own arms, a friendly, freckled, wind-burned woman of twenty-six with a gap between her front teeth. The one change: both her arms, from the shoulder to the fingertips, are electric organ, as a torpedo ray's is: half as broad again as ordinary arms and a little flattened, deep slate blue, smooth and wet-looking, with hundreds of pale six-sided cells standing close together under the clear skin like a honeycomb behind glass, and one clean edge at the shoulder where the freckled skin begins. Her fair hair stands straight out from her head on every side, every hair of it, as wide as her shoulders. No light and no sparks. The garment has no sleeves at all, in a dull orange-brown; both arms are held well away from her body, the hands open.",
  },
  pim: {
    look: "A terrato who was a freighter captain: four thick tentacles, a torn blue waistcoat, a cross old face.",
    pic: "Jane Novak, who threw her whole cargo overboard so that pirates should not have it: a terrato of the ordinary round build, rust red, with two large eyes high on her shoulders and in the middle of them a human face of about sixty, cross and tired and clever, grey hair combed flat. A sleeveless dark blue captain's waistcoat with brass buttons, torn at the hem. One tentacle has hold of the rail beside an open hatch, another swings a yellow container by its handle.",
  },
  ulla: {
    look: "A terrato, a rigger: violet, long, lean, all reach, with a mop of lilac curls and one eye at the end of an arm.",
    pic: "Ulla Brandt, who moored ships with her own arms for eleven years, at cards after the shift with three friends, and winning: a terrato, a rigger, violet all over, long and lean, all reach, without a human face: a body like a stalk, a long neck and a flat, wide head like the head of a hose, with two narrow, half-shut, sly eyes and one very wide, thin, amused mouth; in place of hair a great mop of lilac curls, and on it a card player's dark green eyeshade with an ivory band; hide like a tyre, with pale rings where it grips. She holds one hand of cards, spread, with both eyes on it, and a thin arm with one more eye at its tip looks round the lamp at everybody else. Cards and cans drift. The others, one of them with six arms round a short trunk and no legs, one with a plain machine arm, are quite used to her and look at their own cards.",
  },
  keepDry: {
    look: "A Melk who asked for a human body, with two pairs of shoulders to carry with.",
    pic: "Orrek, who was born one of a warlike alien people, deserted, asked for a human body and carried containers with it, two at a time; it is brand new, and he is very careful with it: a gigantic, broad, gentle young man with dark bronze skin without a single line or scar, a shaven head, a strong jaw and astonished light eyes. The one change: four arms, two complete pairs of mighty shoulders one below the other, perfectly made, because he did not see why anybody would stop at two. A rough brown jersey that somebody has knitted with four sleeves. On three of his hands he balances a stencilled freight crate without legible text; with the fourth he touches his own new ear.",
  },
  sixtieth: {
    look: "A Bitaxi, alone among humans: a bird's head on a long neck, slate-blue down, a green coat with a seedling in the pocket.",
    pic: "Koy Ra Tey, no human being but one of the Bitaxi, an alien people of nomads who descend from flying creatures: very tall, very narrow and light, a long feathered neck, a small narrow bird's head with a short blunt ivory beak, large dark forward-looking eyes and a loose crest of dark plumes; close slate-blue plumage like short velvet; two long thin arms with three long feathered fingers each, two long thin bird's legs with three-toed feet. A long dark green wrapped travelling coat with many small pockets, a green seedling growing out of one of them, a yellow cord round the waist. She perches where others sit, and sleeps on one leg. What she does is a sign with one finger: not yet.",
  },
  lunt: {
    look: "Ears like folded sails, which hear an engine being made ready.",
    pic: "Miss Lunt, who read other people's ships by their sound for a living, fifty-five, tall, thin, very well-mannered, pale and freckled, her grey hair pinned up. The one change: her ears. Two large, thin, beautifully folded sails of living skin and fine cartilage, each as tall as her head and ribbed like a fan, rosy where the light comes through, one turned towards us, one towards something far away. A severe, elegant dark green coat with a wide open collar that leaves them room, and buttoned gloves. One finger raised: she has just heard something.",
  },
  bashir: {
    look: "The palms of his hands give light.",
    pic: "Bashir Noor, who carried light into the dark quarters of the city, a gentle, tired man of forty-five with a short black beard, light brown skin and rings under his eyes. The one change: his hands. The palms and the insides of the fingers give a soft, warm, living, honey-coloured light, as some creatures of the deep sea do, from fine glands under the skin; it lights his own face from below as he holds them half closed before his chest, like somebody sheltering a match. A long, plain, dark coat, buttoned to the neck.",
  },
  colin: {
    look: "His skin is green and lives on light, and it can be laid on a wound.",
    pic: "Colin, who grew green skin for burns wards, and wears it himself, a long, lean, idle, blissful man of fifty with copper-red curls. The one change: he is green: his skin is a leaf's, a deep ivy green, a little paler along the fine branching veins, translucent at the ears and between the fingers where the sun comes through, so that he never needs to eat again. An open striped dressing gown, bathing shorts, slippers. Eyes shut, face and belly turned to the sun, he lifts one hand to say good day.",
  },
  esperanza: {
    look: "A second, smaller pair of arms under the first, for whatever is just arriving.",
    pic: "Esperanza Quiroga, a midwife who has delivered four hundred people, and grown arms as well; fifty, broad, strong and unhurried, dark brown skin, a great crown of black curls with one white streak through it. The one change: four arms. Below her strong, ordinary arms a second pair grows from her ribs, bare, slender and half as long, perfectly made, with small, fine, clean hands, made for the smallest work. The two large arms hang open at her sides, a little out from the body; the two small ones are held in front of her, bare to the shoulder, the small hands lightly cupped as if to take something that is just arriving. All four arms are seen whole and are of the same skin. The garment, a clean washed-out blue, is cut for four arms. She looks at us, and is satisfied with how we are doing.",
  },

  // The great ones.
  // Terratos: a body thought out for heavy work in hard vacuum and free fall, one mouth, some with a human face, seen doing ordinary things, and nobody
  // finds them strange. Asked for so by the owner, 2026-12-23 (WORLD.md has the words). The other three are Ulla, Fourth Gate and Norm.
  bernadette: {
    look: "A terrato, a lifter: a barrel, with two tentacles that can stop a ship.",
    pic: "Bernadette Sloan, a rigger who lifts whole ships by herself, at lunch with four of her crew, all in a row on a beam above a dock: a terrato, a lifter, a barrel of a body with two tentacles far thicker than the others and a broad, broken-nosed human face under a red headscarf and a great deal of blonde hair, built for heavy work in hard vacuum: hide like a tyre with tread where it grips, one mouth, eyes where a load can come from under lids that shut airtight, fins that give off heat, nothing for show; rust red, paler where it grips, with old white scars. One tentacle holds on to the beam, a thin one passes somebody the salt. She is telling a story with her mouth full, and the crew laugh.",
  },
  // The name and the fingers: asked for so by the owner, 2026-12-23.
  obuya: {
    look: "Fingers that divide, and divide again, down to the width of a nerve.",
    pic: "Doctor Weight, a surgeon of about sixty, a spare, slightly stooped man with a long nose, a crooked, tired, amused mouth, rumpled grey hair and plain round glasses pushed up on the forehead. The one change: his hands. The fingers are half as long again as ours, each with one joint more, and at the last joint every finger divides into three finer ones. A long, plain surgical coat of steel grey with a high collar, sleeves to the elbow, a wool scarf.",
  },
  usher: {
    look: "He had a human body made for himself, and it is warmer than the Court allows.",
    pic: "Low Fever, an officer of an ancient, cold, alien court, who had a human body made for himself and was put off his ship because it is too warm: a very tall, very straight, ageless man with skin of an exact, even, pale platinum colour, silver-white hair drawn back without one strand out of place, and a face so symmetrical that one looks twice. The one change is that he is warm, and it shows from across a room: from the breastbone up through the throat, and in the ears, the nose, the lips and all ten fingers, a deep rose light glows through the skin from inside, as through a hand held before a strong lamp, with the fine branching of the veins dark in it, while the brow, the cheekbones and the shoulders stay pale platinum; a faint steam rises from his shoulders in the cold, and his eyes are half closed with pleasure. A severe, pale gold robe of state, open at the throat and breast, and round it, clutched with both hands, an enormous, cheap, tartan wool blanket.",
  },
  claire: {
    look: "A princess of the Court, very tall and grey and pleated, with a mop.",
    pic: "Claire, a princess of the Lishanist Court who came aboard as cargo: very tall, narrow, silver-grey, a long smooth bare head, large calm eyes looking down, and a mantle that hangs in a thousand exact pleats to the ground, so that nobody can say where cloth ends and skin begins. In both long hands she holds an ordinary wooden mop, and there is a puddle on the floor.",
  },
  wilf: {
    look: "Two arms, two legs, knees: a single human body, and quite new.",
    pic: "Wilf Okafor, who was one of four hundred people in one single great body, and stepped out of it, and has gone back to being one man: thirty-one, slight, shy, dark brown skin, short hair, a very ordinary, very kind face. The one change is that he has none: two arms, two legs, ten fingers, the most ordinary human body there is, and quite new: he has one trouser leg rolled up and is looking at his own knee with quiet amazement, and then at us. A cardigan, a shirt buttoned one button wrong.",
  },

  // In escape pods and at docks.
  maud: {
    look: "Her left arm is a young man's, out of her own stock.",
    pic: "Maud, who hires out arms, a frail, white-haired, very ladylike woman of seventy-five with pale papery skin and an absent smile. The one change: her left arm, which is somebody else's: a young, dark brown, splendidly muscled arm with a blue swallow tattooed on the forearm and a leather strap round the wrist, joined at the shoulder without a seam and worn as one wears a good handbag. A lilac dress with a lace collar and no sleeves, so that it can be seen, a string of pearls. The strong hand holds a tiny teacup very delicately.",
  },
  doreen: {
    look: "Pearls grow in her plaits, and she counts on them.",
    pic: "Doreen Akintola, purser on the moon run, a stately, precise Yoruba woman of sixty with a strict mouth and merry eyes. The one change: her hair grows pearls: dozens of long, thin, grey-black plaits to the waist, and every few centimetres in each of them a real pearl has grown in the hair itself, cream, grey, pink and black, hundreds in all, like the beads of an abacus; she is running one plait through her fingers and counting. A dark blue ship's purser's jacket with worn gold braid. A blue book under her arm.",
  },
  szabo: {
    look: "Hands glazed like a dish, which feel no heat.",
    pic: "Ferenc Szabo, who cooked wrecks for food and iron, a big, stooping, melancholy man of sixty with a grey moustache and heavy eyebrows. The one change: his hands and forearms, which feel no fire. To above the elbow the skin is smooth, thick and glossy like the finest old pale green celadon, with a net of hair-fine crackle and one tiny chip at a knuckle, warm and alive and moving like skin. A white cook's jacket with the sleeves rolled up over it, a cloth through the apron string. In his bare palms he holds a small iron pan that glows dull red, and offers it to us.",
  },
  // The suit and the wolf's fur: asked for so by the owner, 2026-12-23.
  petty: {
    look: "A wolf's winter coat where others have hair, and a three-piece suit.",
    pic: "Graham Petty, who assesses wounds for insurers, a slim, correct man of forty in an immaculate three-piece charcoal suit, white shirt, silver tie. The one change: instead of hair he has the winter fur of a wolf, thick, silver-grey with black guard hairs, from a sharp line above the forehead over his head, down before the ears like whiskers, down the nape into his collar and out again at the cuffs over the backs of his hands, brushed and quite real. The face is a bare, pale, patient human face with light grey eyes. He holds a slim folder and a pen.",
  },
  luis: {
    look: "His wrestler's mask is his own skin.",
    pic: "Luis Marte, a professional wrestler who got up after every fall, a huge, soft, good-natured man of forty-six with cauliflower ears and a broken nose. The one change: his wrestler's mask, which he can no longer lose, because it is his own skin: from the crown of the shaven head to the jaw his face is patterned with great sharp-edged flames in scarlet, white and gold round the eyes and the mouth, smooth, living skin with stubble and laughter lines in it. A worn, short, quilted satin gown over a bare chest, a towel round his neck, taped wrists, both hands out to be shaken.",
  },
  agnieszka: {
    look: "Eyes made for a ward at night.",
    pic: "Agnieszka Dudek, a night nurse, who always goes to the worst first, thirty-nine, pale, narrow-faced, kind and brisk, light brown hair cut very short all over. The one change: her eyes, made for the dark: enormous, twice as high and twice as wide as anybody's, round, set in a skull that has made room for them, all pupil, black and wet and deep, with a hair-thin ring of silver round each and one point of sun in it. A small nose and a small, ordinary, friendly mouth under them; the head held a little to one side, like somebody who has heard a sleeper turn over. Quiet and tender, not a doll, not a cartoon, not an animal and not one of the grey visitors of the films: a real woman with real skin and tired lines. She rolls a white bandage without looking at it. Pale grey clothes.",
  },
  abernathys: {
    look: "Six people whose hair has grown into one plait. What one of them knows, all of them know.",
    pic: "The Abernathys, a family of six who salvage drifting cargo, together in one formal family portrait, close to each other: a grandmother, a father, a mother, two half-grown girls and a small boy, freckled, long-faced, all in their best clothes, greys and browns. The one change: their hair, thick and copper-red, white at the grandmother's temples, grows together into one single plait, as thick as an arm, which goes from head to head, over shoulders and round all six of them, and holds them in one thought: all six heads are tilted to the same side at the same angle, with the same half-smile, just about to say the same word.",
  },
  nasrin: {
    look: "A snow leopard's tail, worn over the arm like a stole.",
    pic: "Nasrin Vahidi, who collected debts for banks, a small, immaculate Persian woman of forty-eight, black hair cut like a ruler, very fine dark eyebrows, a friendly smile that waits. The one change: the tail of a snow leopard, as long as she is, thick, silver-white with smoky black rosettes, which comes out under the back of her coat through a slit a good tailor has made for it, and lies over her left arm like a stole, its tip moving. A long, narrow, pearl-grey coat with covered buttons, grey gloves, a very small notebook.",
  },
  ngaire: {
    look: "Arms down to the knee, and seven fingers on each hand, for nets.",
    pic: "Ngaire Tautari, who netted loose cargo for forty years, a small, weathered, square, cheerful woman of sixty-eight, brown skin, short white hair. The one change: her arms and hands, made for nets: the forearms are half as long again as anybody's, lean and sinewy, so that her hands hang below her knees, and each hand is long and broad and has seven fingers, five long brown knotted fingers with a thumb on either side of them, as evenly and naturally made as if everybody's were. One arm hangs down its whole length at her side, the open hand spread flat towards us so that all seven fingers can be counted; the other is raised beside her and holds out to us the loose end of an orange cord, a small piece of orange net over that wrist. Sleeves end at the elbow. Thick, much-mended dark blue clothes.",
  },
  lucian: {
    look: "Each finger of his right hand ends in a brush, each brush in its own colour.",
    pic: "Lucian Abbey, a sign-writer who forged cargo marks on scrap iron, thirty-five, thin, elegant, exacting, dark brown skin, a small pointed beard, one eye narrowed at us as if we were spelled wrong. The one change: the fingertips of his right hand, each of which runs out into a fine, pointed brush of his own sable-black hair, and each brush is wet with its own colour, which comes from within the finger: signal red, white, cobalt blue, black and gold. An old velvet jacket, spotless but for the right cuff.",
  },
  ifeoma: {
    look: "The pattern of her gown goes on over her skin.",
    pic: "Admiral Ifeoma, a retired admiral, an immense, magnificent lady past eighty, one hand on her hip, looking at us as at somebody who is late. The one change: the pattern of her gown goes on over her skin without a break, fine gold figures on dark brown, over face, neck, arms and hands. A wide gown and a huge tied head-wrap of the same cloth, violet, orange and gold, gold rings, gold sandals.",
  },
  // The bartender with feathers: asked for so by the owner, 2026-12-23.
  fatoumata: {
    look: "Feathers, where other people have hair.",
    pic: "Samira Haddad, who keeps a bar, and finds hands for whoever needs them, for a cut, a woman in her thirties with one hand on her hip and an innocent smile. The one change: feathers in place of hair, a high crest of dark plumes with a copper and green sheen, going down the sides of her neck, and again at the elbows. A white shirt with the sleeves rolled up, a black waistcoat, black trousers, a steel shaker in one hand.",
  },
  warden: {
    look: "A terrato, who lay across a gate of the Court for sixty years and kept it shut.",
    pic: "Fourth Gate, who served the Court for sixty years as a living gate, reading a bedtime story to a child of his, in a different voice for each animal: a terrato, broad and flat as a round door and ridged like a bulkhead, built for heavy work in hard vacuum: hide like a tyre with tread where it grips, one mouth, eyes where a load can come from under lids that shut airtight, fins that give off heat, nothing for show; rust red, worn smooth along the edge where the gate closed. A child lies against him, nearly asleep; one tentacle holds a small picture book before the nearest eyes, another has the blanket, a third holds on to the wall.",
  },
  sunny: {
    look: "Antlers, in velvet, with the stakes hung on them.",
    pic: "Sunny Ramaswamy, a bookmaker who pays when fights go badly, a plump, splendid, amused Tamil woman of fifty with one eyebrow up. The one change: a pair of tall, slim, finely branching antlers that rise from her piled-up black hair, still in soft dark brown velvet, and hung with thin gold chains and dozens of tiny brass tags without writing. A close-draped evening gown of heavy aubergine silk, rings on every finger. She holds up three fingers.",
  },
  // The feet: asked for so by the owner, 2026-12-23.
  junho: {
    look: "Four hands: his feet are the second pair.",
    pic: "Jun-ho Baek, a catcher in a circus who never missed a throw, a lean, patient, good-looking Korean man of thirty-eight with a crooked nose. The one change: his feet, which are hands. Bare below cropped trousers, long, supple and strong, with long toes and a thumb, as clever as any hand, one of them held out open to us with chalk on the palm, two plain rings on its toes. An old, close-fitting circus jacket in dark red and cream, darned at the shoulder. He sits in the air with his knees drawn up, quite at ease.",
  },
  wiebke: {
    look: "The nail of one forefinger is a boning knife, as long as her forearm.",
    pic: "Wiebke Harms, a butcher who splits wrecks, a tall, rosy, strong woman of forty-four with thick blonde plaits pinned round her head and a level look. The one change: the nail of her right forefinger is a boning knife, and it is as long as her whole forearm: one straight, slim blade of clear, honey-coloured horn, two fingers wide where it leaves the finger, tapering to a point, honed to an edge one can see, the sun shining right through it so that it glows amber along its whole length. She holds that hand up in front of her breast and the blade lies slantwise across her dark clothes from one side of her body to the other, wholly visible, its flat towards us, as calmly as one shows a good tool. Every other nail is short and scrubbed. Dark ox-blood clothes, and over them a plain heavy white cloth wrapped once round the hips.",
  },
  norm: {
    look: "A terrato, and the largest there is.",
    pic: "Norm, who shoves ships about in dry dock, in the shower after his shift: a terrato, a pusher, short, square, all shoulder, a dark, bearded human face set deep between them, eyes shut, singing, built for heavy work in hard vacuum: hide like a tyre with tread where it grips, one mouth, eyes where a load can come from under lids that shut airtight, fins that give off heat, nothing for show; red-brown, paler where it grips. Water hangs about him in beads and rags, as it does without a down. With the tip of one immense tentacle he holds, very carefully, a dainty pink bottle of hair care with a flower on it, and has a small white crown of foam.",
  },

  // Twelve more, 2026-12-27. Who is a terrato among them is built for one trade as the others are: Oksana a table on four pillars, Dot a ball with a wrecking ball for a hand.
  oksana: {
    look: "A terrato as broad and flat as a table for ten. Her partners' footprints are worn into her back.",
    pic: "Oksana Bilyk, the bottom of a human pyramid of nineteen people: a terrato, a body broad, low and square like a big table for ten, with a perfectly flat back and rounded edges, thick smooth deep teal-green hide like a tyre's, on exactly four short thick pillar-like tentacles, one at each corner, each ending in a broad flat pad. In the middle of the narrow side in front one human face, broad and round, about forty-five, rosy cheeks, short black hair with a fringe, a gold tooth. All over her flat back the soles of many bare feet are worn pale and smooth into the hide, in pairs.",
  },
  achille: {
    look: "His legs are each longer than a grown man is tall, and he puts his feet down as if the floor were asleep.",
    pic: "Achille Fontenot, who taught ballroom dancing for sixty years, a slender, very upright, dignified Black gentleman of over seventy with short white hair and a thin white moustache, in a short, close, plum-red jacket and narrow cream trousers. The one change: his legs. He has two, as everybody has, but each is longer than a grown man is tall, slim and strong, with one knee and an ordinary foot in a polished black shoe, so that his hips are above the heads of the others.",
  },
  dot: {
    look: "A terrato, round as a ball. One of her four arms ends in a wrecking ball, and she tries to hide it.",
    pic: "Dot Kowalski, a wrecker who knocked ships down with other ships: a terrato, a big round ball of a body with thick smooth navy-blue hide like a tyre's, and in the front of it one quite small, sweet, pointed human woman's face of about thirty-five with freckles, round spectacles and neat fair hair with a parting. Exactly four thick tentacles, of which the fourth ends in an enormous, hard, scarred ball as big as a barrel, which she would rather nobody noticed.",
  },
  tariq: {
    look: "Six long arms around a short trunk, like the spokes of a wheel, and no legs at all.",
    pic: "Tariq Benali, a juggler of twenty-eight, a slim, dark-eyed, cheeky North African man with black curls, a small moustache and one gold earring. The one change: he has a head and a short, strong trunk, and round this trunk, like the spokes of a wheel, exactly six long, bare, sinewy brown human arms with a hand each, and no legs: two at the shoulders, two at the middle, two at the hips. A sleeveless, close, mustard-yellow wrestling suit with six openings. Nine things are in the air around him.",
  },
  gwen: {
    look: "Under her chin sits a red pouch. When she speaks up it is as large as a beach ball, and the whole harbor hears her.",
    pic: "Gwen Pritchard, a union steward who called out whole harbors, a small, square, weathered Welsh woman of sixty with a strong jaw, short iron-grey hair and very blue eyes. The one change: her throat. From the chin to the breastbone she has a pouch of bright red, thin, living skin as a frigate bird has; at rest it hangs in soft folds like a scarf, and when she speaks to more than two people it stands out in front of her, round and tight, as large as a beach ball. A thick dark docker's jacket, sleeves rolled up, a pencil behind the ear, a clipboard.",
  },
  kostas: {
    look: "A pouch of his own skin across his belly, as a kangaroo has. It is always full, and it rattles.",
    pic: "Kostas Vellis, who smuggled weapons into the dark city, a broad, cheerful, sun-browned Greek man of sixty-six with a white stubble beard, a gap between the teeth and innocent eyes. The one change: his belly, which is a pouch: a deep, wide pocket of his own strong skin across the whole front of him from hip to hip, as a kangaroo has, open at the top, and things of all kinds look out of it. A short open jacket and a shirt that ends above the pouch, wide trousers.",
  },
  buzz: {
    look: "Eyes like a chameleon's, in two little turrets. Each looks where it likes.",
    pic: "Buzz Halloran, a sports announcer, now the voice of Rebel Radio, a lively, long-faced, red-haired man of fifty-two with a big mobile mouth and a great wave of hair. The one change: his eyes, which are a chameleon's: two round turrets of fine-grained, freckled skin that stand out to the sides of his face, with a small bright eye at the tip of each, and each looks somewhere else. A loud checked jacket, a loosened tie, headphones round the neck, a small battered steel microphone in the hand.",
  },
  haroldIris: {
    look: "Two heads on one body. He has the left arm, she has the right one.",
    pic: "Harold and Iris, married for forty years, who had themselves joined in one body: one sturdy, comfortable, ordinary body with two arms and two legs and a very broad pair of shoulders, and on it, side by side, two heads of people of about seventy: on the left Harold, bald, round, mild, with thick glasses, and on the right Iris, narrow, lively, with a silver bob and a raised eyebrow. One wide knitted cardigan with two collars. His hand and her hand are folded in each other in front of them.",
  },
  verity: {
    look: "A shark's skin, grey on top and pale below, a fin through the back of her jacket, and she never stands still.",
    pic: "Verity Cole, a lawyer who sued whole fleets, a tall, slim, very elegant Black woman of fifty in a severe, narrow, dark charcoal suit, close-cropped hair. The one change: her skin is a shark's, smooth slate grey on the back of head, neck and hands and pale on face and throat, and out of a neat slit in the back of her jacket rises one curved grey fin. She has to keep walking to breathe, so she is always in the middle of a long stride.",
  },
  ambrose: {
    look: "Mushrooms grow out of his shoulders and his head, in steps, like the ones on an old tree.",
    pic: "Ambrose Toller, a mushroom farmer who grew them on himself, a tall, stooping, soft-spoken, pale man of sixty-three with a long kind face and pale eyelashes. The one change: mushrooms grow on him, out of his shoulders in broad overlapping shelves, cream, ochre and rust, like epaulettes, and in a thick cluster of round caps on the top of his head in place of hair. A brown, collarless, open-shouldered linen shirt cut to leave them room, a small curved knife at the belt.",
  },
  breshka: {
    look: "A Melk: broad, bent, tusks, and forearms like saws, with a notch in them for every ship.",
    pic: "Breshka, a Melk, an alien between an ape and a mantis, who boarded ships for Talok and was never paid: very broad in the shoulders and bent forward, taller than a human though she stoops, a broad flat head with a heavy brow and jaw and two small tusks, small deep-set orange eyes far apart, a rust-brown mane tied back over a dark bottle-green hide, and two long forearms edged with black teeth like a saw, many of them filed with small notches. Old boarding armour in three colours of other people's hull paint, and over it somebody's knitted scarf. She is not a monster and not a joke: a tired professional who wants her money.",
  },
  moira: {
    look: "Eight inches tall, in proper work clothes, with a wrench to match.",
    pic: "Moira Finch, an inspector of pipes from the inside, a brisk, wiry, brown-haired woman of thirty-nine with a smudge on her cheek. The one change: she is eight inches tall, in every proportion like anybody else. Grey overalls with many tiny pockets, a coil of thread for a rope over the shoulder, a wrench as long as a match, a lamp on the forehead that is switched off. She is always seen beside something of ordinary size.",
  },
} as const satisfies Record<PersonId, Looks>

/** Two who never come aboard, for their pictures. */
export const VOICES = {
  provost: {
    name: "The Provost", was: "commands the siege",
    pic: "The Provost, of the Lishanist Court, the last one aboard a vast ship built for nine hundred: very tall, narrow, silver-grey, a long smooth face with large eyes and a high bare forehead, a mantle in a thousand pleats, creased for the first time in his life, and out of breath, one hand on the wall beside a shutter.",
  },
  jennifer: {
    name: "Jennifer Holdstal", was: "chair of the Security Committee, Viviston",
    pic: "Jennifer Holdstal, who defends Viviston: tall, very strong, close-cropped grey hair, one machine eye, arms folded high, a plain dark coat. She has just shouted at somebody and is exact again.",
  },
} as const

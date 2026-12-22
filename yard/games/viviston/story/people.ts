// Thirty people who can come aboard. `habit` is for whoever gives them a rule; the player never reads it, or `face`.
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
    name: "Tam Ferrier", was: "kept a fog signal", from: "hard",
    habit: "Counts to three under his breath and then makes a very loud noise.",
    aboard: "WHERE DO YOU WANT ME? Sorry. Where do you want me?",
    leaves: "He said goodbye. They'll have heard it in the city.",
    onHer: "A wide open throat on top, just behind the bow.",
    face: "A big soft man of sixty-five with a barrel chest, ruddy skin, white stubble and a knitted hat pulled down over cotton wool in both ears. Mouth a little open, about to speak. Odd: his neck is as wide as his head and ribbed like a bellows.",
  },
  pim: {
    name: "Pim de Graaf", was: "threw stones at pickets", from: "hard",
    habit: "Throws whatever is nearest. Can't hold on to a thing for long.",
    aboard: "He threw a tin at us. Then he asked if he could come.",
    leaves: "He'd like his tin back.",
    onHer: "A sling of skin behind the third rib that never quite stops swinging.",
    face: "A wiry boy of thirteen, sunburnt, fair hair cut by himself, a front tooth gone, scabs on both elbows. He looks past us at something he could hit. Odd: his right arm is plainly longer than his left.",
  },
  ulla: {
    name: "Ulla Brandt", was: "worked the anchor winch", from: "hard",
    habit: "Never lets go of anything first.",
    aboard: "She shook our hand at four o'clock. It's gone six.",
    leaves: "She had hold of the rail for two days.",
    onHer: "A fist of bone round the anchor chain, shut.",
    face: "A square woman of fifty with forearms like a baker's, grey plait, broken nose, calm pale eyes, oilskins. She is holding the edge of the picture. Odd: her fingers have grown together in pairs.",
  },
  keepDry: {
    name: "Keep Dry", was: "born a Porter, resigned", from: "hard",
    habit: "Carries twice what anybody else can and puts it down very gently.",
    aboard: "He got his name off a crate. We haven't told him.",
    leaves: "He carried his own bag. We'd never seen him carry only one.",
    onHer: "A second pair of shoulders under the racks.",
    face: "Not human. A very young Porter of the Orders: huge, slab-sided, slate-grey hide with a sheen like wet stone, four arms, a small worried face low between the shoulders, tiny round ears. KEEP DRY is copied across his chest in wobbly white paint.",
  },
  sixtieth: {
    name: "The Sixtieth Clerk", was: "stamped forms all night", from: "hard",
    habit: "Hands everybody a form. They can't start until it's filled in.",
    aboard: "I've brought the forms. I don't know why. I always bring the forms.",
    leaves: "She left us the pink copy.",
    onHer: "A little black arm with a stamp on the end. It goes when she's nervous.",
    face: "Not human. A Clerk of the Orders: narrow as a heron, dove-grey skin, six long fingers on each hand, ink to the second knuckle, large wet dark eyes, a stiff black collar. She clutches a folder to her chest. One eye is watching the door by itself.",
  },
  lunt: {
    name: "Miss Lunt", was: "listened at doors, professionally", from: "hard",
    habit: "Hears what a ship means to do a turn before it does it.",
    aboard: "They're talking about you. Do you want to know, or not?",
    leaves: "She'd packed before we'd decided.",
    onHer: "An ear, port side, near the bow. It's just an ear.",
    face: "A tiny woman of seventy-eight, light brown skin, a good wool coat, a hat with a pin, head tilted, lips pressed together so as not to smile. Odd: her ears are enormous, thin as petals, and turn separately.",
  },
  bashir: {
    name: "Bashir Noor", was: "lit lamps in Viviston", from: "hard",
    habit: "Keeps count of the lights. Works harder the fewer there are.",
    aboard: "There were forty when I left. How many is it now?",
    leaves: "He took the lamp with him, and then he brought it back.",
    onHer: "One lamp at the bow. It gets lit every evening, whatever else is going on.",
    face: "A thin man of forty-five, deep brown skin, trimmed grey-black beard, tired kind eyes, a municipal jacket with a brass number. Odd: the tips of his fingers glow, very slightly, like a stove going out.",
  },
  colin: {
    name: "Colin", was: "a gardener, now moss", from: "hard",
    habit: "Slow. There's a little more of him every turn, and most where it's wet.",
    aboard: "That's Colin, on the wall. He says hello. It takes a while.",
    leaves: "We got most of him into a bucket.",
    onHer: "Green along the waterline. There's more of it every day.",
    face: "No longer human. A patch of thick bright moss on a black steel wall, roughly the shape of a man leaning, with two small ferns where the eyebrows would be and a pair of wire spectacles hung on it by somebody thoughtful.",
  },
  esperanza: {
    name: "Esperanza Quiroga", was: "delivered babies and calves", from: "hard",
    habit: "Whatever's growing comes on faster with her about. Sometimes it's twins.",
    aboard: "You're further along than you think.",
    leaves: "She washed her hands, and as many of ours as she could reach.",
    onHer: "Soft buds down the left side. We haven't asked what they'll be.",
    face: "A short strong woman of fifty-eight, brown skin, black hair in a net, sleeves rolled above the elbow, a rubber apron, looking us over as if we were a cow. Odd: she has a third hand, small and very clean, folded at her waist.",
  },

  // The great ones.
  bernadette: {
    name: "Bernadette Sloan", was: "crane, Viviston docks, licensed", from: "boss", great: true,
    habit: "One lift, of anything, however heavy. Then she has her break.",
    aboard: "They had me down as equipment.",
    leaves: "There's work going on the east dock, she says.",
    onHer: "A long jointed neck folded down her back, with a hook on it.",
    face: "No longer human. A woman who has been made into a dockside crane: sixty feet of jointed bone and yellow-painted hide seen from below, and at the top, small, a broad freckled face of about fifty with a cigarette behind the ear. A customs tag is tied round one leg: ITEM 4116.",
  },
  obuya: {
    name: "Dr. Henrike Obuya", was: "grew us, years ago", from: "boss", great: true,
    habit: "Looks at a thing that's finished and finds something to improve.",
    aboard: "I did your spine. I'd do it differently now.",
    leaves: "Stand up straight. No. All of you.",
    onHer: "The long seam down her back, sewn again in small neat stitches.",
    face: "A tall stooped woman of seventy, very dark skin, close white hair, half-moon glasses, a chewed pencil, a cardigan buttoned one hole out. She is looking at our back. Odd: her hands are thirty years younger than she is.",
  },
  usher: {
    name: "The First Usher", was: "Usher, with nobody left", from: "signal", great: true,
    habit: "Holds the door. Whoever he lets go first does very well out of it.",
    aboard: "After you. No, I insist. Oh. Thank you.",
    leaves: "He shut the door so quietly that we keep going to check.",
    onHer: "A door in her side with a brass handle. It's the only straight thing on her.",
    face: "Not human. An Usher of the Orders: seven feet tall and thin, a wading bird's build, plum-black skin, a long mild face with no chin, white gloves, a very large hat held to his chest. His knees bend backwards. He is standing slightly to one side to let us past.",
  },
  wilf: {
    name: "Wilf Okafor", was: "one of us, before", from: "signal", great: true,
    habit: "Comes back. So does whatever he's carrying.",
    aboard: "I went home. It was very quiet.",
    leaves: "He says he'll give it another go. We've kept his place.",
    onHer: "His old lamp, amidships. We'd left the bulb in.",
    face: "A stocky man of fifty-odd, brown skin, bald, good new coat, sitting very upright with both hands on his knees as if he is pleased with them. Odd: his outline is soft down one side, where he used to be joined on.",
  },
  maud: {
    name: "Maud", was: "somebody's sister, we think", from: "signal", great: true,
    habit: "Can't see a hand idle. Gives it something to do.",
    aboard: "One of you still has my ladder.",
    leaves: "She took a ladder. It wasn't hers.",
    onHer: "A ladder up the outside, bolted on at both ends.",
    face: "A rangy woman of sixty, weathered olive skin, headscarf, anorak, a suitcase tied with string, standing up in a boat where nobody should stand. She is pointing at one of us. She looks a little like everybody.",
  },

  // In lifeboats and in ports.
  doreen: {
    name: "Doreen Akintola", was: "purser on a ferry", from: "anywhere",
    habit: "Counts everything twice. Can't bear a container going that nobody wrote down.",
    aboard: "Don't tell me how many. I'll count.",
    leaves: "It's all in the blue book. The red one's private.",
    onHer: "Small white teeth along the rack rail, one for each container.",
    face: "A broad woman of sixty, dark skin, cropped grey hair, one pair of glasses on her nose and another pushed up on her head, cardigan under a ferry company's jacket. Odd: her right thumb is worn flat and shiny from counting.",
  },
  szabo: {
    name: "Ferenc Szabo", was: "cooked for two hundred", from: "anywhere",
    habit: "Makes a little go round. There's always a second helping.",
    aboard: "Hands up who hasn't eaten. One hand each.",
    leaves: "There's soup for a week. After that it's up to us.",
    onHer: "A second stomach, low down. It steams in the mornings.",
    face: "A small round man of fifty-five, pink, black moustache, apron, a ladle he has forgotten he is holding. Odd: his belly has a neat iron door in it with a latch.",
  },
  petty: {
    name: "Graham Petty", was: "assessed damage for insurers", from: "anywhere",
    habit: "Writes down every wound. Each one's worth something later.",
    aboard: "I'll need to see where it hurts. Then I'll need it in writing.",
    leaves: "He says we were never covered for any of this.",
    onHer: "A small painted number beside every scar.",
    face: "A pale man of forty, thinning ginger hair, short-sleeved shirt and tie, a tape measure, the look of somebody who has been shouted at on doorsteps. Odd: he has no eyebrows, and a scar where each was, numbered 1 and 2.",
  },
  luis: {
    name: "Luis Marte", was: "lost wrestling matches professionally", from: "anywhere",
    habit: "Good at being thrown. Gets up better than he went down.",
    aboard: "I've lost six hundred fights. I'm very good at it.",
    leaves: "He fell all the way down the gangway for us.",
    onHer: "Thick grey callus all down her belly.",
    face: "A heavy man of forty-eight, light brown skin, cauliflower ears, a sequinned robe gone at the elbows, gold front tooth, gentle smile. Odd: his back and shoulders are plated with callus like an armadillo's.",
  },
  agnieszka: {
    name: "Agnieszka Dudek", was: "night nurse, burns ward", from: "anywhere",
    habit: "Goes round last thing and sits with whichever wound's the worst.",
    aboard: "Which one's bleeding? Which one's bleeding most?",
    leaves: "She did her round before she went.",
    onHer: "Two small hands on one long wrist. They fold when there's nothing to do.",
    face: "A spare woman of thirty-five, white skin, shadows under her eyes, fair hair pinned flat, a watch pinned upside down on her chest, soft shoes. Odd: her eyes shine green like a cat's when the light catches them.",
  },
  abernathys: {
    name: "The Abernathys", was: "family of six, once", from: "anywhere",
    habit: "There are about forty of them now. Each one fetches something small.",
    aboard: "Some of them are in the rigging. Some of them are still arriving.",
    leaves: "They all went at once, except one. Then that one went.",
    onHer: "Something like gulls along every rail. They turn their heads together.",
    face: "No longer human. Some forty large grey and white birds crowded along a rail, most with ordinary brown human eyes. One wears a child's hair ribbon. One, at the end, is wearing a tie. All of them are looking at the sandwich just out of the picture.",
  },
  nasrin: {
    name: "Nasrin Vahidi", was: "collected debts for banks", from: "anywhere",
    habit: "What's taken from us comes back, and a bit over.",
    aboard: "Who owes you? Start with the small ones.",
    leaves: "She says we're straight. We'd been worried about that.",
    onHer: "A thin arm folded flat that opens when somebody takes something.",
    face: "A slight, neat woman of forty-four, olive skin, dark bob with one white streak, grey suit, sensible shoes, a briefcase chained to her wrist. She is smiling as if she has all day. Odd: the two halves of her face are exactly the same.",
  },
  ngaire: {
    name: "Ngaire Tautari", was: "mended nets, forty years", from: "anywhere",
    habit: "Ties things together, so one hand can hold two.",
    aboard: "Hold this end.",
    leaves: "She tied off what she was doing. We don't dare undo it.",
    onHer: "Netting between the ribs, with knots in it the size of doors.",
    face: "A big handsome woman of sixty-two, brown skin, long grey hair, chin tattoo, reading glasses on a cord she has re-knotted many times, a net across her knees. Odd: her fingers have two more joints than they need.",
  },
  lucian: {
    name: "Lucian Abbey", was: "painted names on ships", from: "anywhere",
    habit: "Paints a thing as something else, and for a while it is.",
    aboard: "You're spelled wrong. Did you know you were spelled wrong?",
    leaves: "He's signed us. It's quite small.",
    onHer: "Her name on the bow in fresh white, with all three O's.",
    face: "A lanky man of thirty, very dark skin splashed with white paint, paper hat, brush behind each ear, one eye shut to check a straight line. Odd: the freckles on his arms are tiny letters.",
  },
  ifeoma: {
    name: "Great-Aunt Ifeoma", was: "retired, and staying retired", from: "anywhere",
    habit: "Sleeps through everything. Once, when it's very bad, she gets up.",
    aboard: "Wake me if it's serious.",
    leaves: "We carried her down in the chair. She didn't wake up.",
    onHer: "A round window with a curtain. The curtain's always drawn.",
    face: "A very old, very large woman asleep in an armchair, black skin, magnificent orange headwrap, both hands folded on a stick. Two medals are pinned to the back of the chair, where she would rather nobody noticed. Odd: the stick is worn at the wrong end.",
  },
  fatoumata: {
    name: "Fatoumata Diallo", was: "moved things at night", from: "anywhere",
    habit: "There's always room for one more than the papers say.",
    aboard: "You've room for one more. Don't look behind the pump.",
    leaves: "She says there was never anything behind the pump.",
    onHer: "A bulge behind the pump.",
    face: "A woman of thirty-three, dark brown skin, a big quilted coat with a great many inside pockets, bare feet, bright innocent face. Odd: she casts a rather larger shadow than she should, and it is carrying something.",
  },
  warden: {
    name: "The Fourth Warden", was: "guarded one door, always", from: "anywhere",
    habit: "Stands in front of one thing and can't be moved off it.",
    aboard: "Which door is mine? I'd like a door, please.",
    leaves: "He asked who'd be minding the door. We said we would.",
    onHer: "A round black shield over the middle rib. We've put a door behind it.",
    face: "Not human. A Warden of the Orders: a beetle's build, upright, seven feet of glossy black shell with one worn patch at the shoulder where he has leaned on a wall for nineteen years. Small amber eyes, a ring of keys, no idea where to stand.",
  },
  sunny: {
    name: "Sunny Ramaswamy", was: "bookmaker, barred from racecourses", from: "anywhere",
    habit: "Takes a bet on every fight, and pays out when it goes badly.",
    aboard: "I've got money on you. Not a lot.",
    leaves: "She paid everybody out. None of us could remember betting.",
    onHer: "A row of little coloured lamps. She says they mean something.",
    face: "A plump woman of fifty, brown skin, checked jacket, three wristwatches, a stub of pencil, one eyebrow up. Odd: her left eye is a small dial with a needle, and the needle is just off the middle.",
  },
  junho: {
    name: "Jun-ho Baek", was: "circus catcher, dropped nobody", from: "anywhere",
    habit: "Catches. If it's in the air, whoever threw it, it's his.",
    aboard: "Somebody jump off something. I want to get my eye in.",
    leaves: "We threw him his bag. Obviously he caught it.",
    onHer: "One long arm hanging upside down with the hand open.",
    face: "A lean man of thirty-eight photographed upside down, hanging by his knees, chalk on his hands, plain grey tights, patient expression, black hair standing away from his head. Odd: his wrists are as thick as his ankles.",
  },
  wiebke: {
    name: "Wiebke Harms", was: "butcher, like her mother", from: "anywhere",
    habit: "Gets one more cut out of anything.",
    aboard: "Show me what you've been throwing away.",
    leaves: "She left us the knives. She took the good one.",
    onHer: "A blade of bone that folds away into its own groove.",
    face: "A tall raw-boned woman of forty-two, white skin, red hands, cropped fair hair, striped apron, steel mesh glove on the left hand. She is looking at a dreadnought the way you would look at a side of beef. Odd: her teeth are all incisors.",
  },
  norm: {
    name: "Little Norm", was: "a tugboat, by choice", from: "anywhere",
    habit: "Shoves. Nothing's too big if he can get round behind it.",
    aboard: "I'm only small but I can shove.",
    leaves: "He hooted all the way out.",
    onHer: "A tug, grown in at the stern. He still hoots at bridges.",
    face: "No longer human. A blunt, tubby living tugboat forty feet long, rust-red hide, old tyres along his sides, one short funnel, and two round delighted eyes where the wheelhouse windows should be.",
  },
} as const satisfies Record<string, Person>

/** Two who never come aboard, for their pictures. */
export const VOICES = {
  provost: {
    name: "The Provost", was: "commands the siege",
    face: "Not human. There is only ever one Provost: very old, tall, stooped, silver-grey skin in many neat folds, three fingers and a thumb on each hand, a high collar that is perfectly clean. Shirtsleeves rolled, palms black with grease, badly out of breath. He looks like somebody's grandfather who has been moving furniture.",
  },
  adeyemi: {
    name: "Mrs. Adeyemi", was: "Berthing, Viviston",
    face: "A very small woman of sixty-six, dark brown skin, grey braids pinned up, two cardigans, fingerless gloves, a clipboard with a torch tied to it. She is looking up, and up. Odd: her voice comes from a speaking horn that grows, neatly, out of one shoulder.",
  },
} as const

export type PersonId = keyof typeof PEOPLE

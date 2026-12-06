"""Pulp picture briefs: each card and relic as (ground, brief without its ground sentence).

Writes yard/tools/art/subjects/{cards,relics}.json when run with --write; always runs the checks.
"""
import json, math, re, sys
from collections import Counter, defaultdict

ROOT = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661"
SUBJ = f"{ROOT}/yard/tools/art/subjects"
CONTENT = sys.argv[1]

GROUND = {
    "Y": "a strong chrome yellow, on the lemon side",
    "R": "a clear signal red",
    "G": "a strong bottle green",
    "P": "a strong Prussian blue",
    "K": "a bright peacock blue",
    "C": "a flat warm cream, like fresh paper",
    "T": "a strong deep teal",
    "M": "a strong plum",
}
NAME = {"Y": "chrome yellow", "R": "signal red", "G": "bottle green", "P": "Prussian blue", "K": "peacock blue", "C": "cream paper", "T": "deep teal", "M": "plum"}

# Two people or more: "them"; else "it".
CARDS = {
 "absinthe": ("M", "Close on a stemmed glass of pale green absinthe with a slotted spoon laid across its rim and a sugar cube on the spoon, a thin thread of water falling onto the cube from above the frame."),
 "ace_in_the_hole": ("G", "Close on a big hand holding up an old brown leather police badge wallet, flipped open toward the viewer as if to show a badge, but the badge is gone: only a pale shield-shaped patch and two pin holes are left on the worn leather."),
 "ahead_of_the_story": ("P", "Low and close at kerb height in the hour before dawn: one tied bundle of morning newspapers, its pages blank, lands hard on a wet kerb and bounces, the twine snapping."),
 "applejack": ("C", "A round brown-glazed stoneware jug with a corncob stopper, seen close and low, one red windfall apple resting against its foot."),
 "back_alley_rules": ("G", "Top-down and close: a brick, a coiled bicycle chain and a short length of lead pipe laid out side by side on a folded white napkin, like a gentleman's dueling set."),
 "bad_temper": ("K", "Close on a stretch of painted plaster wall with three ragged fist-sized holes punched through it in a neat row, the dark lath showing inside each and cracks running out between them."),
 "bar_brawl": ("K", "Close and side-on at shoulder height: a wooden bar chair splinters across the back of a burly man's shoulders, its legs and rungs flying apart, his face screwed up as he staggers forward."),
 "bathtub_gin": ("R", "A chipped white clawfoot bathtub brimful of clear gin, seen side-on and close so its long curve runs across the picture, a tin funnel hooked over its rim."),
 "beat_him_to_it": ("C", "Close and side-on: two hands lunge from opposite sides for a silver hand mirror lying face-down on a counter, and the near bare hand closes on its handle an inch ahead of the far one in a dark red leather glove."),
 "black_coffee": ("Y", "A thick white china diner mug of black coffee filled to the brim, seen close at counter height at first light, with one curl of steam rising from it."),
 "bluff": ("G", "Head and shoulders, side-on: the detective jerks a thumb back over his shoulder with a dead-straight face, and the big slab-faced heavy blocking his way blinks, unsure, already leaning aside to let him by."),
 "bourbon": ("P", "A heavy cut-crystal decanter of deep red-brown bourbon, seen close, its faceted stopper lifted out and lying against its foot."),
 "brass_tacks": ("P", "Close and side-on: a fist slams down on a desktop so hard that a dozen brass thumbtacks leap into the air around it."),
 "bruise": ("T", "Seen from behind and close: a man's bare shoulders and upper back in a sleeveless white undershirt, a big plum-coloured bruise the shape of a pipe end spreading between his shoulder blades, one arm reaching stiffly out of the frame."),
 "burned_bridges": ("Y", "Close and side-on: a charred plank, scorched at its broken end, swings in from the left edge and smashes across a crate of bottles that a bootlegger in blue denim coveralls holds up as a shield, splinters flying."),
 "canvass": ("Y", "Close on a door open a crack on its chain, one wary eye and a slice of a middle-aged woman's face looking out, and a man's knuckles raised to knock at the left edge."),
 "case_board": ("G", "Close on a cork board where four blank index cards are pinned in a rough square and joined pin to pin by taut red string, one string running off the edge."),
 "case_file": ("P", "Seen low and close at desk height: a fat manila case file, its string tie snapped, lands flat and spills its blank pages out in a fan."),
 "chalked_palm": ("P", "Close on an open, upturned palm with a strange mark drawn on it in yellow chalk, a circle crossed by a hooked line."),
 "cheap_shot": ("T", "Head and shoulders, side-on: a hand from behind jams a big bruiser's brown bowler hat down over his eyes, his mouth open in surprise and his fists swinging blind."),
 "clear_your_head": ("T", "Close and side-on, the detective plunges his whole face into a basin of cold water, holding his hat clear in one hand, water slopping over the rim."),
 "closing_in": ("G", "Head and shoulders, side-on: a hunched man in a coat stitched from fifty patched coats in faded blues, greys and brick reds, a ledger chained to his wrist, cringes away as the detective's shoulder and drawn-back fist loom in from the left edge."),
 "coffee_royale": ("K", "Close and side-on: a flask tips a thin stream of rye into a steaming thermos cup that rests on the dashboard of a parked car at night."),
 "cold_feet": ("G", "Chest-up and side-on: a jittery young man in his twenties in a flat cap stops dead mid-stride and leans back the way he came, eyes wide, a small brown-paper parcel clutched to his chest."),
 "combination": ("K", "Close and side-on at head height: a prizefighter's red-gloved left hook lands flush on another boxer's jaw while his right glove is already cocked for the next."),
 "con_artist": ("Y", "Close on a pair of quick hands sliding three walnut shells across the top of an upturned crate, one shell lifted to show nothing under it."),
 "crime_scene": ("T", "Top-down and close: a white chalk outline of a man on bare floorboards, and a crushed hat lying just past where its head should be."),
 "cross_check": ("P", "Top-down and close: a dusted tumbler lying on its side next to a fingerprint card, the same whorl showing white on the glass and inked on the card."),
 "cross_reference": ("Y", "Close: a big hand fans out three police mugshot photographs of the same sullen man like a poker hand, his hair a little thinner and his face a little heavier in each."),
 "crowd_control": ("M", "Close on a chair leg jammed through the two brass handles of a pair of solid wooden double doors, the handles straining and the doors bowing as they are shoved from the far side."),
 "deduce": ("M", "Close on the detective's head in profile, deep in thought, a struck match in his fingers burned all the way down to his fingertips without his noticing."),
 "dig_up_dirt": ("Y", "Close on a gloved hand pulling a torn, crumpled photograph up out of an open ash can."),
 "double_cross": ("G", "Head and shoulders, side-on: two men still locked in a handshake, and the one on the left brings a blackjack down on the back of the other's hat with his free hand."),
 "double_dealing": ("C", "Chest-up: a grinning man in a pinstriped vest talks into two candlestick telephones at once, one earpiece at each ear, his eyes sliding from one to the other."),
 "double_shift": ("K", "Head and shoulders, side-on: a mud-caked sandhog with a carbide lamp on his helmet yawns hugely as he hoists his pick back onto his shoulder for another shift."),
 "dragnet": ("M", "Side-on: a heavy rope cargo net drops over a running dockside hoodlum in a navy-and-white striped jersey, its big square meshes tangling him mid-stride."),
 "duck": ("K", "Close and side-on at head height: the detective ducks hard as a thrown bottle sails past an inch above his hat brim."),
 "dutch_courage": ("R", "Chest-up and side-on, the detective knocks back a small glass of Dutch gin in one swallow, head tipped back, his other hand already curling into a fist."),
 "elementary": ("C", "Head and shoulders, side-on: a frail old man in a black mortarboard and a moth-eaten dusty-violet gown reels back as a thrown blackboard eraser bursts into a puff of chalk dust on his forehead, his pointer flying from his hand."),
 "eureka": ("Y", "Close and side-on: a long row of pocket notebooks standing spine to spine, each bound with a rubber band and swollen with use, and the last one has burst its band, its pages fanning out."),
 "every_angle": ("M", "Close and side-on: a man in a barber's cape takes a fist on the jaw in front of a hinged three-panel mirror, which shows the same punch landing three times from three sides."),
 "everybody_freeze": ("R", "Close and side-on: a dance-band trumpeter freezes with his horn an inch from his lips, eyes swivelled toward a hard wedge of white light that has just fallen across him."),
 "eyes_open": ("K", "An extreme close-up strip of the detective's tired eyes, wide open under his hat brim, as a passing car's headlights sweep a bar of white light across them and the rest of his face stays in shadow."),
 "filing_system": ("R", "Close and side-on: one steel filing drawer pulled out to its full length, packed tight with manila folders and blank tabs."),
 "fire_escape": ("K", "Chest-up: a man in shirtsleeves ducks out through an open sash window onto a fire escape, one hand gripping its iron rail, glancing back over his shoulder."),
 "flurry": ("Y", "Head and shoulders, side-on: a shaved-headed bouncer in a tight tuxedo throws his arms up over his face as a rain of quick punches from both fists batters him."),
 "follow_the_trail": ("C", "Low and close across bare floorboards: a trail of wet shoe prints runs from edge to edge of the picture, each print shining."),
 "get_under_his_skin": ("T", "Chest-up: one finger jabs at the broad chest of a huge loan shark in a deep wine-red suit with a pale camel coat draped over his shoulders, his face going dark red and his jaw clenched."),
 "grease_palm": ("M", "Close on a handshake: a white-gloved hand closes over a folded banknote that a big bare hand has pressed into it."),
 "gumshoe": ("M", "Head and shoulders, side-on: the detective catches the wild swing of a wiry grown pickpocket in a light bottle-green overcoat on his raised forearm and drives his other fist into the pickpocket's ribs in the same move."),
 "hangover": ("Y", "Chest-up: a bleary man in a rumpled shirt, tie undone, holds a red rubber ice bag on top of his head, his eyes squeezed shut against the morning light."),
 "haymaker": ("P", "An explosive close-up from a low angle: the detective throws a huge looping haymaker with his right fist that smashes into the jaw of a burly goon in a slate-grey flat cap and a white undershirt, whose head snaps sideways."),
 "index_cards": ("R", "Close on a man's dark grey coat front: a thrown dart stands quivering in a fat, rubber-banded wad of blank index cards poking out of his breast pocket, his hand just rising to it in relief."),
 "inside_job": ("Y", "Close on the edge of a round steel vault door standing open a hand's width, a teller's arm in a sleeve garter pushing it open from the inside."),
 "inside_man": ("T", "Seen through its little open hatch, the detective is folded knees-to-chin inside a cramped wooden dumbwaiter box, hat crushed against its ceiling, peering out."),
 "iron_jaw": ("M", "Close on the detective's stubbled jaw as a fist lands flush on it and he does not budge, hat still on and eyes bored, while the puncher's wrist buckles."),
 "jab": ("R", "Head and shoulders, side-on: the detective's taped left fist, closed tight, lands a short straight punch square on the chin of a big railroad bull in a long sea-green oilskin slicker and a Prussian-blue peaked cap, knocking his head back mid-shout."),
 "jimmy": ("K", "Close on two hands driving a short steel jimmy bar under the sash of a window, the wooden frame splitting at the latch."),
 "knuckle_up": ("G", "Close on two big hands, one winding white tape round and round the other's knuckles, the spool pulled taut."),
 "lateral_thinking": ("P", "Side-on, the detective lies stretched out across a row of three office chairs, hat tipped over his eyes, a cigarette between his fingers sending up a thin thread of smoke."),
 "leap_of_logic": ("P", "Side-on in mid-air at night, the detective leaps a wide gap between two roof edges, coat flaring out behind him and one hand clamping his hat on."),
 "long_way_round": ("K", "Close on the soles of a pair of worn-out shoes propped on a desk edge, both worn through in coin-sized holes."),
 "loose_lips": ("Y", "An extreme close-up of red-lipsticked lips at a man's ear, a gloved hand cupped round the whisper and the man's eyes sliding sideways."),
 "loose_thread": ("K", "Close on a single tuft of brown tweed snagged on one barb of a wire fence, and a big hand reaching in from the edge to pluck it free."),
 "low_blow": ("R", "A short fist drives into the belly of a mack in a slate-blue pinstriped suit just below his belt buckle, folding him over, his razor slipping from his fingers; side-on at waist height."),
 "lucky_break": ("G", "Top-down on green felt: the cue ball smacks into a tight rack of plain red balls with no numbers and they burst apart, one already dropping into a corner pocket."),
 "make_the_connection": ("G", "Close on a telephone operator's hand pushing a brass plug on a cord into one round jack of a switchboard, the little lamp above it lighting up."),
 "mark": ("R", "Close on the back of a well-dressed man's navy overcoat as a friendly hand claps it, leaving a small white chalk cross on the cloth."),
 "marked_bill": ("R", "Close on a worn banknote held up between two fingers to the light, the light shining through a tiny pattern of pinpricks in one corner; the note's printing is worn to nothing."),
 "master_plan": ("M", "Top-down and close: two big hands planted flat on a pale blue blueprint of a building's floor plan, a pencilled line of arrows looping through its rooms."),
 "mean_drunk": ("M", "Chest-up: a heavy drunk in shirtsleeves with his collar torn open glares sideways over his shoulder, one big fist balled on the bar top."),
 "mind_palace": ("T", "A single high-backed oxblood leather armchair seen side-on and close, an open book lying face-down on its arm, standing alone."),
 "mutual_friend": ("C", "Chest-up: a grinning man in a loud green-and-white checked suit hauls two scowling strangers together by the shoulders, one under each arm, and the two refuse to look at each other."),
 "needle_beer": ("Y", "Close and side-on: a brown glass beer bottle lies on its side as a bartender's hand pushes a long steel needle down through its cork."),
 "night_owl": ("P", "A real owl, speckled grey and white, seen close and side-on on a stone window ledge at three in the morning, its eyes wide."),
 "night_shift": ("T", "Chest-up and side-on: an old night watchman in a peaked cap and a heavy grey coat holds his lantern out at arm's length, its small flame a flat white shape with no glow, and peers past it."),
 "off_the_books": ("R", "Close on two hands tearing a page cleanly out of a thick bound ledger along its spine, the page ruled with empty lines."),
 "old_partner": ("C", "Chest-up: a thick-necked police sergeant in a police-blue uniform a size too tight grins with one gold tooth and holds out an open flask to share."),
 "paper_trail": ("R", "Head and shoulders, side-on: a thick ledger swung flat-side catches a bookkeeper in a green eyeshade full in the face, and a long ribbon of blank adding-machine tape streams out of the book behind it."),
 "peephole": ("M", "The view through a door's peephole: one round fisheye circle in the middle of the picture, and inside it a man in a grey homburg standing close outside the door, his face bulging toward the lens."),
 "pick_the_lock": ("P", "Close on two big fingers working a long pearl-headed hatpin into the brass keyhole of a door, the pin bent at its tip."),
 "process_of_elimination": ("C", "Chest-up: three men stand in a police line-up under hard light; two have turned away and one still faces front, sweating."),
 "rainy_day_fund": ("P", "Close and low: a loose floorboard pried up, and in the gap beneath it a dented red coffee tin with no label, stuffed with rolled banknotes."),
 "rotgut": ("T", "Close on a grimy hand in a fingerless dark red wool glove holding up a dented tin cup of cloudy, murky liquor."),
 "rough_up": ("Y", "Close and side-on: two big hands bunch the lapels of a mugger in a knit cap and a short teal wool jacket and slam him back against a wall, his lead pipe dropping from his fingers."),
 "rumor_mill": ("T", "Chest-up: two middle-aged women lean out of facing tenement windows across a narrow gap, one cupping a hand to her mouth to call across to the other, a laundry line strung between them."),
 "sacramental_wine": ("G", "A pair of small glass altar cruets on a white linen cloth, seen close: one of water, and one of dark red wine with its stopper out, nearly empty."),
 "second_opinion": ("K", "Chest-up: a round old morgue attendant in a black rubber apron holds an X-ray film of a man's hand up to the light and squints at it, a ring showing pale on one finger."),
 "shoe_leather": ("G", "Low and side-on: a scuffed brogue kicks up through a puddle into the shin of a stooped ragpicker in a long patched denim-blue coat, spraying water in a fan and knocking the bulging off-white sack off his shoulder."),
 "shot_of_rye": ("C", "Close on a heavy shot glass on a scarred bar top as rye runs into it from the neck of a tilted bottle, three fingers laid flat against the glass to measure the pour."),
 "sleeve_card": ("Y", "Close and side-on at the edge of a green felt table: a playing card, back only, slides out of a gambler's shirt cuff into his waiting palm."),
 "smoking_gun": ("M", "Close and low on bare boards: a revolver lying with a curl of smoke still rising from its barrel, and beside it a gold-tipped oval cigarette butt still burning."),
 "snap_judgment": ("M", "Side-on: a man in a dove-grey overcoat with a dark fur collar jerks his face away behind a raised hand, caught mid-turn in the white burst of a press photographer's flashbulb."),
 "snoop": ("G", "Chest-up and side-on: the detective peers round the edge of a brick corner, watching someone out past the right edge."),
 "spit_on_your_hands": ("C", "Side-on: a big man who has just spat in his palms heaves a torpedo in a black double-breasted suit up across his shoulders, the torpedo's tommy gun tumbling from his hands."),
 "squeeze": ("G", "Close: a big hand grips a small sweating man's face and squeezes his cheeks together, his bow tie askew and his eyes wide and darting."),
 "stack_the_deck": ("M", "Close on a hand stuffing a fat wad of blank paper ballots into the slot of a wooden ballot box."),
 "stakeout": ("P", "Close on two fingers parting two slats of a white venetian blind, a narrow gap opening between them."),
 "sucker_punch": ("C", "Head and shoulders, side-on: a plainclothes cop in a navy belted raincoat looks down at the notebook in his hand, and a fist comes in from the other edge an inch from his unguarded ear."),
 "sweet_talk": ("T", "Chest-up two-shot: a woman in her thirties in a red coat, a silver fox stole and a pale grey cloche, cigarette held high, turns her face away with a curl of the lip while the detective leans in beside her, still talking."),
 "talk_him_down": ("K", "Chest-up, side-on two-shot: the detective, palms open and low, eases toward a jittery man in shirtsleeves who is slowly lowering the broken bottle he holds out at arm's length."),
 "telegraphed": ("R", "Side-on: a huge laughing sailor in a cobalt-blue peacoat over a white roll-neck winds his fist far back for a slow, enormous punch while the detective, already inside his reach, pops him twice on the nose."),
 "the_fix_is_in": ("R", "Chest-up: a judge in robes leans over his bench and smiles down, one hand resting on a fat envelope tucked half under his gavel block."),
 "the_long_con": ("K", "Chest-up two-shot: a dapper con man lights a wealthy mark's cigar with a gold lighter, both of them smiling, while the con man's eyes slide down to the mark's gold watch chain."),
 "theory": ("P", "Side-on: a gangster in a white fedora is struck at once by a flying ashtray, a jet of seltzer and a thrown telephone, each coming from a different side, his hat knocked off."),
 "throw_him_out": ("T", "Side-on: a man in a light grey suit flies flat out through the air, arms flailing, his hat and one shoe trailing behind him, thrown in from the left edge."),
 "tip_off": ("C", "Close and side-on: a shoeshine man bent over a customer's shoe murmurs up out of the corner of his mouth in the morning, his eyes on the street and his rag still moving."),
 "train_of_thought": ("T", "Side-on: one lit window of an elevated train passing at night, and in it a hatted man sitting alone, chin on his fist, lost in thought."),
 "twist_the_knife": ("C", "Close and side-on: a picket captain with a red armband is bent face-down over a table, his arm twisted up behind his back by a big hand."),
 "under_the_table": ("T", "The view under a table, the hem of a white tablecloth across the top: a fat envelope passes from one hand to another between two pairs of knees."),
 "walk_it_off": ("R", "Chest-up and side-on, the detective strides along working his jaw with one hand, his hat knocked askew."),
}

RELICS = {
 "ashtray": ("R", "A heavy round ashtray of thick green glass holding three stubbed-out cigarettes, one still balanced on its rim half burned down."),
 "bar_tab": ("M", "A brass bar spike stuck through a stack of white paper slips, the top slip covered in pencilled tally marks."),
 "bellboys_tip": ("G", "A bellboy's round pillbox cap in red felt with brass trim, a silver half-dollar tucked under its chin strap."),
 "blank_check": ("P", "A long pale-yellow bank check torn from its book along a perforated edge, every ruled line left empty."),
 "bootleggers_truck": ("R", "A 1920s flatbed truck with a dark bottle-green cab, seen side-on, its load of crates roped under a canvas tarp and its rear springs flattened almost to the axle by the weight."),
 "brass_knuckles": ("P", "A set of brass knuckles, the brass worn bright along the striking ridge and dull everywhere else, one finger ring bent slightly out of round."),
 "breath_mints": ("T", "A small flat tin of breath mints with its hinged lid open on a few white lozenges, the lid's red enamel worn through to bare tin at the corners and no lettering on it."),
 "calling_card": ("M", "A small, stiff ivory calling card with nothing printed on it, its top corner folded down to show it was left in person."),
 "desk_drawer": ("K", "An oak desk drawer pulled out on its own, a brown glass bottle lying on its side inside it, the drawer's brass pull hanging by one screw."),
 "desk_sergeants_ledger": ("R", "A huge bound ledger with marbled green-and-cream boards and a cracked dark brown leather spine, the corners of banknotes sticking out between its pages."),
 "dime_novel": ("G", "A thin pulp dime novel with a lurid painted cover of a masked gunman in red and yellow and no title or letters, its pages dog-eared and its spine rolled."),
 "field_glasses": ("M", "A pair of army field glasses in olive-drab enamel, the enamel worn through to brass at the hinge and one leather eyecup missing."),
 "flashlight": ("P", "A long 1930s flashlight with a red-enamelled barrel and a steel head, its lens rim dented and a strip of tape wrapped round to hold its battery cap on."),
 "forged_library_card": ("M", "A buff library card ruled with a grid of empty lines, its stamp circle in blue ink drawn on by hand and slightly uneven."),
 "forged_warrant": ("G", "A folded legal paper in a pale blue cover, tied with a ribbon of red tape, its gold foil seal stuck on slightly crooked."),
 "fountain_pen": ("Y", "An oxblood-red lacquer fountain pen with its cap off and posted on the end, the cap's gold clip worn smooth from being clicked on and off."),
 "four_dollars": ("M", "Four worn, folded paper banknotes in the pale sage green of old dollar bills, their printing faded to nothing, fanned out of the knotted corner of a faded blue cotton handkerchief."),
 "getaway_car": ("C", "A deep maroon 1930 sedan seen side-on, with long running boards and whitewall tyres, its rear door still swinging open."),
 "gin_mill": ("G", "A short brass back-door key on a ring with a little brass bell for a fob, the key's teeth worn smooth from use."),
 "hair_of_the_dog": ("P", "A tall tumbler of red morning-after tonic with a whole raw egg yolk floating unbroken in it and a celery stalk leaning against the rim."),
 "hip_flask": ("G", "A curved pewter hip flask with a deep dent in one side and its screw cap hanging open on a tiny hinge."),
 "index_box": ("T", "A small oak index-card box with its lid hinged open, a row of cards with blank tabs standing inside and an empty brass label holder on the front."),
 "iron_liver": ("C", "A doctor's anatomical model of a liver cast in iron, a cool grey with a white highlight, riveted along its seams like a boiler plate, with one rivet head polished bright."),
 "lamp_pin": ("G", "A small brass lapel pin shaped like an old gas lamp, its tiny flame a chip of deep red enamel, darker than the brass around it."),
 "late_hours": ("C", "A brass twin-bell alarm clock with a plain face of tick marks and no numbers, its hands near the top and a dent in one bell."),
 "lead_pipe": ("Y", "A short, straight length of lead pipe, a cool grey with a white highlight, one end crimped flat and the other wrapped in dark cloth tape for a grip."),
 "little_black_book": ("R", "A small pocket address book bound in black leather, its spine cracked, held shut by a rubber band with a pencil stub tucked under it."),
 "loaded_dice": ("P", "A pair of ivory dice with deep red pips, one die showing a fine hairline round one pip where it was drilled and weighted."),
 "marked_deck": ("P", "A squared deck of playing cards seen from the back, with plain red backs, one card slid half out to show a tiny nick in its edge."),
 "matchbook": ("C", "A paper matchbook with a deep red cover, flipped open with three matches torn out, a small gold anchor stamped on its cover and a short row of pencil marks inside the flap."),
 "mouthguard": ("T", "A boxer's moulded rubber mouthguard of dull red rubber, with a deep crescent of tooth marks bitten into it."),
 "pawn_ticket": ("T", "A salmon-pink cardboard pawn ticket with a torn perforated edge and a punched hole threaded with string, blank but for a stamped ink circle."),
 "pawnbrokers_loupe": ("T", "A jeweller's eye loupe: a short flared cone of red-brown bakelite with a clear lens set in its narrow end, its wide rim worn pale from years pressed against one eye."),
 "pocket_loupe": ("C", "A folding pocket magnifier: a small round lens swung out of a dark tortoiseshell horn case on a tiny brass rivet, the horn scratched pale along its edge."),
 "press_card": ("C", "A battered brown fedora seen side-on, a small stiff reporter's press card with a blank photo square tucked into its hatband."),
 "prize_belt": ("K", "A boxing champion's prize belt of deep red leather with a big round gilt centre plate showing a raised pair of boxing gloves and no letters, the leather cracked with age."),
 "rabbits_foot": ("G", "A rabbit's foot of pale fawn fur on a little brass bead chain, the fur rubbed bald in patches from years in a pocket."),
 "rap_sheet": ("T", "A sheet of thin yellow carbon-copy paper with faint smudged blue lines and no legible writing, its bottom edge scorched brown and curling."),
 "reading_glasses": ("P", "A pair of gold wire half-moon reading glasses, folded, one temple arm mended with a twist of string."),
 "retainer": ("T", "A thick manila pay envelope fat with bills, its string-and-button closure tied shut."),
 "rosas_tab": ("Y", "A small wooden-framed chalk slate covered in rows of chalk tallies, one row struck through, hanging from a loop of green beaded string."),
 "rubber_stamp": ("K", "A wooden-handled office rubber stamp turned face-up, its red rubber face freshly inked with a plain circle and nothing else."),
 "shoeshine_kit": ("K", "A dark brown wooden shoeshine box with a slanted footrest on top worn to a dip, a tin of polish and a rag hanging off one side."),
 "skeleton_key": ("Y", "A long iron skeleton key, a cool grey with a white highlight, with a plain round looped bow, its bit filed down to a plain stub so it turns in any old lock."),
 "sleeve_holdout": ("K", "A gambler's sleeve holdout: a small nickel-plated spring clamp on a leather forearm strap, gripping a single playing card seen from the back, its back red."),
 "smoked_glasses": ("Y", "A pair of round spectacles with thin steel rims and smoked lenses so dark they show only a deep grey-green, opened as if just taken off."),
 "switchblade": ("R", "An open switchblade with a mother-of-pearl handle and a slim steel blade, the release button worn bright from use."),
 "swizzle_stick": ("K", "A slim glass swizzle stick topped with a tiny gilt rooster, a bead of clear drink still clinging to its tip."),
 "telephone_slug": ("M", "A lead washer, a cool grey with a white highlight, filed down to the size of a nickel, with a hole through the middle and file marks round its edge."),
 "thermos": ("M", "A tall green-enamelled steel thermos with a dented side and its cup-cap screwed on crooked."),
 "typewriter": ("Y", "A dark green office typewriter with round glass-topped keys and no letters on them, a blank sheet rolled in and one typebar stuck halfway up."),
 "umbrella": ("Y", "A dark navy-blue furled umbrella with a curved cane handle, one broken rib poking out of the canopy."),
 "union_card": ("K", "A small folded union card with a brick-red cover, opened on a row of blank dues-stamp boxes, its edges caked with dried pale mud from the dig."),
 "violin_case": ("C", "A dark brown leather violin case lying with its latches open and the lid raised a crack on the curve of a tommy gun's drum magazine."),
 "wanted_poster": ("R", "A creased off-white handbill with a printed sketch of a man's face and blank space below it, torn from a wall, with four pin holes in its corners."),
 "ward_bosss_card": ("R", "A thick cream business card with a gilt edge and nothing printed on it, a folded green banknote clipped behind it with a gold paperclip."),
}

# Pictures of two people or more take "them", as the probe's haymaker did; the rest "it".
PEOPLE = {"bluff", "closing_in", "combination", "double_cross", "gumshoe", "haymaker", "jab", "mutual_friend", "process_of_elimination",
          "rumor_mill", "spit_on_your_hands", "sweet_talk", "talk_him_down", "telegraphed", "the_long_con"}


def full(brief: str, g: str, plural: bool) -> str:
    return f"{brief} The ground behind {'them' if plural else 'it'} is {GROUND[g]}."


def build(table, people_ok):
    return {k: full(b, g, people_ok and k in PEOPLE) for k, (g, b) in sorted(table.items())}


content = json.load(open(CONTENT))
cards_meta = {c["id"]: c for c in content["cards"]}
relic_ids = [r["id"] for r in content["relics"]]
problems = []

assert set(CARDS) == set(cards_meta), (set(CARDS) ^ set(cards_meta))
assert set(RELICS) == set(relic_ids), (set(RELICS) ^ set(relic_ids))

cards = build(CARDS, True)
relics = build(RELICS, False)

# 1. Old palette words.
OLD = re.compile(r"orange|amber|ultramarine|blue-violet|violet-blue|no grey|cream highlight|glow(?!,? ?no)|neon|firelight|\bhot\b|warm light|lit warm|night-blue|deep violet", re.I)
for name, d in (("card", cards), ("relic", relics)):
    for k, v in d.items():
        for m in OLD.finditer(v):
            if "never orange" in v[max(0, m.start() - 6): m.end() + 1] or v[m.start():m.end()].lower() == "orange" and "never orange" in v:
                continue
            if m.group(0).lower().startswith("glow") and "no glow" in v:
                continue
            problems.append(f"old palette word in {name} {k}: {m.group(0)!r}")
    for k, v in d.items():
        if re.search(r"violet", v) and "dusty-violet gown" not in v:
            problems.append(f"violet in {name} {k}")

# 2. One ground sentence, last.
END = re.compile(r" The ground behind (it|them) is (" + "|".join(re.escape(x) for x in GROUND.values()) + r")\.$")
for name, d in (("card", cards), ("relic", relics)):
    for k, v in d.items():
        if not END.search(v) or v.count("The ground behind") != 1:
            problems.append(f"{name} {k}: ground sentence")

# 3. Spread: no ground over a fifth.
for name, table in (("card", CARDS), ("relic", RELICS)):
    c = Counter(g for g, _ in table.values())
    n = len(table)
    print(f"{name}s per ground (n={n}, a fifth = {n/5:.1f}):", {NAME[g]: c[g] for g in GROUND})
    for g, x in c.items():
        if x > n / 5:
            problems.append(f"{name} ground {g} used {x} times")

# 4. Hands: starter, junk, archetypes, drinks.
starter = sorted(set(content["starter"]))
sg = [CARDS[i][0] for i in starter]
if len(set(sg)) != len(sg):
    problems.append(f"starter grounds repeat: {dict(zip(starter, sg))}")
junk = [i for i, c in cards_meta.items() if c["type"] == "junk"]
if len({CARDS[i][0] for i in junk}) != len(junk):
    problems.append("junk grounds repeat")
by_arch = defaultdict(list)
for i, c in cards_meta.items():
    by_arch[c.get("arch") or "junk"].append(i)
for a, ids in by_arch.items():
    c = Counter(CARDS[i][0] for i in ids)
    cap = 1 if a in ("drink", "starter", "junk") else math.ceil(len(ids) / len(GROUND))
    over = {g: x for g, x in c.items() if x > cap}
    if over:
        problems.append(f"archetype {a} ({len(ids)}) repeats past {cap}: {over}")
drinks = [i for i, c in cards_meta.items() if c["drink"]]
print("drink grounds:", {i: CARDS[i][0] for i in drinks})

RELIC_GROUPS = {
    "bruiser": ["brass_knuckles", "mouthguard", "lead_pipe", "prize_belt"],
    "legwork": ["pocket_loupe", "field_glasses", "flashlight", "bellboys_tip"],
    "grifter": ["calling_card", "switchblade", "rap_sheet", "forged_warrant"],
    "fixer": ["matchbook", "skeleton_key", "marked_deck", "sleeve_holdout"],
    "scholar": ["reading_glasses", "fountain_pen", "index_box", "little_black_book"],
    "drinking": ["hip_flask", "swizzle_stick", "bar_tab", "breath_mints", "iron_liver", "hair_of_the_dog", "rosas_tab", "bootleggers_truck"],
    "fence": ["loaded_dice", "pawnbrokers_loupe", "forged_library_card", "wanted_poster", "shoeshine_kit"],
}
grouped = {r for ids in RELIC_GROUPS.values() for r in ids}
RELIC_GROUPS["boss"] = [r["id"] for r in content["relics"] if r["rarity"] == "boss"]
RELIC_GROUPS["neutral"] = [r for r in relic_ids if r not in grouped and r not in RELIC_GROUPS["boss"]]
for a, ids in RELIC_GROUPS.items():
    c = Counter(RELICS[i][0] for i in ids)
    cap = math.ceil(len(ids) / len(GROUND))
    over = {g: x for g, x in c.items() if x > cap}
    if over:
        problems.append(f"relic group {a} ({len(ids)}) repeats past {cap}: {over}")

# 5. Ground does not track type, cost or first symbol (Cramer's V; and each type's share per ground).
def cramers_v(pairs):
    rows = Counter(a for a, _ in pairs); cols = Counter(b for _, b in pairs); n = len(pairs)
    obs = Counter(pairs)
    chi = sum((obs[(a, b)] - rows[a] * cols[b] / n) ** 2 / (rows[a] * cols[b] / n) for a in rows for b in cols)
    k = min(len(rows), len(cols)) - 1
    return math.sqrt(chi / (n * k)) if k > 0 else 0.0


def shuffled_v(keys, trials=2000):
    import random
    rnd = random.Random(1)
    gs = [CARDS[i][0] for i in keys]
    out = []
    for _ in range(trials):
        rnd.shuffle(gs)
        out.append(cramers_v(list(zip([attr[i] for i in keys], gs))))
    out.sort()
    return out


playable = [i for i, c in cards_meta.items() if c["type"] != "junk"]
for label, fn in (("type", lambda c: c["type"]), ("cost", lambda c: c["cost"]), ("first symbol", lambda c: c["sym"][0] if c.get("sym") else None)):
    attr = {i: fn(cards_meta[i]) for i in playable}
    v = cramers_v([(attr[i], CARDS[i][0]) for i in playable])
    null = shuffled_v(playable)
    pct = sum(x < v for x in null) / len(null)
    print(f"ground vs {label}: Cramer's V {v:.3f}; random assignments: median {null[len(null)//2]:.3f}, 95th pct {null[int(.95*len(null))]:.3f}; this one beats {pct:.0%} of random")
    if v > null[int(.95 * len(null))]:
        problems.append(f"ground tracks {label}: V {v:.3f}")
    table = defaultdict(Counter)
    for i in playable:
        table[attr[i]][CARDS[i][0]] += 1
    for a, c in sorted(table.items(), key=lambda kv: str(kv[0])):
        print(f"   {label} {a} ({sum(c.values())}):", " ".join(f"{g}{c[g]}" for g in GROUND))

# 6. Detective briefs: the words about him, and how they spread.
det = Counter()
for k, v in cards.items():
    if re.search(r"\bthe detective\b", v, re.I):
        clothes = re.findall(r"\b(coat|collar|tie|shirt|shirtsleeves|suit|trousers|shoes|fedora|tan|khaki|yellow|cream|brim|hat)\b", v.split(" The ground behind")[0])
        print(f"   detective {k} ({CARDS[k][0]}): {clothes}")
        det[CARDS[k][0]] += 1
        if CARDS[k][0] in ("Y", "C"):
            problems.append(f"detective card {k} on {NAME[CARDS[k][0]]}")

print("detective cards per ground:", {NAME[g]: det[g] for g in GROUND})
if max(det.values()) > 4:
    problems.append(f"detective cards bunch: {dict(det)}")

# 7. Ground against the subject's named colours (printed for review).
NEAR = {
    "Y": r"yellow|lemon|chrome|gold|gilt|brass|manila|buff|fawn|mustard",
    "R": r"\bred\b|oxblood|maroon|wine|brick|salmon|crimson",
    "G": r"green|olive|eyeshade|felt",
    "P": r"prussian|navy|blue|cobalt",
    "K": r"peacock|blue|teal|sea-green|cobalt",
    "C": r"cream|ivory|white|pale|manila|buff|fawn|linen",
    "T": r"teal|sea-green|green",
    "M": r"plum|wine|maroon|oxblood|violet",
}
for name, table in (("card", CARDS), ("relic", RELICS)):
    for k, (g, b) in sorted(table.items()):
        hits = sorted(set(m.group(0).lower() for m in re.finditer(NEAR[g], b, re.I)))
        if hits:
            print(f"   near-colour {name} {k} on {NAME[g]}: {hits}")

print("\nPROBLEMS:" if problems else "\nno problems")
for p in problems:
    print("  -", p)

if "--write" in sys.argv and not problems:
    for f, d in (("cards.json", cards), ("relics.json", relics)):
        with open(f"{SUBJ}/{f}", "w") as fh:
            fh.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
    print("written")

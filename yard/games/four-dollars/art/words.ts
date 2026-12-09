// Her Mark's words' pictures (words-art, 2026-12-09; docs/yard/noir/words/BUILD-WORDS.md §4, unit W13): what the
// pictures now carry that the words no longer say. A close is a full story picture the client shows dimmed, with the
// speaker's portrait beside its one line and, in front, the found thing; a lead card's picture is a full picture too.
// Both are painted as the story panels are (tools/art/scenes.ts panelPicture: the people of the run passed by path, the
// act's core, the card closing) under §4's keys, with dots for slashes in the file (`close/dots_room` is
// `close.dots_room`); a variant a close shows by fighting or with a flag adds `.<variant>`.
//
// Words are never painted. A paper, a card, a ledger row, a stencil or a headline that carries words is painted with a
// plain, flat, empty band where the words go, wide enough for the string words.json gives it: the client sets them
// in code (W11). No child is on screen anywhere: the youths are in their late teens and said so.

import type { PanelCast } from "../../../tools/art/scenes.ts";

/** One picture of the words: the act whose core paints it, its scene, the people and places passed by path. */
export type WordsPanel = { readonly act: 1 | 2 | 3; readonly scene: string; readonly cast?: readonly PanelCast[]; readonly asks: string };

const AUGIE: PanelCast = { file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" };
const AUGIE_HAND: PanelCast = { file: "sheet.augie.png", who: "the man whose big taped hand this is, as a model sheet; only his hand and the cuff of his tan overcoat show" };
const DOT: PanelCast = { file: "bust.dot.png", who: "the young woman with the red hair, in the grey tweed coat of her portrait" };
const face = (id: string, who: string): PanelCast => ({ file: `bust.${id}.png`, who });
const place = (plate: string, what: string): PanelCast => ({ file: `bg.case.${plate}.png`, who: `this place, ${what}: its walls, light and colours`, place: true });

/** The detective in a scene's words, as the story panels say him in Act 1. */
const HIM = "a tall, badly stooped man of forty-one in a dusty golden-tan overcoat and a brown fedora, his tie a dried-blood red, his big hands taped across the knuckles";

/** A blank for the client's words: a flat, empty band the words.json string fits in. */
const BLANK = (what: string): string => `${what} is a broad, flat, plain band of clean paper left completely empty, with no letters, words, numbers or marks in it`;

export const WORDS_PANELS: Readonly<Record<string, WordsPanel>> = {
  // ---- Act 1's closes (§4 Act 1; sections/act1.read.md).
  "close/dots_room": {
    act: 1,
    cast: [AUGIE_HAND, place("somebodys_been_in_her_room", "the girl's rented room")],
    scene: `Scene: close on a railroad timetable held open in a man's big hand, its knuckles taped, in a small rented room in the slums at night in 1931; the timetable is the focal point. It is a folded paper card of four narrow columns printed in soft grey bars, with no letters, words or numbers anywhere, and one row across it is underlined twice in black pencil. Behind it, out of focus, a narrow iron bed and a floorboard pried up beside it. A bare bulb above at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the room's wallpaper, a strong dusty rose, going to a deep plum in the shade.`,
    asks: "close.dots_room: Dot's train schedule in Augie's hand, one westbound line underlined",
  },
  "close/dots_room.fought": {
    act: 1,
    cast: [face("landlady", "the landlady, in her hair net, sage-green housedress and apron"), place("somebodys_been_in_her_room", "the girl's rented room")],
    scene: `Scene: a small rented room in the slums at night in 1931, after a fight. The stout landlady in her fifties stands in the open doorway at the left with a broom held in both hands like a weapon, her mouth pressed tight; she is the focal point. On the floorboards in front, broken window glass in a few large pale shards, and a chair on its side. A bare bulb above at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the room's wallpaper, a strong dusty rose, going to a deep plum in the shade.`,
    asks: "close.dots_room, by fighting: the landlady with a broom, glass on the floor, no schedule",
  },
  "close/fire": {
    act: 1,
    cast: [face("lottie", "the young woman with the violet kerchief, in her rose cardigan"), AUGIE],
    scene: `Scene: night in a slum street in 1931, just after a tenement fire. A young woman in her twenties sits on the sill of an open ground-floor window, her violet kerchief, white nightdress and rose-pink cardigan streaked with grey soot, and round her shoulders a man's dusty golden-tan overcoat much too big for her; she coughs into her fist, eyes shut; she is the focal point. Thin grey smoke drifts out of the dark window above her. A street lamp at the upper left is the one light source, its light a clear cream, never orange or amber, and no fire or flame is in the picture. The ground is the night sky over the roofs, a strong Prussian blue; the tenement's brick a deep plum in the shade.`,
    asks: "close.fire: Lottie at the sill in Augie's coat, coughing",
  },
  "close/jungle": {
    act: 1,
    cast: [face("augie", "the man in the small newspaper photograph: only his face and cap, ten years younger, in a police sergeant's cap"), place("the_jungle_under_the_viaduct", "the hobo camp under the viaduct")],
    scene: `Scene: close on a girl's bedroll lying open on the cinders under a railroad viaduct at dusk in 1931, seen from above; the open tin is the focal point. On the grey army blanket: a flat green cigarette tin lying open, full of thin steel lockpicks; an unused railway ticket, a small plain buff card with no printing on it; and half under the picks a folded newspaper clipping, whose headline ${BLANK("across its top")}, with a small square photograph printed beside it of a man's face in a police sergeant's peaked cap. The one light source is the last of the dusk at the upper left, a clear cream, never orange or amber. The ground is the cinders and the viaduct's stone, a strong muted plum; the blanket a soft grey-green.`,
    asks: "close.jungle: Dot's bedroll open, the tin of lockpicks, the unused ticket; the clipping (set in code: new:jungle-close:clipping) with Augie's photograph",
  },
  "close/jungle.tuesday_taught": {
    act: 1,
    cast: [face("tuesday", "the old hobo with the eyepatch, in his olive-drab greatcoat"), place("the_jungle_under_the_viaduct", "the hobo camp under the viaduct")],
    scene: `Scene: a hobo camp under a railroad viaduct at dusk in 1931. In front, a girl's bedroll lies open on the cinders, a grey army blanket with a flat green cigarette tin of lockpicks open on it and a plain buff railway ticket with no printing. Behind it, an old hobo with wild white hair and a black eyepatch, in a long olive-drab army greatcoat, stands at a stone pillar of the viaduct holding a stub of yellow chalk to it, showing three chalked marks: a circle with a cross through it, two wavy lines, and a plain door shape; he is the focal point. The one light source is the last of the dusk at the upper left, a clear cream, never orange or amber. The ground is the viaduct's stone, a strong muted plum; the chalk a clear lemon yellow.`,
    asks: "close.jungle, with tuesday_taught: Tuesday at his pillar with the chalk behind the bedroll",
  },
  "close/sal": {
    act: 1,
    cast: [AUGIE_HAND, place("big_sals_back_office", "a loan collector's back office")],
    scene: `Scene: close on a big ledger lying open on a desk in a loan collector's back office at night in 1931, seen from above, and a man's big taped hand tearing one page out along the spine, the torn edge lifting; the page is the focal point. ${BLANK("The top of the page")}, wide enough for a heading of six words. Below it the page is ruled in pale blue lines, each row holding a few soft grey pen strokes that are not letters, and one row across the middle of the page is wider than the others and left clean and empty, a plain band with nothing in it. A green-shaded desk lamp at the upper left is the one light source, its light a clear white and pale cream, never orange or amber. The ground is the wallpaper, a strong plum; the desk a dark walnut going to deep teal in the shade.`,
    asks: "close.sal: the ledger open, Augie's hand tearing the page; set in code new:sal-close:ledger-head and :ledger-row",
  },
  "close/wine_cellar": {
    act: 1,
    cast: [face("bridget", "the young maid in the white cap and navy dress"), AUGIE, place("wine_cellar", "a rich house's wine cellar")],
    scene: `Scene: the stone steps up out of a rich house's wine cellar at night in 1931. A young maid in a white ruffled cap, a navy-blue dress and a long white apron stands two steps up, holding on to the sleeve of a tall man's golden-tan overcoat with one hand and a dusty green wine bottle in the other; she is the focal point. The man, ${HIM}, is a step below her, turned back toward her. A caged electric bulb above the steps at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the cellar's brick vault, a pale cream like fresh paper, never peach or apricot; the band of shadow under the steps a deep wine red.`,
    asks: "close.wine_cellar: Bridget on the stairs holding Augie's sleeve",
  },
  "close/wine_cellar.fought": {
    act: 1,
    cast: [face("bridget", "the young maid in the white cap and navy dress"), place("wine_cellar", "a rich house's wine cellar")],
    scene: `Scene: the stone steps up out of a rich house's wine cellar at night in 1931, after a fight. A young maid in a white ruffled cap, a navy-blue dress and a long white apron stands alone on the steps, both hands empty and pressed to her chest, shaken; she is the focal point. Broken bottles lie on the flagstones at the foot of the steps. A caged electric bulb above the steps at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the cellar's brick vault, a pale cream like fresh paper, never peach or apricot; the band of shadow under the steps a deep wine red.`,
    asks: "close.wine_cellar, by fighting: Bridget on the stairs, empty-handed",
  },
  "close/study": {
    act: 1,
    cast: [AUGIE_HAND, face("bridget", "the young maid in the white cap and navy dress, small at the back"), place("ashworth_study", "a rich man's study")],
    scene: `Scene: a rich man's study at night in 1931, seen close over the desk. In front, a letter on heavy cream notepaper lies open on the green leather desk top, and ${BLANK("its writing area")}, room for five short lines; beside it a man's big taped hand lies open, palm up, holding a small brass cufflink made like a little oil lamp; the letter and the cufflink are the focal point. Far behind, a young maid in a white cap and navy dress holds a panelled door ajar at the left. A brass desk lamp at the upper left is the one light source, its light a clear white and pale cream, never orange or amber. The ground is the walls, a strong peacock teal; the shadows a deep oxblood.`,
    asks: "close.study: the letter (set in code new:letter-close:letter) and the cufflink in Augie's palm, Bridget at the door behind",
  },
  "close/study.fought": {
    act: 1,
    cast: [face("graves", "the old butler in his tailcoat"), place("ashworth_study", "a rich man's study")],
    scene: `Scene: a rich man's study at night in 1931, after a fight. An old butler in a black tailcoat, white tie and white gloves kneels at a cold fireplace with nothing in the grate, his hands empty, beaten; he is the focal point. In front, on the hearth rug, a letter on heavy cream notepaper lies open, and ${BLANK("its writing area")}, room for five short lines. A brass desk lamp at the upper left is the one light source, its light a clear white and pale cream, never orange or amber; the grate shows no fire and no glow. The ground is the walls, a strong peacock teal; the shadows a deep oxblood.`,
    asks: "close.study, by fighting: the butler at a cold grate, the letter in front",
  },
  "close/study.letter_burned": {
    act: 1,
    cast: [place("ashworth_study", "a rich man's study")],
    scene: `Scene: close on the grate of a marble fireplace in a rich man's study at night in 1931, the fire out. In the grey ash lies one curled scrap of cream notepaper, its edges burnt brown, a few strokes of elegant black handwriting on it that are only flourishes, not letters or words; the scrap is the focal point. A brass desk lamp out of frame at the upper left is the one light, a clear white and pale cream, never orange or amber, and the ash shows no glow and no flame. The ground is the fireplace's marble surround, a strong peacock teal; the inside of the grate a deep oxblood.`,
    asks: "close.study, with letter_burned: the grate in front, a scrap of the same hand in the ash",
  },
  "close/anchor": {
    act: 1,
    cast: [face("haller", "the dockside tough in the flat cap and red braces"), place("closing_time_at_the_anchor", "a dockside bar at closing time")],
    scene: `Scene: a dockside bar at closing time in 1931. In front, on the bar's wet wood, a letter on heavy cream notepaper lies unfolded beside a man's grey felt hat turned upside down, its band torn open, and ${BLANK("the letter's writing area")}, room for five short lines; the letter is the focal point. Behind it a broad dockside tough in a flat cap, a white shirt and red braces stands at the bar with his hands flat on it, sullen and caught. A hanging lamp at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the bar's upper walls, a strong chrome yellow on the lemon side, never orange; the shadows a deep bottle green.`,
    asks: "close.anchor: Haller's hat on the bar, the letter out of its band (the study's letter, set in code)",
  },
  "close/school": {
    act: 1,
    cast: [AUGIE, face("stanley", "the young boxer of nineteen with the black eye")],
    scene: `Scene: inside a city trolley car on its last run at night in 1931, its wooden benches empty but for two men side by side. At the right, a young boxer of nineteen with a bruised eye, in a dark wool jacket, sits with his hands pushed deep in his own jacket pockets, looking out of the window; he is the focal point. At the left, ${HIM}, sits beside him looking straight ahead. The car's ceiling lamps at the upper left are the one light, a clear cream, never orange or amber. The ground is the car's painted wooden walls, a strong bottle green; the night outside the windows a deep Prussian blue.`,
    asks: "close.school: the night trolley, Stanley's hands in his own pockets",
  },
  "close/water_tower": {
    act: 1,
    cast: [AUGIE_HAND, place("chalk_on_the_water_tower", "the rail yards at night")],
    scene: `Scene: close on the timber leg of a railroad water tower at night in 1931, by the light of one struck match held up at the upper left in a man's big taped fingers, its small flame a flat white and pale lemon shape with no glow. Chalked on the leg in yellow chalk: a plain upright rectangle, a door, with a small stick man drawn standing in it. Below it in the same hand, a small open notebook with the same door and stick man copied in pencil on its page, and no letters or words; the chalk door and the notebook are the focal point. The ground is the night sky behind the leg, a strong lavender violet; the timber a deep plum in the shade.`,
    asks: "close.water_tower: the chalk door by matchlight and Augie's notebook with the door copied",
  },
  "close/water_tower.fought": {
    act: 1,
    cast: [face("brakeman", "the wiry brakeman in the striped cap"), place("chalk_on_the_water_tower", "the rail yards at night")],
    scene: `Scene: the rail yards under a water tower at night in 1931, after a fight. A wiry brakeman in a grey-and-white striped railroad cap and an oil-dark canvas jacket stands upright and sober, rubbing his jaw; he is the focal point. Behind him on the cinders lie two railroad policemen's lanterns, knocked over and broken, their glass in pale shards and their flames out. A lamp high on the tower at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the night sky, a strong lavender violet; the tower's timbers a deep plum in the shade.`,
    asks: "close.water_tower, by fighting: the railroad cops' lanterns broken behind the brakeman",
  },
  "close/under_the_pier": {
    act: 1,
    cast: [face("harbor_cop", "the harbor policeman with the grey beard and the wet green cape"), place("the_gray_homburg", "a warehouse under the pier")],
    scene: `Scene: under a lake pier at night in 1931. In front, two wooden crates stand broken open, full of silver plate and silver hand mirrors packed in straw; on each crate's side ${BLANK("a long plain stencil panel")}, wide enough for six words. Below and behind them, at the water's edge, two harbor policemen in navy tunics and wet bottle-green oilskin capes lift a drowned man out of the dark water by the arms: he wears a wet grey suit, no shoes on his bare feet, and his limp open palms are white with ground-in chalk; the crates are the focal point. A lantern hung on a piling at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the pier's underside and timbers, a pale cream like fresh paper, never peach or apricot; the water a deep peacock blue.`,
    asks: "close.under_the_pier: the crates open (stencil set in code new:pier-close:crate-stencil), the harbor police lifting a drowned man, no shoes, chalk in his palms",
  },
  "close/morgue": {
    act: 1,
    cast: [face("doc", "the old morgue attendant in the black rubber apron"), place("a_clean_pair_of_hands", "a city morgue")],
    scene: `Scene: a city morgue at night in 1931. An old, round morgue attendant with thin white hair, in a long black rubber apron over a white shirt, holds up a small dented tin harmonica between his fingers, looking at it sadly; it is the focal point. In front of him, on a steel slab under a white sheet, a bare foot shows at the near end with a blank manila toe tag tied to its big toe by a loop of string, the tag left plain, with no letters or numbers. A caged electric bulb at the upper left is the one light source, its light a clear white, never orange or amber. The ground is the tiled walls, a pale mint green; the shadows a deep sea green.`,
    asks: "close.morgue: Doc with the dented harmonica, the toe tag on the slab",
  },
  "close/night_court.fought": {
    act: 1,
    cast: [face("june", "the young woman in the teal cloche and royal-blue coat")],
    scene: `Scene: the wide stone steps of a city courthouse at night in 1931, after a fight. A young woman in a deep teal cloche hat and a royal-blue coat with its collar up is halfway down the steps, already turning away to go, her handbag held close, looking back over her shoulder; she is the focal point. A tall iron street lamp at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the courthouse's stone front, a strong institutional green; the night sky a deep bottle green.`,
    asks: "close.night_court, by fighting: the courthouse steps at night, June turning to go",
  },
  "close/fulton": {
    act: 1,
    cast: [face("fulton_kid", "the slight youth of eighteen with the green scarf"), place("fulton_street_at_dawn", "a slum street at dawn")],
    scene: `Scene: a slum street at dawn in 1931, the shop shutters still down. A slight youth of eighteen, in his late teens and plainly not a child, with dark curly hair, a split lip, a worn dark brown jacket and a girl's long knitted scarf of strong emerald green wound round his neck, stands with his back pressed flat against a shop's rolled-down iron shutter, cornered, his chin down, wary; he is the focal point. The low dawn sun at the upper left is the one light source, a clear pale cream, never orange or amber. The ground is the dawn sky, a strong chrome yellow on the lemon side, never orange; the shutters and the shade a deep peacock blue.`,
    asks: "close.fulton: Fulton Street's kid in the green scarf, cornered against the shutters",
  },
  "close/fulton.fought": {
    act: 1,
    cast: [face("fulton_kid", "the slight youth of eighteen with the green scarf"), place("fulton_street_at_dawn", "a slum street at dawn")],
    scene: `Scene: a slum street at dawn in 1931, after a fight, the shop shutters still down and the street empty. A slight youth of eighteen, in his late teens and plainly not a child, with dark curly hair, a worn dark brown jacket and a girl's long knitted scarf of strong emerald green, sits alone in the gutter by the kerb, his knees up and his arms on them, left behind; he is the focal point. The low dawn sun at the upper left is the one light source, a clear pale cream, never orange or amber. The ground is the dawn sky, a strong chrome yellow on the lemon side, never orange; the shutters and the shade a deep peacock blue.`,
    asks: "close.fulton, by fighting: the kid alone in the gutter, the crew run",
  },
  "close/ragman": {
    act: 1,
    cast: [face("ragman", "the old moneylender in his heap of patched coats"), AUGIE, { file: "person.dot.png", who: "the young woman with the red hair in her grey tweed coat, as her full figure" }],
    scene: `Scene: a moneylender's loft at night in 1931, the moment after the last fight. In front at the left, an old man in a great heap of patched coats of many faded colours lies on his back on the boards, dying, and laughing up at the rafters. In the middle, ${HIM}, stands holding a small dark ledger book in one hand, its short steel chain hanging loose and broken from its spine, and holds out his other open hand toward a small young woman of nineteen with hacked short red hair in a boy's grey tweed coat, who stands on her own feet beside the open door of a wire cage, a flat green cigarette tin in her hand, not taking his hand; she is the focal point. Rows of old coats hang limp from lines high under the rafters. A skylight at the upper left is the one light source, a clear cream night light, never orange or amber. The ground is the loft's plank walls, a strong brick red; the shadows a deep plum.`,
    asks: "close.ragman: the Ragman dying and laughing, the book off his wrist in Augie's hand, Dot out of the cage on her own feet, not taking his hand",
  },
  // The street's closes, with no words (§4 Act 1; act1.pictures.md).
  "close/shell_game": {
    act: 1,
    cast: [place("shell_game_act1", "a street corner at night")],
    scene: `Scene: a street corner in the slums at night in 1931. A thin working man in a cloth cap and a shabby grey jacket stands grinning, his fist held up tight round a wad of his own money got back; he is the focal point. Beside him a folding card table stands empty, three walnut shells overturned on it and nobody behind it. A street lamp at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the night sky, a strong magenta-violet; the shadows a deep plum.`,
    asks: "close.shell_game: a man from the crowd with his money back in his fist, the shell man's table empty",
  },
  "close/coal_cellar": {
    act: 1,
    cast: [face("super", "the balding tenement super in the undershirt and braces")],
    scene: `Scene: a tenement's coal cellar at night in 1931. A stocky, balding super in his fifties, in a white undershirt and black braces, stands by the open iron door of a big furnace, counting a few coins out into his palm, pleased; he is the focal point. Inside the furnace door a few small flat flames, white and pale lemon yellow, with no glow, no sparks and no smoke. A bare bulb at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the cellar's brick vault, a strong blue-green; the furnace's iron a deep Prussian blue.`,
    asks: "close.coal_cellar: the super at the lit furnace, counting out a dollar",
  },
  "close/truck": {
    act: 1,
    cast: [{ file: "person.driver.png", who: "the heavy young bakery driver in his wet white uniform, as his full figure" }, place("a_truck_off_pier_nine_act1", "the end of a lake pier at night")],
    scene: `Scene: the end of a lake pier at night in 1931. A heavy young man in a soaked white baker's uniform sits on the wet planks with a man's dusty golden-tan overcoat round his shoulders, shivering, his lips and fingers blue with cold; he is the focal point. Below the pier's edge, loaves of bread float in the dark water. A lamp on a post at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the night sky over the harbour, a strong peacock blue; the water a deep Prussian blue.`,
    asks: "close.truck: the truck's driver on the pier, blue, in Augie's coat, loaves floating",
  },
  "close/two_drunks": {
    act: 1,
    cast: [place("two_drunks_swinging_act1", "the street outside a dockside bar")],
    scene: `Scene: the street outside a dockside bar at night in 1931, after a fistfight. A huge dockworker in a navy knitted cap and a red flannel shirt stands with one big arm round the shoulders of a small, wiry dockworker in a grey cap and brown vest, both battered, both grinning, friends again; they are the focal point. Above them hangs the bar's iron sign, shaped like a ship's anchor, with no letters on it. A lamp over the bar's door at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the bar's upper brick and the night sky, a strong sea green; the shadows a deep bottle green.`,
    asks: "close.two_drunks: the big dockworker's arm round the little one",
  },
  "close/cart": {
    act: 1,
    cast: [place("the_ragmans_cart_act1", "a lake pier at night")],
    scene: `Scene: a lake pier at night in 1931, beside an empty rag dealer's handcart. A thin widow in her forties in a black dress and a small black hat holds a man's good dark grey overcoat folded over her arm, holding it close, her eyes wet; she is the focal point. A lamp on a post at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the night sky over the pier, a pale cream like fresh paper, never peach or apricot; the shadows a deep bottle green.`,
    asks: "close.cart: the widow with the good coat over her arm",
  },
  "close/coffee": {
    act: 1,
    cast: [face("tuesday", "the old hobo with the eyepatch, in his olive-drab greatcoat"), AUGIE],
    scene: `Scene: a hobo camp beside the rail yards early on a clear morning in 1931. An old hobo with wild white hair and a black eyepatch, in a long olive-drab army greatcoat, pours black coffee from a dented tin pot into a tin cup held out by ${HIM}; they are the focal point. Behind them, three tramps sit round a small fire, a new man among them in a farmer's faded denim jacket. The fire's flames are small flat shapes of white and pale lemon yellow with no glow and no smoke. The morning sun at the upper left is the one light source, a clear pale cream, never orange or amber. The ground is the morning sky, a strong cerulean blue; the shadows a deep peacock blue.`,
    asks: "close.coffee: Tuesday pouring Augie coffee, the new man at the fire with the others",
  },
  "close/trolley": {
    act: 1,
    cast: [face("motorman", "the stout motorman in the grey uniform")],
    scene: `Scene: a trolley car barn at night in 1931. A stout, ruddy motorman with a clipped brown moustache, in a grey uniform and peaked cap, leans in the open front door of his trolley car, thumbs in his belt, satisfied; he is the focal point. Behind him, small in the barn's doorway, two thin young pickpockets in their twenties walk away into the dark street with their collars up. A lamp hung from the barn's rafters at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the barn's brick walls, a strong brick red; the trolley a deep bottle green, the shadows a deep plum.`,
    asks: "close.trolley: the motorman at the car barn, the two pickpockets put off",
  },
  // ---- Act 1's lead cards' own pictures (§4 Act 1).
  "lead/packard": {
    act: 1,
    cast: [place("the_gray_homburg", "a warehouse on the pier")],
    scene: `Scene: a lake pier at night in 1931. The long, gleaming black-cherry nose of a big Packard touring car, its chrome grille and one round headlamp, shows out of the dark gap of a warehouse's sliding door, open a hand's width; the car's nose is the focal point. On the door's hasp hangs a bright new brass padlock. A lamp on a post at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the warehouse wall, a pale cream like fresh paper, never peach or apricot; the gap inside the door a deep indigo.`,
    asks: "The Packard on Pier Nine's card: the Packard's nose behind a warehouse door",
  },
  "lead/no_name": {
    act: 1,
    cast: [place("a_clean_pair_of_hands", "a city morgue")],
    scene: `Scene: close on a man's bare foot at the near end of a steel slab in a city morgue, a white sheet over the rest, a blank manila toe tag tied to the big toe with a loop of white string, the tag left plain with no letters or numbers; the tag is the focal point. A caged electric bulb at the upper left is the one light source, its light a clear white, never orange or amber. The ground is the tiled wall behind, a pale mint green; the shadows a deep sea green.`,
    asks: "No Name on the Tag's card: a bare foot, a blank toe tag",
  },
  "lead/cigar_box": {
    act: 1,
    cast: [place("ninth_street_shakedown", "a corner newsstand at evening")],
    scene: `Scene: a small wooden newsstand on a slum street corner at evening in 1931, nobody at it. On its counter sits a plain wooden cigar box with its lid open and a few coins in it; a wooden crutch leans against the stand's side; folded newspapers are stacked on the shelf, their front pages soft grey bars with no letters; the cigar box is the focal point. A street lamp at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the evening sky, a strong sweet-pea pink leaning to lilac, never red or coral; the stand a deep sea green.`,
    asks: "The Cigar Box's card: the newsstand, the crutch, the cigar box on the counter",
  },
  "lead/smoke": {
    act: 1,
    scene: `Scene: a slum street at night in 1931, a tenement burning above. At the kerb a red fire engine stands with its hose coiled and nobody on it, while three firemen in black helmets and rubber coats argue with a fat landlord in a waistcoat and shirtsleeves, who holds his hands up; the arguing men are the focal point. Grey smoke pours from an upper window, where small flat flames of white and pale lemon show, no glow. A street lamp at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the night sky, a strong Prussian blue; the tenement's brick a deep plum.`,
    asks: "Smoke Over Tar Street's card: the engine at the curb, its men arguing with the landlord, nobody on the hose",
  },
  "lead/two_drunks": {
    act: 1,
    cast: [place("two_drunks_swinging_act1", "the street outside a dockside bar")],
    scene: `Scene: the street outside a dockside bar at night in 1931. A huge dockworker in a navy knitted cap and a red flannel shirt and a small, wiry dockworker in a grey cap and brown vest swing at each other with their fists under the bar's iron sign, which is shaped like a ship's anchor with no letters on it; they are the focal point. Round them a ring of dockworkers hold up coins and bills, laying bets. A lamp over the bar's door at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the bar's upper brick and the night sky, a strong sea green; the shadows a deep bottle green.`,
    asks: "Two Drunks Swinging's card: the two of them swinging under the Anchor's sign, the crowd laying money",
  },
};

/**
 * The words' day-off closes (§4 Act 1): a day off ends on a picture with no words (WORDS rule; W4), painted as the
 * library's day off is, a full picture between cases.
 */
export const WORDS_DAYOFF: Readonly<Record<string, WordsPanel>> = {
  "dayoff/desk": {
    act: 1,
    cast: [{ file: "office.base.png", who: "this room, the office: its door, desk, lamp and window", place: true }],
    scene: `Scene: the near end of a private detective's scarred oak desk at two in the morning in 1931, nobody there. A banker's lamp with a green glass shade burns on it, the one light source, its light a clear white and pale cream, never orange or amber; under it a dented enamel coffee pot and a white cup gone cold, and a small notebook lying open with a black pencil across its pages, no letters or words on them; the lamp's pool of light is the focal point. Behind, on the wall, a plain round clock with its hands at two and no numbers on its face. The ground is the walls' worn wallpaper, a strong muted sage green; the shadows a deep Prussian blue.`,
    asks: "the day off's close: the desk at two with the coffee pot",
  },
  "dayoff/cot": {
    act: 1,
    cast: [AUGIE, { file: "office.base.png", who: "this room, the office: its door, desk, lamp and window", place: true }],
    scene: `Scene: a private detective's one-room office at night in 1931. On a narrow army cot against the wall, ${HIM}, lies asleep on his back still in his overcoat and his shoes, his fedora over his face and one arm hanging to the floor; he is the focal point. Moonlight through the tall window at the upper left is the one light source, a clear pale cream, never orange or amber. The ground is the walls' worn wallpaper, a strong muted sage green; the shadows a deep Prussian blue.`,
    asks: "the day off's close: Augie asleep on the cot with his shoes on",
  },
  "dayoff/counter": {
    act: 1,
    cast: [face("sorkin", "the old pawnbroker in the green eyeshade"), { file: "shop.pawnshop.png", who: "this place, the pawnshop: its counter, shelves and colours", place: true }],
    scene: `Scene: a pawnshop at evening in 1931. An old bald pawnbroker in round gold spectacles, a green celluloid eyeshade and a navy bib apron stands behind his long glass counter, writing in a green cloth-bound ledger whose pages show soft grey pen strokes and no letters; he is the focal point. Behind him a dark curtain hangs over the doorway to a back room. A gaslight in a frosted globe at the upper left is the one light source, its light a clear warm white, never orange or amber. The ground is the shop's walls, a strong crimson; the shadows a deep bottle green.`,
    asks: "the day off's close at the fence: Sorkin's counter",
  },
  "dayoff/counter.nailed": {
    act: 1,
    cast: [face("sorkin", "the old pawnbroker in the green eyeshade"), { file: "shop.pawnshop.png", who: "this place, the pawnshop: its counter, shelves and colours", place: true }],
    scene: `Scene: a pawnshop at evening in 1931. An old bald pawnbroker in round gold spectacles, a green celluloid eyeshade and a navy bib apron stands behind his long glass counter, arms folded, wary. Behind him, the doorway to the back room has its dark curtain nailed shut with a rough plank of raw wood across it, three nail heads showing; the nailed plank is the focal point. A gaslight in a frosted globe at the upper left is the one light source, its light a clear warm white, never orange or amber. The ground is the shop's walls, a strong crimson; the shadows a deep bottle green.`,
    asks: "the day off's close at the fence, with sorkin_tickets: the back room's curtain nailed shut",
  },
};

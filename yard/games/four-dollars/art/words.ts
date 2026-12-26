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

import type { PanelCast, Repaint } from "../../../tools/art/scenes.ts";

/**
 * One picture of the words: the act whose core paints it, its scene, the people and places passed by path, and (words-art
 * 2, 2026-12-09) the earlier picture it is painted again from, set aside in the style's rejected images, so a repaint
 * keeps its layout and changes only what the check sent it back for (yard/notes/words-art-check.md).
 */
export type WordsPanel = { readonly act: 1 | 2 | 3; readonly scene: string; readonly cast?: readonly PanelCast[]; readonly repaint?: Repaint; readonly asks: string };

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
    scene: `Scene: close on a railroad timetable held open in a man's big hand, its knuckles taped, in a small rented room in the slums at night in 1931; the timetable is the focal point. It is a folded paper card of four narrow columns printed in soft grey bars, with no letters, words or numbers anywhere; under one single row of one column, and nowhere else, a short double underline in black pencil no longer than that row, with a small pencil tick at its end. Behind it, out of focus, a narrow iron bed and a floorboard pried up beside it. A bare bulb above at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the room's wallpaper, a strong dusty rose, going to a deep plum in the shade.`,
    // Words-art 2 (2026-12-09; words-art-check.md): the double line ran across all four columns, a fold or a crossing-out.
    repaint: {
      from: "close.dots_room.a1.png",
      change:
        "the long double pencil line across all four columns is gone, and the timetable's grey bars are untouched everywhere; instead, under one single row of the second column only, a short double underline in black pencil, no longer than that one row, with a small pencil tick at its right end",
    },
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
    // Words-art try 1 (2026-12-09): the detective was painted beside her in his coat while she wore it too: two tan coats.
    cast: [face("lottie", "the young woman with the violet kerchief, in her rose cardigan")],
    scene: `Scene: night in a slum street in 1931, just after a tenement fire. A young woman in her twenties sits alone on the sill of an open ground-floor window, her violet kerchief, white nightdress and rose-pink cardigan streaked with grey soot, and round her shoulders a man's dusty golden-tan overcoat much too big for her, lent to her; she coughs into her fist, eyes shut; she is the focal point, and nobody else is in the picture. Thin grey smoke drifts out of the dark window above her. A street lamp at the upper left is the one light source, its light a clear cream, never orange or amber, and no fire or flame is in the picture. The ground is the night sky over the roofs, a strong Prussian blue; the tenement's brick a deep plum in the shade.`,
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
    scene: `Scene: close on a big ledger lying open on a desk in a loan collector's back office at night in 1931, seen from above, and a man's big taped hand tearing one page out along the spine, the torn edge lifting; the page is the focal point. ${BLANK("The top of the page")}, wide enough for a heading of six words. Below it the page is ruled in pale blue lines, each row holding a few soft grey pen strokes that are not letters, and across the middle of the page one clean, empty band about twice as tall as a ruled row runs the page's full width from edge to edge, with nothing in it; the page lies flat where the band crosses it, and the hand holds only the page's top corner, well above the band. A green-shaded desk lamp at the upper left is the one light source, its light a clear white and pale cream, never orange or amber. The ground is the wallpaper, a strong plum; the desk a dark walnut going to deep teal in the shade.`,
    // Words-art 2 (2026-12-09; words-art-check.md): the clean row was about 690 x 55 px, 11 px type at 1024 wide for Act 1's
    // key fact; twice a ruled row's height across the page's full width holds it in two lines at about 20 px.
    repaint: {
      from: "close.sal.a1.png",
      change:
        "one row across the middle of the torn page becomes a clean, empty band about twice as tall as a ruled row, about an eighth of the picture's height, running the page's full width from edge to edge with nothing in it, the pen strokes above and below it as before; the page lies flat where the band crosses it, and the hand holds only the page's top corner, so no finger or thumb is over the band",
    },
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
    scene: `Scene: a rich man's study at night in 1931, seen close over the desk. In front, a letter on heavy cream notepaper lies open on the green leather desk top, and ${BLANK("its writing area")}, room for five short lines; beside it a man's big taped hand lies open, palm up, holding a flat round brass cufflink with a small flame cut into its face; the letter and the cufflink are the focal point. Far behind, a young maid in a white cap and navy dress holds a panelled door ajar at the left. A brass desk lamp at the upper left is the one light source, its light a clear white and pale cream, never orange or amber. The ground is the walls, a strong peacock teal; the shadows a deep oxblood.`,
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
    scene: `Scene: a dockside bar at closing time in 1931. In front, on the bar's wet wood, a letter on heavy cream notepaper lies unfolded beside a working man's battered dark brown felt hat turned upside down, its crown crushed and dented, its sweat-stained brown band torn open, nothing on it grey and no black ribbon, and ${BLANK("the letter's writing area")}, room for five short lines; the letter is the focal point. Behind it a broad dockside tough in a flat cap, a white shirt and red braces stands at the bar with his hands flat on it, sullen and caught. A hanging lamp at the upper left is the one light source, its light a clear cream, never orange or amber. The ground is the bar's upper walls, a strong chrome yellow on the lemon side, never orange; the shadows a deep bottle green.`,
    // Words-art 2 (2026-12-09; words-art-check.md): a grey felt hat with a black band read as the gentleman's homburg.
    repaint: {
      from: "close.anchor.a1.png",
      change:
        "the hat on the bar becomes a working man's battered dark brown felt hat, turned upside down as before, its crown crushed and dented and its sweat-stained brown band torn open; nothing on it is grey, it has no black ribbon and no curled brim",
    },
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
  // The 4d look (2026-12-11, finding 3): one close for the three forms put Dot beside the wire cage of the Ledger Cage on
  // the Roofs, where she was in a pigeon loft, and in the Vault, where she was behind bars. Each form gets its own.
  "close/ragman.roofs": {
    act: 1,
    cast: [face("ragman", "the old moneylender in his heap of patched coats"), AUGIE, { file: "person.dot.png", who: "the young woman with the red hair in her grey tweed coat, as her full figure" }, place("the_roofs", "the tenement roofs in the rain")],
    scene: `Scene: a flat tenement roof in the rain at night in 1931, the moment after the last fight, wooden pigeon lofts on their legs behind and chimneys at the right. In front at the left, an old man in a great heap of patched coats of many faded colours lies on his back on the wet tar, dying, and laughing up into the rain. In the middle, ${HIM}, stands holding a small dark ledger book in one hand, its short steel chain hanging loose and broken from its spine, and holds out his other open hand toward a small young woman of nineteen with hacked short red hair in a boy's grey tweed coat, who stands on her own feet in front of a pigeon loft with its little door hanging open, a flat green cigarette tin in her hand, not taking his hand; she is the focal point. The iron rail of a fire escape shows at the roof's left edge. A street lamp below the roof's edge at the upper left is the one light source, a clear cream night light, never orange or amber. The ground is the rainy night sky, a strong slate blue; the shadows a deep plum.`,
    asks: "close.ragman, the Roofs: the Ragman dying and laughing on the wet tar, the book off his wrist in Augie's hand, Dot out of the pigeon loft on her own feet, not taking his hand",
  },
  "close/ragman.vault": {
    act: 1,
    cast: [face("ragman", "the old moneylender in his heap of patched coats"), AUGIE, { file: "person.dot.png", who: "the young woman with the red hair in her grey tweed coat, as her full figure" }, place("sorkins_vault", "the moneylender's vault room")],
    scene: `Scene: a moneylender's vault room at night in 1931, the moment after the last fight, its round steel vault door standing open and bales of rags against the walls. In front at the left, an old man in a great heap of patched coats of many faded colours lies on his back on the boards at the foot of a ladder to the loft, dying, and laughing up at the ceiling. In the middle, ${HIM}, stands holding a small dark ledger book in one hand, its short steel chain hanging loose and broken from its spine, and holds out his other open hand toward a small young woman of nineteen with hacked short red hair in a boy's grey tweed coat, who stands on her own feet beside a barred iron gate swung open, a flat green cigarette tin in her hand, not taking his hand; she is the focal point. Pawn tickets lie scattered on the boards. A hanging bulb at the upper left is the one light source, a clear cream light, never orange or amber. The ground is the vault room's walls, a strong brick red; the shadows a deep plum.`,
    asks: "close.ragman, the Vault: the Ragman dying and laughing at the foot of the loft ladder, the book off his wrist in Augie's hand, Dot out from behind the bars on her own feet, not taking his hand",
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
    scene: `Scene: a hobo camp beside the rail yards early on a clear morning in 1931. An old hobo with wild white hair and a black eyepatch, in a long olive-drab army greatcoat, holds an opened gallon tin can by its rim with a rag, its label half burnt off, with no lid and no spout, and pours black coffee out of it into a tin cup held out by ${HIM}; they are the focal point. Behind them, three tramps sit round a small fire, a new man among them in a farmer's faded denim jacket. The fire's flames are small flat shapes of white and pale lemon yellow with no glow and no smoke. The morning sun at the upper left is the one light source, a clear pale cream, never orange or amber. The ground is the morning sky, a strong cerulean blue; the shadows a deep peacock blue.`,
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

/** Act 2's and Room 9's pictures (§4 Act 2, Act 3, the ending and Room 9). */
const ROOM9: PanelCast = { file: "panel.room9.png", who: "this room, Room 9: its green walls, its table, its bulb and its light", place: true };
const ROOM9_SCENE = (thing: string, focal = "it is the focal point"): string =>
  `Scene: Room 9 of a city precinct in 1931, an interrogation room with green walls and no clock, at night, seen close over a bare wooden table under a single bare bulb hanging on its cord, the one light source, a clear warm white. On the table, in the bulb's light: ${thing}; ${focal}. The ground is the walls' strong institutional green, going to a rich bottle green in the shade.`;

export const WORDS_PANELS_2: Readonly<Record<string, WordsPanel>> = {
  // ---- Act 2's closes (§4 Act 2; sections/act2.read.md).
  "close/section_four": {
    act: 2,
    cast: [face("hale", "the silver-haired mayor in white tie and red sash"), place("section_four", "a coal mine's heading after a fall")],
    scene: `Scene: a coal mine's heading after a roof fall, in 1931, the rescue done. In front, four exhausted miners sit wrapped in grey blankets on the wet boards, their faces grimed; they are the focal point. Behind them, at the top of the heading under the props, a silver-haired mayor in white tie, a white waistcoat and a red sash stands smiling for a photographer whose flash is a small white burst at the right, his polished black shoes wet on the dry boards. A caged work lamp at the upper left is the one light source, a clear cream-white, never orange or amber. The ground is the clay walls of the heading, a strong pale lemon yellow, cool and a little greenish, never gold, amber or orange; the shadows a deep teal.`,
    asks: "Section Four's close: four men in blankets and Hale in white tie, wet shoes on dry boards",
  },
  "close/last_call": {
    act: 2,
    scene: `Scene: close on a leather briefcase lying open on a wooden crate in the alley behind a speakeasy at night in 1931; it is the focal point. Inside it lies a single typed sheet with a round embossed seal at its top, a plain raised ring with only a small street lamp inside it, no eagle and no emblem; ${BLANK("the top third of the sheet")}, room for two lines; below it the sheet's rows are soft grey bars with no letters. Beside the briefcase, a bundle of banknotes tied with string. A bare bulb over the alley door at the upper left is the one light source, a clear cream, never orange or amber. The ground is the alley's brick wall, a strong jade green; the shadows a deep wine red.`,
    // Words-art 2 (2026-12-09; words-art-check.md): the seal was the national eagle on a sheet the words call the mayor's.
    repaint: {
      from: "close.last_call.a1.png",
      change:
        "the seal at the sheet's top becomes a plain round embossed ring, raised white on white, with only a small plain street lamp inside it; no eagle, no bird, no shield, no stars and no national emblem",
    },
    asks: "Last Call's close: the briefcase, its pay list set in code (new:close:last_call:painted)",
  },
  "close/down_number_nine": {
    act: 2,
    // Words-art 3: his head and shoulders show at the left, as the earlier picture painted him, so the sheet is his whole figure.
    cast: [AUGIE, face("augie", "the man whose face shows in the black glass, turned a little the wrong way")],
    scene: `Scene: close on a man's big taped hand holding up a lump of black volcanic glass the size of a fist, deep in a coal mine in 1931; in its glossy face a man's face shows, reflected, but turned a little the wrong way, looking off to the side where it should look out; the glass and the face in it are the focal point. The man stands at the left of the picture, his head and shoulders at its left edge, his hand and the glass held up just right of his face, all in the left third of the picture. In the middle of the picture, near us and in focus, the open cage of the mine's lift with two wooden crates stacked one on the other on its floor, each turned with its long side flat and square toward us, untilted, and on each crate's side ${BLANK("a long plain stencil panel")}, a little more than a quarter of the picture's width and about an eighth of its height; both panels lie inside the middle half of the picture's width, with no bar, rope or hand in front of them. A caged work lamp at the upper left is the one light source, a clear cream-white, never orange or amber. The ground is the rock walls of the shaft, a strong cold cobalt blue; the shadows a deep indigo.`,
    // Words-art 3 (2026-12-09; words-art-check-2.md): the stencil panels were about 209 x 62 and 210 x 66 px at the right
    // edge, outside a 1024-wide close's cover window; each about 450 x 110, flat, inside x 400-1270 and y 150-800.
    repaint: {
      from: "close.down_number_nine.a1.png",
      change:
        "the lift's open cage and its two wooden crates come nearer and stand in the middle of the picture, in focus: the two crates stacked one on the other, each turned with its long side flat and square toward us, untilted, its stencil panel a long, plain, empty band a little more than a quarter of the picture's width and about an eighth of its height, both panels inside the middle half of the picture's width, clear of the top and bottom sixth of the picture, with no bar, rope or hand in front of them; to make room the man moves to the left, his head and shoulders at the picture's left edge and his taped hand holding up the black glass with his reflected face in it just right of his face, all in the left third of the picture; the caged lamp at the upper left, the cage's grey iron, the cobalt rock and the light stay as they are",
    },
    asks: "Down Number Nine's close: the glass in Augie's hand with his face turned wrong; the crates' stencil set in code (new:close:down_number_nine:painted)",
  },
  "close/down_number_nine.walt_home": {
    act: 2,
    cast: [face("nell", "the woman in the cornflower-blue headscarf and black pit coat"), place("down_number_nine", "the bottom of a coal mine's shaft")],
    scene: `Scene: the bottom of a coal mine's shaft in 1931, by the open cage of the lift. A gaunt miner of forty with an empty, faraway face, his hands black to the wrist as if dipped in ink, stands in the cage; a lean woman of thirty-eight in a man's black pit coat and a cornflower-blue headscarf holds his black hand in both of hers; the two of them are the focal point. A caged work lamp at the upper left is the one light source, a clear cream-white, never orange or amber. The ground is the rock walls of the shaft, a strong cold cobalt blue; the shadows a deep indigo.`,
    asks: "Down Number Nine's close, with walt_home: Walt at the cage",
  },
  "close/bennys_envelope": {
    act: 2,
    cast: [place("last_call_at_the_gilded_bell", "a speakeasy's floor")],
    scene: `Scene: close on a plain cream envelope lying on a round café table of dark green marble in a speakeasy at night in 1931, beside an overturned cocktail glass; ${BLANK("the envelope's face")}, room for two lines, and in its lower corner a round rubber-stamped ring left empty inside; the envelope is the focal point. A small brass table lamp with a green shade at the upper left is the one light source, a clear cream, never orange or amber. The ground is the speakeasy's walls, a strong jade green; the shadows a deep wine red.`,
    asks: "Benny's close: the envelope set in code (new:close:bennys_envelope:painted)",
  },
  "close/sergeants_game": {
    act: 2,
    cast: [face("rosa", "the woman with the auburn waves in the emerald beaded dress")],
    scene: `Scene: a speakeasy's back room at night in 1931, after a card game broke up. A woman in her thirties with dark auburn Marcel waves, an emerald-green beaded dress and a long white barman's apron wipes down the round card table under its hanging green shade with a white bar towel, unhurried; she is the focal point. From under the table at the right stick out a man's legs in grey trousers and one hand holding an empty shot glass, his left. Playing cards lie scattered on the floor, their faces plain. The green-shaded lamp over the table is the one light source, a clear cream, never orange or amber. The ground is the walls, a strong oxblood red, a red leaning to brown, never orange; the shadows a deep bottle green.`,
    asks: "The Sergeant's Game's close: Rosa wiping the table, the bookkeeper under it, his glass in his left hand",
  },
  "close/pour_night": {
    act: 2,
    cast: [face("pour_man", "the frightened working man spattered with grey concrete"), AUGIE, place("pour_night", "a building site at night")],
    scene: `Scene: a building site at night in 1931, after a fight. In the middle, a working man in a white undershirt and black braces, grey with wet concrete to the knees, his wrists still tied with rope, holds the hand of ${HIM}, with both of his, grateful; they are the focal point. In front at the right, a big contractor in a hod-carrier's overalls lies face down in a trough of his own wet grey concrete, beaten. A work lamp on a pole at the upper left is the one light source, a clear cream, never orange or amber. The ground is the night sky, a strong blue-violet; the timber forms a deep indigo in the shade.`,
    asks: "Pour Night's close: Gus face down in his own wet concrete; the man holding Augie's hand",
  },
  "close/coyles_furnace": {
    act: 2,
    cast: [AUGIE_HAND],
    scene: `Scene: close on a few scorched payroll pages held in a man's big taped hand in a bottling plant's furnace room at night in 1931, their edges burnt brown and curling; ${BLANK("the middle of the top page")}, room for two lines; the rest of the pages are ruled columns with soft grey marks and no letters; the pages are the focal point. Behind, out of focus, a tall iron furnace with its door shut and stacks of wooden crates. A work lamp at the upper left is the one light source, a clear cream, never orange or amber; the furnace shows no glow. The ground is the furnace room's girders and walls, a strong cobalt blue; the shadows a deep indigo.`,
    asks: "Coyle's close: the scorched pages set in code (its plan key: «Special police, Number Nine, 40 men · Balance to Crown Hill»)",
  },
  "close/last_rally": {
    act: 2,
    cast: [AUGIE_HAND, face("hale", "the face in each of the three portraits behind")],
    scene: `Scene: close on a miner's small folded promissory note turned over in a man's big taped hand, in an emptying union hall at night in 1931; on its back ${BLANK("a long rubber-stamped rectangle")}, room for six words, its stamped border a faded violet; the note is the focal point. Behind, out of focus high on the wall, three gilt-framed portraits of the same smiling silver-haired man, each with a small brass plaque under it, the plaques left plain. A ceiling lamp at the upper left is the one light source, a clear cream, never orange or amber. The ground is the hall's upper walls, a strong cold cerulean blue; the shadows a deep indigo.`,
    asks: "The Last Rally's close: the note's stamp set in code (new:close:the_last_rally:painted), the three portraits behind",
  },
  "close/sluice_gate": {
    act: 2,
    scene: `Scene: close on a paymaster's ledger floating open on dark water in a flooded brick sluice vault at night in 1931, the water going down; on each open page ${BLANK("a large rubber-stamped rectangle with a violet border")}, room for two words, the rest of the page ruled with soft grey marks and no letters; the ledger is the focal point. A caged work lamp on the vault wall at the upper left is the one light source, a clear cream-white, never orange or amber. The ground is the vault's brick, a strong viridian green; the water a deep teal.`,
    asks: "Sluice Gate Nine's close: the paymaster's book with «Ashworth Trust» set in code (new:close:sluice_gate_nine:painted)",
  },
  "close/hill_account": {
    act: 2,
    cast: [face("night_man", "the big shaved-headed watchman in the grey uniform")],
    scene: `Scene: a savings bank's marble hall at night in 1931. In front, a bank's deposit book lies open on the marble floor near us, large, filling most of the bottom half of the picture, its ruled rows filled with soft grey pen strokes that are not letters, and across the middle of the right page one clean, empty band about four ruled rows tall runs the page's full width from the gutter to its outer edge, flat, with no lines or marks in it; the book is the focal point. Behind it a big shaved-headed night watchman in a grey uniform jacket sits up on the marble, rubbing the back of his head, dazed. A brass lamp at the teller's cage at the upper left is the one light source, a clear cream, never orange or amber. The ground is the marble walls, a pale cream like fresh paper, cool in the shade, never peach or apricot; the shadows a deep sea green.`,
    // Words-art 2 (2026-12-09; words-art-check.md): the clean row was about 380 x 55 px for a 66-character line. Try 1 of this
    // pass, three ruled rows on a page 400 px wide, held it at 14 px at 1024 wide: the book comes nearer, the band four rows tall.
    repaint: {
      from: "close.hill_account.a1.png",
      change:
        "the deposit book lies nearer to us and larger, filling most of the bottom half of the picture, each of its pages about a third of the picture's width; across the middle of its right page one clean, empty band about four ruled rows tall runs the page's full width from the gutter to its outer edge, lying flat, with no lines or marks in it; the pen strokes above and below the band stay; the watchman stays behind the book as he is",
    },
    asks: "The Hill Account's close: the deposit book (new:close:the_hill_account:painted), the night man sitting up on the marble",
  },
  "close/molly_b": {
    act: 2,
    scene: `Scene: close on a wooden fish crate split open on a lake pier at night in 1931: under a layer of silver fish packed in ice, rows of brown glass bottles of rye whiskey lie bedded in straw; the crate's lid lies beside it, plain wood with nothing painted on it; the bottles are the focal point. A lamp on a post at the upper left is the one light source, a clear cream, never orange or amber. The ground is the night sky over the harbour, a strong peacock blue; the planks a deep Prussian blue.`,
    asks: "The Molly B.'s cracked crate: rye under the fish, the lid plain",
  },
  "close/stewards_report": {
    act: 2,
    scene: `Scene: close on a drafting table in a mine's site office at night in 1931, seen from above. A typed report of four pages lies over a large survey map of a coal mine's workings: the lake's shore inked as a long blue curve, the survey's limit a dotted line, and a pencil line running out past both under the lake; ${BLANK("the report's top half")}, room for four lines; a receipt is pinned at the report's lower left corner, half over the map, about a quarter of the picture's width and a quarter of its height, lying flat and square to us, untilted, and ${BLANK("its face")}; the report and the pencil line are the focal point. A green-shaded lamp at the upper left is the one light source, a clear white, never orange or amber. The ground is the drafting table's board, a strong cerulean blue; the shadows a deep indigo.`,
    // Words-art 2 (2026-12-09; words-art-check.md): the receipt was about 180 x 130 px and tilted, for an 84-character line.
    repaint: {
      from: "close.stewards_report.a1.png",
      change:
        "the small tilted receipt pinned at the report's upper corner is gone; instead a much larger receipt, about a quarter of the picture's width and a quarter of its height, is pinned with the same brass pin at the report's lower left corner, half over the survey map, lying flat and square to us, untilted, its face a plain clean blank with nothing on it; the report's own blank top half stays clear and empty",
    },
    asks: "The Steward's report and survey (new:close:the_steward_s_report:painted) and Ostrow's receipt (:receipt)",
  },
  "close/numbers_man": {
    act: 2,
    cast: [face("big_sal", "the huge man in the camel overcoat and grey fedora")],
    scene: `Scene: a barbershop's doorway on a slum street at night in 1931. In front, a man's battered hat lies upturned on the pavement and about eight white paper betting slips have spilled from it, each the size of a playing card and a plain blank white face with nothing written on it, room for three figures, one of them lying flat and square to us at the front; nobody stoops or crouches over them; behind them, in the barbershop's lit doorway beside its striped pole, a huge man in a pale camel overcoat over a wine-red suit and a grey fedora stands with his thumbs in his waistcoat, amused; the slips are the focal point. The lit doorway at the upper left is the one light source, a clear cream, never orange or amber. The ground is the street's upper storeys, a strong rose-magenta; the shadows a deep wine red.`,
    // Words-art 2 (2026-12-09; words-art-check.md): two crouching men nobody asked for (one read as a second detective) and small slips.
    repaint: {
      from: "close.numbers_man.a1.png",
      change:
        "the two crouching men in suits are gone and the pavement where they were is empty; the spilled betting slips are fewer, about eight, and each one larger, about the size of a playing card, plain blank white with nothing written on it, one of them lying flat and square to us at the front of the picture; the huge man in the camel overcoat stays in the lit doorway exactly as he is",
    },
    asks: "The Numbers Man's close: the slips «417» set in code (new:close:the_numbers_man:painted), Big Sal at the barbershop door",
  },
  "close/pit_mouth": {
    act: 2,
    cast: [face("pit_miner", "the coal-blackened miner with the brass cap lamp")],
    scene: `Scene: a coal mine's pithead under lamps on wires at night in 1931. A coal miner in his thirties off the night shift, his face black with coal dust, a dented leather cap with a small brass lamp, stands in front with a tired grin; he is the focal point. Behind him, among wooden crates by the shaft, two haulers in heavy brass diving helmets with round glass ports and canvas suits stand still, their faces unseen. Lamps strung on wires at the upper left are the one light, a clear cream-white, never orange or amber. The ground is the dawn sky, a strong pale green; the headframe a deep indigo.`,
    asks: "The Pit Mouth's close: a miner off the night shift, two haulers in brass diving helmets among the crates",
  },
  "close/bag_man": {
    act: 2,
    scene: `Scene: close on a leather doctor's bag lying open on the wet cobbles of a street at night in 1931, bundles of banknotes in it and on top a small paper deposit slip, ${BLANK("its face")}; the slip is the focal point. Beside it a second bag lies shut. A street lamp at the upper left is the one light source, a clear cream, never orange or amber. The ground is the street's upper storeys, a strong rose-magenta; the cobbles a deep wine red.`,
    asks: "The Bag Man's close: the right bag open, cash and the slip (new:close:the_bag_man:painted)",
  },
  "close/truck.a2": {
    act: 2,
    cast: [{ file: "person.driver.png", who: "the heavy young bakery driver in his wet white uniform, as his full figure" }],
    scene: `Scene: the end of a lake pier at night in 1931. A heavy young man in a soaked white baker's uniform sits on the wet planks wrapped in a grey blanket, shivering, a tin cup in his hands; he is the focal point. Loaves of bread float in the dark water below the pier's edge. A lamp on a post at the upper left is the one light source, a clear cream, never orange or amber. The ground is the night sky over the harbour, a strong peacock blue; the water a deep Prussian blue.`,
    asks: "Act 2's truck close: the driver in a blanket",
  },
  "close/wake": {
    act: 2,
    scene: `Scene: the back room of a dockside bar at night in 1931, a plain pine coffin on trestles against the wall. Two dockworkers sit side by side on an upturned crate by the coffin, a big red-faced one with his arm round a thin grey-haired one, both raising small glasses of whiskey to the dead; they are the focal point. A hanging lamp at the upper left is the one light source, a clear cream, never orange or amber. The ground is the walls, a strong chrome yellow on the lemon side, never orange; the shadows a deep bottle green.`,
    asks: "The wake's close: the brother and Feeney drinking by the coffin",
  },
  "close/raid_wagon": {
    act: 2,
    cast: [face("rosa", "the woman with the auburn waves in the emerald beaded dress")],
    scene: `Scene: a slum street of speakeasies in the rain at night in 1931, beside a black police wagon with no markings. A woman in her thirties with dark auburn Marcel waves, in an emerald-green beaded dress and a man's coat over her shoulders, leans to the wagon's round side mirror to fix her hair, composed; she is the focal point. A street lamp at the upper left is the one light source, a clear cream, never orange or amber; the cobbles are wet and shining. The ground is the street's upper storeys, a strong rose-magenta; the wagon and the shadows a deep wine red.`,
    asks: "The raid wagon's close: Rosa fixing her hair in the wagon's mirror",
  },
  "close/picket": {
    act: 2,
    cast: [face("miner", "the old miner with the white walrus moustache")],
    scene: `Scene: a picket line at a coal mine's gate at dawn in 1931. An old miner of sixty-five with a white walrus moustache, in a black cloth cap and a heavy grey jacket, ladles the first cup of coffee out of a tall open milk can, narrow at the neck, on the tailboard of a wagon, into a chipped enamel cup; he is the focal point. Behind him, striking miners in caps stand round a burn barrel whose small flames are flat shapes of white and pale lemon, no glow. The dawn at the upper left is the one light source, pale and cool, never orange or amber. The ground is the dawn sky, a strong pale green; the shadows a deep indigo.`,
    asks: "The picket line's close: the old miner ladling the first cup",
  },
  "close/rye_trolley": {
    act: 2,
    cast: [face("motorman", "the stout motorman in the grey uniform")],
    scene: `Scene: the front of a city trolley car at night in 1931. A stout, ruddy motorman with a clipped brown moustache, in a grey uniform and peaked cap, winks at us over his brass controller; he is the focal point. Behind him in the car, two Prohibition agents in dark suits and fedoras search the empty benches and find nothing. The car's ceiling lamps at the upper left are the one light, a clear cream, never orange or amber. The ground is the car's painted wooden walls, a strong bottle green; the night outside the windows a deep Prussian blue.`,
    asks: "Rye on the Trolley's close: the motorman winking as dry agents board and find nothing",
  },
  "close/glass_plates": {
    act: 2,
    cast: [face("ostrow", "the thin bald inspector in wire spectacles")],
    scene: `Scene: a photographer's darkroom with its door broken in, at night in 1931, lit red. A thin, bald man in wire spectacles and sleeve garters, in his undershirt, holds a bundle of glass photographic plates wrapped in his own white shirt against his chest; one plate shows at the bundle's top, a grey negative of a mine heading under a lake, with ${BLANK("a small paper label along its edge")}; he is the focal point. A red darkroom lamp at the upper left is the one light source, its light a deep clear red on the walls, never orange or amber. The ground is the walls, a strong deep Prussian blue going to a rich violet where the red light falls.`,
    asks: "Glass Plates' close: Ostrow with the plates wrapped up; his plate «Number Nine · 1889» set in code (new:fight:glass_plates:painted)",
  },
  // Act 2's lead cards with no line: the picture says it.
  "lead/fish_trucks": {
    act: 2,
    scene: `Scene: a dirt road along a coal mine's fence at night in 1931. Three boxy delivery trucks drive in a line toward the pithead with their headlamps on, each truck's side panel painted a plain flat cream with no letters on it, every cab dark with nobody seen at the wheel; the first truck is the focal point. Their headlamps are the light, a clear cream, never orange or amber. The ground is the night sky, a strong pale green going to a deep indigo over the hills.`,
    // Words-art 2 (2026-12-09; words-art-check.md): the driver wore the detective's brown fedora, brown coat and red tie.
    repaint: {
      from: "lead.fish_trucks.a1.png",
      change:
        "the first truck's cab is dark: its windscreen shows only a faint reflection of the night and nobody is seen inside it, no driver, no hat, no coat and no tie",
    },
    asks: "Act 2's card: the Fish Trucks (its lettering COYLE BROS. FRESH FISH set in code if wanted)",
  },
  "lead/numbers_man": {
    act: 2,
    scene: `Scene: a street corner of speakeasies by a barbershop at night in 1931. A thin man in a striped suit and a straw boater leans by the barbershop's striped pole, a row of small white paper slips tucked into his hatband, blank; he is the focal point. The barbershop's lit window at the upper left is the one light source, a clear cream, never orange or amber. The ground is the street's upper storeys, a strong rose-magenta; the shadows a deep wine red.`,
    asks: "Act 2's card: the Numbers Man",
  },
  "lead/pit_mouth": {
    act: 2,
    // Words-art try 1 (2026-12-09): a man in a fedora stood in front, a second detective who is not Augie; nobody now.
    scene: `Scene: a coal mine's pithead at night in 1931, under lamps on wires, nobody in sight. The lift's cage has just come up the shaft loaded with wooden crates, plain on their sides; the crates are the focal point, and no person is in the picture. Lamps strung on wires at the upper left are the one light, a clear cream-white, never orange or amber. The ground is the night sky, a strong pale green; the headframe a deep indigo.`,
    asks: "Act 2's card: the Pit Mouth",
  },
  "lead/raid_wagon": {
    act: 2,
    cast: [face("rosa", "the woman with the auburn waves in the emerald beaded dress")],
    scene: `Scene: a street of speakeasies at night in 1931, the cobbles wet and shining. A woman in her thirties with dark auburn Marcel waves and an emerald-green beaded dress is held against the side of a black police wagon with no markings by a big policeman's hand on her arm, her chin up; she is the focal point. A street lamp at the upper left is the one light source, a clear cream, never orange or amber. The ground is the street's upper storeys, a strong rose-magenta; the wagon a deep wine red.`,
    asks: "Act 2's card: the Raid Wagon (Rosa against the wagon)",
  },
  "lead/picket": {
    act: 2,
    scene: `Scene: a picket line at a coal mine's gate at dawn in 1931. Striking miners in cloth caps and work coats stand in a line along the wire fence holding plain hand-painted placards turned away from us, round a burn barrel whose small flames are flat shapes of white and pale lemon, no glow; the burn barrel is the focal point. The dawn at the upper left is the one light, pale and cool, never orange or amber. The ground is the dawn sky, a strong pale green; the shadows a deep indigo.`,
    asks: "Act 2's card: the picket line",
  },
  "lead/rye_trolley": {
    act: 2,
    scene: `Scene: a city trolley car at a stop at night in 1931. Two men in dark overcoats and fedoras climb aboard at the rear step, each carrying a heavy suitcase that pulls his arm straight; the suitcases are the focal point. The car's lit windows at the upper left are the one light, a clear cream, never orange or amber. The ground is the car's painted side, a strong bottle green; the night street a deep Prussian blue.`,
    asks: "Act 2's card: Rye on the Trolley",
  },
  // ---- Room 9 (§4 Act 3, the ending and Room 9; act3.pictures.md): one thing on the table a scene, in the same room.
  "panel/room9.coffee": {
    act: 1,
    cast: [ROOM9],
    scene: ROOM9_SCENE("a cup of black coffee in a thick white china mug, steam gone, set in front of an empty wooden chair pushed back from the table"),
    asks: "Room 9: the coffee in front of Augie's empty chair (the first death)",
  },
  "panel/room9.tag": {
    act: 1,
    cast: [ROOM9],
    scene: ROOM9_SCENE("a manila morgue toe tag with a loop of white string, lying flat, its name line left plain, with no letters or numbers"),
    asks: "Room 9: a blank toe tag (a second death in Act 1)",
  },
  "panel/room9.statement": {
    act: 1,
    cast: [ROOM9, face("strand", "the lean grey police lieutenant, of whom only the hand and grey suit cuff show")],
    scene: ROOM9_SCENE("a typed statement of three white pages slid across the table, its typed lines soft grey bars with no letters, and from the right a man's hand in a grey suit cuff holds out an uncapped black fountain pen over it", "the statement and the pen are the focal point; no face is in the picture"),
    asks: "Room 9: the statement slid across and the pen held out (the first death in Act 2)",
  },
  "panel/room9.face_down": {
    act: 1,
    cast: [ROOM9],
    // Words-art try 1 (2026-12-09): a stranger in a navy suit sat at the table; nobody is in this picture.
    scene: ROOM9_SCENE("a typed statement of three white pages lying face down, its back blank, a black fountain pen capped beside it, and the wooden chair behind the table empty", "it is the focal point, and nobody is in the room"),
    asks: "Room 9: the statement face down (the first death in Act 3)",
  },
  "panel/room9.last_page": {
    act: 1,
    cast: [ROOM9, face("strand", "the lean grey police lieutenant")],
    scene: `Scene: Room 9 of a city precinct in 1931, an interrogation room with green walls and no clock, at night, seen close under a single bare bulb hanging on its cord, the one light source, a clear warm white. A lean grey police lieutenant in his fifties sits at the bare wooden table reading the last page of a typed statement held up in both hands, its typed lines soft grey bars with no letters, the other pages squared on the table; he is the focal point. The ground is the walls' strong institutional green, going to a rich bottle green in the shade.`,
    asks: "Room 9: Strand reading the statement's last page (every scene played)",
  },
};

/** Act 3's light in a scene's words (packet B, Act 3's ruling): low at the left, pale and cold. */
const LOW = "The one light is low at the left, just out of frame, a pale cold white, never orange or amber, raking upward";
const ASHWORTH: PanelCast = { file: "char.ashworth.idle.png", who: "the lean gentleman in the grey homburg, grey overcoat and grey gloves" };

export const WORDS_PANELS_3: Readonly<Record<string, WordsPanel>> = {
  // ---- Act 3's pictures (§4 Act 3, the ending and Room 9; sections/act3.read.md).
  "panel/ball.papers": {
    act: 3,
    cast: [AUGIE_HAND, ASHWORTH],
    scene: `Scene: close on two hands at a ball in 1931: from the left, a man's big taped hand holds out a few folded legal papers tied with a red ribbon, plain on their outside with no letters; from the right, a gentleman's hand in a fine dove-grey kid glove takes them; the papers and the glove are the focal point. ${LOW} across them. The ground is the ballroom's lilac silk wall behind, a strong pallid lilac going to bruised plum in the shade.`,
    asks: "The Ball: Ashworth's gray-gloved hand taking the papers, close",
  },
  "close/ball": {
    act: 3,
    cast: [ASHWORTH, place("the_civic_improvement_ball", "a gilded ballroom")],
    scene: `Scene: a gilded ballroom in 1931 with its lights out, emptied. A lean gentleman in a grey homburg and a grey overcoat steps into a tall gilt mirror, half of him already through the glass and gone, the folded papers under his arm, his grey-gloved hand on the carved frame, his face turned into the glass and not seen; he is the focal point. Behind, the tall French doors stand open on the night where the guests have gone, and a small dance band of four in evening dress still plays on its stand. ${LOW} across the gilt. The ground is the ballroom's walls, a strong pallid lilac going to bruised plum; the gilt a sickly bile chartreuse.`,
    asks: "The Ball's close: Ashworth half through the mirror, the guests gone, the band still playing",
  },
  "close/stop_press": {
    act: 3,
    cast: [AUGIE_HAND, place("stop_press", "a newspaper's composing room")],
    scene: `Scene: close on a man's big taped hand holding a short column of metal type lifted out of a printer's form: eleven grey lead slugs side by side, their faces rows of tiny raised marks too small to read, with no letters, and under them a twelfth, wider slug set apart; the slugs are the focal point. Behind, out of focus, the steel forms and a tall press. ${LOW} across the lead. The ground is the composing room's walls, a strong absinthe seafoam; the shadows bruised plum.`,
    asks: "Stop the Presses' close: the eleven slugs and the hymn verse",
  },
  "close/stop_press.fire_unanswered": {
    act: 3,
    cast: [place("stop_press", "a newspaper's composing room")],
    scene: `Scene: close on a wet printer's proof lying on a steel composing stone in a newspaper's composing room in 1931: a long strip of cheap grey-white paper, its columns soft grey bars with no letters, and across its middle ${BLANK("one line")}, wide enough for two words in big type; the proof is the focal point. ${LOW} across it. The ground is the composing room's walls, a strong absinthe seafoam; the shadows bruised plum.`,
    asks: "Stop the Presses' close, with fire_unanswered: the proof set in code «LOTTIE BRANDT» (new:stop-press-close:proof)",
  },
  "close/ashworths_mirrors": {
    act: 3,
    cast: [face("graves", "the old butler in his tailcoat and white gloves")],
    scene: `Scene: the grand staircase of a mansion on Crown Hill at night in 1931, after a fight. An old butler in a black tailcoat and white gloves sits on the stairs among pieces of broken mirror glass, beaten and dignified; he is the focal point. In front, on the bottom step, a small brass service bell stands upright. ${LOW} across the glass. The ground is the hall's walls, a strong pallid lilac going to bruised plum; the banister a sickly bile chartreuse.`,
    asks: "Graves's close on the stairs with the service bell",
  },
  "close/reading_room": {
    act: 3,
    cast: [DOT, place("the_reading_room", "a great library's reading room")],
    scene: `Scene: close on a huge old ledger lying open on a library table at night in 1931, seen from above. One row across the right page is left clean, a broad plain band with nothing in it, and a small young woman's finger with a bitten nail rests at its right end, her grey tweed cuff at the edge of the picture; the rows above and below it each carry a small round rubber stamp, the stamps' rings empty inside, and soft grey pen strokes that are not letters; the clean row and her finger are the focal point. ${LOW} across the page. The ground is the shelves' wood behind, a strong mauve going to bruised plum.`,
    asks: "The Reading Room's close: the row set in code (new:reading-room-close:roll-row) under Dot's finger",
  },
  "close/man_in_the_rain": {
    act: 3,
    cast: [face("tuesday", "the old hobo with the eyepatch, in his olive-drab greatcoat"), place("the_jungle_under_the_viaduct", "the hobo camp under the viaduct")],
    scene: `Scene: a hobo camp under a railroad viaduct at night in 1931. At the right, an old hobo with wild white hair and a black eyepatch rubs one chalk mark off a tally of yellow chalk marks on a stone pillar with his thumb; he is the focal point. Far off at the left, a thin working man walks away into the falling rain toward a small fire whose flames are flat shapes of white and pale lemon. ${LOW} across the pillar. The ground is the viaduct's stone, a strong sickly bile chartreuse going to bruised plum.`,
    asks: "The Man in the Rain's close: Joe walking to the fire, Tuesday rubbing a mark off his tally",
  },
  "close/man_in_the_rain.gone": {
    act: 3,
    cast: [place("the_jungle_under_the_viaduct", "the hobo camp under the viaduct")],
    scene: `Scene: close on the cinders under a railroad viaduct at night in 1931, a dark wet patch in the shape of where a man stood, the last drops sinking into it, nobody there; beside it at the right a stone pillar with one yellow chalk mark left on it; the wet patch is the focal point. ${LOW} across the cinders. The ground is the viaduct's stone, a strong sickly bile chartreuse going to bruised plum.`,
    asks: "The Man in the Rain's other close: the rain gone into the cinders, the mark left on Tuesday's pillar",
  },
  "lead/athenaeum_choir": {
    act: 3,
    scene: `Scene: close on an old framed photograph of a society choir in 1931, tinted in pastel: rows of singers in pale lilac robes on curved risers in a marble rotunda, forty-one robes, their faces small and plain, and one robe at the back row's end with a small lit window where its face should be; the photograph is the focal point. ${LOW} across its glass. The ground is the wall behind the frame, a strong corpse pink going to bruised plum.`,
    asks: "The Athenaeum Choir's card: the photograph, forty-one robes",
  },
  "close/athenaeum_choir": {
    act: 3,
    cast: [face("vail", "the gaunt choir mistress in the pale lilac gown")],
    scene: `Scene: a marble rotunda at night in 1931, after a rehearsal broke up. A gaunt choir mistress in a pale lilac gown sits alone on the curved risers, her baton across her knees; at the back on the floor lies an empty choir robe, nobody in it; in front, a hymn sheet lies on the marble, its printed lines and notes soft grey bars with no letters; she is the focal point. ${LOW} across the robes. The ground is the rotunda's marble, a strong corpse pink going to bruised plum.`,
    asks: "The Athenaeum Choir's close: Vail on the risers and the empty robe",
  },
  "close/every_death": {
    act: 3,
    cast: [place("every_death_in_harrow", "a county recorder's office")],
    scene: `Scene: close on two huge old ledgers lying open side by side on a recorder's counter at night in 1931; on each, the October pages are struck through with long diagonal ink lines, their rows soft grey marks with no letters, and at the foot of each right page ${BLANK("a signature line")}, room for two words; in front, a short black candle in a pewter holder, snuffed, a thin thread of grey smoke rising; the ledgers are the focal point. ${LOW} across them. The ground is the office's plaster walls, a pale bone going to bruised plum.`,
    asks: "Every Death in Harrow: the two ledgers with «C. Ashworth» set in code on both (new:every-death:signature); its close, the black candle snuffed",
  },
  "close/last_car": {
    act: 3,
    cast: [face("motorman", "the stout motorman in the grey uniform")],
    scene: `Scene: a trolley stop at the foot of Crown Hill at night in 1931. A stout motorman in a grey uniform stands on his car's step unscrewing its round brass bell from its bracket; he is the focal point. On the bench of the stop a thin man in a shabby coat sits slumped, a smudge of yellow chalk on his hat band, safe, riding back down. ${LOW} across the car. The ground is the night sky, a strong absinthe seafoam going to bruised plum; the trolley a pallid lilac.`,
    asks: "The Last Car's close: the marked man on the bench, the motorman unscrewing his bell",
  },
  "close/new_lamp": {
    act: 3,
    cast: [face("yard_man", "the rangy yard man in the striped railroad cap")],
    scene: `Scene: the rail yards at night in 1931. A tall iron lamp post stands dark and unlit in the middle, and under it a group of railroad yard men in striped caps and work jackets stand together looking up the hill; far behind, small up the dark slope of Crown Hill, a line of lamplighters in long pale livery coats walks away carrying their tapers, their little flames white; the dark lamp post is the focal point. ${LOW} across the men. The ground is the night sky, a strong pallid lilac going to bruised plum.`,
    asks: "The New Lamp's close: the dark lamp post with the yard men under it, the lamplighters walking back up the Hill",
  },
  "close/ashworth_house": {
    act: 3,
    cast: [place("under_crown_hill", "a vault under the house")],
    scene: `Scene: a vault under a mansion at night in 1931, empty. On a low stone dais stands a plain tall mirror in a plain frame, only a mirror, showing the empty vault; on the floor before it, in a small heap of grey dust, lie a pair of fine dove-grey kid gloves and a grey homburg; the gloves and the homburg are the focal point. ${LOW} across the dust. The ground is the vault's old brick, a strong sickly bile chartreuse going to bruised plum.`,
    asks: "The Ashworth House's close: his gloves and homburg in the dust before a plain mirror",
  },
  // The street's Act 3 closes.
  "close/split_pea": {
    act: 3,
    cast: [AUGIE_HAND],
    scene: `Scene: close on a man's big taped fingers holding a dried split pea broken open on the steps of a church at night in 1931; inside the pea is a pinch of white chalk dust, and his fingertips are white with it; the pea and the white fingertips are the focal point. ${LOW} across his hand. The ground is the church steps' stone, a strong pallid lilac going to bruised plum.`,
    asks: "Act 3's street close: the split pea and white fingertips",
  },
  "close/coal_cellar.a3": {
    act: 3,
    cast: [face("super", "the balding tenement super in the undershirt and braces")],
    scene: `Scene: a tenement's coal cellar at night in 1931. At the top of the cellar stairs a stocky, balding super in a white undershirt and braces holds up a tin lantern, watching; below him the big furnace's iron door stands open and burning, its flames flat shapes of white and pale lemon, with no glow; the super is the focal point. ${LOW} across the stairs. The ground is the cellar's brick vault, a strong absinthe seafoam going to bruised plum; the furnace a pallid lilac.`,
    asks: "Act 3's coal cellar close: the furnace and the super",
  },
  "close/truck.a3": {
    act: 3,
    cast: [{ file: "person.laundry_driver.png", who: "the thin laundry driver in the lilac-grey jacket, as his full figure" }],
    scene: `Scene: the end of a lake pier at night in 1931. A thin, pale man of thirty in a soaked laundry driver's jacket of lilac-grey drill stands dripping, holding both hands open toward us, each palm marked with a pale yellow chalked door with a small stick figure in it; his palms are the focal point. ${LOW} across him. The ground is the night sky over the water, a strong absinthe seafoam going to bruised plum.`,
    asks: "Act 3's truck close: the driver's chalked palms",
  },
  "close/ushers": {
    act: 3,
    scene: `Scene: a slum street at night in 1931. Two men in pale ushers' livery lie limp on a coal dray being driven away down the street; along the pavement a crowd of working people in caps and shawls raise their glasses and mugs after it; the dray is the focal point. ${LOW} across the crowd. The ground is the tenement fronts, a strong corpse pink going to bruised plum.`,
    asks: "Act 3's street close: the ushers on a dray, the crowd raising its glasses",
  },
  "close/paddy_wagon.a3": {
    act: 3,
    cast: [face("drifter", "the thin drifter in the green cap and grey greatcoat")],
    scene: `Scene: a slum street at night in 1931. A thin drifter in a green wool cap and a too-big grey greatcoat scrubs his palm hard in a wooden rain barrel by a tenement door, his face set; he is the focal point. Far up the street, a black wagon with no markings drives away up the hill, empty. ${LOW} across him. The ground is the tenement fronts, a strong bile chartreuse going to bruised plum.`,
    asks: "Act 3's paddy wagon close: the drifter at the rain barrel, the wagon going back up the Hill empty",
  },
  "close/dead_cart.a3": {
    act: 3,
    cast: [face("doc", "the old morgue attendant in the black rubber apron, whose hand this is")],
    scene: `Scene: close on an old man's plump hand holding up a manila toe tag on a loop of white string, on a lake pier at night in 1931; ${BLANK("the tag's face")}, room for a man's name; the tag is the focal point. Behind, out of focus, a rag dealer's empty cart. ${LOW} across the tag. The ground is the night sky over the pier, a strong absinthe seafoam going to bruised plum.`,
    asks: "Act 3's dead cart close: Doc's toe tag with a name (its name set in code)",
  },
  "close/coffee.a3": {
    act: 3,
    cast: [face("tuesday", "the old hobo with the eyepatch, in his olive-drab greatcoat"), AUGIE_HAND],
    scene: `Scene: a hobo camp by the rail yards at night in 1931. An old hobo with wild white hair and a black eyepatch, in a long olive-drab greatcoat, draws a small door in yellow chalk on the open palm of a man's big taped hand held out to him; the chalk and the palm are the focal point. Beside the fire behind them stands a pair of worn work boots with nobody's feet in them. The fire's flames are small flat shapes of white and pale lemon. ${LOW} across them. The ground is the night sky, a strong absinthe seafoam going to bruised plum.`,
    asks: "Act 3's coffee close: Tuesday chalking a door on Augie's palm, the empty boots by the fire",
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
    scene: `Scene: the near end of a private detective's scarred oak desk at two in the morning in 1931, nobody there. A banker's lamp with a green glass shade burns on it, the one light source, its light a clear white and pale cream, never orange or amber; under it the heel of a sandwich in its opened wax paper and a white cup gone cold, and a small notebook lying open with a black pencil across its pages, no letters or words on them; the lamp's pool of light is the focal point. Behind, on the wall, a plain round clock with its hands at two and no numbers on its face. The ground is the walls' worn wallpaper, a strong muted sage green; the shadows a deep Prussian blue.`,
    asks: "the day off's close: the desk at two with the heel of his sandwich",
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
  // Acts 2 and 3's day offs (§4 The seams): Act 2's study, rest and shop; Act 3's study, rest (the blind down) and shop.
  "dayoff/study.a2": {
    act: 2,
    cast: [DOT, { file: "office.base.png", who: "this room, the office: its door, desk, lamp and window", place: true }],
    scene: `Scene: a private detective's one-room office at night in 1931, rain on the tall window. At the desk under a banker's lamp with a green glass shade, a small young woman of nineteen with hacked short red hair in a boy's grey tweed coat reads through a thick stack of mine safety reports, their pages soft grey bars with no letters, one pencil behind her ear; she is the focal point. The lamp is the one light source, a clear white and pale cream, never orange or amber. The ground is the walls' worn wallpaper, a strong muted sage green; the rain on the window a deep peacock blue.`,
    asks: "Act 2's study: Dot with the safety reports",
  },
  "dayoff/rest.a2": {
    act: 2,
    cast: [face("doc", "the old morgue attendant in the black rubber apron"), AUGIE],
    scene: `Scene: a city morgue's back room at six in the morning in 1931. An old, round attendant with thin white hair, in a long black rubber apron, sits on a stool sewing up a cut on the bare forearm of ${HIM}, who sits on a steel table with his overcoat over his knees and his shirtsleeve rolled, looking away; the needle and the arm are the focal point, with no blood. A caged bulb at the upper left is the one light source, a clear white, never orange or amber. The ground is the tiled walls, a pale mint green; the shadows a deep sea green.`,
    asks: "Act 2's rest: Doc at six sewing Augie's arm",
  },
  "dayoff/shop.a2": {
    act: 2,
    cast: [face("rosa", "the woman with the auburn waves in the emerald beaded dress")],
    scene: `Scene: a speakeasy's bar at closing in 1931, nobody else there. A woman in her thirties with dark auburn Marcel waves, an emerald-green beaded dress and a long white barman's apron pours a short whiskey into a glass on the bar from an unlabelled bottle, her eyes up at us, knowing; she is the focal point. A brass lamp with a white glass shade at the upper left is the one light source, a clear cream, never orange or amber. The ground is the walls, a strong oxblood red, a red leaning to brown, never orange; the shadows a deep bottle green.`,
    asks: "Act 2's shop: Rosa pouring",
  },
  "dayoff/study.a3": {
    act: 3,
    cast: [DOT],
    scene: `Scene: a private detective's one-room office at night in 1931, an old gas lamp burning on the wall at the upper left, the one light source, its light pale and cold, never orange or amber. At the desk a small young woman of nineteen with hacked short red hair in a boy's grey tweed coat bends over three tall old ledgers bound in faded mauve cloth, open, their pages ruled with soft grey marks and no letters, her finger on a row; she is the focal point. At the left edge stands an open inkwell with no stopper, the ink dark in its mouth, at the right a mug. The ground is the walls, a strong pallid lilac going to bruised plum in the shade; the ledgers' cloth a sickly mauve.`,
    asks: "Act 3's study: Dot with the Trust's ledgers",
  },
  "dayoff/rest.a3": {
    act: 3,
    cast: [{ file: "office.base.png", who: "this room, the office: its door, desk, lamp and window", place: true }],
    scene: `Scene: a private detective's one-room office in 1931, nobody in it: the tall window's blind is pulled all the way down, a pale cold light showing round its edges, the one light; a narrow army cot stands against the wall below it with its blanket thrown back; the drawn blind is the focal point. The ground is the walls, a strong pallid lilac going to bruised plum in the shade; the blind a sickly bile chartreuse.`,
    asks: "Act 3's rest: the blind down",
  },
  "dayoff/shop.a3": {
    act: 3,
    cast: [face("rosa", "the woman with the auburn waves in the emerald beaded dress")],
    scene: `Scene: a speakeasy's bar at night in 1931. Behind the bar a woman in her thirties with dark auburn Marcel waves and an emerald-green beaded dress stands still, wary, a bar towel in her hands; along the bar in front, three men in identical grey overcoats sit with their backs to us, their heads bare and their hair grey, untouched glasses before them; she is the focal point, and no face of the men is seen. A brass lamp with a pale glass shade, low at the left out of frame, is the one light, pale and cold, never orange or amber. The ground is the walls, a strong corpse pink going to bruised plum in the shade.`,
    asks: "Act 3's shop: men in gray at Rosa's bar",
  },
  "dayoff/counter.nailed": {
    act: 1,
    cast: [face("sorkin", "the old pawnbroker in the green eyeshade"), { file: "shop.pawnshop.png", who: "this place, the pawnshop: its counter, shelves and colours", place: true }],
    scene: `Scene: a pawnshop at evening in 1931. An old bald pawnbroker in round gold spectacles, a green celluloid eyeshade and a navy bib apron stands behind his long glass counter, arms folded, wary. Behind him, the doorway to the back room has its dark curtain nailed shut with a rough plank of raw wood across it, three nail heads showing; the nailed plank is the focal point. A gaslight in a frosted globe at the upper left is the one light source, its light a clear warm white, never orange or amber. The ground is the shop's walls, a strong crimson; the shadows a deep bottle green.`,
    asks: "the day off's close at the fence, with sorkin_tickets: the back room's curtain nailed shut",
  },
};

/** Every picture of the words, by key: what the rows list and the tables paint. */
export const WORDS: Readonly<Record<string, WordsPanel>> = { ...WORDS_PANELS, ...WORDS_PANELS_2, ...WORDS_PANELS_3, ...WORDS_DAYOFF };

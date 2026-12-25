// What each plate shows on the whole-picture stage (packet B), written from
// the case's place in the story (02-story.md §3, §5 and §8; client
// assets/settings.ts names the place). A plate holds one light source, one
// focal thing and three or four other things, its ground and band colours,
// and the floor. The packet's stage line, which comes first in the prompt,
// keeps the band from 38% to 82% of the height in shadow: so the light and the
// focal thing sit above the band, and each other thing sits above it or low and
// dark inside it, between or beside where the figures stand (the detective at
// the left, the enemies at the right). A tall thing that rises through the band
// is lit only above it (darkBelow), and a big one whose lit part comes down to
// the band's top edge stands in the middle, between the detective and the
// enemies, where no head is. B's light is in screen space from the upper left,
// so in Acts 1 and 2 the light source is in the upper left; Act 3's is just out
// of frame at the lower left (packet B's ruling).
//
// Pulp (packet B, 2026-12-03): the light is white or cream, never orange or
// amber; each plate names one strong ground colour for the large areas above
// the band and one band colour, a rich colour of the place that every
// character's legs and shoes stand out from (packet B's tables "Grounds and
// bands" and "Legs and shoes", which the catalog test checks against these).
// A scene names no people, steam, mist, fog, smoke or writing, and rain only
// when it is raining.
//
// A story panel is a full picture, not a stage: one close subject with its one
// light and its ground, in the act whose core paints it.

/** A band colour: the name a prompt paints it by, the family it must plainly be, and its colour for the legs check. */
export type Band = { readonly name: string; readonly family: string; readonly hex: `#${string}` };

/** The bands of packet B's palette (the probe's cast.md, measured against the cast's legs and shoes). */
export const BANDS = {
  prussian: { name: "Prussian blue", family: "blue", hex: "#1C4470" },
  // Touch-up (2026-12-03): "plainly blue" painted Fulton Street's peacock band navy (hue 272, the Flats' family); peacock leans to green.
  peacock: { name: "peacock blue", family: "blue-green", hex: "#0B5A6E" },
  teal: { name: "teal", family: "teal", hex: "#145A55" },
  bottle: { name: "bottle green", family: "green", hex: "#1D5A34" },
  seaGreen: { name: "sea green", family: "green", hex: "#1C5E48" },
  indigo: { name: "indigo", family: "blue", hex: "#2A2E78" },
  plum: { name: "plum", family: "plum", hex: "#5A2453" },
  wine: { name: "wine red", family: "red", hex: "#6A1E33" },
  // The maintainer (2026-12-03, touch-up; not an owner instruction): the study's band "a deep oxblood / wine red (a leather-and-mahogany study)". Browner than the wine
  // cellar's wine; ΔE 24.3 from the detective's oxblood-brown shoes, the tightest pairing.
  oxblood: { name: "oxblood red", family: "red", hex: "#721C22" },
  bruisedPlum: { name: "bruised plum", family: "plum", hex: "#4B2C4E" },
} as const satisfies Readonly<Record<string, Band>>;

/** A plate's scene. Each field but `place`, `band` and `raining` is one or more whole sentences. */
export type Scene = {
  /** Where and when. */
  readonly place: string;
  /** The one light source and what it lights. */
  readonly light: string;
  /** The focal thing, above the band. */
  readonly focal: string;
  /** Three or four more things, each placed above the band or low and dark inside it. */
  readonly others: readonly [string, string, string] | readonly [string, string, string, string];
  /** The ground colour: what above the band is painted in it. */
  readonly ground: string;
  /** The band's colour. */
  readonly band: Band;
  /** The floor across the bottom of the picture. */
  readonly floor: string;
  /**
   * Whether it rains in this scene: the plate takes packet B's raining stage
   * line and picture closing, and the client lays its rain over the plate
   * (finals.ts carries it into manifest.json); absent is dry. The owner,
   * 2026-12-03: "if you can do the rain effects for scenes where it's raining I
   * kinda dig it. [...] Like, keep the style of B we just don't want rain all
   * the time! Occasionally is good!" Four plates rain (packet B, Grounds and bands).
   */
  readonly raining?: boolean;
  /**
   * A plate painted again from its earlier picture, which the prompt passes by path so the place stays the same
   * place (top-up 2, 2026-12-04, for the written cases): `from` is that picture's file among the style's rejected
   * images (redo.py reject set it aside, so the change can be undone), `change` what the new picture changes. The
   * scene's other fields describe the place as it is now.
   */
  readonly repaint?: { readonly from: string; readonly change: string };
  /**
   * A painted face the plate must give a known person's likeness (art-acts, 2026-12-05: the union hall's three
   * portraits are the mayor's, the plant "Hale is one man"): `file`, the portrait bust passed by path; `sentence`, what
   * in the plate shows that face.
   */
  readonly likeness?: { readonly file: string; readonly sentence: string };
};

/** The band sentence, in the probe's words (round 5). */
export const bandText = (b: Band): string => `The band below is a rich, saturated ${b.name} at middle depth, plainly ${b.family}, never near black.`;

export const sceneText = (s: Scene): string =>
  `Scene: ${s.place}${s.raining === true ? ", in the rain" : ""}. ${[s.light, s.focal, ...s.others, s.ground, bandText(s.band), s.floor].join(" ")}`;

const lampPost = (what: string, lamp = "A street lamp"): string =>
  `${lamp} on a tall iron post at the upper left, its lamp above the band, is the one light source, throwing a clear cream light across ${what}.`;
const bulb = (what: string): string => `A bare bulb in a tin shade hangs high at the upper left, the one light source, throwing a clear warm-white light across ${what}.`;
const boards = (b: Band): string => `Bare floorboards run straight across the floor in the band's ${b.name}, one plain dark plane.`;
const cobbles = (b: Band, wet = false): string =>
  wet ? `The street is wet cobbles in the band's ${b.name}, one plain, flat plane.` : `The street is dark cobbles in the band's ${b.name}, laid as one plain, flat plane, with no puddles.`;
const planks = (b: Band, wet = false): string => `The pier's planks run straight across the floor${wet ? ", wet," : ""} in the band's ${b.name}, one plain dark plane.`;
/** A ground of chrome yellow, by packet B's ruling 3: on the lemon side, never orange. */
const chromeYellow = (what: string): string => `The ground colour is a strong chrome yellow on the lemon side, never orange: ${what}.`;
/**
 * A ground of cream, as fresh paper. Pulp pilot (2026-12-03): the wine cellar's "warm cream" vault under an oil lantern came
 * back apricot, the picture led by orange (hue.py 30%), against the owner's "a bit less orange".
 */
const paperCream = (what: string): string => `The ground colour is a pale cream like fresh paper: ${what}, never peach or apricot.`;
/**
 * A thing that stands on the floor and rises through the band. "Lit on its
 * left" of the whole thing painted it lit all the way down (style B pilot,
 * 2026-12-03: the paddy wagon's whole body came back pale lilac behind the
 * enemies' heads), so such a scene says which part is lit and that the rest
 * is in the band's shade. Where it stands matters too: Sorkin's vault door,
 * "on the back wall to the right" with "its top half above the band", put its
 * lit wheel right behind an enemy's head, and the coal chute slanting down
 * from the upper left crossed behind the detective's.
 */
const darkBelow = (part: string, b: Band, plural = false): string =>
  `${part} ${plural ? "stay" : "stays"} unlit, in the band's rich ${b.name} shade, as dark as the wall around ${plural ? "them" : "it"}.`;
/**
 * Top-up 4 (2026-12-07; notes/art-hub-asks.md §1, the hub look's defect 7): a district plate fills the whole screen in the
 * hub (fit: cover), and each was painted only in its top 40 to 48% over one flat band with a hard seam. Painted again from
 * its earlier picture to the bottom edge: the street level in the band's shade, a calm, even floor strip from 70% to 88% of
 * the height where the doorways stand (y 0.82), and the floor to the bottom edge, no seam and no flat fill.
 */
const STREET_LEVEL = (b: Band): string =>
  `From the band's top edge down to the bottom edge of the picture the place is painted at street level in the same oil paint, in the band's ${b.name} shade, with no seam where the band begins and no flat fill: from 70% to 88% of the height it is a calm, even floor, plainer than everything above it, so a doorway or anyone standing on it reads plainly.`;
const LOFT_COATS = "Rows of old coats hang limp and empty from lines strung high under the rafters across the top of the picture, above the band, with no heads, hands or faces in them.";

const { prussian, peacock, teal, bottle, seaGreen, indigo, plum, wine, oxblood, bruisedPlum } = BANDS;

/** Plate scenes by catalog key (bg/district/<id>, bg/case/<id>, bg/act/<n>). */
export const PLATE_SCENES: Readonly<Record<string, Scene>> = {
  "bg/district/flats": {
    place: "the Flats, the tenement district of a 1931 port city on a lake, at night, where the rail yards run under an iron viaduct",
    light: "A single street lamp high on a tenement wall at the upper left is the one light source, throwing a clear cream light across the upper brick of that wall and the underside of the viaduct.",
    focal: "The iron Kessler Viaduct crosses the whole top of the picture above the band, its riveted girders and one great arch lit on their left side; it is the focal point.",
    others: [
      "One laundry line hangs high between the tenements above the band, with three sheets on it as large flat shapes.",
      "The backs of tall tenements rise on the right, their windows dark, their roofline and chimneys above the band; at their foot, low and dark in the band, three worn stone stoops with iron railings step down to the yard, and under the arch the hobo camp is only the faint shapes of two lean-tos, unlit.",
      // Top-up 2 (2026-12-04): the School on Cable Street opens on this plate, and the Professor comes in by a cellar door at 0.08 (yard-core2 content); the plate had none.
      "At the far left edge, in the first tenth of the picture's width, a cellar doorway is cut into the foot of the tenement's brick wall, from the floor up to just below the band's top edge, as tall as a man: its plank door stands open inward and beyond it, unlit and dark in the band's Prussian blue shade, worn steps go down out of sight.",
    ],
    ground: chromeYellow("the night sky over the viaduct is a flat, clear chrome yellow, lit by the city below it"),
    band: prussian,
    floor: `${STREET_LEVEL(prussian)} The cobbled yard under the viaduct runs to the bottom edge, its setts laid in with a few broad strokes, worn smooth, with no puddles.`,
    // Top-up 2 (2026-12-04) painted it again from a1 for the School's cellar door; top-up 4 from a2, to the bottom edge.
    repaint: {
      from: "bg.district.flats.a2.png",
      change:
        "the lower half is now painted down to the bottom edge at street level, in the same paint, with no seam and no flat band: the cobbled yard under the viaduct in the Prussian blue shade, the tenements' worn stone stoops with iron railings low and dark at the foot of their walls, and a calm, even floor of worn cobbles from 70% to 88% of the height; the street lamp, the viaduct and its arch, the laundry line with its sheets, the tenements, the cellar doorway at the far left edge, the yellow sky and every colour above the band stay exactly where and as they are",
    },
  },
  "bg/district/narrows": {
    place: "Pier Nine in the Narrows, the docks of a 1931 port city on a lake, at night",
    light: lampPost("the upper wall of the warehouse beside it"),
    focal: "A tall harbour crane stands against the night sky at the top of the picture, its jib lit on the left; it is the focal point.",
    others: [
      "The dark funnel and two masts of a moored freighter show above the band on the right.",
      "The pitched roof of the fish market is a dark shape above the band at the left.",
      "The fronts of the warehouses run across the back of the band in shadow, broken into bays by brick piers, one big plank door shut, and at the right the plain side door of the county morgue under a small dark hood, all low and dark.",
      "Along the quay's edge, low and dark in the band, stand three squat iron bollards, a coil of heavy rope lying beside one of them.",
    ],
    ground: "The ground colour is a strong sea green: the night sky over the harbour and the upper walls away from the lamp are a clear, saturated sea green.",
    band: teal,
    floor: `${STREET_LEVEL(teal)} The quay's wet planks run to the bottom edge, laid in with long broad strokes.`,
    // Top-up 4 (2026-12-07): notes/art-hub-asks.md §1, "Rain only on the Narrows (it rains there in Act 1)": its Act 1 cases
    // there (the truck off Pier Nine, the two drunks) rain.
    raining: true,
    repaint: {
      from: "bg.district.narrows.a1.png",
      change:
        "it is raining now, thin slanted streaks across the whole picture and the planks wet; the lower half is painted down to the bottom edge at street level, in the same paint, with no seam and no flat band: the warehouse fronts in bays with one big plank door and, at the right, the morgue's plain side door, three iron bollards and a coil of rope along the quay's edge, all low and dark in the teal shade, and a calm, even floor of wet quay planks from 70% to 88% of the height; the street lamp, the crane, the freighter's funnel and masts, the fish market's roof, the sea-green sky and every colour above the band stay exactly where and as they are",
    },
  },
  "bg/district/lantern_row": {
    place: "Lantern Row, the speakeasy street of a 1931 port city, at night",
    light: "A theatre marquee high at the upper left, its rows of bulbs one plain band of clear warm-white light with nothing written on it, is the one light source.",
    focal: "Above the band in the middle of the street, a great bronze bell hangs from an iron bracket on the wall of the Gilded Bell, lit on its left side; it is the focal point.",
    others: [
      "The upper storeys of brick buildings line both sides of the street above the band, their windows dark.",
      "A fire escape zigzags high on the right-hand wall, above the band.",
      "Far down the street, above the band, a wooden water tower stands on a roof against the night sky.",
      "At street level, low and dark in the band, shopfronts run along both sides: dark display windows, a recessed door, a striped awning rolled up, a barber's pole unlit.",
    ],
    ground: "The ground colour is a strong rose-magenta, the colour of the street's neon: the night sky and the upper storeys away from the marquee are a clear, saturated rose-magenta.",
    band: wine,
    floor: `${STREET_LEVEL(wine)} The pavement and the street's setts run to the bottom edge, laid in with a few broad strokes, dry, with only a soft, low wash of the marquee's light on the setts under it at the far left edge, outside where anyone stands.`,
    repaint: {
      from: "bg.district.lantern_row.a1.png",
      change:
        "the lower half is now painted down to the bottom edge at street level, in the same paint, with no seam and no flat band: the shopfronts along both sides with their dark windows, a recessed door, a rolled awning and an unlit barber's pole, low and dark in the wine-red shade, the pavement, and a calm, even floor of setts from 70% to 88% of the height, with only a soft low wash of the marquee's light on the setts at the far left edge; the marquee, the bronze bell on its bracket, the fire escape, the water tower, the rose-magenta sky and every colour above the band stay exactly where and as they are",
    },
  },
  "bg/district/cut": {
    place: "the Cut, the open trench of a subway dig in a 1931 port city, at night",
    // Pulp pilot (2026-12-03): lit "across the tops of the timber shoring", the cross-brace came down to 45-50% of the height with a lit
    // top edge running behind every head and shoulder; the light now falls on the derrick and the hall, and nothing spans the band.
    light: "A single caged work lamp hanging from a wire at the upper left is the one light source, throwing a clear warm-white light across the derrick and the cornice of the union hall.",
    focal: "A tall wooden derrick stands at the trench's far edge in the top middle, its boom and hook lit on the left; it is the focal point.",
    others: [
      "The trench's timber-shored walls rise on both sides of the band in shadow, their planks suggested by a few broad strokes.",
      "The brick front of a union hall stands above the trench on the right, its windows dark.",
      "The trench's far wall runs across the whole back of the band in shadow, plain upright planks, unlit to its top edge, with timber shores braced against it at an angle and a short ladder leaning on it, all low and dark.",
    ],
    ground: paperCream("the night sky over the trench is a flat, clear cream, lit by the work lamps strung along the dig"),
    band: indigo,
    floor: `${STREET_LEVEL(indigo)} The pit floor is packed mud to the bottom edge, with a walk of loose planks laid over it running across the picture, all in the indigo shade, laid in with a few broad strokes.`,
    repaint: {
      from: "bg.district.cut.a2.png",
      change:
        "the lower half is now painted down to the bottom edge at the pit's floor, in the same paint, with no seam and no flat band: the plank wall with timber shores braced against it and a short ladder, low and dark in the indigo shade, the packed mud of the pit floor with a walk of loose planks laid across it, and a calm, even floor from 70% to 88% of the height; the work lamp, the derrick, the union hall, the cream sky and every colour above the band stay exactly where and as they are",
    },
  },
  "bg/district/crown_hill": {
    place: "Crown Hill, where the rich live, in a 1931 port city, at dusk",
    light: "The one light source is a gas lamp just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the clock tower and the stone faces above the band.",
    focal: "City Hall's clock tower rises above the band in the top middle, its round clock face blank, with no numerals or hands, catching the light; it is the focal point.",
    others: [
      "The stone front of a gentlemen's club runs high on the right, a row of carved open-mouthed grotesque faces along its cornice above the band.",
      "The dark roofs and chimneys of mansions stand against the lilac sky on the left, above the band.",
      "The tops of two unlit gas lamps on tall posts stand above the band on the right.",
      // Top-up 4's look (2026-12-07, try 1): "a low stone balustrade" came back along 0.70-0.80 under a flat plum wall from 0.44 to 0.70, the
      // old band's seam kept. Try 2 brought the buildings' feet down into the band, and the independent look failed it on busyness
      // (band edge share 10.4% against the accepted screens' 6.6%; railings, gate piers, lit bronze doors and balusters behind the
      // hub's station figures). Its brief: one plain unlit garden wall from the buildings' feet to 0.82, flagstones below, the
      // balustrade low or left out. Left out: the plainest band.
      "Below the buildings' feet, across the whole width of the band from 40% to 82% of the height, runs one long, plain garden wall of dressed stone in the band's plum, unlit, its big blocks laid in with a few broad strokes and its plain coping a straight line just below the buildings' feet; nothing is on it, in it or in front of it: no railings, gates, gate piers, steps, doors, windows or balusters.",
    ],
    ground: "The ground colour is a strong pallid lilac: the dusk sky is a clear, saturated lilac, and the old stone of the tower and the club is a sickly bile chartreuse.",
    band: bruisedPlum,
    floor: "From 82% of the height to the bottom edge, at the foot of the garden wall, the plaza's big square flagstones run to the bottom edge in the band's bruised plum shade, a calm, even floor, their joints laid in with a few broad strokes, with no balustrade, kerb or step.",
    repaint: {
      from: "bg.district.crown_hill.a1.png",
      change:
        "the flat plum band from 40% to 82% of the height is now one long, plain garden wall of dressed stone in the same plum, unlit, its big blocks laid in with a few broad strokes and its plain coping just below the buildings' feet, with nothing on it, in it or in front of it (no railings, gates, gate piers, steps, doors, windows or balusters); from 82% to the bottom edge the cobbles are now the plaza's big square flagstones, a calm, even floor; the clock tower, the club's upper storey and its grotesques, the mansions' roofs, the gas lamps, the lilac sky and every colour above the band stay exactly where and as they are",
    },
  },
  "bg/case/somebodys_been_in_her_room": {
    place: "a small rented room in a Flats tenement at night, searched and turned over, empty",
    light: bulb("the upper walls and the sloped ceiling"),
    focal: "High on the back wall, a small framed picture hangs knocked crooked, caught by the bulb's light; it is the focal point.",
    others: [
      "An iron bedstead stands low and dark in the middle of the band, its thin mattress slit open.",
      "A small window high in the right wall, its blind torn half down, shows the dark night.",
      "Faded wallpaper peels from the upper back wall in a few broad strips.",
      // Top-up 2 (the screen's ask 4, 2026-12-04): the landlady stands in the doorway at the left edge (ruling 2), and Down the stairs goes out by it.
      "At the far left edge of the picture, in the first tenth of its width, an open doorway runs from the floor up to the band's top edge, as tall as a man and a little more: its door stands open against the wall, and beyond it, unlit and dark in the band's plum shade, the head of a narrow stair goes down out of sight.",
    ],
    ground: "The ground colour is a strong dusty rose: the wallpaper and the sloped ceiling above the band are a clear, saturated rose pink.",
    band: plum,
    floor: "Bare floorboards run straight across the floor in the band's plum, one plain dark plane, with one board pried up in the middle.",
    repaint: {
      from: "bg.case.somebodys_been_in_her_room.a1.png",
      change:
        "an open doorway now stands at the far left edge, in the first tenth of the picture's width, from the floor up to the band's top edge, with the head of a dark stair going down beyond it; the hanging lamp, the bed, the window, the crooked picture, the peeling paper and the floor stay exactly where they are",
    },
  },
  // The probe's night court (round 5), which the owner saw on the composed screens.
  "bg/case/night_court": {
    place: "the night court at a city precinct in 1931, late at night, empty",
    light: "A brass ceiling lamp hangs high at the upper left, the one light source, throwing a clear warm-white light across the upper walls.",
    focal: `The judge's high bench stands at the back in the middle, its top edge and the empty judge's chair rising above the band and lit on their left; it is the focal point. ${darkBelow("The front of the bench below them", bottle)}`,
    others: [
      "Tall wood panelling painted a rich bottle green runs along the back wall, its top above the band.",
      "A wooden rail runs low across the back of the band in front of the bench, dark, its top well below the characters' heads.",
      "High windows with drawn blinds line the right wall above the band, dark.",
    ],
    ground: "The ground colour is a strong institutional green: the plaster walls above the panelling are a clear, saturated mint-to-emerald green.",
    band: bottle,
    floor: "The floor is worn boards stained a rich green, one plain dark plane.",
  },
  // The probe's round 4 dawn (ruling 3), its yellow named on the lemon side. The maintainer (2026-12-03, touch-up; not an owner instruction): its band was painted navy where
  // packet B says peacock blue; repaint so the street is plainly peacock blue, clearly unlike the Flats' navy, under the yellow dawn.
  "bg/case/fulton_street_at_dawn": {
    place: "Fulton Street in the Flats at dawn, the shop shutters still down",
    light: "The low sun rising at the upper left, beyond the end of the street, is the one light source, throwing a clear, pale warm light across the upper storeys and rooftops on the right.",
    focal:
      "The upper storeys of the buildings on the right catch the dawn light, simple flat planes with a few dark windows, their cornices and chimneys bright against the sky; they are the focal point. The shadow line across every building is straight and level at 38% of the height: above it the storeys are lit, below it every wall and shutter is in shadow, so no lit wall shows behind the characters.",
    others: [
      "Shopfronts with their roll-down shutters still down line the band in shadow, plain and dark, in the band's peacock blue.",
      "A closed wooden newsstand, its shutters down, stands low and dark in the middle of the band.",
      "A trolley wire runs across the top of the picture from pole to pole.",
    ],
    ground: chromeYellow("the dawn sky is a flat, clear chrome yellow, and the lit storeys are cream and pale grey"),
    band: peacock,
    floor: `${cobbles(peacock)} Below the shadow line the walls, the shutters, the newsstand and the street are all one clear peacock blue, a blue leaning to green like a peacock's neck feathers, never navy, indigo or slate.`,
  },
  "bg/case/sorkins_vault": {
    place: "a rag dealer's loft in the Flats at night, by an old bank vault door",
    light: bulb("the rafters and the upper back wall"),
    focal: `In the middle of the back wall, between where the characters stand, the round steel door of an old bank vault stands shut, its top half above the band and lit on its left by the bulb; it is the focal point. ${darkBelow("Its lower half", teal)}`,
    others: [
      LOFT_COATS,
      "The loft's heavy roof beams cross the top of the picture.",
      "A dark heap of rag bales lies low against the back wall on the right, below the characters' shoulders, in shadow.",
    ],
    ground: paperCream("the loft's upper walls and rafters are a flat, clear cream"),
    band: teal,
    floor: boards(teal),
  },
  "bg/case/the_roofs": {
    place: "the tenement roofs of the Flats at night, among the pigeon lofts",
    light: lampPost("the tops of the chimneys and the pigeon loft", "A lamp"),
    focal: "A wooden pigeon loft on stilts stands on the next roof in the middle, above the band, its front lit on its left by the lamp; it is the focal point.",
    others: [
      "Two squat brick chimney stacks rise on the far right, their tops above the band.",
      "The dark roofs and water towers of the Flats run along the skyline behind, above the band.",
      "The low parapet wall at the back of this roof runs across the band in shadow.",
    ],
    ground: "The ground colour is a strong cobalt blue: the night sky over the roofs is a clear, saturated cobalt.",
    band: indigo,
    floor: "The tar roof in front is wet, in the band's indigo, one plain, flat plane.",
    raining: true,
  },
  "bg/case/the_ledger_cage": {
    place: "a rag dealer's loft in the Flats at night, by the wire cage where his ledgers are kept",
    light: bulb("the rafters and the upper back wall"),
    focal: `On the right, a tall cage of heavy wire mesh stands against the back wall, its top above the band, fat ledgers stacked on a high shelf inside it and lit on the left; it is the focal point. The mesh is suggested by a few broad strokes. ${darkBelow("The cage below the shelf", plum)}`,
    others: [
      LOFT_COATS,
      "The square mouth of a rag chute opens high in the left wall, dark.",
      "A dark heap of rag bales lies low against the back wall in the middle of the band, in shadow.",
    ],
    ground: "The ground colour is a strong brick red: the loft's upper walls are a clear, saturated brick red.",
    band: plum,
    floor: boards(plum),
  },
  "bg/case/wine_cellar": {
    place: "the wine cellar of a rich man's house in 1931, damp from the river, at night",
    // Pulp pilot (2026-12-03): the oil lantern's light came back amber and the warm cream vault apricot (hue.py: led by orange, 30%),
    // the door at the right came down lit behind the third enemy's head, and the river's seep stain was painted dark red, like blood.
    light: "A bare electric bulb in a small wire cage hangs from the vault high at the upper left, the one light source, throwing a clear, cool white light across the brick vault above it.",
    focal: `In the middle of the far end of the vault, between where the characters stand, a heavy oak door painted a deep bottle green stands shut at the head of a steep stone stair, its foot above the band, lit on its left; it is the focal point. ${darkBelow("The stair below it", wine)}`,
    others: [
      "Wine racks line the back wall low and dark inside the band, the bottles suggested by a few broad strokes.",
      "An old wooden wine press stands at the far right, low and dark inside the band.",
      "Two big oak casks lie on their sides low at the far left edge, in shadow.",
    ],
    ground: paperCream("the brick vault above the band is a clear, pale cream, its bricks suggested by a few broad strokes"),
    band: wine,
    floor: "Worn flagstones run straight across the floor in the band's wine red, one plain dark plane.",
  },
  "bg/case/closing_time_at_the_anchor": {
    place: "the Anchor, a dockside bar on Pier Nine, at closing time",
    light: "A brass lamp with a white glass shade hangs high at the upper left over the bar, the one light source, throwing a clear warm-white light across the upper walls.",
    focal: "Above the back bar, a big iron ship's anchor hangs on the wall, lit on its left by the lamp; it is the focal point.",
    others: [
      "The long bar counter runs low across the back of the band, dark wood in shadow, its top below the characters' waists.",
      "A ship's wheel hangs high on the left wall, above the band.",
      "Chairs stand upside down on two round tables at the far right, low and dark.",
      // Words-art (2026-12-09; BUILD-WORDS §4 Act 1): Haller's hat on the bar, the one his close finds the letter in. Words-art 2
      // (2026-12-09; words-art-check.md): a working man's brown hat, since a grey felt hat with a black band read as the gentleman's homburg.
      "On the bar counter, a little right of the middle, a working man's battered dark brown felt hat with a crushed crown and a sweat-stained band lies crown down, low and in the band's shadow.",
    ],
    ground: chromeYellow("the bar's upper walls are a flat, clear chrome yellow"),
    band: bottle,
    floor: boards(bottle),
    repaint: {
      from: "bg.case.closing_time_at_the_anchor.a2.png",
      change:
        "the small hat lying crown down on the bar counter, a little right of the middle, becomes a working man's battered dark brown felt hat with a crushed crown and a sweat-stained band, nothing on it grey and no black ribbon; it stays small, low, in the same place and in the band's shadow; everything else stays exactly where and as it is",
    },
  },
  "bg/case/ashworth_study": {
    place: "an alderman's study in a mansion on Crown Hill in 1931, at night",
    light: "A tall window high in the left wall, at the upper left, its curtains half drawn, is the one light source: the clear cream light of a street lamp outside falls through it in one slanted shape across the upper back wall.",
    focal: "Above the band in the middle of the back wall, a large gilt-framed mirror hangs over the mantel, its glass dark and showing nothing; it is the focal point.",
    others: [
      // Pulp looker (2026-12-03): "a marble fireplace ... low and dark" came back pale slate-grey to 44%, behind the Butler's grey trousers, and the armchair lit to 49% at the detective's slot.
      // The maintainer (2026-12-03, touch-up; not an owner instruction): the band "a deep oxblood / wine red (a leather-and-mahogany study)", under the teal wall, and the fireplace never a pale mass in it.
      "Below the mirror, a low fireplace of dark red marble painted in the band's rich oxblood red, as dark as the wall around it, never grey, white or pale, stands in the band with its mantel shelf below the characters' waists, a fire laid in the grate and not lit.",
      `Tall bookcases line the right wall, their tops above the band, the books shown as a few broad blocks of colour. ${darkBelow("Their lower shelves", oxblood, true)}`,
      "A plain plaster cornice runs along the top of the walls, above the band; inside the band the walls are panelled in dark oxblood leather and mahogany, and the band at the far left, where the detective stands, is plain oxblood-red panelling with nothing in front of it.",
    ],
    ground: "The ground colour is a strong peacock teal: the walls above the band are a clear, saturated peacock teal.",
    band: oxblood,
    floor: "A plain carpet in the band's oxblood red covers the floor, one flat dark plane.",
  },
  "bg/case/the_gray_homburg": {
    place: "a warehouse on Pier Nine at night, a new padlock on its old door",
    light: bulb("the roof trusses and the upper back wall"),
    focal: `At the top of a tall stack of big wooden crates on the right, above the band, one crate stands open with the round silver back of a hand mirror showing over its edge, lit by the bulb; it is the focal point. ${darkBelow("The crates below it", indigo, true)}`,
    others: [
      "The tall old warehouse doors in the left wall are shut with a new padlock, low and dark in the band.",
      "Heavy roof trusses cross the top of the picture.",
      "Three big crates stand against the back wall in the middle, their tops below the characters' shoulders, in shadow.",
    ],
    ground: paperCream("the warehouse's upper back wall and its trusses are a flat, clear cream"),
    band: indigo,
    floor: "Rough boards run straight across the floor in the band's indigo, one plain dark plane.",
  },
  "bg/case/a_clean_pair_of_hands": {
    place: "the county morgue in the Narrows at night",
    light: "A single enamel lamp hangs high at the upper left, the one light source, throwing a clear white light across the upper back wall.",
    focal: "A wall of six square steel cold-room doors fills the upper back wall above the band, their handles catching the light; it is the focal point.",
    others: [
      "A steel slab table stands low and dark in the middle of the band, empty, a folded sheet at one end.",
      "A small iron coal door is set low in the left wall, shut, in shadow.",
      "A high, small frosted window on the right is dark.",
    ],
    ground: "The ground colour is a pale mint green: the tiled upper walls are a clear, cool mint, the tiles suggested by a few broad strokes.",
    band: seaGreen,
    floor: "The floor is plain concrete in the band's sea green, one flat dark plane.",
  },
  "bg/case/smoke_over_tar_street": {
    place: "inside a burning Flats tenement at night, on an upper landing",
    light: "Flames break through the ceiling at the upper left, the one light source, white at their heart and chrome yellow at their edges, throwing a pale cream light across the upper walls.",
    focal: "High on the back wall to the right, a window with cracked glass shows the dark night and the top of a fire escape outside, lit by the flames; it is the focal point.",
    others: [
      "Scorched wallpaper darkens the upper walls in a few broad patches.",
      "A stairwell banister runs down low and dark at the far left.",
      "A shut door stands low and dark in the band at the right.",
    ],
    ground: "The ground colour is the fire's strong orange-yellow, the one orange ground in the act: the burning ceiling and the upper walls around the flames are a clear orange-yellow.",
    band: prussian,
    floor: boards(prussian),
  },
  "bg/case/sorkin_writes_everything_down": {
    place: "the back room of an old pawnshop in the Flats at night",
    light: "A brass lamp hangs high at the upper left, the one light source, throwing a clear warm-white light across the upper back wall.",
    focal: `High on the back wall, a tall wooden cabinet of broad drawers rises above the band, each drawer with a small blank card in its brass holder, its upper drawers lit on their left; it is the focal point. ${darkBelow("Its lower drawers", bottle, true)}`,
    others: [
      "A brass trumpet and a mantel clock with a blank face, no numerals or hands, sit on a high shelf on the left, above the band.",
      "A tall ledger desk stands low and dark in the middle of the band.",
      // Pulp looker (2026-12-03): the coat "high on the right" hung from 2% to 50% of the height, behind the third enemy's head.
      "An old fur coat lies folded on the high shelf at the left beside the trumpet and the clock, above the band; the right wall above and inside the band is plain.",
      // Words-art (2026-12-09; BUILD-WORDS §4 Act 1): the silver the step Who buys the silver names, a blank ticket tied to each.
      "On a long high shelf across the right of the back wall, above the band, stands pawned silver: a tall open prize cup on a thin stem with two handles and no lid, the winner's name scratched out, two tall candlesticks, a stack of platters and a hand mirror lying on its face, cool grey with white highlights, each with a small plain white paper ticket tied on by a string, the tickets blank.",
    ],
    ground: "The ground colour is a strong crimson: the old flock wallpaper of the upper walls is a clear, saturated crimson red.",
    band: bottle,
    floor: boards(bottle),
    repaint: {
      from: "bg.case.sorkin_writes_everything_down.a2.png",
      change: "a long high shelf now runs across the right of the back wall above the band, holding pawned silver (a tall open prize cup on a thin stem with two handles and no lid, the winner's name scratched out, two tall candlesticks, a stack of platters, a hand mirror lying on its face), cool grey with white highlights, each with a small plain white paper ticket tied on by a string, the tickets blank; everything else stays exactly where and as it is",
    },
  },
  "bg/case/big_sals_back_office": {
    place: "a loan shark's back office on Tar Street in the Flats at night",
    light: "A tall window high in the left wall, at the upper left, its blind half drawn, is the one light source: the clear cream light of a street lamp outside falls through it in one slanted shape across the upper back wall.",
    focal: "Above the band on the back wall, a big stuffed shark mounted on a board, its jaws open, is lit on its left; it is the focal point.",
    others: [
      "High on the back wall to the right, above the band, a heavy steel wall safe is set into the wall, shut.",
      "A heavy desk stands low and dark in the middle of the band, one closed ledger on it.",
      "A hat stand at the far left edge holds a pale fedora, in shadow.",
    ],
    ground: "The ground colour is a strong plum: the wallpaper of the upper walls is a clear, saturated plum.",
    // The maintainer (2026-12-03, touch-up; not an owner instruction): the band "a deep teal, under the existing plum wall. Big Sal wears a wine-red suit, so no red in the band."
    band: teal,
    floor: `${boards(teal)} The lower walls inside the band are the same deep teal, with nothing red in the band.`,
  },
  "bg/case/the_school_on_cable_street": {
    place: "a cellar on Cable Street at night, fitted out as a schoolroom for thieves, empty",
    light: bulb("the low brick vault"),
    focal: "An empty overcoat hangs from a hook high on the back wall, little brass bells sewn along its pockets, lit on its left; it is the focal point.",
    others: [
      // Pulp looker (2026-12-03): the chalkboard came down to 47%, a near-black block behind the Professor's mortarboard, and benches ran the whole band with their feet below the characters'. Redo 1: "two benches between 30% and 55%" put the second under the first enemy slot, so one bench stands under the coat.
      "A slate chalkboard, wiped blank, hangs high on the back wall at the right, wholly above the band, its bottom edge above 36% of the height.",
      "One low wooden school bench stands against the back wall directly below the hanging coat, between 35% and 52% of the width, between where the characters stand, its seat below the characters' knees, low and dark; no other bench, desk or seat stands anywhere in the picture.",
      "A small barred window high in the left wall, at street level, is dark.",
      // Words-art (2026-12-09; BUILD-WORDS §4 Act 1): the school's pupils shown only by their coats; nobody in them.
      "High on the left wall, above the band, a row of six wooden pegs holds six small, worn coats and caps hanging empty, nobody in them.",
    ],
    ground: "The ground colour is a strong chalk blue: the brick vault and the upper walls are a clear, light chalk blue.",
    band: teal,
    floor: "The floor is plain stone in the band's teal, one flat dark plane.",
    repaint: {
      from: "bg.case.the_school_on_cable_street.a3.png",
      change: "high on the left wall, above the band, a row of six wooden pegs now holds six small, worn coats and caps hanging empty, nobody in them; everything else stays exactly where and as it is",
    },
  },
  "bg/case/shell_game_act1": {
    place: "a street corner in the Flats at night, where two streets of shops meet",
    light: lampPost("the upper storeys of the corner"),
    focal: "At the corner above the band, a big round clock hangs on an iron bracket over a shop door, its face blank, with no numerals or hands, catching the lamp's light; it is the focal point.",
    others: [
      "The two brick shopfronts meet in the middle, their windows dark and their awnings rolled up, above the band.",
      "An upturned wooden crate stands low and dark in the middle of the band.",
      "A trolley wire runs across the top of the picture.",
    ],
    ground: "The ground colour is a strong magenta-violet, the colour of the neon down the street: the night sky over the corner is a clear, saturated magenta-violet.",
    band: indigo,
    floor: "The pavement is dark, in the band's indigo, one plain, flat plane.",
  },
  "bg/case/rats_in_the_coal_cellar_act1": {
    place: "a tenement coal cellar in the Flats at night",
    light: "A small square hatch open high in the upper left wall lets in the clear cream light of a street lamp outside, the one light source, in one slanted shape across the brick vault.",
    focal: `A big riveted iron boiler stands against the back wall on the right, its domed top above the band and lit on its left; it is the focal point. ${darkBelow("Its body below the dome", prussian)}`,
    others: [
      "A heap of coal lies low and dark in the middle of the band, between where the characters stand, unlit.",
      "The low brick vault arches across the top of the picture.",
      "A wooden coal bin stands low and dark at the far right edge.",
    ],
    ground: "The ground colour is a strong blue-green: the brick vault above the band is a clear, saturated blue-green.",
    band: prussian,
    floor: "The floor is packed earth in the band's Prussian blue, one plain, flat plane.",
  },
  "bg/case/a_truck_off_pier_nine_act1": {
    place: "the far end of Pier Nine at night, over cold lake water",
    light: lampPost("the jib of a harbour crane"),
    focal: "Beyond the pier's end, above the band, a moored freighter's dark hull and tall red funnel stand against the night sky, the funnel lit on its left; it is the focal point.",
    others: [
      // Top-up 2 (yard-core2 notes/art-topup-2.md, 2026-12-04): the lead and the case say the truck "went off the end of Pier Nine" into "the cold water"; the first plate stood it on the quay.
      // This wording made the plate kept (try 1, which hangs the truck down the pier's face with its cab window at 60-67% of the height). Try 2 asked
      // for open water and the window at a standing head's height, where a staged figure's head is (the 40% line, yard-screen stand.ts), and came
      // back with the wall and a lower, flatter truck (rejected/B/log.md): a cab half under water at the floor's edge cannot hold its window that high.
      "Just beyond the pier's edge, in the middle of the band, a small bakery truck has gone off the pier and hangs nose-down in the water, seen side-on: its tail and rear wheels still caught up on the pier's edge on the left, its bonnet and front wheels down in the water on the right, its cab half under the dark water with the cab door and its window toward the viewer, about halfway across the picture; the whole truck low and dark in the band's teal shade.",
      "An iron ladder runs down the pier's face at the far left, near the lamp post, its two rails curving up over the pier's edge, dark.",
      "A harbour crane rises on the left behind the lamp, its jib above the band.",
      "The flat, dark water of the lake fills the band behind the pier's end, unlit, with no reflections.",
    ],
    ground: "The ground colour is a strong peacock blue: the night sky over the harbour is a clear, saturated peacock blue.",
    band: teal,
    floor: planks(teal, true),
    raining: true,
    repaint: {
      from: "bg.case.a_truck_off_pier_nine_act1.a1.png",
      change:
        "the truck no longer stands on the pier: it has gone off the pier's edge and hangs nose-down in the water, its tail caught up on the edge and its cab half under the dark water with the cab door toward the viewer, about halfway across the picture; an iron ladder now runs down the pier's face at the far left; the lamp post, the crane, the moored ship, the rain and the wet planks of the floor stay as they are",
    },
  },
  "bg/case/two_drunks_swinging_act1": {
    place: "the street outside the Anchor, a dockside bar on Pier Nine, at night",
    light: "A lamp on an iron bracket high on the bar's wall at the upper left is the one light source, throwing a clear cream light across the upper brick.",
    focal: "The bar's sign, a big iron anchor with no lettering, hangs from a bracket above the band in the middle, lit on its left by the lamp; it is the focal point.",
    others: [
      "The bar's door and window are low in the band at the left, dark and shut.",
      "Warehouses stand on the right, dark, their roofline above the band.",
      "The mast tops of moored boats show above the band in the middle distance.",
    ],
    ground: "The ground colour is a strong sea green: the bar's upper brick and the night sky are a clear, saturated sea green.",
    band: bottle,
    floor: cobbles(bottle, true),
    raining: true,
  },
  "bg/case/the_paddy_wagon_act1": {
    place: "a Flats street at night beside a police paddy wagon",
    light: lampPost("the upper tenement fronts"),
    focal: `A square police paddy wagon stands at the back on the right. Only its roof and its round police lamp, unlit, rise above the band, and they catch the light on their left; it is the focal point. ${darkBelow("The wagon's body below the roof", prussian)}`,
    others: [
      "Tenement fronts with low stoops line the back of the band in shadow.",
      "A fire escape zigzags high on the left wall, above the band.",
      "A row of chimney pots stands along the tenements' roofline, above the band.",
    ],
    ground: "The ground colour is a strong cobalt blue: the night sky and the upper tenement fronts away from the lamp are a clear, saturated cobalt.",
    band: prussian,
    floor: cobbles(prussian, true),
    raining: true,
  },
  "bg/case/the_ragmans_cart_act1": {
    place: "Pier Nine at night, beside a rag dealer's cart",
    light: lampPost("the top of the cart and the warehouse wall"),
    // Pulp looker (2026-12-03): the heap came back lit from 31% to 55% of the height behind the detective's shoulder and the first enemy's head, the floor pale cream, and the harbour crane made it the Cut's look-alike.
    focal: `In the middle, between 30% and 55% of the width, a tall wooden handcart heaped with bundles of old clothes rises above the band, only the top of the heap above 38% of the height lit on its left by the lamp; it is the focal point. ${darkBelow("The heap below 38% and the cart's big wheels", bottle, true)}`,
    others: [
      "The warehouse's dark roofline and a squat wooden water tank on its roof stand against the night sky on the right, above the band.",
      "The long warehouse wall runs across the back of the band in shadow, in the band's bottle green.",
      "The masts of a moored freighter show above the band on the left.",
    ],
    ground: paperCream("the night sky over the pier is a flat, clear cream"),
    // The maintainer (2026-12-03, touch-up; not an owner instruction): the band "a deep bottle green. The Ragpicker (blue coat) and the Yard Bull (black coat) stand here and were hard to see on navy."
    band: bottle,
    floor: `${planks(bottle)} The floor across the bottom 18% is the band's deep bottle green, dark, never cream or pale; only the sky is cream.`,
  },
  // Top-up (2026-12-03): the five cases the client stages on the Flats plate, which encounter v2 stages in places of their own (design-v2/encounter-v2.md §6, §7;
  // audit.md §5.5 gives the water tower's), and the three act plates. None is navy, red or orange (packet B's spread; the task: red and orange share must not rise).
  "bg/case/chalk_on_the_water_tower": {
    place: "the Kessler rail yards in the Flats at night, by a railway water tower",
    light: lampPost("the water tower's tank and the roof of the yard office", "A yard lamp"),
    // Audit §5.5: "a fresh chalk hobo mark at eye height on one leg". Eye height is inside the band, where nothing pale stands, so the mark sits on the leg just above the heads.
    focal: `Between 24% and 44% of the width, between where the characters stand, the round wooden tank of a railway water tower stands high on its timber trestle above the band, its iron hoops lit on their left, with no pipe on it anywhere; it is the focal point. On its nearest leg, just above the band, a small fresh chalk mark, a plain circle crossed by one stroke, shows pale on the dark wood. ${darkBelow("The legs inside the band", peacock, true)}`,
    others: [
      "At the back on the right, beyond the fence, a small wooden yard office with a pitched roof stands with its roof and one small window above the band, the window dark; its walls below stay in shadow.",
      "A tall chain-link fence on iron posts runs across the right third with a wide gate in it, unlit, its mesh suggested by a few broad strokes; only its top, with one strand of barbed wire, stands just above the band against the sky, dark.",
      "The dark roofs of the far freight sheds run low along the back of the band at the left, unlit.",
      // Words-art (2026-12-09; BUILD-WORDS §4 Act 1): a pair of boots standing empty under the tower, in the first frame.
      "Between the tower's legs on the cinders, a pair of worn work boots stands empty side by side, low and in the band's shadow, their toes lit a little.",
    ],
    ground: "The ground colour is a strong lavender violet: the night sky over the yards is a clear, saturated lavender violet.",
    band: peacock,
    floor: "The yard's cinder ground runs straight across the floor in the band's peacock blue, one plain dark plane. Inside the band the ground, the fence and the tower's legs are all one clear peacock blue, a blue leaning to green like a peacock's neck feathers, never navy, indigo or slate.",
    repaint: {
      from: "bg.case.chalk_on_the_water_tower.a1.png",
      change: "between the tower's legs on the cinders, a pair of worn work boots now stands empty side by side, small, low and in the band's shadow, their toes lit a little; everything else stays exactly where and as it is",
    },
  },
  // Old Tuesday's oil-drum fire is part of his figure (person.tuesday, at the left edge), so the plate lights no fire.
  "bg/case/the_jungle_under_the_viaduct": {
    place: "the hobo jungle under the arches of an iron railway viaduct in the Flats, at dusk",
    light: "A caged electric lamp hangs from a girder at the upper left, the one light source, throwing a clear warm-white light across the riveted underside of the viaduct and the top of its stone pier.",
    focal: `In the middle, between where the characters stand, a great stone pier of the viaduct rises from the floor to the iron deck, its top and the springing of the two arches on either side of it lit on their left above the band; it is the focal point. ${darkBelow("The pier inside the band", plum)}`,
    others: [
      "The riveted iron deck of the viaduct runs across the whole top of the picture, its underside dark, its girders suggested by a few broad strokes.",
      "Under the arch on the right, low and dark inside the band, two lean-tos of scrap boards and tar paper stand against the far side, unlit.",
      "A row of rolled bedrolls lies low along the back of the band at the left, below the characters' knees, unlit, and no fire burns anywhere in the picture.",
      "Through the arches the dark backs of the Flats' tenements stand far off and small against the sky, above the band.",
    ],
    ground: paperCream("the dusk sky seen through the arches is a flat, clear cream, the last light of the day"),
    band: plum,
    floor: "The jungle's trodden cinder ground runs straight across the floor in the band's plum, one plain dark plane.",
  },
  "bg/case/coffee_in_the_jungle_act1": {
    place: "the hobo jungle beside an iron railway viaduct in the Flats, early on a clear morning",
    light: "The low morning sun at the upper left, beyond the end of the viaduct, is the one light source, throwing a clear, pale warm light across the viaduct's iron side and the signal post.",
    focal: "Above the band in the middle, a railway signal post on the viaduct's edge holds out its two semaphore arms against the sky, lit on their left; it is the focal point.",
    others: [
      "The riveted iron side of the viaduct crosses the top of the picture from the upper left, high above the band, its girders suggested by a few broad strokes.",
      `A stone pier of the viaduct rises at the far left edge, its top lit above the band. ${darkBelow("Its face inside the band", teal)}`,
      "Lean-tos of scrap boards stand low and dark in the band at the right, a few bundles hung from nails on their posts, unlit, and no fire burns anywhere in the picture.",
    ],
    ground: "The ground colour is a strong cerulean blue: the clear morning sky over the rail yards is a clear, saturated cerulean, lighter than anything in the band.",
    band: teal,
    floor: "The jungle's trodden cinder ground runs straight across the floor in the band's teal, one plain dark plane.",
  },
  // The Peacoat waits on the viaduct steps (encounter v2 §6: "laughs on the viaduct steps as a waiting figure"); payday is the railway's pay window.
  "bg/case/twelve_dollars_and_a_watch": {
    place: "the street under the Kessler Viaduct in the Flats on a payday night, where iron stairs climb to the tracks",
    light: lampPost("the viaduct's girders and the iron stairs"),
    // Top-up look (2026-12-03, try 1): the stairs' lower railings came down lit behind the first enemy, the pay office's "brick pier wall at the left" came back lit from the top
    // of the picture to 60% behind the detective, and "lime green" painted a neon yellow-green. The left is now open street in shadow, and the green a spring green.
    focal: `On the right, a steep iron stairway climbs from the street to the viaduct, its upper flight and its railed landing high above the band, lit on their left; it is the focal point. ${darkBelow("Its lower flight and its railings below the band's top edge", peacock, true)}`,
    others: [
      // Try 2: the deck and its girders filled the whole top, so the green showed only as a corner and grey iron carried the picture; the deck is now a narrow strip.
      "The viaduct's riveted iron deck crosses high, a narrow strip along the very top of the picture; between it and the band the wide night sky fills the upper picture behind the stairs, in the ground colour.",
      "At the left, under the viaduct, the street runs back into deep peacock-blue shadow, open and plain, with no wall, window or door lit inside the band.",
      "Shuttered shopfronts under the far arches line the back of the band, plain and dark.",
    ],
    ground: "The ground colour is a strong light spring green: the night sky beyond the viaduct is a clear spring green, fresh like new leaves, never neon, acid, olive or yellow-brown.",
    band: peacock,
    floor: `${cobbles(peacock)} Inside the band the pier wall, the lower stairs, the shopfronts and the street are all one clear peacock blue, a blue leaning to green, never navy, indigo or slate.`,
  },
  "bg/case/ninth_street_shakedown": {
    place: "Ninth Street in the Flats on a Friday evening, by a newsstand",
    light: lampPost("the newsstand's roof and the tenement fronts above it"),
    // Top-up look (2026-12-03, try 1): the magazines came down to the counter, a row of bright colour blocks in the middle of the band; the tenements came back red
    // brick under a cerise sky (red and orange may not rise in the new pictures), and the band leaned to teal (hue 173 against the morgue's sea green 160).
    focal: `In the middle, between 30% and 52% of the width, between where the characters stand, a tall wooden newsstand kiosk, taller than a man, rises above the band: its peaked tin roof and the magazines hung high under it, all above the band, are lit on their left, the magazine covers painted as flat blocks of strong colour with nothing on them; it is the focal point. ${darkBelow("The kiosk below the magazines, with its counter and its shutters,", seaGreen)}`,
    others: [
      "Pale grey stone tenement fronts rise behind it above the band, rows of dark windows in them.",
      "A tall wooden telegraph pole with two crossbars stands at the far right edge, its top above the band and its foot dark in the band.",
      "A shop's shut door and dark window stand low in the band at the left, unlit.",
    ],
    ground: "The ground colour is a strong sweet-pea pink: the evening sky over the street is a clear pink leaning to lilac, never red or coral.",
    band: seaGreen,
    floor: "The pavement is dark, in the band's sea green, one plain, flat plane. Inside the band the walls, the kiosk and the pavement are all one clear sea green, a green leaning a little to blue, never teal or slate.",
  },
  // The act plates: the client's fallback for a case of that act with no plate of its own (resolve.ts plateKeyOf), and skin A's title; the drawn stand-in is the act's
  // main district (settings.ts ACT_DISTRICT), so each is that act's general place, unlike its district's plate: a Flats back street, a Lantern Row alley, a Crown Hill gate.
  "bg/act/1": {
    place: "a narrow back street between tenements in the Flats, a 1931 port city's poorest district, at night",
    light: "A lamp on an iron bracket high on the tenement wall at the upper left is the one light source, throwing a clear cream light across the upper brick.",
    focal: "Far beyond the roofs in the middle, above the band, the round iron frame of a great gasholder stands against the sky, lit on its left; it is the focal point.",
    others: [
      "Tall tenement backs close in on both sides above the band, their windows dark.",
      "Chimney stacks stand along the roofline on the right, above the band.",
      "Inside the band the walls are plain dark brick, unlit, with nothing standing against them.",
    ],
    ground: "The ground colour is a strong emerald green: the night sky over the roofs is a clear, saturated emerald.",
    band: plum,
    floor: cobbles(plum),
  },
  "bg/act/2": {
    place: "an alley behind the speakeasies of Lantern Row in 1931, at night",
    light: "A caged bulb high on the wall at the upper left is the one light source, throwing a clear warm-white light across the upper brick.",
    focal: "High on the warehouse wall in the middle, a timber hoist beam juts out over the alley above the band, a rope and an iron hook hanging from it with a slung barrel high above the band, lit on its left; it is the focal point.",
    others: [
      // Top-up look (2026-12-03, try 1): the floor came back the sky's bright violet, not the band's teal, and the brick a lit red.
      "The sooty grey brick backs of the speakeasies close in on both sides above the band, their windows shuttered and dark.",
      "Wooden barrels stand stacked low and dark against the back wall in the middle of the band, below the characters' waists.",
      "The far end of the alley opens on the sky above the band.",
    ],
    ground: "The ground colour is a strong electric violet: the night sky over the alley is a clear, saturated violet.",
    band: teal,
    floor: "The alley floor across the bottom 18% is dark asphalt in the band's deep teal, one plain, flat plane, with no puddles, never violet, purple or pale; only the sky is violet.",
  },
  "bg/act/3": {
    place: "the iron gates of a mansion on Crown Hill, where the rich live, in a 1931 port city, at dusk",
    light: "The one light source is a gas lamp just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the gates' ironwork and the mansion's front above the band.",
    // Top-up look (2026-12-03, try 1): the gateposts came back pale lilac stone from the top of the band to the floor, one right behind the detective (behind-heads p95 187),
    // and the ironwork gilt. The gates now stand between the characters and the posts are lit only above the band.
    focal: `Tall wrought-iron gates of plain dark iron, never gilt, stand shut between 28% and 54% of the width, between where the characters stand, their spiked tops and a round iron crest above the band catching the light; it is the focal point. ${darkBelow("The gates inside the band", bruisedPlum, true)}`,
    others: [
      "Beyond the gates, above the band, a dark mansion rises with a steep roof and tall chimneys, one high round window dark.",
      `Square stone gateposts topped with stone urns stand at either side of the gates, only their urns and capstones above the band catching the light. ${darkBelow("The gateposts inside the band", bruisedPlum, true)}`,
      "Two tall clipped yew trees stand against the sky on the right, above the band.",
    ],
    ground: "The ground colour is a strong absinthe seafoam: the dusk sky is a clear, saturated seafoam green, and the stone of the gateposts and the mansion is a pallid lilac.",
    band: bruisedPlum,
    floor: "A gravel drive runs straight across the floor in the band's bruised plum, one plain dark plane.",
  },
  "bg/case/dips_on_the_trolley_act1": {
    place: "a trolley stop on a Flats street at night",
    light: lampPost("the roof of the trolley car"),
    focal: `A trolley car stands at the stop along the back of the picture, its rounded roof and its trolley pole reaching up to the wire above the band, lit along the roof; it is the focal point. ${darkBelow("The car's body below the roof", plum)} Its windows are dark and empty.`,
    others: [
      "The overhead trolley wire runs across the top of the picture.",
      "The brick fronts of shops rise behind the trolley car above the band, their windows dark.",
      "A small roofed shelter stands at the far left edge, its roof above the band, its posts dark.",
    ],
    ground: "The ground colour is a strong brick red: the brick fronts of the shops above the band are a clear, saturated brick red.",
    band: plum,
    floor: "The street is dark cobbles in the band's plum with the two trolley rails running straight across, one plain, flat plane.",
  },
  // ------------------------------------------------------------------------------------------------------------
  // Acts 2 and 3 (art-acts, 2026-12-05): the staged designs' painter's sentences (yard-acts act2-staged §10.1,
  // act3-staged §8) laid out for the stage. Where a sentence put a lamp, a fire or a glow inside the band, or a
  // light anywhere but B's key, the light moved to the key and the thing stays, painted flat or dark (packet B: one
  // light, the band in shadow). People the designs paint into a plate (the union hall's seats, the ballroom's band,
  // the choir's risers, the trapped sandhog) are asked for small and far off or in part, against the stage line's
  // "no people"; what came back is in the notes.
  "bg/case/last_call_at_the_gilded_bell": {
    place: "the floor of the Gilded Bell, a speakeasy on Lantern Row in 1931, at last call",
    light: "A brass chandelier of bulbs hangs high under the ceiling at the upper left, the one light source, throwing a clear warm-white light across the ceiling and the upper walls; a second, smaller chandelier hangs unlit further right.",
    focal: `At the right, above the band, a great bronze bell hangs from the ceiling over a small bandstand, the bell lit on its left; it is the focal point. ${darkBelow("The bandstand under it, its front and its rail,", plum)}`,
    others: [
      "At the left, a coat-check hatch: a half-door with a shelf on top, low and dark in the band, and behind it a row of empty hat pegs on the wall above the band.",
      "At the very left edge, a kitchen swing door with a small round porthole window, the porthole dark, its top above the band.",
      "A few small empty tables and chairs pushed back low against the far wall, dark in the band, and at the far right edge the club's front door, shut, its top above the band.",
    ],
    ground: "The ground colour is a strong jade green: the ceiling and the upper walls are a clear, saturated jade.",
    band: plum,
    floor: "The dance floor runs straight across the bottom in the band's plum, polished boards as one plain dark plane.",
  },
  "bg/case/rosa_hears_things": {
    place: "the back room of the Gilded Bell, a speakeasy on Lantern Row in 1931, at night, where a card game is played",
    light: "A lamp with a green glass shade hangs low on a long cord at the upper left of the middle, its shade just above the band, the one light source, throwing a clear cream light down onto the round top of a card table below it.",
    focal: `The lamp's green glass shade, lit from within, and the cone of cream light under it, both above the band; it is the focal point. ${darkBelow("The round card table under the lamp, low in the band, and its chairs", teal, true)}`,
    others: [
      "At the left, a short mahogany bar with three bottles and a big round-topped cathedral radio on a shelf above it, the shelf above the band and the bar's front low and dark in the band.",
      "At the right, a squat black safe stands low and dark in the band against the wall.",
      "At the right edge, a plain door with a small square peephole, shut and dark, its top above the band.",
    ],
    ground: "The ground colour is a strong oxblood red: the walls above the band are a clear, deep oxblood, a red leaning to brown, never orange.",
    band: teal,
    floor: boards(teal),
  },
  "bg/case/union_hall_thursday_night": {
    // Art-acts look (2026-12-05, try 1): the three portraits came back three walrus-moustached men, none the mayor; the
    // plant is "Three Hales up there. Family resemblance" (act2-staged §5), so they are painted from bust.hale. The band
    // came back a hot scarlet under the red banner, a picture led by red.
    likeness: { file: "bust.hale.png", sentence: "Each of the three gilt-framed portraits on the wall shows this same man's face: silver-haired, clean-shaven, with perfect white teeth, the same face three times" },
    place: "the hall of a tunnel diggers' union local in 1931, at night, on the night of a vote",
    light: "A row of bare bulbs on a wire runs high across the top of the hall from the upper left, the nearest at the upper left the one light source, throwing a clear warm-white light across the upper walls.",
    focal: `At the right, above the band, three gilt-framed portraits hang in a row over a plank dais: three portraits of the same silver-haired man with the same face, in the stiff high collar of 1889, the wing collar of 1910 and the soft collar of 1931; they are the focal point. ${darkBelow("The dais below them, with its plain wooden lectern,", wine)}`,
    others: [
      "Above the dais, a short cloth banner of deep wine red hangs on the wall above the band, plain, with nothing on it.",
      "At the left, a tall floor microphone on a thin steel stand, its round head just above the band, its stand dark in the band.",
      "Rows of wooden folding chairs fill the hall low in the band, and in them the backs of the seated men's heads and shoulders, painted as one plain dark mass in the band's wine red, with no faces, below the characters' waists.",
    ],
    ground: "The ground colour is a strong cold cerulean blue: the hall's upper walls are a clear, saturated cerulean.",
    band: wine,
    floor: `${boards(wine)} Inside the band the chairs, the seated shapes and the floor are all one deep wine red leaning to purple, never scarlet or crimson.`,
  },
  "bg/case/sluice_gate_nine": {
    place: "a brick vault under a subway dig in 1931, at night, where a sluice gate holds back the river",
    light: "Work lamps in tin shades hang on a wire at the upper left, the nearest the one light source, throwing a clear cream-white light across the upper brick and the ironwork.",
    focal: `At the left, an iron sluice door set in the brick wall, with a great iron valve wheel as tall as a man on its face; the top of the wheel and the top of the door are above the band and lit on their left; they are the focal point. ${darkBelow("The door and the wheel inside the band", indigo, true)} Beside the door, four short pale chalk lines are drawn one above another on the brick, with no numbers.`,
    others: [
      "At the left of the middle, a small paymaster's desk with a closed ledger on it sits on a stone ledge, low and dark in the band.",
      "At the right, high above the band, an iron catwalk runs along the wall with a second, smaller iron valve wheel on it, and an iron ladder goes down from it into the band, dark.",
      "The brick vault's arched roof curves across the top of the picture.",
    ],
    ground: "The ground colour is a strong viridian green: the brick of the vault above the band is a clear, saturated viridian, a green leaning to blue.",
    band: indigo,
    floor: "The stone floor runs straight across the bottom in the band's indigo, dry, one plain dark plane.",
  },
  "bg/case/the_hill_account": {
    place: "a small savings bank on Lantern Row in 1931, after hours, at night",
    light: "A ceiling lamp with a white glass globe hangs at the upper left, the one light source, throwing a clear warm-white light across the marble walls.",
    focal: `Between 42% and 58% of the width, between where the characters stand, a great round steel vault door stands open on the back wall, its round top above the band lit on its left, silver bars stacked inside the vault beyond it catching the light above the band; it is the focal point. ${darkBelow("The vault door's lower half and the vault inside the band", bottle)}`,
    others: [
      "At the left, a brass teller's cage of thin bars rises from a marble counter, the top of the cage above the band, lit; the counter is low and dark in the band, with a small green-shaded banker's lamp on it, unlit.",
      "Tall marble pilasters stand along the back wall, their capitals above the band.",
      "At the right edge, a plain side door, shut, its top above the band.",
    ],
    ground: paperCream("the marble walls above the band are a pale cream like fresh paper, cool in the shade"),
    band: bottle,
    floor: "A polished stone floor runs straight across the bottom in the band's bottle green, one plain dark plane.",
  },
  "bg/case/the_deacons_furnace": {
    place: "a bottling plant at night in 1931",
    light: "A caged work lamp hangs from a girder high at the upper left, the one light source, throwing a clear cream-white light across the girders and the upper walls.",
    focal: `At the right, a great brick furnace rises above the band, its iron fire door standing open high up, above the band: inside it, flames of white and pale lemon yellow painted as flat shapes, with charred black paper at its lip and no glow on the wall around it; it is the focal point. ${darkBelow("The furnace below its door", oxblood)}`,
    others: [
      "At the left, a corrugated steel roller door stands half up over a loading dock, its upper half above the band, the gap under it dark in the band.",
      "Across the middle, low in the band, a bottling line: a long belt of empty brown bottles in a row, dark.",
      "Steel girders run across the top of the picture.",
    ],
    ground: "The ground colour is a strong cobalt blue: the girders and the upper walls are a clear, saturated cobalt.",
    band: oxblood,
    floor: "A concrete floor runs straight across the bottom in the band's oxblood red, one plain dark plane.",
  },
  "bg/case/pour_night": {
    place: "a subway dig at night in 1931, where concrete is poured into a footing",
    light: "Two big floodlamps on one tall pole at the upper left, the one light source, throw a clear cold-white light down across the dig.",
    focal: "The long steel chute of a concrete mixer truck runs level across the top of the picture above the band, from the truck's big round drum at the upper right to its open end above the footing at the left, lit along its top; it is the focal point.",
    others: [
      "At the left, rough timber footing forms stand low and dark in the band, rusty steel rods of rebar standing up out of them, their tops above the band.",
      "At the left edge, a board site fence, its top above the band.",
      "The tall iron crane of the dig stands dark against the sky at the upper right, above the band.",
    ],
    ground: "The ground colour is a strong blue-violet: the night sky is a clear, saturated blue-violet.",
    band: seaGreen,
    floor: "Packed earth runs straight across the bottom in the band's sea green, one plain dark plane.",
  },
  "bg/case/glass_plates": {
    place: "a photographer's darkroom over a camera shop on Lantern Row in 1931, at night",
    // The design (act2-staged §10.1): "a single red safelight", "the only red-lit plate in the act". Restraint: the red is the light, and nothing else in the picture is red.
    light: "A safelight lamp with a deep red glass hangs at the upper left, the one light source, throwing a clear, dim ruby-red light across the bench and the wall; nothing else in the picture is red.",
    focal: "Across the right, above the band, a clothesline strung with square glass plates hangs from wall to wall, a few of the plates showing faint pale grey negatives of a street and a ribbon across a road; they are the focal point.",
    others: [
      "At the left, under the safelight, a bench with three flat developing trays, low and dark in the band.",
      "At the right edge, the stair door hangs open off its broken lock, its top above the band.",
      "Shelves of brown bottles run along the wall above the bench, above the band.",
    ],
    ground: "The ground colour is a strong deep Prussian blue: the walls above the band are a clear, deep Prussian blue, the red light on them going to a rich violet.",
    band: plum,
    floor: boards(plum),
  },
  "bg/case/section_four": {
    place: "the heading of a subway tunnel under a city in 1931, after a cave-in",
    light: "A caged work lamp hangs from a timber at the upper left, the one light source, throwing a clear white light across the clay and the timbers.",
    focal: `At the right, a fall of earth and broken timber fills the tunnel to its roof, its top above the band lit on its left; high in the fall, above the band, a miner's carbide lamp still burns half-buried, its small flame a flat white shape, and beside it a man's arm in a mud-grey sleeve reaches out of the earth next to a dented miner's helmet; it is the focal point. ${darkBelow("The fall inside the band", prussian)}`,
    others: [
      "At the left, square timber sets of posts and crossbeams recede into the dark of the tunnel, their crossbeams above the band.",
      `In the middle, between 36% and 50% of the width, one timber set is cracked and sagging, its broken crossbeam above the band. ${darkBelow("Its posts", prussian, true)}`,
      "The tunnel's arched clay roof curves across the top of the picture.",
    ],
    // Art-acts look (2026-12-05, try 1): "clay yellow on the lemon side ... a clear yellow ochre" came back gold-ochre, red+orange 31%
    // (the set's plates 13); the clay is now a cool lemon yellow and ochre is not named.
    ground: "The ground colour is a strong pale lemon yellow, cool and a little greenish, never gold, amber or orange: the clay walls and roof of the tunnel above the band are a clear lemon-yellow clay.",
    band: prussian,
    floor: "The tunnel floor of trodden clay runs straight across the bottom in the band's Prussian blue, one plain dark plane.",
  },
  // Story v2 (art-list.md A7, 2026-12-07): Act 2's midpoint, Down Number Nine; the black glass face is Act 2's one tease
  // every run sees. The list's words, its "small chalked door" on the timbers kept.
  // Top-up 4's independent look (2026-12-07, failure 7): no chalked door could be seen at any size, and the chalked door is
  // the story's sign (the laundry driver's palms, piece.chalk). Painted again from that picture with the doors hand-sized on
  // the posts' lit faces, the look's words.
  "bg/case/down_number_nine": {
    place: "the deep heading of a coal mine below the third level, under a lake, in 1931, at the shift change",
    light: "A single carbide lamp hung on a timber at the upper left is the one light source, throwing a clear white light across the upper rock and the timbers.",
    focal: "Between 42% and 58% of the width, above the band, the heading's face: not coal but a great wall of glossy black glass, its surface painted as deep indigo-black with long cold highlights of pale lilac, a faint pale shape in it like a reflection that does not match anything in the room; it is the focal point.",
    repaint: {
      from: "bg.case.down_number_nine.a1.png",
      change:
        "on the lit face of each upright post, above 38% of the height, a chalked door as big as a hand is drawn: a plain pale yellow chalk rectangle with a small chalk stick man drawn inside it, plainly seen; the black glass face, the cage, the lamps, the timbers, the track and every colour stay exactly where and as they are",
    },
    others: [
      "Square pit-props and cap timbers frame the heading across the top of the picture, above the band; on the lit face of each upright post, above the band, a chalked door as big as a hand: a plain pale yellow chalk rectangle with a small chalk stick man drawn inside it.",
      `At the far left, the iron cage of the mine's lift stands open, its top above the band. ${darkBelow("The rest of the cage", seaGreen)}`,
      "Small carbide lamps hang dark and unlit on hooks along the right wall, above the band.",
      "A narrow-gauge track runs into the dark at the right, low and dark inside the band.",
    ],
    ground: "The ground colour is a strong cold cobalt blue: the rock walls and roof above the band are a clear, saturated cobalt.",
    band: seaGreen,
    floor: "The heading's floor of black slack and grit runs straight across the bottom in the band's sea green, one plain dark plane.",
  },
  "bg/case/the_civic_improvement_ball": {
    place: "the long ballroom of the Athenaeum, a gentlemen's club on Crown Hill in 1931, on the night of a charity ball",
    light: "The one light source is just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the walls, the chandeliers and the mirror above the band.",
    focal: `On the right wall, at the right, a gilt mirror as tall as a door in a carved frame of bile chartreuse gilt, its top half above the band catching the light, its glass a flat pale lilac with no room reflected in it; it is the focal point. ${darkBelow("The mirror's lower half", plum)}`,
    others: [
      "Three crystal chandeliers hang high across the top of the picture, unlit, catching the light from below.",
      "At the back left, above the band, a small bandstand where five musicians in white tie play, far off and small, painted in a few strokes with no faces.",
      "At the far left edge, tall French doors, their upper panes above the band, dark; at the far right edge, a plain service door, shut, its top above the band.",
    ],
    ground: "The ground colour is a strong pallid lilac: the ballroom's walls and coved ceiling are a clear lilac, with gilt mouldings of bile chartreuse.",
    band: plum,
    floor: "A parquet floor runs straight across the bottom in the band's plum, one plain dark plane.",
  },
  "bg/case/the_reading_room": {
    place: "the library of the Athenaeum, a gentlemen's club on Crown Hill in 1931, after hours at night",
    light: "The one light source is just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the shelves and the gallery above the band.",
    focal: "Tall shelves of old leather-bound books rise to a gallery rail that runs high across the back of the room, above the band, the rail and the book spines catching the light; they are the focal point.",
    others: [
      "Across the left half, low and dark in the band, a long reading table with five green-shaded gas reading lamps down its length, all unlit.",
      "At the far right, two tall dark windows, their tops above the band, the night outside a flat deep plum.",
      "A rolling library ladder leans on the shelves in the middle, its top above the band.",
    ],
    ground: "The ground colour is a strong mauve: the shelves' wood and the walls above the band are a clear, saturated mauve.",
    band: indigo,
    floor: "A carpet runs straight across the bottom in the band's indigo, one plain dark plane.",
  },
  "bg/case/stop_press": {
    place: "the composing room of a city newspaper in 1931, at midnight",
    light: "The one light source is just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the machines above the band.",
    focal: `At the right, the dark bulk of a great iron printing press rises above the band, its top rollers and cylinders catching the light; it is the focal point. ${darkBelow("The press below its rollers", plum)}`,
    others: [
      `Along the left wall, a row of tall Linotype machines, their fan-shaped brass magazines above the band. ${darkBelow("Their bodies", plum, true)}`,
      "In the middle, between where the characters stand, a heavy stone-topped table with a page of type locked in an iron frame on it, low and dark in the band, and over it one hanging lamp in a green tin shade, unlit, its shade above the band.",
      "Pipes and a belt-drive shaft run across the top of the picture.",
    ],
    ground: "The ground colour is a strong absinthe seafoam: the composing room's upper walls are a clear, saturated seafoam green.",
    band: plum,
    floor: boards(plum),
  },
  "bg/case/the_athenaeum_choir": {
    place: "the marble rotunda of the Athenaeum, a gentlemen's club on Crown Hill in 1931, at night",
    light: "The one light source is just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the marble and the dome above the band.",
    focal: "A coffered dome curves across the top of the picture, its coffers catching the light; at its middle, above the band, a conductor's stand holds up a tall hymn board of dark wood with blank slots and no numbers; they are the focal point.",
    others: [
      "At the left, tall bronze doors, shut, their tops above the band.",
      "At the right, high above the band, curved choir risers where a row of white surplices of singers stands in the plum shadow, far off and small, painted in a few strokes, their faces small pale ovals, mouths open.",
      "Marble columns ring the room, their capitals above the band.",
    ],
    ground: "The ground colour is a strong corpse pink: the marble of the rotunda's walls and dome is a clear, pallid rose.",
    band: seaGreen,
    floor: "A round marble floor runs straight across the bottom in the band's sea green, one plain dark plane.",
  },
  "bg/case/every_death_in_harrow": {
    place: "the office of the city's recorder of deaths in City Hall, 1931, after hours at night",
    light: "The one light source is just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the ledger shelves and the clock above the band.",
    focal: `Between 42% and 56% of the width, between where the characters stand, a tall case clock of dark wood stands against the back wall, its round face and hood above the band catching the light; it is the focal point. ${darkBelow("Its case below the face", bottle)}`,
    others: [
      "Along the left wall, shelves of ledgers rise to the ceiling with a rolling ladder against them, the upper shelves above the band.",
      "In front of the clock, a long oak counter low and dark in the band, with a small brass wicket of thin bars on it, the wicket's top above the band.",
      "Unlit gas lamps on iron brackets run down the right wall, above the band.",
    ],
    ground: "The ground colour is a pale bone: the plaster walls above the band are a clear bone white, never peach or apricot.",
    band: bottle,
    floor: boards(bottle),
  },
  "bg/case/under_crown_hill": {
    place: "a brick vault older than the city, deep under Crown Hill, at night, its floor worn to a shallow dish",
    light: "The one light source is just out of frame at the lower left, below the characters' feet: its pale, cold light rakes upward from the lower left across the brick, the stair and the mirror above the band.",
    focal: `On the right wall, at the right, a tall silver mirror as tall as a door in a heavy frame of sick ochre gold, its top half above the band, its glass a flat pale silver; it is the focal point. ${darkBelow("The mirror's lower half", bruisedPlum)}`,
    others: [
      "At the far left, a worn stone stair comes down the wall from the upper left to an iron chancel rail with a small gate, the rail low and dark in the band; under the stair, the rusted iron gate of a tunnel stands open on the dark.",
      "In the middle, a low round stone dais, low and dark in the band, faint pale chalk marks in a ring round its edge, and on it a tall black iron lamp on a stand whose top rises above the band, its flame burning black: a flat black flame shape edged with a thin bone-white line, giving no light.",
      "The vault's brick arches curve across the top of the picture.",
    ],
    ground: "The ground colour is a strong bile chartreuse: the old brick of the vault above the band is a clear, sickly chartreuse.",
    band: bruisedPlum,
    floor: "The worn stone floor runs straight across the bottom in the band's bruised plum, one plain dark plane.",
  },
};

/** Story panels for a packet that clears its pictures: the act whose core paints each, and its one close subject with its light and ground. */
/**
 * A story panel's scene: the act whose core paints it, its one close subject with its light and ground, and (story v2) a
 * panel painted again from its earlier picture, passed by path from the rejected images, with what changes.
 */
export type PanelScene = { readonly act: number; readonly scene: string; readonly repaint?: { readonly from: string; readonly change: string } };

export const PANEL_SCENES: Readonly<Record<string, PanelScene>> = {
  // A hanging bulb is a light from above, so Room 9 is painted in the pulp night of Acts 1 and 2, not Act 3's light from below.
  room9: {
    act: 1,
    scene:
      "Scene: Room 9 of a city precinct in 1931, an interrogation room with green walls and no clock, at night. A single bare bulb hanging on its cord over a bare wooden table, seen close, is the one light source and the focal point, a clear warm white, its light falling on the empty table top. The ground is the walls' strong institutional green, going to a rich bottle green in the shade.",
  },
  ball: {
    act: 3,
    scene:
      "Scene: the Civic Improvement Ball in a gilded ballroom in 1931, at the moment the chandeliers go out. A great crystal chandelier going dark, seen close from below, is the focal point; under it, at the bottom edge, the upturned faces of a few adult guests in white tie and plain white half-masks, cut off at the shoulders. The one light is low at the left: the pale, cold light of a tall gilt mirror just out of frame at the lower left rakes upward across the masks and the dying crystal. The ground is a strong pallid lilac going to bruised plum in the shade, the gilt a sickly bile chartreuse.",
  },
  ending: {
    act: 1,
    scene:
      "Scene: the library of a gentlemen's club in 1931, at night. A thick manila case file with a blank tab, seen close, is slid onto a high shelf between old leather-bound books; it is the focal point. A brass reading lamp at the upper left is the one light source, its light a clear cream on the file and the book spines. The ground is the shelves' strong bottle green, going to a rich, deeper green in the shade.",
  },
  // Act 3's ending (art-acts, 2026-12-05; act3-staged §3.10, §8 Panels). Painted in the pulp core of Acts 1 and 2: the
  // Long Night is over, and the morning in the Flats looks as Act 1 did (the maintainer's choice, not the design's).
  ledger: {
    act: 1,
    scene:
      "Scene: morning at a corner newsstand in the Flats, a 1931 port city's tenement district, seen close. A stack of folded newspapers on the newsstand's wooden counter is the focal point: the top paper's front page faces us, with a plain pale band across its top where the masthead goes and a broad plain band below it where the headline goes, both empty, and below them columns suggested as soft grey bars, with no letters, words or numbers anywhere. A wooden crutch leans against the stand at the right. The one light is the clear morning light from the upper left, a pale cream. The ground is the newsstand's strong sea-green paint, going to a deeper green in the shade.",
  },
  // Art-acts look (2026-12-05, try 1): both doorsteps on a "strong brick red" door and wall came back led by red and
  // orange (hue.py red+orange 62 and 84%, the brick and the detective's tan coat together), against the owner's "less
  // orange"; the door is now peacock blue on grey stone.
  // Story v2 (art-list.md A1, 2026-12-07): Dot is one person in one look in every act, so her coat here is her grey tweed
  // one; painted again from its picture, changing only her coat (from a2).
  // Story v3 (Her Mark, story-v3/art-list.md job 10, 2026-12-08): painted again from that picture (a3), the small knot
  // between their hands now Ida's carbon on the open handkerchief, so "What's it say?" asks of the paper.
  doorstep_home: {
    act: 1,
    repaint: {
      from: "panel.doorstep_home.a3.png",
      change:
        "the small white knot between their hands is gone: the young woman's hands now press a thin lilac-grey carbon copy of a printed form, folded in thirds, lying on an open white cotton handkerchief, into the older woman's hands, the paper plainly seen, with no letters, words or numbers anywhere on it; the doorway, the two women, the young woman's grey tweed coat and the man a step below with his hat stay exactly as painted",
    },
    scene:
      "Scene: the stoop of a Flats tenement at morning, 1931, seen close. At the open door a small, slight young woman of nineteen with hacked short red hair, in a boy's grey tweed coat too big at the shoulders, presses a thin lilac-grey carbon copy of a printed form, folded in thirds and lying on an open white cotton handkerchief, with no letters, words or numbers on it, into the cracked red hands of her mother, a worn woman of forty-six who looks sixty, in a faded slate-blue housedress and a man's grey cardigan; the two of them are the focal point. A step below them stands a tall, badly stooped man of forty-one in a dusty golden-tan overcoat worn open, his loosened tie a lamp gold, his dark brown fedora in his hand, his head bowed. The one light is the clear morning light from the upper left, a pale cream. The ground is the tenement's front door and its frame, painted a strong peacock blue, and the pale grey stone of the stoop, going to a deep Prussian blue in the shade; no red brick.",
  },
  doorstep_shut: {
    act: 1,
    scene:
      "Scene: the stoop of a Flats tenement at morning, 1931, seen close. The front door is swinging shut on the back of a small young woman with hacked short red hair in a too-big pallid lilac coat as she goes in without looking back. On the step below, a tall, badly stooped man of forty-one in a dusty golden-tan overcoat worn open, his loosened tie a lamp gold, his dark brown fedora on his head, stands alone looking down at a small knotted white handkerchief in his open hand; he is the focal point. The one light is the clear morning light from the upper left, a pale cream. The ground is the tenement's front door and its frame, painted a strong peacock blue, and the pale grey stone of the stoop, going to a deep Prussian blue in the shade; no red brick.",
  },
  last_image: {
    act: 1,
    scene:
      "Scene: under an iron railway viaduct on a grey morning in 1931, seen close. At a dented oil drum with small flat flames of white and pale lemon yellow at its top, an old hobo of seventy with wild white hair, a black eyepatch and a long olive-drab army greatcoat, a stub of yellow chalk behind his ear, holds out a small harmonica to a thin man in a washed-out grey coat who is sitting down on a second oil drum beside him, an ordinary tired man's face; the two of them and the harmonica are the focal point. The one light is the clear morning light from the upper left, a pale cream. The ground is the morning sky through the viaduct's arch, a strong pale rose, the ironwork a deep peacock blue in the shade.",
  },
  last_image_alone: {
    act: 1,
    scene:
      "Scene: under an iron railway viaduct on a grey morning in 1931, seen close. At a dented oil drum with small flat flames of white and pale lemon yellow at its top, an old hobo of seventy with wild white hair, a black eyepatch and a long olive-drab army greatcoat, a stub of yellow chalk behind his ear, stands alone turning a small harmonica over in his hands; beside him a second oil drum stands empty. He is the focal point. The one light is the clear morning light from the upper left, a pale cream. The ground is the morning sky through the viaduct's arch, a strong pale rose, the ironwork a deep peacock blue in the shade.",
  },
  // ------------------------------------------------------------------------------------------------------------------
  // Story v2 (docs/yard/noir/story-v2/art-list.md, 2026-12-07), painted ahead of its build under the list's keys; the
  // scenes are the list's words, "never orange" written as the packet's "never orange or amber".
  // A2: Act 1's closing panels, in Act 1's core.
  "a1.book": {
    act: 1,
    // Words-art (2026-12-09; BUILD-WORDS §4 The seams): the room dark behind them, so the panel holds after every boss
    // form (the roofs, the vault, the loft).
    repaint: {
      from: "panel.a1.book.a1.png",
      change:
        "everything behind the two of them is now plain darkness: the skylight, the hanging coats, the wire cage, the heaped coat and the plank walls are gone, and the whole background is one flat, deep plum going to Prussian blue, with no place in it; the light still falls from the upper left on the tall man with the small black book and its short steel chain in his taped hands, and on the young woman with the red hair behind him at the right, her green cigarette tin at her chest; the two of them stay exactly where and as they are",
    },
    scene:
      "Scene: the moment after a fight, at night in 1931, seen close from a little below, the place behind them lost in darkness. One clear cream light from the upper left falls on a tall, badly stooped man of forty-one in a dusty golden-tan overcoat, his tie a dried-blood red, who stands with a small black pocket book open in his big taped hands, a short steel chain hanging from its spine; he is the focal point. Behind him at the right, a small young woman of nineteen with hacked short red hair in a boy's grey tweed coat holds a flat green cigarette tin to her chest and watches him. Nothing else is in the picture. The ground is the darkness behind them, a deep muted plum going to a deep Prussian blue.",
  },
  // Story v3 (Her Mark, story-v3/art-list.md job 3, 2026-12-08): each row of names was painted as two stroke groups, so
  // there was no blank where a witness's name could be set; painted again from its picture (a1), the second group gone and
  // a ruled witness column in its place, where the client sets "A. Sloane" in every row.
  "a1.pages": {
    act: 1,
    repaint: {
      from: "panel.a1.pages.a1.png",
      change:
        "on both pages each row of pencilled names keeps its first group of soft grey strokes at the left and loses the second group; a thin ruled pencil line runs straight down each page a little right of its middle, and to the right of that line every row's space is left empty, a blank column of clean paper beside every row of names; the rows are evenly spaced and parallel and the ruled line is straight; the taped hand, the small black book and its two open pages, the light, the ground and the pale curling marks on the right page stay exactly as painted; no letters, words or numbers anywhere",
    },
    scene:
      "Scene: close on the open pages of a small black pocket book held in a man's big hand, its knuckles wound in white tape, in 1931. On each page, evenly spaced rows of small pencilled names are suggested as short groups of soft grey strokes at the left with no letters, and a thin ruled pencil line runs straight down the page a little right of its middle, with an empty space of clean paper to its right beside every row. Partway down the right page the rows stop, and below them run marks in another hand: pale, thin strokes that curl back into themselves like hooks and coils, painted twice, doubled and a little out of register, so that the eye slides off them; they are the focal point, and no letter, number or known sign is among them. A match flame just out of frame at the upper left is the one light source, a clear white light on the paper. The ground is the book's black leather and the dark loft beyond, a deep Prussian blue, never black.",
  },
  "a1.lighter": {
    act: 1,
    scene:
      "Scene: close on the corner of the same small black pocket book held over a scarred plank floor in 1931. A man's big hand, its knuckles taped, holds a plain brass lighter under the book's corner; the lighter's flame and the fire taking the pages are the one light source and the focal point, painted as flat shapes of white and pale lemon yellow, never orange or amber, never red. The pencilled pages curl and darken first; the pale coiled marks on the last page are the only thing still unburned. The ground is the dark loft, a deep Prussian blue, with the flame's pale light on the hand and the boards.",
  },
  // Top-up 4's independent look (2026-12-07, failure 5): he stood beside the mirror facing the wall, so the glass would not
  // hold his reflection anyway and its absence did not read; he now stands in front of its middle (the look's words).
  // Story v3 (Her Mark, story-v3/art-list.md job 4, 2026-12-08): "a man in gray gloves" needs his gloves on screen; painted
  // again from its picture (a2), his gloved right hand on the mirror's frame.
  "a1.hill": {
    act: 1,
    // Words-art (2026-12-09; BUILD-WORDS §4 The seams; STORY.md 7.2): the window high over the city's lights, so "the
    // Hill" is a place the player sees. Story v3's change (the gloved hand on the frame) is kept in the picture.
    repaint: {
      from: "panel.a1.hill.a3.png",
      change:
        "the candle on its iron stand at the left is gone, and in its place a tall window in the left wall looks down from high on a hill over a whole city at night, its streets and windows a scatter of small cream lights far below under a deep Prussian-blue sky; the gentleman seen from behind in his grey homburg and dove-grey overcoat, his dove-grey kid-gloved hand on the gilt frame, the gilt mirror and the book burning small and far in the glass stay exactly as painted",
    },
    scene:
      "Scene: a tall room in a great house on Crown Hill at night in 1931, seen from inside. A lean gentleman in a grey homburg and a dove-grey overcoat to the knee stands close in front of the middle of a tall gilt mirror in a carved frame, his back to us, his shoulders and homburg across the lower half of the glass, his right hand in a fine dove-grey kid glove resting on the frame's right side at shoulder height, fingers spread; he is the focal point. The glass where his reflection should be shows no man at all: only a long dark corridor going far away and, small at its end, a little book burning with a pale flame. In the left wall a tall window looks down from high on the hill over the whole city at night, its streets a scatter of small cream lights far below, the one light source, a clear cream light on his shoulders and on the gilt. The ground is the room's silk walls, a strong pallid lilac, going to bruised plum in the shade; the gilt is a sickly bile chartreuse.",
  },
  // A3: Act 2's seams.
  // Top-up 4's independent look (2026-12-07, failure 4): she stood at the right of the door glaring off to screen-right, a
  // cold shoulder; she now stands at the left of the doorway, nearer him, her head turned back to him (the look's words).
  // Its redo (try 2) put her right but gave him two fedoras, one on his head and one in his hand; he is now bare-headed.
  // Story v3 (Her Mark, story-v3/art-list.md job 8, 2026-12-08): the knot in his palm was the size of a few coins, the old
  // hook's purse; painted again from its picture (a3), Ida's carbon on the open handkerchief in its place.
  "a2.home": {
    act: 1,
    repaint: {
      from: "panel.a2.home.a3.png",
      change:
        "the small white knot in the man's open palm is gone: in its place a white cotton handkerchief lies open across his palm, and on it a thin lilac-grey carbon copy of a printed form, folded in thirds, a little longer than his palm is wide, with no letters, words or numbers on it; the stoop, the open blue door, the young woman in the grey tweed coat looking back, the older woman behind her, and the bare-headed man on the step below with his one fedora in his other hand stay exactly as painted",
    },
    scene:
      "Scene: the stoop of a Flats tenement at morning, 1931, seen close. At the open door a small, slight young woman of nineteen with hacked short red hair, in a boy's grey tweed coat too big at the shoulders, stands half turned on the threshold at the left side of the doorway, nearer the man than her mother is, her head turned back toward screen-left and down to the man on the step, her eyes on him; behind her at the right of the doorway her mother, a worn woman of forty-six who looks sixty, in a faded slate-blue housedress and a man's grey cardigan, has one hand on her daughter's arm. On the step below at the left, a tall, badly stooped man of forty-one in a dusty golden-tan overcoat worn open, his tie a dried-blood red, bare-headed, his one dark brown fedora taken off and held low in his other hand, so no hat is on his head, looks down at a white cotton handkerchief lying open across his palm, and on it a thin lilac-grey carbon copy of a printed form, folded in thirds, a little longer than his palm is wide, with no letters, words or numbers on it; he is the focal point. The one light is the clear morning light from the upper left, a pale cream. The ground is the tenement's front door and its frame, a strong peacock blue, and the pale grey stone of the stoop, going to a deep Prussian blue in the shade; no red brick.",
  },
  "a2.office": {
    act: 2,
    // Words-art (2026-12-09; BUILD-WORDS §4 The seams): the sheaf is the miners' papers, an X at each foot.
    repaint: {
      from: "panel.a2.office.a1.png",
      change:
        "the papers she holds are now a thick sheaf of folded printed forms of several sizes fanned out at her chest, large enough to see, their print soft grey bars with no letters, and at the foot of each form a big black pencilled X; she, the room, the desk, the lamp and the rain stay exactly as painted",
    },
    scene:
      "Scene: the one-room office of a down-at-heel private detective above a shoe repair, at night in 1931, rain running down the tall window. A small young woman of nineteen with hacked short red hair, in a boy's grey tweed coat wet at the shoulders, stands in the open doorway at the left holding a thick sheaf of the miners' papers fanned out at her chest, folded printed forms of several sizes, their print soft grey bars with no letters, and at the foot of each form a big black pencilled X where a man signed who could not write; she is the focal point. Across the bottom, the near side of a scarred oak desk, and on it a banker's lamp with a green glass shade, lit, the one light source, its light a clear white and pale cream across the desk and reaching her; on the green felt blotter lies a small knotted white handkerchief. The ground is the walls' worn wallpaper, a strong muted sage green; the rain on the window glass is a deep peacock blue.",
  },
  "a2.pithead": {
    act: 2,
    // Words-art (2026-12-09; BUILD-WORDS §4 The seams): blanks where the client sets «HALE COLLIERY · NO. 9» and the poster's line.
    repaint: {
      from: "panel.a2.pithead.a1.png",
      change:
        "across the poster's bottom, under the smiling face, there is now a broad, flat, plain band of clean cream paper, completely empty; and across the headframe's lower girders hangs a long plain signboard painted cream, its face completely empty; no letters, words or numbers anywhere; everything else stays exactly where and as it is",
    },
    scene:
      "Scene: the pithead of a coal mine on the shore of a great lake at dawn in 1931. A tall steel headframe with its great winding wheel stands against the sky over grey water; it is the focal point. On the brick lamp house at its foot, a large election poster shows the painted face of a smiling silver-haired man in evening dress with a red sash, and across the poster's bottom a broad, flat, plain band of clean cream paper left completely empty, wide enough for four words. Across the headframe's lower girders hangs a long plain signboard painted cream, its face completely empty, wide enough for five words. No letters, words or numbers anywhere. At the shaft gate, a crowd of women in shawls and work coats waits at a wire fence, seen from behind. The one light is the low dawn light from the upper left, pale and cool, never orange or amber. The ground is the dawn sky, a strong pale green; the headframe and the buildings are a deep indigo in the shade.",
  },
  "a2.under": {
    act: 2,
    scene:
      "Scene: close on black water in a flooded mine heading in 1931, lit from above. A broad red silk sash is going under the surface with the last of a white-gloved hand above it, and a white carnation turns on the water beside it; they are the focal point. Behind them, a round brass diving helmet with three small round glass ports stands half out of the water, its face port dark. A caged work lamp hanging at the upper left is the one light source, a clear cream-white light on the water. The ground is the water, a deep glossy teal-black with cold teal highlights, never flat black; the brick of the heading above it is a strong viridian.",
  },
  "a2.dawn": {
    act: 2,
    // Words-art (2026-12-09; BUILD-WORDS §4 The seams): women still waiting as the cage empties.
    repaint: {
      from: "panel.a2.dawn.a1.png",
      change:
        "behind the woman in the cornflower-blue headscarf, along the gate's fence at the left, four more miners' wives now stand waiting in shawls and headscarves of faded colours, looking past the men for faces that have not come up; the woman, the cage, the blanketed miners and the light stay exactly as painted",
    },
    scene:
      "Scene: the pithead gate of a coal mine at dawn in 1931, seen close. The open cage of the mine's lift has just come up, full of exhausted miners wrapped in grey blankets, their faces grimed, stepping out onto the boards; they are the focal point. At the gate in the foreground at the left stands a lean woman of thirty-eight in a man's black pit coat with her arms folded tight, a cornflower-blue headscarf knotted over her hair, watching their faces; behind her along the fence, other miners' wives in shawls and headscarves still wait, looking past the men for faces that have not come up. The one light is the clear dawn light from the upper left, pale and cool. The ground is the steel of the headframe and the cage, a strong cold cerulean blue; the lake beyond is a pale green.",
  },
  "a2.dawn_walt": {
    act: 2,
    // Words-art (2026-12-09): the same moment as a2.dawn, which now has women still waiting along the fence.
    repaint: {
      from: "panel.a2.dawn_walt.a1.png",
      change:
        "behind the woman in the cornflower-blue headscarf, along the gate's fence at the left, four more miners' wives now stand waiting in shawls and headscarves of faded colours, as in the reference of the same moment; the woman, the gaunt miner whose hand she holds, the cage, the blanketed miners and the light stay exactly as painted",
    },
    scene:
      "Scene: the pithead gate of a coal mine at dawn in 1931, seen close. The open cage of the mine's lift has just come up, full of exhausted miners wrapped in grey blankets, their faces grimed, stepping out onto the boards. At the gate in the foreground at the left, a lean woman of thirty-eight in a man's black pit coat, a cornflower-blue headscarf knotted over her hair, holds the hand of a gaunt miner of forty beside her, who stands with an empty, faraway face, his hands black to the wrist as if dipped in ink; the two of them are the focal point. Behind them along the fence, other miners' wives in shawls and headscarves still wait. The one light is the clear dawn light from the upper left, pale and cool. The ground is the steel of the headframe and the cage, a strong cold cerulean blue; the lake beyond is a pale green.",
  },
  // A4: Act 3's opening, the mirror and the ending; the opening's four and the mirror in Act 3's core, the court in Act 1's.
  "a3.office": {
    act: 3,
    scene:
      "Scene: the one-room office of a private detective above a shoe repair, at night in 1931. A small young woman of nineteen with hacked short red hair, in a boy's grey tweed coat, sits on the near corner of a scarred oak desk with a fat law book open on her knee, one finger on its page, talking; she is the focal point. In the chair behind the desk a tall, stooped man of forty-one in shirtsleeves and his tie a lamp gold listens, his fedora on the desk. Through the tall window behind them, a single gas lamp on an iron post burns in the street. The one light is low at the left, the pale cold glow of the desk lamp from below the desk's edge, raking up across her face and the open book, never orange or amber. The ground is the office wallpaper, a strong pallid lilac, going to bruised plum in the shade; the lamp's glass shade is a sickly bile chartreuse.",
  },
  // Top-up 4's independent look (2026-12-07, failure 6): the hand came long and adult with whole, shaped nails; now the
  // look's words, which tie it to Dot's one coat. Its redo (try 2) kept the tweed cuff but painted the hand big and bony,
  // knuckles lined by the stipple and nails whole; try 3 says slender and smooth, painted in simple planes, nails bitten.
  "a3.carbon": {
    act: 3,
    scene:
      "Scene: close on a green felt blotter at night in 1931. A flat green cigarette tin lies open, a row of thin steel lockpicks in its lid; beside it a thin carbon copy of a printed form lies unfolded, its surface a pale lilac-grey with a broad, plain, empty band across its middle and no letters, words or numbers anywhere; a small, thin young woman's hand, slender and smooth-skinned, with narrow, tapering fingers no longer than the tin, painted cleanly in simple planes with no wrinkles or knuckle lines, its fingernails bitten down short and ragged, the cuff of a grey tweed sleeve at the wrist, holds the carbon flat; the carbon and the tin are the focal point. The one light is low at the left, a pale cold light raking across the paper. The ground is the blotter's strong bile chartreuse-green, going to bruised plum in the shade.",
  },
  // Story v3 (Her Mark, story-v3/art-list.md job 5, 2026-12-08): painted again from its picture (a2), two changes: the four
  // bills become Ida's carbon, filed as an exhibit, and the young woman's plum sleeve becomes Dot's grey tweed, her one look.
  "a3.clerk": {
    act: 3,
    repaint: {
      from: "panel.a3.clerk.a2.png",
      change:
        "the dollar bills are gone, and in the open handkerchief lies a thin lilac-grey carbon copy of a printed form, folded in thirds, with no letters, words or numbers on it; and, second, the young woman's small hand at the lower left keeps its place and pose, but its sleeve is now the coarse grey herringbone tweed of her coat in her portrait, not plum; the barred window, the brass bars, the marble counter, the light, the man's big taped hand pushing the white handkerchief under the bars and the clerk's hand with its sleeve garter reaching for it stay exactly as painted; nothing else is added",
    },
    scene:
      "Scene: the barred window of a county clerk's counter in 1931, seen close from the public side. On the worn marble counter a small knotted white handkerchief lies open, and in it a thin lilac-grey carbon copy of a printed form, folded in thirds, with no letters, words or numbers on it; a man's big hand with taped knuckles pushes it under the brass bars, and a young woman's small hand in the cuff of a coarse grey herringbone tweed sleeve rests on the marble beside it; the handkerchief and the paper are the focal point. Behind the bars a clerk's hand, a black sleeve garter on his arm, reaches for it. The one light is low at the left, a pale cold light on the paper and the brass. The ground is the clerk's office wall, a strong pallid lilac; the brass bars are a sickly chartreuse in the shade.",
  },
  "a3.road": {
    act: 3,
    scene:
      "Scene: the switchback road up Crown Hill at dusk in 1931. A tall, badly stooped man of forty-one in a dark, brushed good overcoat buttoned to the neck and a dark fedora walks up the road away from us, one hand pressed to his breast where folded papers stand out of the pocket; he is the focal point. Gas lamps on iron posts climb the hill ahead of him in a line to a great white house at the top with every window lit. The one light is low at the left, the cold glow of the nearest gas lamp just out of frame, raking up across his back. The ground is the dusk sky, a strong pallid lilac; the lawns are a sickly chartreuse in the shade.",
  },
  mirror_open: {
    act: 3,
    scene:
      "Scene: a brick vault under a great house in 1931, seen close. A tall gilt mirror as big as a house front fills the picture, and its glass is opening the way a mouth opens: the silver surface parting from the middle into soft dark lips, and behind them, deep inside, rows upon rows of small lit windows, each a clear pale cream square; the opening is the focal point. Before the mirror, small at the bottom left, stands the back of a tall, stooped man in a dusty tan overcoat. The one light is low at the left, just out of frame, a pale cold light raking up the gilt; inside the glass the windows glow a pale cream, never orange or amber. The ground is the vault's old brick, a strong bile chartreuse; the gilt frame is bruised plum in the shade.",
  },
  "end.windows": {
    act: 3,
    scene:
      "Scene: behind a mirror, the face of a tall dark house of many windows rising out of sight, seen close from below in 1931. Every blind has been thrown up, and out of the lit windows grown men and women in ordinary 1931 clothes, a stevedore's cap, a laundress's apron, a drifter's patched jacket, a clerk's waistcoat, climb down past a tall, stooped man in a dusty tan overcoat who stands at the bottom reaching up to help them; the people climbing down are the focal point. High up, some windows stay dark. Everyone in the picture is an adult; there are no children. The one light is the windows' own pale cream light, with a cold light low at the left. The ground is the house front, a strong pallid lilac, going to bruised plum in the shade.",
  },
  // Story v3 (Her Mark, story-v3/art-list.md job 9, 2026-12-08): the knot the clerk passed back was the size of a few coins;
  // painted again from its picture (a1), the paper returned: Ida's carbon on the open handkerchief.
  "end.court": {
    act: 1,
    repaint: {
      from: "panel.end.court.a1.png",
      change:
        "the small white knot the clerk holds out is gone: from his hand a white cotton handkerchief hangs open, and on it lies a thin lilac-grey carbon copy of a printed form, folded in thirds, held out across the rail to the young woman, with no letters, words or numbers on it; the courtroom, the two women at the table, the ledgers at the rail and the clerk's arm stay exactly as painted",
    },
    scene:
      "Scene: a county courtroom on a bright morning in 1931, seen close from the rail. At the plaintiffs' table a small young woman of nineteen with hacked short red hair, in a boy's grey tweed coat, stands straight; beside her, her mother, a worn woman of forty-six in her one good dark coat and hat, holds her arm; the two of them are the focal point. At the rail before them stand stacks of old leather ledgers, and a clerk in shirtsleeves and sleeve garters holds out across the rail to the young woman a white cotton handkerchief hanging open from his hand, a thin lilac-grey carbon copy of a printed form folded in thirds lying on it, with no letters, words or numbers on it. The one light is the clear morning light through tall windows at the upper left, a pale cream. The ground is the courtroom's panelling, a strong bottle green, going to a deeper green in the shade.",
  },
};

/**
 * The story's people a panel shows, passed by path in order (art-acts): the detective's model sheet and the portraits,
 * so the ending's people are the run's. `who` names each in the reference sentence.
 */
export const PANEL_CAST: Readonly<Record<string, readonly { readonly file: string; readonly who: string; readonly place?: true }[]>> = {
  doorstep_home: [
    { file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" },
    // Story v2 (art-list.md A1): her coat is her grey tweed one, as in her portrait.
    { file: "bust.dot.png", who: "the young woman with the red hair, in the grey tweed coat of her portrait" },
    { file: "bust.ida.png", who: "her mother" },
  ],
  doorstep_shut: [
    { file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" },
    { file: "bust.dot.png", who: "the young woman with the red hair, whose coat in this picture is the lilac one the scene names" },
  ],
  last_image: [{ file: "bust.tuesday.png", who: "the old hobo with the eyepatch" }],
  last_image_alone: [{ file: "bust.tuesday.png", who: "the old hobo with the eyepatch" }],
  // Story v2 (art-list.md, 2026-12-07): the list's casts, in its order.
  "a1.book": [{ file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" }, { file: "bust.dot.png", who: "the young woman with the red hair, in the grey tweed coat of her portrait" }],
  "a1.hill": [{ file: "char.ashworth.idle.png", who: "the gentleman in the grey homburg, seen in this picture from behind: his hat, coat and build" }],
  "a2.home": [{ file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" }, { file: "bust.dot.png", who: "the young woman with the red hair, in the grey tweed coat of her portrait" }, { file: "bust.ida.png", who: "her mother" }],
  "a2.office": [{ file: "office.base.png", who: "this room, the office: its door, desk, lamp and window", place: true }, { file: "bust.dot.png", who: "the young woman with the red hair, in the grey tweed coat of her portrait" }],
  "a2.pithead": [{ file: "bust.hale.png", who: "the face on the poster, painted large and smiling; nothing else in the picture comes from it" }],
  "a2.dawn": [{ file: "bust.nell.png", who: "the woman at the gate, in her headscarf and pit coat" }],
  "a2.dawn_walt": [{ file: "bust.nell.png", who: "the woman at the gate, in her headscarf and pit coat" }, { file: "panel.a2.dawn.png", who: "the same place and crowd a moment earlier, so the two pictures are one moment", place: true }],
  "a3.office": [{ file: "office.base.png", who: "this room, the office: its door, desk, lamp and window", place: true }, { file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" }, { file: "bust.dot.png", who: "the young woman with the red hair, in the grey tweed coat of her portrait" }],
  // Story v3 (2026-12-08): her sleeve is her grey tweed coat's, so her portrait is passed for it.
  "a3.clerk": [
    { file: "sheet.augie.png", who: "the man whose taped hand this is, as a model sheet" },
    { file: "bust.dot.png", who: "the young woman whose small hand and coat sleeve are in this picture; only her hand and the cuff of her grey tweed coat show" },
  ],
  "a3.road": [{ file: "sheet.augie.png", who: "the same tall stooped man, as a model sheet; his coat in this picture is his dark good one" }],
  mirror_open: [{ file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" }],
  "end.windows": [{ file: "sheet.augie.png", who: "the tall stooped man in the tan overcoat, as a model sheet" }],
  "end.court": [{ file: "bust.dot.png", who: "the young woman with the red hair, in the grey tweed coat of her portrait" }, { file: "bust.ida.png", who: "her mother" }],
};

// The pictures between cases (art-hub, 2026-12-06): the painted city map, Augie's office, the two shops, Act 2's
// library, the run's four intro panels, and what the office's arrivals show. The design is the yard-hub worktree's
// docs/yard/noir/bible/hub/office-and-city.md (af5f415f) §10, painted ahead of the client as the art's own rows
// (rows.ts); its hotspots.json is copied beside this file as hub.design.json, the layout the painter paints to.
//
// Most are one picture from one call. Three are made from several (hub.py):
// - `map/harrow`, 3200 by 2000: a whole map painted from a flat layout guide drawn from the design's polygons, then
//   four overlapping tiles painted again from that map's enlarged parts, laid back over it (the tiles' detail on the
//   whole's colour and layout), since the tool's canvas is 1536 wide;
// - `map/lights.<act>`, 3200 by 2000 and transparent: the same map painted again at night with only that act's lights
//   lit, the lights taken out of it onto a clear layer drawn over the map;
// - `office/base`, 2880 by 1800, as the map: a whole from its layout guide (with the painted map passed for the wall
//   map), four tiles, and its window panes painted flat magenta and keyed clear, so the act's window view is drawn
//   behind it;
// - `office/glass/<who>`: a figure painted plainly, then blurred and set into the door glass's box, as if behind it.
// The rest are finished by finals.ts as any picture is (HUB `final`).

/** A size in pixels. */
export type HubSize = readonly [width: number, height: number];
/** A box as shares of a picture: left, top, width, height. */
export type HubBox = readonly [x: number, y: number, w: number, h: number];

export type HubKind = "map" | "office" | "shop" | "dayoff" | "panel" | "piece";

/**
 * How finals.ts finishes a hub picture's raw image: `flat` whole at the size (its aspect is the raw's), `whole` the
 * same with its alpha kept as it is (no matte: hub.py made it), `fit` cut from the middle to the size's shape then
 * resized (a window view to its pane box), `crop` a cut-out cropped to its alpha box, no taller or wider than `max`.
 */
export type HubLayout =
  | { readonly kind: "flat"; readonly size: HubSize }
  | { readonly kind: "whole"; readonly size: HubSize }
  | { readonly kind: "fit"; readonly size: HubSize }
  | { readonly kind: "crop"; readonly max: number };

/** One image call: its prompt's lines before the core, its act's core, its own closing, and the packet line it ends on. */
export type HubCall = {
  readonly act: 1 | 2 | 3;
  readonly canvas: "landscape" | "portrait" | "square";
  readonly transparent: boolean;
  /** The reference sentence (when refs are passed), the frame and the subject: whole sentences. */
  readonly lines: readonly string[];
  /** What follows the act's core block, joined by one space: a packet layer's closing (packet B's words) or the hub's own. */
  readonly closing: { readonly layer: "figure" | "card" | "icon" } | { readonly own: string };
  /** The packet line the prompt ends on: no text (a picture), or the transparent background of a sprite or an object. */
  readonly last: "noText" | "sprite" | "object";
  /** Images passed by path, relative to the raw folder (parts/ for made guides and tile references). */
  readonly refs?: readonly string[];
  /** Where the call writes, relative to the raw folder, when not `<file>.png` (a part hub.py makes the raw image from). */
  readonly out?: string;
};

export type HubPicture = HubCall & {
  readonly kind: HubKind;
  readonly final: HubLayout;
  /** The design's line it answers (§10.1). */
  readonly asks: string;
};

/** A part one of the composites is made from (a tile, a night): `of` is the composite's key. */
export type HubPart = HubCall & { readonly of: string };

// ---------------------------------------------------------------------------
// Sizes and the tiles.

/** The map's and the office's finished sizes (§10.1), both 16:10; the tool paints 1536 by 1024 (3:2). */
export const MAP_SIZE: HubSize = [3200, 2000];
export const OFFICE_SIZE: HubSize = [2880, 1800];
/** The tool's landscape canvas; a 16:10 picture is cut from its middle rows. */
export const CANVAS: HubSize = [1536, 1024];
/** The rows cut from the top and the bottom of a 1536 by 1024 painting to leave 16:10 (1536 by 960). */
export const CUT_ROWS = (CANVAS[1] - (CANVAS[0] * 10) / 16) / 2;

/**
 * The four tiles a 16:10 picture is painted again in, as shares of it: each 3:2 like the canvas (0.56 of the width
 * and 0.597 of the height of a 16:10 picture is 3:2), two across and two down, overlapping by 0.12 of the width and
 * 0.19 of the height, where hub.py feathers one into the next.
 */
const TILE_W = 0.56;
const TILE_H = (TILE_W * 16) / 15;
export const TILES: readonly HubBox[] = [
  [0, 0, TILE_W, TILE_H],
  [1 - TILE_W, 0, TILE_W, TILE_H],
  [0, 1 - TILE_H, TILE_W, TILE_H],
  [1 - TILE_W, 1 - TILE_H, TILE_W, TILE_H],
];

/** A shop's, a panel's and the library's size: the plates' (jobs.ts SIZE.plate). */
const PLATE: HubSize = [1672, 941];

// ---------------------------------------------------------------------------
// The words.

/** The design's sentence for the map's colour families (§3.1, §10.1), which the guide paints flat and the prompt names. */
export const DISTRICT_COLOURS: Readonly<Record<string, { readonly words: string; readonly fill: string; readonly second: string }>> = {
  // fill and second: the guide's two flat colours for the district (its ground and its accent), not the painting's.
  flats: { words: "low brick tenements of dried-blood red under coal-blue slate roofs", fill: "#7A3A34", second: "#2F4466" },
  narrows: { words: "piers, warehouses and cranes in bottle green and fog grey", fill: "#2E6447", second: "#9AA5A2" },
  lantern_row: { words: "a street of shops and theatres in crimson and brass", fill: "#A3243A", second: "#C9A23C" },
  cut: { words: "a raw trench of lemon-ochre clay and pale timber, deep indigo in its shadows", fill: "#C9A848", second: "#2E3478" },
  crown_hill: { words: "white mansions on lilac stone among pale green lawns", fill: "#C4B4DC", second: "#B6D6AE" },
};

/** The map's own closing: a map to read at a glance before it is a painting (§3, §10.1: flat simple masses, no lettering). */
export const MAP_CLOSING =
  "A map first and a painting second: each district one large, flat, simple mass of its own colour family, its streets and roofs laid in with broad strokes, so the eye tells the districts apart at a glance and small round markers laid over any part of it read clearly. No figure larger than a thumbnail, no border, frame, cartouche, compass rose, legend, labels or lettering of any kind.";

/** The office's, the shops', the library's and the window views' closing: a room to look at for a while, cleared as a plate is. */
export const ROOM_CLOSING =
  "The picture has one light source and one focal thing, and the eye goes there first. Large, quiet areas of clear colour, simple and broadly painted, with the room's things each in its own colour; no steam, no mist, no glare and no small clutter beyond the things named.";

/** An arrival prop's frame; its closing is the packet's object closing. */
const PROP_FRAME = "One small object on its own for a game screen, seen from slightly above at a three-quarter angle, centred, filling about 70% of the canvas, with clear margins.";

/** A door-glass figure's frame: the upper body of someone standing close behind the frosted glass of a door. */
const GLASS_FRAME =
  "One figure for a game screen, the upper body only: a person standing close behind the frosted glass of a door, seen from the front from the top of the head to the waist, where the figure ends in a straight horizontal cut, centred, filling about 80% of the canvas height, with clear margins. The figure is painted plainly in a few large, flat, simple shapes and muted colours, as a shape someone would know through frosted glass: the outline of the hair, hat and shoulders is what matters, and the face is only soft simple planes.";

/** What a reference that is a flat layout plan is for (the map's and the office's guide), so the painter copies its layout and none of its drawing. */
const GUIDE_REFERENCE = (what: string): string =>
  `The ${what} is a flat colour layout plan, not a painting: each flat coloured shape marks where one part of the picture lies and its colour family. Paint the picture laid out exactly as the plan places each part, at the same places and sizes, but as a finished painting: copy none of the plan's flat shapes, lines or marks as they are drawn. This is a new painting, not an edit of the reference.`;

/** A tile painted again from its part of the whole, enlarged (TILES; hub.py tiles). */
const TILE_REFERENCE = (what: string): string =>
  `The reference image is one part of a painted ${what}, enlarged from the whole picture. Paint this same part again at full size, as a section cut from a larger painting: keep every shape, edge and thing exactly where it is and the same size, in the same colours and the same light, and paint each thing with more detail, as the painter would up close, in broad, confident strokes. Things run off every edge of the picture as they do in the reference. This is a new painting, not an edit of the reference.`;

/** The office's two references: its layout guide, and the painted map for the map on its wall. */
const OFFICE_REFERENCE =
  "The reference images are two. The first is a flat colour layout plan of this room, not a painting: each flat coloured shape marks where one thing in the room lies and its colour family; paint the room laid out exactly as the plan places each thing, at the same places and sizes, but as a finished painting, copying none of the plan's flat shapes as they are drawn. The second is the painted city map that hangs on the room's back wall: the map on the wall is that same city in the same colours, seen small and flat. This is a new painting, not an edit of the references.";

const NIGHT_REFERENCE =
  "The reference image is a painted pictorial city map at dusk. Paint the same map again at night from the same viewpoint, keeping every street, building, roof, tree, pier, trench and stretch of water exactly where it is, the same shape and size. The sky and the city go to a deep, clear night in their own colours, a Prussian-blue sky and each district's colours deeper and richer, never black, grey or slate. This is a new painting, not an edit of the reference.";

/** The map's whole subject (§10.1's sentence, in the order the guide lays it out). */
const MAP_SUBJECT = [
  "A 1931 pictorial city map in pulp-cover oil paint: Harrow, a port city on a great lake, as a bird's-eye view from high over the lake at dusk, looking inland, the lake in the foreground at the bottom and the city rising away to its far edge near the top, every building small and seen from above at a steep angle, as on a pictorial map.",
  "Open water fills the bottom eighth of the picture, a clear peacock-blue lake with a few broad strokes of light on it.",
  `The Narrows run along the shore across the lower left: ${DISTRICT_COLOURS["narrows"]!.words}, Pier Nine running out into the lake with its cranes and a moored freighter, the squat brick county morgue with its chimney at the far left of the shore.`,
  `Behind them on the left, the Flats fill the upper left: ${DISTRICT_COLOURS["flats"]!.words}, laundry lines between them and thin coal smoke from their chimneys; rail yards fan out across the far upper left under the long riveted iron arches of the Kessler Viaduct, which crosses the Flats from the left edge, with a tall water tower on stilts and a round gasholder.`,
  `Down the middle, Lantern Row: ${DISTRICT_COLOURS["lantern_row"]!.words}, marquees and awnings along one long street, a stone bank with columns, a tall newspaper building, and a bronze bell hanging over one door as a sign.`,
  `At the right of the middle, the Cut: ${DISTRICT_COLOURS["cut"]!.words}, the Crown Line subway dig running diagonally from the lake shore up and to the right to a dark tunnel mouth in the foot of the hill, derricks along its edge.`,
  `At the upper right, rising highest, Crown Hill: ${DISTRICT_COLOURS["crown_hill"]!.words} behind black iron fences and dark poplars, a switchback road with a row of small unlit gas lamps climbing it, City Hall's clock tower the tallest thing in the picture near the top, and a domed club with a row of open-mouthed stone faces along its front at the far upper right.`,
  "Each district is plainly its own colour family. The top sixteenth of the picture is plain, clear sky over the far edge of the city, a pale green dusk sky.",
  "The light is the last clear dusk light from the upper left, pale and cool, never orange or amber; no lamp or window is lit.",
];

/** Each act's lights (§3.2, §10.1), lit in its night painting; nothing else is lit. */
export const ACT_LIGHTS: Readonly<Record<1 | 2 | 3, string>> = {
  1: "only these lights are lit, each a small clear point of warm white or pale cream, never orange or amber: scattered windows in the brick tenements of the Flats at the left; one small fire of white and pale lemon flames in an oil drum under the arches of the iron viaduct; and the windows of one big house on the left shoulder of the hill at the upper right. Every other window and lamp in the city stays dark.",
  2: "only these lights are lit: Lantern Row's neon down the middle of the city, its signs and marquees lit along its one long street in rose-magenta, crimson and pale gold; strings of small white work lamps on wires along the whole length of the diagonal trench; and a pale cream light inside the tunnel mouth at the trench's top. Every other window and lamp in the city stays dark, and the hill at the upper right is dark.",
  3: "only these lights are lit, each a small clear point of pale cream: a long line of small gas lamps lit one by one up the switchback road on the hill at the upper right; the clock face of the tall clock tower; the windows of the domed club; one lone gas lamp at the rail yards at the far upper left; and a few of Lantern Row's neon signs in the middle, rose-magenta and pale gold, the rest of them dark. Every other window and lamp in the city stays dark.",
};

const OFFICE_SUBJECT = [
  "A wide landscape interior painting for a game screen, wider than tall, seen from just behind a desk chair at seated eye height, looking straight at the back wall.",
  "Scene: the one-room office of Augie Sloane, a down-at-heel private detective, above a shoe repair in a tenement street in 1931, at dusk, with nobody in it.",
  "At the left, the door: a plain wooden door with a pane of frosted glass in its upper part, the glass plain, pale and blank, and a brass letter slot low in the door, a bentwood coat rack beside it with nothing on it.",
  "On the back wall in the middle, a large city map pinned flat with brass tacks, seen straight on, the same map as the second reference image, its paper edges a little curled; to its right, a bank's wall calendar with a large blank page.",
  "At the right, a tall sash window, and under it a made-up army cot with a grey wool blanket and a flat pillow.",
  "Across the bottom third, from the left of the middle to under the window, the near side of a scarred oak desk seen from behind and a little above: at its left a banker's lamp with a green glass shade, lit, beside a short stack of books; then a stack of index cards held by a rubber band, a green felt blotter, bare; an open notebook with a pencil across it; a manila case file; and at the desk's right end a black candlestick telephone. Past the desk's right end the cot stands under the window.",
  "The green-shaded lamp is the one light source, its light falling white and pale cream across the desk top, never orange or amber; the rest of the room is in a cool, soft dusk.",
  "The ground colour is the walls' worn wallpaper, a muted sage green; the floorboards and the desk are a warm walnut brown, never orange or red.",
  "The window's glass panes are a perfectly flat solid magenta (#FF00FF), one uniform colour in every pane, with nothing seen through them and no reflection; the sash bars and the frame are painted wood, and no curtain or blind covers the glass.",
];

const WINDOW = (view: string): readonly string[] => [
  "A tall portrait painting of the view through a window, taller than wide, filling the whole canvas: no window frame, sash bars, sill or curtain drawn, only what is seen through the glass.",
  `Scene: ${view}`,
];

/**
 * An intro panel: its scene, the references it passes by path (relative to the raw folder) with the sentence that names
 * them, and (story v3, 2026-12-08) an earlier picture it is painted again from, as scenes.ts PanelScene's `repaint`:
 * `from` is that picture's raw file, passed last, and `change` the one thing that changes. The earlier picture of a
 * renamed key is the retired key's raw, which stays in the raw folder.
 */
type IntroScene = { readonly scene: string; readonly refs?: readonly string[]; readonly ref?: string; readonly repaint?: { readonly from: string; readonly change: string } };

/** The repaint's sentence, after the reference sentence of the panel's other references. */
const REPAINT_LAST = (change: string): string =>
  `The last reference image is an earlier painting of this same picture: keep its layout, its light, its colours and everything in it where it is, and change only this: ${change}.`;

/** The reference lines an intro panel opens with: its own sentence, and the repaint's after it. */
const introReference = (p: IntroScene): readonly string[] =>
  p.repaint === undefined ? (p.ref === undefined ? [] : [p.ref]) : [`${p.ref === undefined ? "" : `${p.ref} `}${REPAINT_LAST(p.repaint.change)} This is a new painting, not an edit of the references.`];

/**
 * The run's intro panels (§1.2, §12.2): their pictures; the line under each is the client's. Story v3 (Her Mark,
 * docs/yard/noir/story-v3/art-list.md, 2026-12-08): the four dollars become Ida's carbon (`four_dollars` is painted again
 * as `desk`), the 1921 stove takes the stairs' place in the four (`stairs` leaves the list; its picture stays in the
 * finals, unused), and the villain's gray glove is on screen in the intro.
 */
const INTRO_SCENES: Readonly<Record<string, IntroScene>> = {
  city: {
    scene:
      "Scene: Harrow, a grey port city on a lake, seen from out on the water at dusk in 1931. The long black iron Kessler Viaduct crosses the picture against a clear pale green dusk sky; a train of boxcars stands on it, men sitting in their open doors with their legs hanging out. Over the rail yards below stands a huge painted billboard of the mayor's face, smiling, silver-haired, in a black evening coat with a red sash, the board blank where its words would be; it is the focal point. The one light is the low dusk light from the upper left, pale and cool. The ground is the pale green sky, the viaduct and the rail yards a deep Prussian blue in the shade.",
    refs: ["bust.hale.png"],
    ref: "The reference image is a head-and-shoulders portrait of a man; it is not part of the scene. The face on the billboard is his face, painted large, smiling. Nothing else in the picture comes from the reference. This is a new painting, not an edit of the reference.",
  },
  // Story v3 (2026-12-08): painted again from the four dollars' picture, the bills now Ida's carbon; the client writes
  // what the paper says on it, all but its witness (run/set-words.ts).
  desk: {
    scene:
      // Art-hub look (2026-12-06, try 1): "cracked red hands" came back with red stitch-like cuts across the knuckles, which
      // read as wounds seen this close; the hands are now chapped and reddened, with no cuts.
      "Scene: close on a scarred oak desk under a green-shaded lamp in 1931. A worn laundress's hands, chapped, rough and reddened by lye and hot water, with no cuts, scabs, wounds or stitches, the cuffs of a man's grey cardigan at her wrists, untie a small knotted white handkerchief on a green felt blotter; inside it lies a thin lilac-grey carbon copy of a printed form, folded in thirds and opened flat, a broad plain empty band across its middle third, with no letters, words, numbers or marks anywhere on it. The hands and the handkerchief are the focal point. The lamp at the upper left is the one light source, its light a clear white and pale cream on the hands and the paper. The ground is the desk's deep green blotter, going to a rich bottle green in the shade.",
    refs: ["bust.ida.png"],
    ref: "The reference images are two. The first is a head-and-shoulders portrait of the woman whose hands these are; only her hands and her cardigan's cuffs are in the picture.",
    repaint: {
      from: "panel.intro.four_dollars.png",
      change:
        "the dollar bills in the open handkerchief are gone, and in their place lies a thin lilac-grey carbon copy of a printed form, folded in thirds and opened flat, a broad plain empty band across its middle third, with no letters, words, numbers or marks anywhere on it; the same chapped, reddened hands with no cuts, the grey cardigan cuffs, the knotted white handkerchief being untied, the brass lamp with its green shade and the green felt blotter stay exactly as painted",
    },
  },
  dot: {
    scene:
      "Scene: a studio photograph held up to the window light in a man's big raw hand, its knuckles wound in white tape, in 1931. The photograph fills most of the picture: a hand-tinted studio portrait of a small young woman of nineteen with self-cut short hair tinted a strong clear red, in a boy's grey tweed coat too big at the shoulders, her chin up, unsmiling, looking straight out. The photograph is the focal point. The one light is the window light from the upper left, a clear pale cream, catching the photograph's glossy surface along its top edge. The ground behind the photograph is the window's clear pale blue evening sky.",
    refs: ["bust.dot.png"],
    ref: "The reference image is a head-and-shoulders portrait of the young woman in the photograph. Paint her face, hair and coat exactly as in the portrait, as a hand-tinted studio photograph. This is a new painting, not an edit of the reference.",
  },
  // Story v3 (2026-12-08): the 1921 witnessing, hands only, the villain's gray glove on screen before he is named; the
  // client sets an X in black ink and the printed word WITNESS, with nothing after it, in the form's empty band.
  stove: {
    scene:
      "Scene: close on the flat iron top of a squat pot-bellied stove in a moneylender's loft in the Flats, on an October day in 1921, seen from a little above. A printed form lies flat on a board across the stove's top, its thin lilac-grey carbon copy showing at one edge beneath it, a broad plain empty band across the form's middle where its words go, and no letters, words, numbers or marks anywhere. From the right, a gentleman's hand in a fine dove-grey kid glove holds a black fountain pen out across the form, its cap off, the nib toward the left; from the left, a big bare man's hand, unscarred and untaped, in the cuff of a patrolman's dark blue wool tunic with one brass button, reaches to take it, the cuff and its button lying across the cream form so they read against it, not against the iron; the pen and the two hands are the focal point. At the top right edge, held low in the gentleman's other hand, the brim of a grey homburg. No face is in the picture. The one light is a dusty window light from the upper left, a clear pale cream, never orange or amber; the stove is cold and shows no glow. The ground is the loft's plank wall behind, a strong muted plum, going to a deep Prussian blue in the shade; the stove's iron is a deep Prussian blue, never black.",
    refs: ["char.ashworth.idle.png"],
    ref: "The reference image is the gentleman whose gloved hand and hat these are; only his hand, its glove and his hat's brim are in the picture. This is a new painting, not an edit of the reference.",
  },
};

const PANEL_FRAME = "A full-frame story illustration for a game, wide 16:9 landscape, wider than tall.";

/** The door-glass visitors (§2, §11.5): each one's figure, painted plainly and blurred by hub.py. */
const GLASS: Readonly<Record<string, { readonly who: string; readonly ref?: string }>> = {
  ida: { who: "A worn woman of forty-six who looks sixty, her hair pinned up in a low bun, a man's grey cardigan over a faded slate-blue housedress, her shoulders rounded.", ref: "bust.ida.png" },
  tuesday: { who: "An old hobo of seventy with wild white hair, a black eyepatch over one eye, the high collar of a long olive-drab army greatcoat turned up round his neck.", ref: "bust.tuesday.png" },
  cobbler: { who: "Feld the cobbler, a short, broad, bald old man with a heavy grey moustache, his shirt sleeves rolled up, a stiff brown leather apron over his chest on a strap round his neck." },
  kowalczyk: { who: "Mrs. Kowalczyk, a stout, upright woman in her fifties in her church hat, a small round black felt hat with a short brim and a little bunch of cloth flowers at its side, a dark plum coat buttoned to the neck, her handbag held high at her chest." },
  // Words-art (2026-12-09; BUILD-WORDS §4 Act 1): Act 1's day 9, the road kid at the glass, his own face (bust.road_kid).
  // Words-art 2 (2026-12-09): the boy from Tuesday's fire, bare-headed and straw-blond, so his shape at the glass is never the jungle's road kid's cap.
  road_kid: { who: "A lanky youth of eighteen, in his late teens and plainly not a child, with a long, thin, freckled face, bare-headed with shaggy straw-blond hair and no cap or hat, a too-big brown corduroy jacket over a faded bottle-green shirt.", ref: "bust.road_kid.png" },
  // Act 3's arrivals at the glass (BUILD-WORDS §4 The seams): the super and the motorman, from their portraits.
  super: { who: "A stocky, balding man in his fifties with a fleshy, unshaven face, a white sleeveless undershirt and black braces.", ref: "bust.super.png" },
  motorman: { who: "A stout, ruddy man in his forties with a clipped brown moustache, a peaked grey motorman's cap with a small nickel badge and a buttoned grey jacket.", ref: "bust.motorman.png" },
  // Harrow art (2026-12-20; act2.pictures.md line 9, seams.pictures.md): Act 2's arrival for Down Number Nine and the
  // Steward's Report, Nell Pacek behind the glass in her husband's pit coat, from her portrait. The client drew her own
  // figure frosted until this was painted (her-mark.test.ts glassFigure).
  nell: { who: "Nell Pacek, a lean, hard-faced woman of thirty-eight, her dark hair pinned back under a knotted headscarf of strong cornflower blue, a man's black pit coat too big for her with its collar turned up.", ref: "bust.nell.png" },
};
const GLASS_REF = "The reference image is a head-and-shoulders portrait of this person. Paint the same person, matching the hair, hat, clothes and colours, now as described below. This is a new image, not an edit of the reference.";

/**
 * The arrival props (§10.1) and what lies on the blotter, which the office painting leaves bare: since story v3
 * (2026-12-08) Ida's carbon in her half-open handkerchief, in Acts 1 and 2 (the four dollars' three bills before it).
 */
const PROPS: Readonly<Record<string, string>> = {
  note: "A small folded scrap of cheap off-white ruled notepaper, folded twice and a little crumpled, a few faint grey pencil strokes showing on its outside, no readable writing.",
  tag: "A manila toe tag with a reinforced round eyelet and a loop of white string through it, a few faint pencil strokes on it, no readable writing.",
  paper: "A folded evening newspaper, folded in half and in half again, its front page showing soft grey bars where the columns are and a plain pale band where the headline goes, with no letters, words or numbers.",
  chalk: "A hobo sign drawn in thick, rough strokes of lemon-yellow chalk: a circle with a cross through it, the chalk dusty and broken where it skipped, on nothing at all.",
  blotter:
    "A small white cotton handkerchief lying open with its knotted corners half undone, and in it a thin lilac-grey carbon copy of a printed form folded in thirds, one fold lifted a little; no letters, words, numbers or marks anywhere.",
  // Words-art (2026-12-09; BUILD-WORDS §4 Act 1): Sal's card in the door (its print and its pencilled words set in code:
  // new:office-arrival-sal:card-printed, :card-pencilled), and Act 1 day 9's cage chalked on the door frame.
  sal_card:
    "A stiff white business calling card, a little bent, seen flat and straight on: across its middle a broad, flat, plain band of clean card left completely empty, wide enough for a printed line of five words, and below it a second, narrower plain empty band where a few pencilled words go; a thin wine-red rule along its top edge; no letters, words, numbers or marks anywhere.",
  chalk_cage:
    "A cage drawn in thick, rough strokes of lemon-yellow chalk: a tall upright rectangle with a domed top, six straight vertical bars inside it and a small ring at the top of the dome, the chalk dusty and broken where it skipped, on nothing at all.",
  // Act 2 (BUILD-WORDS §4 The seams): day 7's gray kid glove left across Ida's paper, and day 10's handbill (its words set in code).
  glove:
    "A gentleman's fine dove-grey kid glove lying across a thin lilac-grey carbon copy of a printed form folded in thirds, the glove's fingers curled a little; no letters, words, numbers or marks anywhere.",
  handbill:
    "A cheap printed handbill of thin cream paper, folded once and a little creased, seen flat: its whole face three broad, flat, plain empty bands one above another, a big one at the top and two narrower below, where its printed lines go, between thin printed rules; no letters, words, numbers or marks anywhere.",
  // Act 3 (BUILD-WORDS §4 The seams): a pawn ticket under the door.
  // Act 3 day 9 (BUILD-WORDS §4 The seams): the League's brass lamp left lit on the landing outside the door.
  landing_lamp:
    "A tall brass oil lamp standing on its own round foot, lit, its glass chimney clear and its small flame a flat, hard-edged shape of white and pale lemon yellow with no glow and no halo, a small brass plate on its foot left plain; the brass a sickly ochre gone wrong in its shadows.",
  pawn_ticket:
    "A small stiff pawn ticket of pale buff card with a punched hole and a short loop of string, one corner torn off, its face a plain empty band where a number and a name go; no letters, words, numbers or marks anywhere.",
  // Harrow art (2026-12-20; act2.pictures.md line 10): Pour Night's note in its lead card's corner, a sheet torn from a
  // ruled pad and laid flat, its rules left blank for the miner's block capitals set in code (set-words.ts,
  // new:lead:a2_6_pour_night:note); the plain note above is crumpled and already scribbled on.
  "note.pour_night":
    "A single sheet torn from a cheap ruled writing pad, lying flat and seen straight on, a little creased, its top edge ragged where it was torn from the pad: pale cream paper with nine faint blue-grey ruled lines straight across it and one thin red margin line down near its left edge, the ruled lines left completely clean and empty; no letters, words, numbers or marks anywhere.",
};

/** The two shops (§5.2), each with its counter painted empty for the wares the client lays on it. */
const SHOPS: Readonly<Record<string, readonly string[]>> = {
  pawnshop: [
    "A wide landscape interior painting for a game screen, wider than tall, at eye height from the customer's side of a counter.",
    "Scene: Abe Sorkin's pawnshop in a tenement district in 1931, at night, with nobody in it.",
    "Across the whole bottom third of the picture runs a long glass-topped display counter, seen from the front and a little above: its glass top clear, clean and empty, a flat deep wine-red velvet lining showing under the glass, its front one plain dark walnut panel; nothing stands on it and nothing lies under its glass.",
    "Behind the counter, the back wall's shelves of pawned things fill the upper left and the middle: mantel clocks, a brass cornet, a banjo, a pair of field glasses, a tray of gold wedding bands; the right third of the back wall behind the counter is plain and quiet, room for the pawnbroker who stands there.",
    "On the counter's right end stands a spike with a pad of paper pawn tickets on it.",
    "In the shop window at the upper left hang three brass balls on an iron bracket, against the night street outside.",
    "A gaslight in a frosted globe on the wall at the upper left is the one light source, its light a clear warm white and pale cream, never orange or amber, falling across the shelves and the counter's glass.",
    "The ground colour is the walls' paint, a strong, clear peacock blue, going to a deep Prussian blue in the shade; the shelves and the counter's front are dark walnut.",
  ],
  gilded_bell: [
    // Art-hub look (2026-12-06, try 1): it came back 2:1, so the 16:10 screen would cut the bell's window off its left
    // edge, and the bar's top a thin line with no room for the wares; the frame now names 16:9 and the top a broad band.
    "A wide landscape interior painting for a game screen in a 16:9 composition, wider than tall, at eye height from the bar stools.",
    "Scene: the bar of the Gilded Bell, a speakeasy behind a barbershop, in 1931 at night, with nobody in it; the same speakeasy as the reference image, now from the bar.",
    "Across the whole bottom third of the picture runs a long polished mahogany bar, seen from the front and a little above, so its polished top shows as a broad band a tenth of the picture's height: its top clear, clean and empty, its front panelled, a brass foot rail along its foot; nothing stands on it.",
    "Behind the bar, the back bar: shelves of bottles in clear greens, blues and smoky whites in front of a long mirror, and on the wall at the left a small black chalk slate of tabs with a few rows of chalk marks and no readable writing; the right third of the back bar behind the counter is quiet, room for the barwoman who stands there.",
    "High at the upper left a front window shows the street outside, where a bronze bell hangs as a sign in the rain, lit by the street's rose-magenta neon.",
    "A frosted-glass ceiling lamp at the upper left is the one light source inside, its light a clear warm white and pale cream, never orange or amber, falling along the bar top and the bottles.",
    "The ground colour is the ceiling's and the upper walls' strong jade green, going to a deep plum in the shade; the bar is a deep red-brown mahogany, never orange.",
  ],
};

const LIBRARY = [
  "A wide landscape interior painting for a game screen, wider than tall, at eye height.",
  "Scene: the basement stacks of a city's public library in 1931, at night, with nobody in it.",
  "Rows of grey steel shelving run back into the room, full of tall municipal ledgers bound in faded cloth of dull blue, green and grey; in the middle a long, plain oak reading table with two chairs, under a green-shaded lamp hanging low on its cord, lit: the one light source and the focal point, its light a clear white and pale cream on the table, never orange or amber.",
  "At the right, three returned library books, tied together with a strap, lie on an iron radiator under the pipes; high at the upper left one narrow window at street level shows the night pavement and the feet of the railings.",
  "The ground colour is the plastered walls' strong, clear duck-egg blue, going to a deep teal in the shade; the shelves a cool grey-green.",
];

/**
 * Story v2's five ritual pieces (docs/yard/noir/story-v2/art-list.md A7, 2026-12-07): Act 3 yields them and Augie uses the
 * run's at the mirror; each one object in the props' frame, in Act 3's core, painted ahead of its build.
 */
const PIECES: Readonly<Record<string, string>> = {
  book: "A thick old ledger bound in faded mauve cloth with worn brass corners, closed, a frayed green ribbon marker hanging from it, its spine and cover plain with no lettering.",
  bell: "A small brass hand bell with a turned black wooden handle, its brass bright on the lit side, standing upright.",
  candle: "A short candle of black wax in a plain pewter holder with a ring handle, lit, its flame a small flat shape of white and pale lemon yellow, never orange or amber.",
  chant: "A folded sheet of old hymn paper tied with a pale thread, half open, its printed lines and notes suggested as soft grey bars with no letters or signs.",
  chalk: "A stub of yellow chalk lying on a scrap of grey paper on which a door is chalked in simple yellow lines: a plain rectangle with a small stick figure inside it.",
  // Words-art (2026-12-09; BUILD-WORDS §4 Act 3): the finds a receipt and the kit show that have no piece yet.
  // Words-art try 1 (2026-12-09): the flame came with a soft glow round it, a quarter of the canvas half-clear haze.
  taper: "A long thin lamplighter's taper of pale wax in a short brass holder on a wooden pole's tip, lit, its small flame a flat, hard-edged shape of white and pale lemon yellow with no glow, no halo and no light round it, never orange or amber.",
  tallow: "A short, thick, lumpy candle of pale yellowish tallow, unlit, its wick black, standing in a chipped white enamel saucer.",
  trolley_bell: "A round brass trolley car bell, a shallow dome with a small striker arm on its side, mounted on a short iron bracket.",
  tuesday_chalk: "A stub of yellow chalk tied in a twist of old newspaper with string, the newspaper's print soft grey bars with no letters.",
  // The book's find in the Reading Room (act3.read.md): page one, five small drawings in a row and no words.
  page_one: "One old ledger page of yellowed paper lying flat, its only marks five small ink drawings in a row across it: an open book, a hand bell, a candle, a singing mouth and a plain door; no letters, words, numbers or other marks.",
};

// ---------------------------------------------------------------------------
// The pictures.

const flatMap: HubLayout = { kind: "flat", size: MAP_SIZE };

export const HUB: Readonly<Record<string, HubPicture>> = {
  "map/harrow": {
    kind: "map",
    act: 1,
    canvas: "landscape",
    transparent: false,
    lines: [GUIDE_REFERENCE("reference image"), ...MAP_SUBJECT],
    closing: { own: MAP_CLOSING },
    last: "noText",
    refs: ["parts/map.harrow.guide.png"],
    out: "parts/map.harrow.whole.png",
    final: flatMap,
    asks: "map/harrow, 3200 x 2000: a 1931 pictorial city map of Harrow from over the lake at dusk, each district its own colour family, no lettering",
  },
  ...Object.fromEntries(
    ([1, 2, 3] as const).map((act) => [
      `map/lights.${act}`,
      {
        kind: "map",
        act: 1,
        canvas: "landscape",
        transparent: false,
        lines: [NIGHT_REFERENCE, `At night ${ACT_LIGHTS[act]}`],
        closing: { own: MAP_CLOSING },
        last: "noText",
        refs: ["parts/map.harrow.whole.png"],
        out: `parts/map.night.${act}.png`,
        final: { kind: "whole", size: MAP_SIZE },
        asks: `map/lights.${act}, 3200 x 2000, transparent: only the lights of the same map, Act ${act}'s (§3.2)`,
      } satisfies HubPicture,
    ]),
  ),
  "office/base": {
    kind: "office",
    act: 1,
    canvas: "landscape",
    transparent: false,
    lines: [OFFICE_REFERENCE, ...OFFICE_SUBJECT],
    closing: { own: ROOM_CLOSING },
    last: "noText",
    refs: ["parts/office.base.guide.png", "parts/map.harrow.whole.png"],
    out: "parts/office.base.whole.png",
    final: { kind: "whole", size: OFFICE_SIZE },
    asks: "office/base, 2880 x 1800: door, wall map, calendar, window, cot, desk with lamp, cards, notebook, case file, telephone; the window glass left empty for the window pictures",
  },
  "office/window.1": {
    kind: "office",
    act: 1,
    canvas: "portrait",
    transparent: false,
    lines: WINDOW("dusk over a tenement street in 1931: across the narrow street, the roofs and chimneys of brick tenements against a clear pale green dusk sky, thin coal smoke rising from two chimneys; close outside at the right, a cobbler's iron hanging sign shaped like a big boot on an iron bracket. Dry. The light is the last clear dusk light from the upper left, pale and cool. The ground is the pale green sky; the tenements a deep dried-blood red and coal blue in the shade."),
    closing: { own: ROOM_CLOSING },
    last: "noText",
    final: { kind: "fit", size: [662, 900] },
    asks: "office/window.1: Act 1 dusk over the Flats' roofs and chimneys with the shoe repair's iron boot sign hanging outside, dry",
  },
  "office/window.2": {
    kind: "office",
    act: 2,
    canvas: "portrait",
    transparent: false,
    lines: WINDOW("a tenement street at night in 1931, in the rain: thin slanted streaks of rain run down the glass, and across the wet street a long black sedan is parked at the kerb under the dark tenements, its two small parking lights lit a pale cream; its windows are dark and nobody is seen in it. A street lamp out of sight at the upper left throws a clear cream light on the wet street and the sedan's roof. The ground is the night, a deep Prussian blue, the wet street catching long soft streaks of the light."),
    closing: { own: ROOM_CLOSING },
    last: "noText",
    final: { kind: "fit", size: [662, 900] },
    asks: "office/window.2: Act 2 night, rain streaking the glass, a black sedan across the wet street with its parking lights on",
  },
  "office/window.3": {
    kind: "office",
    act: 3,
    canvas: "portrait",
    transparent: false,
    lines: WINDOW("a tenement street at night in 1931, dry: right outside the window, a gas lamp on a tall black iron post, its glass lantern lit a pale cream, the one light, new and out of place on the poor street; behind it the dark brick tenements across the street and a deep, clear night sky. The ground is the night sky, a deep bruised plum, never black."),
    closing: { own: ROOM_CLOSING },
    last: "noText",
    final: { kind: "fit", size: [662, 900] },
    asks: "office/window.3: Act 3 night, dry, a lit gas lamp on an iron post right outside where none stood before",
  },
  // Words-art (2026-12-09; BUILD-WORDS §4 The seams, W4): Act 3 day 5, the League's lamps lit the length of Cable Street.
  "office/window.3.lamps": {
    kind: "office",
    act: 3,
    canvas: "portrait",
    transparent: false,
    lines: WINDOW("a tenement street at night in 1931, dry: right outside the window a gas lamp on a tall black iron post, its glass lantern lit a pale cream, and beyond it a long row of the same new gas lamps lit one after another all the way down the street into the distance, every one burning, on a poor street that never had lamps; the dark brick tenements across the street and a deep, clear night sky. The light is the lamps' pale cream, never orange or amber. The ground is the night sky, a deep bruised plum, never black."),
    closing: { own: ROOM_CLOSING },
    last: "noText",
    final: { kind: "fit", size: [662, 900] },
    asks: "office/window.3.lamps: Act 3 day 5, Cable Street's lamps lit the length of the street",
  },
  ...Object.fromEntries(
    Object.entries(PROPS).map(([id, subject]) => [
      `office/prop/${id}`,
      {
        kind: "office",
        act: 1,
        canvas: "square",
        transparent: true,
        lines: [PROP_FRAME, `Object: ${subject}`],
        closing: { layer: "icon" },
        last: "object",
        final: { kind: "crop", max: 512 },
        asks: id === "blotter" ? "Ida's carbon on the blotter in Acts 1 and 2 (story v3), a prop because office/base serves every act and Act 3's blotter is bare" : `office/prop/${id}: an arrival prop (§10.1)`,
      } satisfies HubPicture,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(PIECES).map(([id, subject]) => [
      `piece/${id}`,
      {
        kind: "piece",
        act: 3,
        canvas: "square",
        transparent: true,
        lines: [PROP_FRAME, `Object: ${subject}`],
        closing: { layer: "icon" },
        last: "object",
        final: { kind: "crop", max: 512 },
        asks: `piece/${id}: a ritual piece (story v2 art-list.md A7)`,
      } satisfies HubPicture,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(GLASS).map(([id, g]) => [
      `office/glass/${id}`,
      {
        kind: "office",
        act: 1,
        canvas: "portrait",
        transparent: true,
        lines: [...(g.ref === undefined ? [] : [GLASS_REF]), GLASS_FRAME, g.who, "The figure faces straight out toward the viewer, still, waiting at the door."],
        closing: { layer: "figure" },
        last: "sprite",
        ...(g.ref === undefined ? {} : { refs: [g.ref] }),
        out: `parts/office.glass.${id}.png`,
        final: { kind: "whole", size: [0, 0] },
        asks: `office/glass/${id}: a figure's silhouette blurred behind the door's frosted glass`,
      } satisfies HubPicture,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(INTRO_SCENES).map(([id, p]) => [
      `panel/intro/${id}`,
      {
        kind: "panel",
        act: 1,
        canvas: "landscape",
        transparent: false,
        lines: [...introReference(p), PANEL_FRAME, p.scene],
        closing: { layer: "card" },
        last: "noText",
        ...(p.refs === undefined && p.repaint === undefined ? {} : { refs: [...(p.refs ?? []), ...(p.repaint === undefined ? [] : [p.repaint.from])] }),
        final: { kind: "flat", size: PLATE },
        asks: `panel/intro/${id}, 1672 x 941 (§10.1, §12.2)`,
      } satisfies HubPicture,
    ]),
  ),
  "shop/pawnshop": {
    kind: "shop",
    act: 1,
    canvas: "landscape",
    transparent: false,
    lines: SHOPS["pawnshop"]!,
    closing: { own: ROOM_CLOSING },
    last: "noText",
    final: { kind: "flat", size: PLATE },
    asks: "shop/pawnshop: Sorkin's long glass counter across the bottom third painted empty, shelves of pawned clocks, a cornet and wedding bands, a ticket spike, three brass balls; Sorkin drawn separately",
  },
  "shop/gilded_bell": {
    kind: "shop",
    act: 2,
    canvas: "landscape",
    transparent: false,
    lines: ["The reference image is an earlier painting of the main room of this same speakeasy; it is not this picture's layout. Paint the same place's bar, in the same colours, paint and light. This is a new painting, not an edit of the reference.", ...SHOPS["gilded_bell"]!],
    closing: { own: ROOM_CLOSING },
    last: "noText",
    refs: ["bg.case.last_call_at_the_gilded_bell.png"],
    final: { kind: "flat", size: PLATE },
    asks: "shop/gilded_bell: Rosa's mahogany bar across the bottom third painted empty, back-bar bottles, a chalk slate of tabs, the bronze bell sign through the window",
  },
  "dayoff/library": {
    kind: "dayoff",
    act: 2,
    canvas: "landscape",
    transparent: false,
    lines: LIBRARY,
    closing: { own: ROOM_CLOSING },
    last: "noText",
    final: { kind: "flat", size: PLATE },
    asks: "dayoff/library: the Public Library's basement stacks, ledgers on steel shelves, a reading table under a green lamp, three returned books in a strap on a radiator, one high window",
  },
};

/** The composites' parts: four tiles each for the map and the office, painted from their whole's enlarged parts. */
export const HUB_PARTS: Readonly<Record<string, HubPart>> = Object.fromEntries(
  (
    [
      ["map/harrow", "map.harrow", "pictorial city map", MAP_CLOSING, ["Paint it as the same pictorial city map: a bird's-eye view of a 1931 port city in pulp-cover oil paint, each district its own colour family. No lamp or window is lit."]],
      ["office/base", "office.base", "room", ROOM_CLOSING, ["Paint it as the same room: a 1931 detective's one-room office at dusk, with nobody in it. Any window pane in it stays a perfectly flat solid magenta (#FF00FF), one uniform colour with nothing seen through it."]],
    ] as const
  ).flatMap(([of, stem, what, closing, after]) =>
    TILES.map((_, i): [string, HubPart] => [
      `${of}#tile.${i + 1}`,
      { of, act: 1, canvas: "landscape", transparent: false, lines: [TILE_REFERENCE(what), ...after], closing: { own: closing }, last: "noText", refs: [`parts/${stem}.tileref.${i + 1}.png`], out: `parts/${stem}.tile.${i + 1}.png` },
    ]),
  ),
);

/** The design's layout (hub.design.json, hotspots.json at af5f415f): what the guides are drawn from and the screens' first spots. */
export type HubDesign = {
  readonly "map/harrow": {
    readonly districts: Readonly<Record<string, { readonly poly: readonly (readonly [number, number])[] }>>;
    readonly partial: Readonly<Record<string, readonly (readonly [number, number])[]>>;
    readonly buildings: Readonly<Record<string, { readonly poly: readonly (readonly [number, number])[] }>>;
    readonly landmarks: Readonly<Record<string, { readonly at: readonly [number, number]; readonly line?: readonly (readonly [number, number])[] }>>;
    readonly safe: Readonly<Record<string, readonly (readonly [number, number])[]>>;
  };
  readonly "office/base": { readonly hotspots: Readonly<Record<string, readonly (readonly [number, number])[]>> };
  readonly "where/act1": Readonly<Record<string, { readonly district: string; readonly spot: readonly [number, number] }>>;
  readonly "district/stations": { readonly x: readonly number[]; readonly feet: number; readonly figureHeight: number; readonly vignette: readonly number[] };
};

/** The keys hub.py composes from parts (its raw image is made, not painted in one call). */
export const COMPOSED: readonly string[] = ["map/harrow", "map/lights.1", "map/lights.2", "map/lights.3", "office/base", ...Object.keys(GLASS).map((id) => `office/glass/${id}`)];

/** The file a hub key is finished under: its key with dots for slashes (`map/lights.1` -> `map.lights.1`). */
export const hubFile = (key: string): string => key.replace(/\//g, ".");

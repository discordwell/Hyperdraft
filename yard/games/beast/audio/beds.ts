// Beast's beds (DESIGN 7.6; L47: music is CC0; LN202: every page has an ambient soundtrack under it): one for his cell,
// one for each floor, whose light the story changes act by act (story 5.2), one for the bosses, one for the last fight at
// the front gate, and one for the ending at first light. Each is a track whose own page states CC0 and nothing else; its
// file is pinned by sha256 on its first verified download, and the build refuses a page or a file that no longer agrees.
//
// The beds are the place (LN12 (4): horror is the place, comedy is how he sees it), but for two: his cell, where he is
// at home, and the Offices, whose own sound is the lift's. Nothing here is the real man's (LN12 (1); research belongs
// format-3): no voice, no channel music.
//
// This file is data only: the client reads it for the credits and the beds by page (cues.ts), so it imports nothing,
// not even a type, from the Node tools. A `BeastBed` is the report's `Bed` (tools/audio/report.ts) and its page and cut
// are music.ts's `Source` and `Cut`; table.ts holds each to the build's `PinnedBed`, so the typecheck
// holds the shapes together.

/** Where each bed plays (cues.ts `bedFor`). */
export type BedId = "cell" | "deep-cells" | "offices" | "yard" | "boss" | "gate" | "ending";

/** A bed as beast pins it: the report's facts, the page and file it comes from, how it is cut, and where it plays. */
export type BeastBed = {
  readonly id: BedId;
  /** The built files' name: `<file>.webm`, `<file>.m4a`. It says how the bed is made, so a machine that has it as it was makes it anew by itself, and one that has it does nothing. */
  readonly file: string;
  readonly title: string;
  readonly author: string;
  /** The licence its own page states. */
  readonly licence: string;
  /** That page. */
  readonly evidence: string;
  /** The file downloaded. */
  readonly source: string;
  /** sha256 of the downloaded file, pinned on its first verified download. */
  readonly sha256: string;
  readonly bus: "music";
  /** The built file's length, seconds. */
  readonly seconds: number;
  /** The OpenGameArt page and the exact file link it lists. */
  readonly page: { readonly site: "oga"; readonly page: string; readonly file: string };
  /** Its leading and trailing silence cut; a fight's is evened too (`EVEN`). */
  readonly cut: { readonly kind: "track"; readonly even?: number };
  readonly channels: 2;
  /** Where it plays and why it was chosen, in a line. */
  readonly plays: string;
};

const oga = (slug: string, file: string): BeastBed["page"] => ({ site: "oga", page: `https://opengameart.org/content/${slug}`, file: `https://opengameart.org/sites/default/files/${file}` });

/**
 * How far a swell of a fight's bed may stand over the rest of it, dB: under his blows and theirs, never over them. Act 1's
 * rose 11 over, right on a guard's hit, and lay under hearing for half its length (2026-12-23). The files are named by it.
 */
const EVEN = 4;
const HOME: ReadonlySet<BedId> = new Set(["cell", "ending"]);

function bed(id: BedId, slug: string, file: string, facts: { readonly title: string; readonly author: string; readonly sha256: string; readonly seconds: number }, plays: string): BeastBed {
  const page = oga(slug, file);
  const even = HOME.has(id) ? null : EVEN;
  return { id, file: even === null ? id : `${id}-even${even}`, ...facts, licence: "CC0", evidence: page.page, source: page.file, bus: "music", page, cut: even === null ? { kind: "track" } : { kind: "track", even }, channels: 2, plays };
}

export const BEDS: readonly BeastBed[] = [
  bed("cell", "the-fridge-is-hungry", "the_fridge_is_hungry.ogg", { title: "The Fridge is Hungry", author: "congusbongus", sha256: "2b4dd14d42931ef71792a5b9b3794c5329a54d481b99a89d39f1052230a9ba55", seconds: 189.155021 },
    "The title, a new run and a rest: his cell on day ninety-nine, where he is at home. A comic tune for a quirky character, and its title is a thing he would cage."),
  bed("deep-cells", "horror-atmosphere", "Juhani%20Junkala%20-%20Post%20Apocalyptic%20Wastelands%20%5BLoop%20Ready%5D.ogg", { title: "Horror Atmosphere", author: "SubspaceAudio", sha256: "4145080f1a0ba45c3d1b6988c1d26ec3529ee8d8196eb3fa0045b49c86dd20ad", seconds: 323.830167 },
    "Act 1, the Deep Cells: no melody, only the air and the noises of a dark floor, for tiled halls lit by strips that stutter."),
  bed("offices", "which-brand-of-mustard-shall-i-buy", "which_brand_of_mustard_shall_i_buy.ogg", { title: "Which Brand Of Mustard Shall I Buy", author: "congusbongus", sha256: "bed3897bd8637bccf69a94f851b9e1dfa2b08be35abe86481b09a7c66cfeb41a", seconds: 129.889938 },
    "Act 2, the Offices: lift music, a bossa nova under every strip light on full, played on while the burn team works. The one floor whose horror is its calm."),
  bed("yard", "unsolved-investigation", "Unsolved-Investigation-isaiah658_0.ogg", { title: "Unsolved Investigation", author: "isaiah658", sha256: "2877e423ff90cb99b3082840e66cf79d69a809708466c6f27c750c0e1ce2a912", seconds: 48 },
    "Act 3, the Yard: a dark, slow film score for the front gate at night, rain falling through the floodlights."),
  bed("boss", "ring-master", "ring%20master%20black%20build%20III.mp3", { title: "ring master", author: "Bobjt", sha256: "9e139eaa18dcf503117a3a077dcdabe6cde33bde67aa78fb0926af57606f6550", seconds: 70.577313 },
    "The Counting Man and the Director: a haunted circus's fight, the one bed that is comedy and horror at once, for the fights his video is made for."),
  bed("gate", "menacing-otherworld", "ruskerdax_-_menacing_otherworld.mp3", { title: "Menacing Otherworld", author: "Ruskerdax", sha256: "106cc25da6e28378a08cea346483a704e7dc7f8e9e5d77093ead6e515de3a2ef", seconds: 242.6205 },
    "The last fight, SCP-3125 at the front gate: industrial and with no tune to remember, for the one thing nobody is left remembering."),
  bed("ending", "end-of-the-trip", "Komiku%20-%20Tale%20on%20the%20Late%20-%2016%20End%20of%20the%20trip_0.mp3", { title: "End of the trip", author: "Loyalty Freak Music", sha256: "7829576f903c6fd286c70a4deeca4e8f7bfe7b1a0566302e6efc88a0c82131d6", seconds: 189.206229 },
    "The ending, won or lost: an album's closing theme, gentle, for first light at the gate."),
];

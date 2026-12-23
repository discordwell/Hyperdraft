// Delve's beds (DESIGN 7.6; L47: music is CC0): a music bed for each place where the story changes its light, one for
// the bosses, one for home and one for the ending. Each is a track whose own page states CC0 and nothing else; its file
// is pinned by sha256 on its first verified download, and the build refuses a page or a file that no longer agrees.
//
// Nothing here is the founder game's music (LN7, LN48; research.md 'Belongs to one game': its composers' music): no
// track by them, and the sparse ambient piano its music is known for is left out on purpose. The world's music is a
// harp, a windy night, a cave pool, old stone and a chase, all by other hands.
//
// This file is data only: the client reads it for the credits and the beds by page (cues.ts), so it imports nothing,
// not even a type, from the Node tools. A `DelveBed` is the report's `Bed` (tools/audio/report.ts) and its page and cut
// are music.ts's `Source` and `Cut`; table.ts holds each to the build's `PinnedBed`, so the typecheck
// holds the shapes together.

/** Where each bed plays (cues.ts `bedFor`). */
export type BedId = "home" | "meadow" | "stair" | "old-country" | "boss" | "ending";

/** A bed as delve pins it: the report's facts, the page and file it comes from, how it is cut, and where it plays. */
export type DelveBed = {
  readonly id: BedId;
  /** The built files' name: `<file>.webm`, `<file>.m4a`. */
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
  /** Played as published, its leading and trailing silence cut; or a loop of `seconds` whose end lies under its beginning for `xfade`. */
  readonly cut: { readonly kind: "track" } | { readonly kind: "loop"; readonly seconds: number; readonly xfade: number };
  readonly channels: 2;
  /** Where it plays and why it was chosen, in a line. */
  readonly plays: string;
};

const oga = (slug: string, file: string): DelveBed["page"] => ({ site: "oga", page: `https://opengameart.org/content/${slug}`, file: `https://opengameart.org/sites/default/files/${file}` });

function bed(id: BedId, slug: string, file: string, facts: { readonly title: string; readonly author: string; readonly sha256: string; readonly seconds: number }, plays: string, xfade = 0): DelveBed {
  const page = oga(slug, file);
  const cut: DelveBed["cut"] = xfade === 0 ? { kind: "track" } : { kind: "loop", seconds: facts.seconds, xfade };
  return { id, file: id, ...facts, licence: "CC0", evidence: page.page, source: page.file, bus: "music", page, cut, channels: 2, plays };
}

/**
 * How long the end of a track that fades out lies under its beginning, seconds (2026-12-23, as asked: "The end lies under
 * the beginning, 6 s"). At the turn the meadow's music fell 49 dB under its own middle level, the stair's 38 and the
 * ending's 15, in a fight too. Each loop leaves out the track's quiet first bars and its fade. Its length is the one, to 10 ms,
 * whose end sounds most like its beginning. Two were published as loops and turn with no fall, and the harp's phrases end
 * as low as its last one does: those three play as they are.
 */
const UNDER = 6;

export const BEDS: readonly DelveBed[] = [
  bed("home", "meadow-thoughts", "Meadow%20Thoughts.ogg", { title: "Meadow Thoughts", author: "Écrivain", sha256: "9c55cfadb5acca6ef9ca81bf89d343b13f2b09984d45ae520cf877f1f9ad4404", seconds: 149.359 },
    "The title, a new run, a rest at home and a stall: a solo harp, a folk tale's first line, quiet before the first night."),
  bed("meadow", "fantasy-rising-moon", "Rising_Moon_0.mp3", { title: "Fantasy: Rising Moon", author: "RandomMind", sha256: "0e56e864d19ea50cf78851baa2edbeab319fc75527140c7be7ade6ecb4c8f4d2", seconds: 173.72 },
    "Act 1, the Long Meadow: written for a windy night, slow and steady, the valley held by lamplight against what comes up.", UNDER),
  bed("stair", "the-seeing-pool", "the_seeing_pool_no_sfx.wav", { title: "The Seeing Pool", author: "Umplix", sha256: "eb2adfc1b9cc88f13a9fd5f98f9a2c953d1f575170324b2293badb461ef479a4", seconds: 55.03 },
    "Act 2, the King's Stair: an ambient piece for caves and underground pools, the sparsest of the six, for a cave too big for the light.", UNDER),
  bed("old-country", "osiris-monolith", "6-osiris_cave_preview_320kbps_loop.ogg", { title: "Osiris Monolith", author: "Bobjt", sha256: "3d4a749e1b6d7b6333ebda31cb93ad4723dd4d80449e38947fa6ff67498be775", seconds: 52.784833 },
    "Act 3, the Old Country: a cave loop of an old people's stonework, with a slow pulse, for a country under a sky of stone."),
  bed("boss", "determined-pursuit-epic-orchestra-loop", "determined_pursuit_loop.wav", { title: "Determined Pursuit (epic orchestra loop)", author: "Emma_MA", sha256: "e4f3be098b50213b56a60aefe60fffae79cd9f7c9008088f93c187ef1bbc856b", seconds: 107.999083 },
    "Every boss (the Great Tor, the Mason, the King): strings, horns and drums, the one fast bed, so a boss's fight is heard as one."),
  bed("ending", "the-underground-has-been-sealed", "the_underground_has_been_sealed_2.ogg", { title: "The underground has been sealed", author: "Fupi", sha256: "3e5881a2f482ce20959664f6760adf17d54cc164f7dd1cb26757b7e4612b38fe", seconds: 48.34 },
    "The ending, won or lost: bittersweet, and its title is the ending itself, the King's door shut with the keystone.", UNDER),
];

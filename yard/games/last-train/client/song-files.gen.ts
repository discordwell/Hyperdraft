// Written by audio/songs.ts: the songs' files. Each is imported by its name, so that a build without it fails: the site's was made once with none of them, and the page went on without a word (2027-01-02). Not by hand.

import the_line_webm from "../audio/songs/the-line.webm?url";
import the_line_m4a from "../audio/songs/the-line.m4a?url";
import a_fight_webm from "../audio/songs/a-fight.webm?url";
import a_fight_m4a from "../audio/songs/a-fight.m4a?url";
import another_fight_webm from "../audio/songs/another-fight.webm?url";
import another_fight_m4a from "../audio/songs/another-fight.m4a?url";
import the_devil_webm from "../audio/songs/the-devil.webm?url";
import the_devil_m4a from "../audio/songs/the-devil.m4a?url";
import type { SongFiles } from "../../../packages/shell/src/audio/songs.ts";
import type { SONGS } from "./songs.gen.ts";

export const FILES: Readonly<Record<keyof typeof SONGS, SongFiles>> = {
  "the-line": { webm: the_line_webm, m4a: the_line_m4a },
  "a-fight": { webm: a_fight_webm, m4a: a_fight_m4a },
  "another-fight": { webm: another_fight_webm, m4a: another_fight_m4a },
  "the-devil": { webm: the_devil_webm, m4a: the_devil_m4a },
};

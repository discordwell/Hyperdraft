// Written by audio/songs.ts: the songs' files. Each is imported by its name, so that a build without it fails: the site's was made once with none of them, and the page went on without a word (2027-01-02). Not by hand.

import a_small_town_webm from "../audio/songs/a-small-town.webm?url";
import a_small_town_m4a from "../audio/songs/a-small-town.m4a?url";
import the_city_webm from "../audio/songs/the-city.webm?url";
import the_city_m4a from "../audio/songs/the-city.m4a?url";
import the_big_city_webm from "../audio/songs/the-big-city.webm?url";
import the_big_city_m4a from "../audio/songs/the-big-city.m4a?url";
import the_campus_webm from "../audio/songs/the-campus.webm?url";
import the_campus_m4a from "../audio/songs/the-campus.m4a?url";
import the_boss_webm from "../audio/songs/the-boss.webm?url";
import the_boss_m4a from "../audio/songs/the-boss.m4a?url";
import type { SongFiles } from "../../../packages/shell/src/audio/songs.ts";
import type { SONGS } from "./songs.gen.ts";

export const FILES: Readonly<Record<keyof typeof SONGS, SongFiles>> = {
  "a-small-town": { webm: a_small_town_webm, m4a: a_small_town_m4a },
  "the-city": { webm: the_city_webm, m4a: the_city_m4a },
  "the-big-city": { webm: the_big_city_webm, m4a: the_big_city_m4a },
  "the-campus": { webm: the_campus_webm, m4a: the_campus_m4a },
  "the-boss": { webm: the_boss_webm, m4a: the_boss_m4a },
};

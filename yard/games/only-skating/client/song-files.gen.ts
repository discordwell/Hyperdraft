// Written by audio/songs.ts: the songs' files. Each is imported by its name, so that a build without it fails: the site's was made once with none of them, and the page went on without a word (2027-01-02). Not by hand.

import title_1_webm from "../audio/songs/title-1.webm?url";
import title_1_m4a from "../audio/songs/title-1.m4a?url";
import title_2_webm from "../audio/songs/title-2.webm?url";
import title_2_m4a from "../audio/songs/title-2.m4a?url";
import city_1_webm from "../audio/songs/city-1.webm?url";
import city_1_m4a from "../audio/songs/city-1.m4a?url";
import city_2_webm from "../audio/songs/city-2.webm?url";
import city_2_m4a from "../audio/songs/city-2.m4a?url";
import city_3_webm from "../audio/songs/city-3.webm?url";
import city_3_m4a from "../audio/songs/city-3.m4a?url";
import battlefield_1_webm from "../audio/songs/battlefield-1.webm?url";
import battlefield_1_m4a from "../audio/songs/battlefield-1.m4a?url";
import battlefield_2_webm from "../audio/songs/battlefield-2.webm?url";
import battlefield_2_m4a from "../audio/songs/battlefield-2.m4a?url";
import battlefield_3_webm from "../audio/songs/battlefield-3.webm?url";
import battlefield_3_m4a from "../audio/songs/battlefield-3.m4a?url";
import museum_1_webm from "../audio/songs/museum-1.webm?url";
import museum_1_m4a from "../audio/songs/museum-1.m4a?url";
import museum_2_webm from "../audio/songs/museum-2.webm?url";
import museum_2_m4a from "../audio/songs/museum-2.m4a?url";
import museum_3_webm from "../audio/songs/museum-3.webm?url";
import museum_3_m4a from "../audio/songs/museum-3.m4a?url";
import park_1_webm from "../audio/songs/park-1.webm?url";
import park_1_m4a from "../audio/songs/park-1.m4a?url";
import park_2_webm from "../audio/songs/park-2.webm?url";
import park_2_m4a from "../audio/songs/park-2.m4a?url";
import park_3_webm from "../audio/songs/park-3.webm?url";
import park_3_m4a from "../audio/songs/park-3.m4a?url";
import rest_1_webm from "../audio/songs/rest-1.webm?url";
import rest_1_m4a from "../audio/songs/rest-1.m4a?url";
import boss_1_webm from "../audio/songs/boss-1.webm?url";
import boss_1_m4a from "../audio/songs/boss-1.m4a?url";
import type { SongFiles } from "../../../packages/shell/src/audio/songs.ts";
import type { SONGS } from "./songs.gen.ts";

export const FILES: Readonly<Record<keyof typeof SONGS, SongFiles>> = {
  "title-1": { webm: title_1_webm, m4a: title_1_m4a },
  "title-2": { webm: title_2_webm, m4a: title_2_m4a },
  "city-1": { webm: city_1_webm, m4a: city_1_m4a },
  "city-2": { webm: city_2_webm, m4a: city_2_m4a },
  "city-3": { webm: city_3_webm, m4a: city_3_m4a },
  "battlefield-1": { webm: battlefield_1_webm, m4a: battlefield_1_m4a },
  "battlefield-2": { webm: battlefield_2_webm, m4a: battlefield_2_m4a },
  "battlefield-3": { webm: battlefield_3_webm, m4a: battlefield_3_m4a },
  "museum-1": { webm: museum_1_webm, m4a: museum_1_m4a },
  "museum-2": { webm: museum_2_webm, m4a: museum_2_m4a },
  "museum-3": { webm: museum_3_webm, m4a: museum_3_m4a },
  "park-1": { webm: park_1_webm, m4a: park_1_m4a },
  "park-2": { webm: park_2_webm, m4a: park_2_m4a },
  "park-3": { webm: park_3_webm, m4a: park_3_m4a },
  "rest-1": { webm: rest_1_webm, m4a: rest_1_m4a },
  "boss-1": { webm: boss_1_webm, m4a: boss_1_m4a },
};

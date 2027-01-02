// Which song is heard where. The owner, 2027-01-02: "kindly add some themed game music to only skating!", "instrumental works best for
// videogame music", "upbeat skate punk is fine!", "like 2 upbeat 1 grimdark per biome", "the more music the better".
//
// An act has its songs, and they go on under its map, its rooms and its fights: each whole, and then another of them. The upbeat ones come by
// chance, so that every run has them otherwise. The grim one comes as the first fight opens that is a hard one or far on in the act,
// and by turns with the others from there. None comes twice in a row while there is another, and one alone goes round.
//
// A further song is its name here and its wav made ready (audio/songs.ts).

import type { PageKind } from "../../../packages/shell/src/game.ts";

/** An act's songs by the name of their files. One whose files are not there yet is passed over. */
type Songs = { readonly up: readonly string[]; readonly grim: readonly string[] };
const ACTS: readonly Songs[] = [
  { up: ["city-1", "city-2"], grim: ["city-3"] },
  { up: ["battlefield-1", "battlefield-2"], grim: ["battlefield-3"] },
  { up: ["museum-1", "museum-2"], grim: ["museum-3"] },
  // The last park.
  { up: ["park-1", "park-2"], grim: ["park-3"] },
];
const TITLE = ["title-1", "title-2"] as const, REST = ["rest-1"] as const, BOSS = ["boss-1"] as const;
/** Every name there is. */
export const ALL: readonly string[] = [...TITLE, ...ACTS.flatMap((a) => [...a.up, ...a.grim]), ...REST, ...BOSS];

/** Where the page stands. `stop`: the stop of the map she is at; `hard`: her fight there is a hard one, or the act is far on; `boss`: a boss's fight, and his gate before it; `nears`: what has a song of its own and is the next she may come to. */
export type Stands = { readonly page: PageKind; readonly act: number | null; readonly stop: string | null; readonly hard: boolean; readonly boss: boolean; readonly nears: "rest" | "boss" | "act" | null };

/** Whose songs are heard: the title's, those of an act, of a Rest, or of a boss. Each is one of the page's beds. */
export type Whose = "title" | "act1" | "act2" | "act3" | "act4" | "rest" | "boss";
export const WHOSE: readonly Whose[] = ["title", "act1", "act2", "act3", "act4", "rest", "boss"];

/** Who says which song comes. `here`: whether its files are there; `chance`: 0 to 1. */
export function lists(o: { readonly here: (song: string) => boolean; readonly chance: () => number }) {
  const some = (songs: readonly string[]): readonly string[] => songs.filter(o.here);
  const songs = (whose: Whose): Songs => {
    const all = whose === "title" ? { up: TITLE, grim: [] } : whose === "rest" ? { up: REST, grim: [] } : whose === "boss" ? { up: BOSS, grim: [] } : ACTS[Number(whose.slice(3)) - 1]!;
    return { up: some(all.up), grim: some(all.grim) };
  };
  const has = (whose: Whose): boolean => { const { up, grim } = songs(whose); return up.length + grim.length > 0; };
  /** An act none of whose songs is there has those of the one before it. */
  const ofAct = (act: number): Whose | null => WHOSE.slice(1, 1 + Math.max(1, Math.min(act, ACTS.length))).findLast(has) ?? null;
  /** The one heard last of each, and the one that comes after it. */
  const was = new Map<Whose, string>(), then = new Map<Whose, string | null>();
  let stop: string | null = null, act: number | null = null, far = false, turns: (() => void) | null = null;
  const one = (from: readonly string[], not: string | undefined): string | null => {
    const others = from.filter((x) => x !== not), all = others.length > 0 ? others : from;
    return all[Math.min(all.length - 1, Math.floor(o.chance() * all.length))] ?? null;
  };
  const after = (whose: Whose, before: string | undefined): string | null => {
    const { up, grim } = songs(whose);
    return far && act !== null && whose === ofAct(act) && grim.length > 0 && !grim.includes(before!) ? one(grim, before) : one(up.length > 0 ? up : grim, before);
  };
  return {
    /** Whose songs a page hears; null where none are there. */
    hears(s: Stands): Whose | null {
      const opens = s.page === "fight" && s.stop !== stop;
      if (s.page === "fight") stop = s.stop;
      if (s.act !== act) [act, far] = [s.act, false];
      const own = s.act === null ? null : ofAct(s.act), whose = s.page === "title" || s.page === "newRun" || s.act === null ? "title" : s.boss && has("boss") ? "boss" : s.page === "rest" && has("rest") ? "rest" : own;
      // As it gets hard the grim one does not wait for the other to be through.
      if (opens && s.hard && !far) {
        far = true;
        if (own !== null) {
          then.delete(own);
          if (whose === own && was.has(own) && !songs(own).grim.includes(was.get(own)!) && songs(own).grim.length > 0) turns?.();
        }
      }
      return whose !== null && has(whose) ? whose : null;
    },
    /** What comes next of somebody's songs, which begins now. */
    begins(whose: Whose): string {
      const song = then.get(whose) ?? after(whose, was.get(whose))!;
      was.set(whose, song);
      then.set(whose, after(whose, song));
      return song;
    },
    /** What comes after the one that is heard of them; null where that is the same. */
    next(whose: Whose): string | null {
      if (!then.has(whose)) then.set(whose, after(whose, was.get(whose)));
      const song = then.get(whose) ?? null;
      return song === was.get(whose) ? null : song;
    },
    /**
     * The one song to have here before it is wanted (the owner, 2027-01-02: "we may also want to load the next song in advance!"): of the
     * place she comes to next, and in a fight, which she is in for a while yet, the next of the same place. Null: nothing else is to come.
     */
    soon(s: Stands): string | null {
      const own = s.act === null ? null : ofAct(s.act), to: Whose | null = s.page === "title" || s.page === "newRun" || s.act === null ? ofAct(1) : s.nears === "act" ? ofAct(s.act + 1) : s.page === "fight" && !s.boss ? null : s.page === "rest" && has("rest") ? own : s.nears !== null && has(s.nears) ? s.nears : null;
      const of = to ?? own;
      if (of === null) return null;
      if (!then.has(of)) then.set(of, after(of, was.get(of)));
      const song = then.get(of) ?? null;
      return to === null && song === was.get(of) ? null : song;
    },
    /** Told when the song that is heard is to make way for the next. */
    onTurn: (told: (() => void) | null): void => void (turns = told),
  };
}

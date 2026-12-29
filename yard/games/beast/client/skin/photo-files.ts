/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The files of the photographs a fight is drawn with (2026-12-27): the Beast's picture, the room's, and those of whoever stands in it. Each
// has a small copy in the page's code (art/film-small.py), which stands there blurred until the large one has come over it (photo.ts).
//
// Regression (the live site on a slow line, 2026-12-27): the first fight stood in a black room for 4.5 s, and the Beast was not in it. All of
// them were asked for at once, with the poses nobody was in yet and the story of a page further on. So he is asked for first and has the line to
// himself; then come the room and who stands there; what they turn into behind them; and the rooms he can go to next as soon as the line is free
// (../next.ts). No three in here: the page asks before the stage's part of the script is here.

import { AGAIN_MS } from "../../../../packages/shell/src/art/again.ts";
import { askFor, hasLanded, inTurn } from "../../../../packages/shell/src/art/coming.ts";
import type { Shots } from "./body/film-figure.ts";
import { FIRST_NAMES } from "./names.ts";

type Urls = Readonly<Record<string, string>>;
const only = <T>(from: Readonly<Record<string, T>>): T | undefined => Object.values(from)[0];

const ROOMS: Urls = import.meta.glob<string>("./rooms/film/*.webp", { query: "?url", import: "default", eager: true });
const SMALL_ROOMS: Urls = import.meta.glob<string>("./rooms/film/small/*.webp", { query: "?inline", import: "default", eager: true });
const PEOPLE: Urls = import.meta.glob<string>("./figures/film/*.webp", { query: "?url", import: "default", eager: true });
const SMALL_PEOPLE: Urls = import.meta.glob<string>("./figures/film/small/*.webp", { query: "?inline", import: "default", eager: true });
/** The Beast as he stands there until his body has come (body/still.ts). */
export const HIM = only(import.meta.glob<string>("./figures/still.webp", { query: "?url", import: "default", eager: true })) ?? null;
const SMALL_HIM = only(import.meta.glob<string>("./figures/small/still.webp", { query: "?inline", import: "default", eager: true })) ?? null;

/** A photograph's address, and that of its small copy, which comes with the page. */
export type Photo = { readonly url: string; readonly small: string | null };
const photoIn = (large: Urls, small: Urls, folder: string, name: string): Photo | null => {
  const url = large[`${folder}/${name}.webp`];
  return url === undefined ? null : { url, small: small[`${folder}/small/${name}.webp`] ?? null };
};
export const himself = (url: string): Photo => ({ url, small: url === HIM ? SMALL_HIM : null });
export const personPhoto = (file: string): Photo | null => photoIn(PEOPLE, SMALL_PEOPLE, "./figures/film", file);
export const roomPhoto = (room: string): Photo | null => photoIn(ROOMS, SMALL_ROOMS, "./rooms/film", room);

const TROPHIES: Urls = import.meta.glob<string>("./trophies/film/*.webp", { query: "?url", import: "default", eager: true });
/** A trophy's photographs by its id: as it stands, and, of one that lives (../trophy-lives.ts), as it is while its rule works; null for one with none. Each is made by art/film-trophy.py. */
export function trophyPhotos(relic: string): { readonly still: string; readonly works: string | null } | null {
  const file = (name: string): string | undefined => TROPHIES[`./trophies/film/${name}.webp`], key = relic.replace(/^beast_/, ""), still = file(key);
  return still === undefined ? null : { still, works: file(`${key}_works`) ?? null };
}

/** The acts' halls, by their backdrops' keys. */
const HALLS: Readonly<Record<string, string>> = { "bg/cells/hall": "hall_1", "bg/offices/filing": "hall_2", "bg/yard/gate": "hall_3" };
/** A place's name among the photographs, by its backdrop's key: a room by its own, a hall by its act's. */
export const placeIn = (backdrop: string): string => HALLS[backdrop] ?? backdrop.replace(/^.*\//, "");
export const isHall = (backdrop: string): boolean => Object.hasOwn(HALLS, backdrop);

/** Who has photographs, by the kind of figure he is, for one of several with his number behind it; where each stands on them is written by ../../art/film-cut.py. */
const ALL = only(import.meta.glob<Readonly<Record<string, Shots>>>("./figures/film/shots.json", { eager: true, import: "default" })) ?? {};
/**
 * Why somebody of the Foundation stands in a room beside one of its things is seen on him (2026-12-27, the owner: "invisible lore",
 * fights that "have a reason behind them", and nothing that says it): there he stands in a photograph of his own, by the fight's name,
 * his figure's, and for one of several his number.
 */
const REASONS = only(import.meta.glob<Readonly<Record<string, Readonly<Record<string, Shots>>>>>("./figures/film/reasons.json", { eager: true, import: "default" })) ?? {};
/** The first few are called otherwise as figures (names.ts), and the photographs have them by their things' names. */
const thingOf = (kind: string): string => Object.entries(FIRST_NAMES).find(([, figure]) => figure === kind)?.[0] ?? kind;
/** His photographs in a fight, by its case, the kind of figure he is and which of several he is (prisoners.ts); null for one who has none. */
export function shotsOf(fight: string, kind: string, who: number): Shots | null {
  const its = thingOf(kind), of = (all: Readonly<Record<string, Shots>> | undefined) => all?.[`${its}-${who + 1}`] ?? all?.[its];
  return of(REASONS[fight.replace(/^beast_/, "")]) ?? of(ALL) ?? null;
}

/** The photographs of those who join it, the first to come first (body/film-figure.ts `Seen.joins`): by its kind and the number each comes as. */
export function joinersOf(kind: string): readonly Shots[] {
  const its: Shots[] = [];
  for (let n = 1, one = ALL[`${thingOf(kind)}+1`]; one !== undefined; one = ALL[`${thingOf(kind)}+${++n}`]) its.push(one);
  return its;
}

/** What a fight is drawn with: `first` before it is seen, `then` as somebody strikes or is frightened. `fight`: its case; `stand`: the figures' art keys, as often as each is there. */
export function photosOf(backdrop: string, fight: string, stand: readonly string[]): { readonly first: readonly string[]; readonly then: readonly string[] } {
  const room = roomPhoto(placeIn(backdrop)), nth = new Map<string, number>();
  const shots = stand.flatMap((art) => {
    const kind = kindOf(art), who = nth.get(kind) ?? 0, his = shotsOf(fight, kind, who);
    nth.set(kind, who + 1);
    return his === null ? [] : [his];
  }), joiners = [...new Set(stand.map(kindOf))].flatMap(joinersOf);
  const files = (of: (s: Shots) => readonly { readonly file: string }[]): string[] => shots.flatMap(of).flatMap(({ file }) => personPhoto(file)?.url ?? []);
  const first = [...new Set([...(room === null ? [] : [room.url]), ...files((s) => [s.stands, ...(s.stands.behind === undefined ? [] : [{ file: s.stands.behind[0] }])])])];
  return { first, then: [...new Set([...files((s) => [s.strikes, s.frightened, ...(s.more ?? []), ...(s.stands.behind === undefined ? [] : [{ file: s.stands.behind[1] }])]), ...joiners.flatMap((s) => [s.stands, s.strikes, s.frightened]).flatMap(({ file }) => personPhoto(file)?.url ?? [])])].filter((url) => !first.includes(url)) };
}
/** The kind of figure an art key stands for, as the photographs name it: `enemy/beast_a3_ruth` is `ruth`. */
const kindOf = (art: string): string => art.split("+")[0]!.replace(/^.*beast_/, "").replace(/^a3_ruth$/, "ruth").replace(/^enemy\/villain$/, "a3_gate_one");
/** Whether a kind of figure stands on the stage in photographs, so that no body is fetched for him. */
export const isPhotographed = (kind: string): boolean => Object.hasOwn(ALL, kind) || Object.hasOwn(ALL, `${kind}-1`);

// ---- on their way ------------------------------------------------------------------------------------------------------

/** How many are kept, those asked for last: a room or two and all who stand in them. */
const KEPT = 40;
/** The longest any other waits for his, ms. */
const HIS_TURN = 4000;
const asked = new Map<string, Promise<HTMLImageElement>>();
const under = new Set<Promise<unknown>>();
const pause = (ms: number): Promise<void> => new Promise((then) => setTimeout(then, ms));

/** Has a photograph come now, before all that is only ahead; once for whoever asks. It is asked for again until it is here. */
export function photo(url: string): Promise<HTMLImageElement> {
  // Where no picture is ever drawn (a test) it never comes.
  if (typeof Image === "undefined") return new Promise(() => {});
  const coming = asked.get(url) ?? bring(url);
  asked.delete(url);
  asked.set(url, coming);
  if (asked.size > KEPT) asked.delete(asked.keys().next().value!);
  return coming;
}
/** Has it come in its turn behind the page. */
export const photoInTurn = (url: string): Promise<HTMLImageElement> => new Promise((done) => void inTurn(url, () => void photo(url).then(done)));

function bring(url: string): Promise<HTMLImageElement> {
  const over = askFor(url, "stage");
  const coming = (async () => {
    if (HIM !== null && url !== HIM) await Promise.race([photo(HIM), pause(HIS_TURN)]);
    for (let tries = 0; ; tries++) {
      const image = await fetched(url);
      if (image !== null) return image;
      await pause(AGAIN_MS[Math.min(tries, AGAIN_MS.length - 1)]!);
    }
  })();
  under.add(coming);
  void coming.then(() => {
    over();
    hasLanded(url);
    under.delete(coming);
  });
  return coming;
}
function fetched(url: string): Promise<HTMLImageElement | null> {
  const image = new Image();
  image.fetchPriority = "high";
  return new Promise((done) => {
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = url;
  });
}

/** Once all that were asked for are here, or after so long: what is no part of a fight's first picture, a body of 700 KB, waits for it. */
export const photosHere = async (longest = 8000): Promise<void> => {
  await Promise.race([Promise.all([...under]), pause(longest)]);
};

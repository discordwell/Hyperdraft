// The page's tables of its pictures, cut in two for the build (carry.ts): what a run's opening can show goes into the
// page's script, so its first scene weighs the same however many paintings come; the rest is a script of its own that
// comes behind it. Which pictures the opening's are is the client's to say (src/shared/assets/next.ts `openingKeys`).
//
//   node scripts/tables.ts < {"hashes": …, "manifest": …} > {"first": …, "rest": …, "opens": …}
//
// `opens` is the pictures of the scene a first run opens on. A process of its own: the client's modules read the lists of bodies as they load.

import { readFileSync } from "node:fs";
import { noir } from "@yard/content-noir";
import { nameOf } from "../src/shared/assets/carried.ts";
import type { ArtStatus } from "../src/shared/assets/catalog.ts";
import type { ArtJson, Tables } from "../src/shared/assets/tables.ts";
import { bodyOutlines, madeBodies } from "./made-bodies.ts";

const { hashes, manifest, real } = JSON.parse(readFileSync(0, "utf8")) as { hashes: Tables["hashes"]; manifest: ArtJson | null; real: ArtStatus["real"] };
Object.assign(globalThis, { __BODIES__: madeBodies(), __OUTLINES__: await bodyOutlines() });
const { KNOWN } = await import("../src/shared/assets/known.ts");
const { catalogRow, initAssets, paintedFile } = await import("../src/shared/assets/resolve.ts");
const { openingCases, openingKeys, sceneKeys } = await import("../src/shared/assets/next.ts");
await initAssets(noir.content, async () => ({ style: "", source: null, real, standins: {} }), async () => manifest);

/** Whose picture a name is: every pose of a figure is his, and a small copy is its painting's. */
const whose = (name: string): string => (/^(?:char|person|bust|card)\./.test(name) ? name.split(".").slice(0, 2).join(".") : name);
const theirs = new Set(
  openingKeys(noir.content).flatMap((k) => (/^(?:bodies|relief)\//.test(k) ? [nameOf(k), k.slice(k.indexOf("/") + 1)] : [paintedFile(k) ?? catalogRow(k)?.file ?? k])).map(whose),
);
const opens = (name: string): boolean => theirs.has(whose(name));
/** What is no painting, body or relief (the sounds, the title's own pictures) is asked for from the first. */
const first = (path: string): boolean => !/^(?:art|bodies|relief)\//.test(path) || opens(nameOf(path));

type Halves<T> = readonly [T, T];
const halves = <T>(of: Readonly<Record<string, T>>, mine: (k: string) => boolean): Halves<Record<string, T>> => {
  const cut = (yes: boolean) => Object.fromEntries(Object.entries(of).filter(([k]) => mine(k) === yes));
  return [cut(true), cut(false)];
};
const lists = (of: Iterable<string>, mine: (k: string) => boolean): Halves<string[]> => [[...of].filter(mine), [...of].filter((k) => !mine(k))];

const [h, tiny, shapes, outlines] = [halves(hashes, first), halves(KNOWN.tiny, opens), halves(KNOWN.shapes, opens), halves(KNOWN.outlines, opens)] as const;
const made = lists(KNOWN.made, opens);
const poses = halves(KNOWN.poses, (id) => opens(`char.${id}`));
const people = lists(KNOWN.people, (id) => opens(`person.${id}`));
const bodies = lists(KNOWN.bodies, opens);
// Whose face there is goes with whoever else of him is here: a face alone would be asked for and not be known.
const faces = lists(KNOWN.faces, (id) => opens(`bust.${id}`));
const art = manifest === null ? null : { characters: halves(manifest.characters, (id) => opens(`char.${id}`)), people: halves(manifest.people, (id) => opens(`person.${id}`)), backgrounds: halves(manifest.backgrounds, (k) => opens(k.replaceAll("/", "."))) };

const half = (i: 0 | 1): Tables => {
  // The city's own measures (the map, the office, the shops) are for after the first fight.
  const { hub, ...more } = manifest ?? ({} as Partial<ArtJson>);
  const own = art === null ? null : { ...(i === 0 ? more : { hub }), characters: art.characters[i], people: art.people[i], backgrounds: art.backgrounds[i] };
  return { hashes: h[i], manifest: own, tiny: tiny[i], shapes: shapes[i], outlines: outlines[i], made: made[i], poses: poses[i], people: people[i], faces: faces[i], bodies: bodies[i], cases: i === 0 ? openingCases(noir.content) : null };
};
process.stdout.write(JSON.stringify({ first: half(0), rest: half(1), opens: sceneKeys(noir.content, noir.content.acts[0].firstRun ?? noir.content.acts[0].coldOpens[0]).opens }));

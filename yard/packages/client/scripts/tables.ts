// The page's tables of its pictures, cut up for the build (carry.ts): what a run's opening can show goes into the
// page's script, so its first scene weighs the same however many paintings come; the rest lies in scripts of its own that
// come behind it. Which pictures the opening's are is the client's to say (src/shared/assets/next.ts `openingKeys`).
//
//   node scripts/tables.ts < {"hashes": …, "manifest": …} > {"first": …, "rest": [ … ], "opens": …}
//
// `opens` is the pictures of the scene a new player opens on: the lesson. A process of its own: the client's modules read the lists of bodies as they load.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { LESSON_CASE, noir } from "@yard/content-noir";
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
/** How many scripts the rest lies in: one for the cards and things, of which little more is known than that they are painted, and the others for figures and places. */
const RESTS = 16;
/** Which of them has what is known of a name: a figure's poses, face, outline and body lie together, and a place's sizes, and stay where they are whatever else is painted. */
function restOf(name: string): number {
  const one = /^(?:char|person|bust)\.([^.]+)/.exec(name)?.[1] ?? (name.startsWith("bg.") ? name.replace(/\.small$/, "") : null);
  return one === null ? 0 : 1 + (createHash("sha256").update(one).digest().readUInt16BE() % (RESTS - 1));
}

/** What the page's own script has of a table (-1), or one of the rest. */
type Share = number;
const shareOf = (name: string): Share => (opens(name) ? -1 : restOf(name));
const some = <T>(of: Readonly<Record<string, T>>, at: Share, nameOfKey: (k: string) => string = (k) => k): Record<string, T> => Object.fromEntries(Object.entries(of).filter(([k]) => shareOf(nameOfKey(k)) === at));
const those = (of: Iterable<string>, at: Share, kind = ""): string[] => [...of].filter((k) => shareOf(kind + k) === at);
/** What is no painting, body or relief (the sounds, the title's own pictures) is asked for from the first. */
const shareOfFile = (path: string): Share => (/^(?:art|bodies|relief)\//.test(path) ? shareOf(nameOf(path)) : -1);

const share = (at: Share): Tables => {
  // The city's own measures (the map, the office, the shops) are for after the first fight.
  const { hub, ...more } = manifest ?? ({} as Partial<ArtJson>);
  const own = manifest === null ? null : {
    ...(at === -1 ? more : at === 0 ? { hub } : {}),
    characters: some(manifest.characters, at, (id) => `char.${id}`),
    people: some(manifest.people, at, (id) => `person.${id}`),
    backgrounds: some(manifest.backgrounds, at, (k) => k.replaceAll("/", ".")),
  };
  return {
    hashes: Object.fromEntries(Object.entries(hashes).filter(([f]) => shareOfFile(f) === at)),
    manifest: own,
    tiny: some(KNOWN.tiny, at),
    shapes: some(KNOWN.shapes, at),
    outlines: some(KNOWN.outlines, at),
    made: those(KNOWN.made, at),
    poses: some(KNOWN.poses, at, (id) => `char.${id}`),
    people: those(KNOWN.people, at, "person."),
    // Whose face there is goes with whoever else of him is here: a face alone would be asked for and not be known.
    faces: those(KNOWN.faces, at, "bust."),
    bodies: those(KNOWN.bodies, at),
    cases: at === -1 ? openingCases(noir.content) : null,
  };
};
process.stdout.write(JSON.stringify({ first: share(-1), rest: Array.from({ length: RESTS }, (_, i) => share(i)), opens: sceneKeys(noir.content, LESSON_CASE).opens }));

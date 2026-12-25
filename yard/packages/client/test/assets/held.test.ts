// What is held back (art/held.json): a thing the owner wants out of the game is seen nowhere until its new painting has
// come under the same name, and then it is seen again by itself.

import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { expect, it } from "vitest";
import { noirStory } from "@yard/content-noir";
import { heldPaintings } from "../../scripts/held.ts";
import { HELD } from "../../src/assets/held.gen.ts";
import { peopleOf } from "../../src/shared/assets/catalog.ts";
import { catalogRow } from "../../src/shared/assets/resolve.ts";
import { pageStory, withoutHeld } from "../../src/shared/told.ts";

const list = JSON.parse(readFileSync(new URL("../../art/held.json", import.meta.url), "utf8")) as { readonly paintings: Readonly<Record<string, string>> };
const pointer = (sha: string): string => `version https://git-lfs.github.com/spec/v1\noid sha256:${sha}\nsize 100000\n`;

// The owner, 2026-12-24: "there are way too many teakettles in these games. I have no idea why but it doesn't need to be a thing".
it("shows no painting that is held back: a close stands without its picture, a man's fellow stands for him", () => {
  const shown = pageStory.cases.flatMap((c) => [c.picture?.cracked, c.picture?.passed, ...(c.picture?.when ?? []).map((w) => w.then)]).flatMap((k) => (k === undefined ? [] : [k.replaceAll("/", ".")]));
  expect(shown.filter((k) => HELD.includes(k))).toEqual([]);
  expect(pageStory.cases.length).toBe(noirStory.cases.length);
  for (const f of HELD) {
    const [kind, id] = f.split(".") as [string, string];
    if (kind === "char") for (const men of ["sawyer"].map(peopleOf)) expect(men).not.toContain(id);
    else expect(catalogRow(kind === "close" ? f.replace("close.", "close/") : `${kind}/${id}`), f).toBeNull();
  }
});

it("takes a held picture out of a telling that was saved before", () => {
  const f = HELD.find((k) => k.startsWith("close."));
  if (f === undefined) return;
  const scene = { where: "scene", speaker: "augie", lines: [], leads: [], picture: f.replace("close.", "close/") } as unknown as NonNullable<Parameters<typeof withoutHeld>[0]["scene"]>;
  expect(withoutHeld({ scene, office: [] }).scene).not.toHaveProperty("picture");
});

it("gives a picture back as soon as another one is there under its name", () => {
  const dir = mkdtempSync(join(tmpdir(), "held-"));
  for (const [name, sha] of Object.entries(list.paintings)) writeFileSync(join(dir, `${name}.webp`), pointer(sha));
  expect(heldPaintings(dir)).toEqual(Object.keys(list.paintings).sort());
  const [first] = Object.keys(list.paintings);
  writeFileSync(join(dir, `${first}.webp`), "a new painting");
  expect(heldPaintings(dir)).not.toContain(first);
});

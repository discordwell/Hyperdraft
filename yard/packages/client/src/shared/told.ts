// The story as this page can tell it: a case's close whose picture is held back (art/held.json) stands without one, as the
// closes that never had one do.

import { noirStory } from "@yard/content-noir";
import type { Told } from "@yard/content-noir";
import { HELD } from "../assets/held.gen.ts";

const isHeld = (key: string | undefined): boolean => key !== undefined && HELD.includes(key.replaceAll("/", "."));

type Close = (typeof noirStory.cases)[number];
function shown({ picture, ...c }: Close): Close {
  if (picture === undefined) return c;
  const when = (picture.when ?? []).filter((w) => !isHeld(w.then));
  const left = {
    ...(picture.cracked === undefined || isHeld(picture.cracked) ? {} : { cracked: picture.cracked }),
    ...(picture.passed === undefined || isHeld(picture.passed) ? {} : { passed: picture.passed }),
    ...(when.length === 0 ? {} : { when }),
  };
  return Object.keys(left).length === 0 ? c : { ...c, picture: left };
}

export const pageStory: typeof noirStory = { ...noirStory, cases: noirStory.cases.map(shown) };

/** A telling kept in a save from before its picture was held back. */
export function withoutHeld(t: Told): Told {
  if (t.scene === null || !isHeld(t.scene.picture)) return t;
  const { picture: _held, ...scene } = t.scene;
  return { ...t, scene };
}

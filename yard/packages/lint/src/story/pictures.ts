// Rule 9, a gate for any story: every enemy and person has a picture of their own (B 5.14: "the same chick that you've
// seen in three different acts"; "Every new monster needs a new skin."). No painting carries two people or two kinds,
// a person stands only on their own paintings, and one person keeps one look. The likeness list, which finds three
// files of one face, is pixels and a reader's: the harness adds it from `tools/art/check`
// (harness/checks/story/one-face-one-person.check.ts).

import type { Finding, StoryRule } from "./rule.ts";
import { guarded } from "./rule.ts";
import type { OnePerson, PersonId, PictureKey, Shown, Story } from "./types.ts";

/** A name as the plate shows it, compared without case or a leading article. */
export const norm = (name: string): string => name.toLowerCase().replace(/^(the|a|an)\s+/, "").replace(/\s+/g, " ").trim();

/**
 * How a painting frames its person: a bystander's full figure, a fighter's (an idle that can be hit), or a speaker's
 * bust. One person may have one of each, painted in one look: Dunne stands as a person "painted from his own" figure
 * (STORY.md 14, critique-cost 7). Two of one framing are two looks.
 */
export const framing = (key: PictureKey): "bystander" | "fighter" | "bust" | "other" =>
  key.startsWith("bust.") ? "bust" : key.startsWith("person.") ? "bystander" : key.startsWith("char.") ? "fighter" : "other";
const isFigure = (key: PictureKey) => framing(key) === "bystander" || framing(key) === "fighter";

/** Every painting shown, in a scene or by a table, with where. */
const allShown = (story: Story): readonly (Shown & { readonly where: string })[] => [
  ...story.scenes.flatMap((s) => (s.shows ?? []).map((sh) => ({ ...sh, where: s.key }))),
  ...story.elsewhere,
];

export type Looks = ReadonlyMap<PersonId, ReadonlySet<PictureKey>>;

/**
 * Every cast person and their looks: their own figures and busts, and any other painting their name is shown over.
 * A picture drawn in another's look (a fighter wearing the person's face) is not a look of its own.
 */
export function looksOf(story: Story): Looks {
  const byName = new Map(story.cast.map((c) => [norm(c.name), c.id]));
  const sameLook = new Set(story.pictures.filter((p) => p.look !== undefined).map((p) => p.key));
  const out = new Map<PersonId, Set<PictureKey>>();
  const add = (p: PersonId, k: PictureKey) => void (sameLook.has(k) || out.set(p, new Set([...(out.get(p) ?? []), k])));
  for (const pic of story.pictures) if (pic.person !== undefined) add(pic.person, pic.key);
  for (const sh of allShown(story)) {
    const who = sh.as === undefined ? undefined : byName.get(norm(sh.as));
    if (who !== undefined) add(who, sh.picture);
  }
  return out;
}

export const oneFaceOnePerson: StoryRule = {
  id: "one-face-one-person",
  rule: "9",
  kind: "any-story",
  needs: ["cast", "pictures"],
  what: "No painting carries two people or two kinds, a person stands only on their own paintings, and one person keeps one look: at most one bystander's figure, one fighter's and one bust.",
  read(story) {
    return guarded(this, story, () => {
      const found: Finding[] = [];
      const pics = new Map(story.pictures.map((p) => [p.key, p]));
      const byName = new Map(story.cast.map((c) => [norm(c.name), c]));
      const nameOf = (p: PersonId | undefined) => story.cast.find((c) => c.id === p)?.name;
      // One person under two entries, by the story's ruling (`Story.onePerson`): a painting carries both names.
      const ruled = (a: string, b: string): OnePerson | undefined => (story.onePerson ?? []).find((o) => { const n = o.names.map(norm); return (n[0] === norm(a) && n[1] === norm(b)) || (n[0] === norm(b) && n[1] === norm(a)); });
      const pairs = new Map<string, string>();
      // The labels each painting carries: the name shown, the kind it stands for, and where.
      type Label = { readonly name: string; readonly kind: string | undefined; readonly where: Set<string> };
      const carried = new Map<PictureKey, Map<string, Label>>();
      for (const sh of allShown(story)) {
        const pic = pics.get(sh.picture);
        if (pic === undefined) { found.push({ code: "story.no-picture-entry", path: `${sh.where}/${sh.picture}`, message: `${sh.where} shows ${sh.picture}, which the story's pictures do not list` }); continue; }
        const name = sh.as ?? nameOf(pic.person) ?? pic.kind ?? pic.members?.[0] ?? sh.picture;
        const m = carried.get(sh.picture) ?? new Map<string, Label>();
        const k = `${norm(name)}|${sh.kind ?? ""}`;
        const had = m.get(k);
        m.set(k, { name, kind: sh.kind, where: new Set([...(had?.where ?? []), sh.where]) });
        carried.set(sh.picture, m);
      }
      for (const [key, labels] of carried) {
        const pic = pics.get(key)!;
        const own = nameOf(pic.person);
        const ownerless = own === undefined && pic.kind === undefined;
        const firstPerson = ownerless ? [...labels.values()].map((l) => byName.get(norm(l.name))?.id).find((x) => x !== undefined) : undefined;
        const first = own ?? pic.kind ?? nameOf(firstPerson) ?? key;
        const foreign = [...labels.values()].filter((l) => {
          const one = ruled(first, l.name);
          if (one !== undefined) {
            pairs.set(`${key}: ${first} and ${l.name}`, one.why);
            return false;
          }
          const person = byName.get(norm(l.name));
          if (person !== undefined) return person.id !== (pic.person ?? firstPerson);
          if (l.kind !== undefined && pic.kind !== undefined && l.kind !== pic.kind && l.kind !== pic.person) return true;
          if (own !== undefined) return norm(l.name) !== norm(own) && l.kind !== pic.person;
          return pic.members !== undefined && norm(l.name) !== norm(pic.kind ?? "") && !pic.members.map(norm).includes(norm(l.name));
        });
        if (foreign.length > 0) {
          found.push({ code: "story.painting-two-names", path: key, message: `${key} carries two names: ${first} and ${foreign.map((l) => `${l.name} (${[...l.where].join(", ")})`).join("; ")}` });
        }
      }
      // One label that names no person, on two paintings: one person with two looks, or two people with one name ("the
      // beat cop" in two acts), or a word for anyone in the room ("the big one"). Which, a reader says; it is listed.
      const paintingsOf = new Map<string, Set<PictureKey>>();
      for (const sh of allShown(story))
        if (sh.as !== undefined && !byName.has(norm(sh.as)) && !/^an?\s/i.test(sh.as) && isFigure(sh.picture) && pics.get(sh.picture)?.look === undefined)
          paintingsOf.set(norm(sh.as), new Set([...(paintingsOf.get(norm(sh.as)) ?? []), sh.picture]));
      const listed = [...paintingsOf].filter(([, keys]) => keys.size > 1).map(([name, keys]) => `"${name}" stands on ${keys.size} paintings: ${[...keys].join(", ")}`);
      // One person, one look in each framing.
      for (const [p, keys] of looksOf(story)) {
        const name = nameOf(p) ?? p;
        for (const f of ["bystander", "fighter"] as const) {
          const of = [...keys].filter((k) => framing(k) === f);
          if (of.length > 1) found.push({ code: "story.two-looks", path: p, message: `${name} keeps ${of.length} looks as a ${f}: ${of.join(", ")}` });
        }
        const busts = [...keys].filter((k) => framing(k) === "bust");
        if (busts.length > 1) found.push({ code: "story.two-busts", path: p, message: `${name} speaks from ${busts.length} busts: ${busts.join(", ")}` });
      }
      // Every person shown on a painting has one of their own.
      const owners = new Set(story.pictures.flatMap((p) => (p.person === undefined ? [] : [p.person])));
      const shownNames = new Set(allShown(story).flatMap((sh) => (sh.as === undefined ? [] : [norm(sh.as)])));
      for (const c of story.cast) if (shownNames.has(norm(c.name)) && !owners.has(c.id)) found.push({ code: "story.no-own-picture", path: c.id, message: `${c.name} is shown in a scene and has no painting of their own` });
      const one = [...pairs].map(([which, why]) => `one person, two entries: ${which} (${why})`);
      return { read: true, examined: story.pictures.length, found, printed: [`${story.pictures.length} cast paintings, ${carried.size} shown; ${listed.length} labels on two paintings, for a reader`, ...one], listed };
    });
  },
};

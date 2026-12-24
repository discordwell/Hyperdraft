// Rule 1, a gate for any story: every piece reads as intended in any combination (DESIGN 6.2; B 5.14: "whatever track
// the players went on ends up being the right one"). Each scene's people, objects and facts are introduced on the spine
// or in the scene itself, and no sampled run shows a scene before what it names. Every case has a way in and a way out
// (L111: "each case needs to have some text ... a story transition"): since the case card went, the lead card that
// brings it or its fight's first frame, and its close (types.ts, Scene.opening).

import type { Finding, Reading, StoryRule } from "./rule.ts";
import { guarded, plural } from "./rule.ts";
import { linesOf, sampleRuns } from "./runs.ts";
import type { Scene, Story } from "./types.ts";
import { isSpine } from "./types.ts";

/** Runs sampled by default; the design's figure (6.2 rule 1). */
export const RUNS = 1000;

const CASE_SLOTS = new Set(["cold-open", "midpoint", "late", "boss", "pool", "follow-up", "elite", "street"]);

type Name = `person:${string}` | `object:${string}` | `fact:${string}`;

/** What a scene introduces in its own words. */
function introduces(s: Scene): readonly Name[] {
  return [
    ...(s.meets ?? []).map((m) => `person:${m.person}` as const),
    ...(s.objects ?? []).map((o) => `object:${o}` as const),
    ...(s.states ?? []).map((f) => `fact:${f}` as const),
  ];
}

/** What a scene leans on: what it names, everyone who speaks in it, and everyone who introduces someone in it. */
function leansOn(s: Scene): readonly Name[] {
  // A line said only once the run has done something (`only`) is said by somebody that has been met by then, and one about
  // one of an act's bosses (`boss`) only in a run that was dealt it.
  const speakers = linesOf(s).filter((l) => l.only === undefined && l.boss === undefined).map((l) => l.by).filter((b) => b !== "narrator");
  // The one who makes an introduction is in the scene, as a speaker is (Rosa brings in Coyle at her bar).
  const introducers = (s.meets ?? []).map((m) => m.by).filter((b) => b !== "narrator");
  return [
    ...new Set<Name>([
      ...(s.names?.people ?? []).map((p) => `person:${p}` as const),
      ...speakers.map((p) => `person:${p}` as const),
      ...introducers.map((p) => `person:${p}` as const),
      ...(s.names?.objects ?? []).map((o) => `object:${o}` as const),
      ...(s.names?.facts ?? []).map((f) => `fact:${f}` as const),
    ]),
  ];
}

/** Who introduces whom, and where: the cast's first meetings, in scene order. */
export function introductions(story: Story): readonly { readonly person: string; readonly by: string; readonly scene: string }[] {
  const seen = new Set<string>();
  const out: { person: string; by: string; scene: string }[] = [];
  for (const s of [...story.scenes].sort((a, b) => a.act * 100 + a.day - (b.act * 100 + b.day)))
    for (const m of s.meets ?? []) if (!seen.has(m.person)) { seen.add(m.person); out.push({ person: m.person, by: m.by, scene: s.key }); }
  return out;
}

function openings(story: Story): { readonly found: Finding[]; readonly examined: number } {
  const cases = story.scenes.filter((s) => CASE_SLOTS.has(s.slot));
  const found: Finding[] = [];
  for (const s of cases) {
    if (s.opening === undefined) found.push({ code: "story.no-way-in", path: s.key, message: `${s.title} has no opening: the player is not told why Augie is there` });
    if (s.close === undefined) found.push({ code: "story.no-way-out", path: s.key, message: `${s.title} has no closing passage to join it to the next lead` });
  }
  return { found, examined: cases.length };
}

function namesInOrder(story: Story, runs: number): { readonly found: Finding[]; readonly examined: number } {
  const found: Finding[] = [];
  const somewhere = new Set(story.scenes.flatMap(introduces));
  const never = new Set<string>();
  for (const s of story.scenes)
    for (const n of leansOn(s))
      if (!somewhere.has(n) && !never.has(`${s.key}|${n}`)) {
        never.add(`${s.key}|${n}`);
        found.push({ code: "story.never-introduced", path: s.key, message: `${s.title} names ${n.replace(":", " ")}, which no scene introduces` });
      }
  const late = new Map<string, { scene: Scene; name: Name; n: number; seed: number }>();
  // Who is away, and from which scene (Person.away): a span opens after its scene and closes at the one that brings them back.
  const spans = story.cast.flatMap((p) => (p.away ?? []).map((a) => ({ person: p, from: a.from ?? null, back: a.back ?? null })));
  const awayWhile = new Map<string, { scene: Scene; person: string; from: string; back: string; n: number; seed: number }>();
  for (const run of sampleRuns(story, runs)) {
    const known = new Set<Name>();
    const away = new Map<string, (typeof spans)[number]>(spans.filter((x) => x.from === null).map((x) => [x.person.id, x]));
    for (const s of run.scenes) {
      for (const x of spans) if (x.back === s.key) away.delete(x.person.id);
      for (const by of new Set(linesOf(s).map((l) => l.by))) {
        const x = away.get(by);
        if (x === undefined) continue;
        const k = `${s.key}|${by}`;
        const e = awayWhile.get(k);
        awayWhile.set(k, e === undefined ? { scene: s, person: x.person.name, from: x.from ?? "the start", back: x.back ?? "the end", n: 1, seed: run.seed } : { ...e, n: e.n + 1 });
      }
      for (const x of spans) if (x.from === s.key) away.set(x.person.id, x);
      for (const n of introduces(s)) known.add(n);
      for (const n of leansOn(s)) {
        if (known.has(n) || !somewhere.has(n)) continue;
        const k = `${s.key}|${n}`;
        const e = late.get(k);
        late.set(k, e === undefined ? { scene: s, name: n, n: 1, seed: run.seed } : { ...e, n: e.n + 1 });
      }
    }
  }
  for (const { scene, person, from, back, n, seed } of awayWhile.values())
    found.push({ code: "story.away-speaks", path: scene.key, message: `${person} speaks in ${scene.title} while away (from ${from} until ${back}), in ${n} of ${runs} sampled runs (the first at seed ${seed}); move the piece to where they are alongside, or give it to someone who is` });
  for (const { scene, name, n, seed } of late.values())
    found.push({ code: "story.named-before-introduced", path: scene.key, message: `${scene.title} names ${name.replace(":", " ")} before any scene of the run introduces it, in ${n} of ${runs} sampled runs (the first at seed ${seed}); introduce it on the spine or in the scene itself` });
  return { found, examined: story.scenes.length };
}

export const pieces: StoryRule = {
  id: "pieces-read-as-intended",
  rule: "1",
  kind: "any-story",
  needs: ["openings"],
  what: "Each scene's people, objects and facts are introduced on the spine or in the scene itself, no sampled run shows a scene before what it names or has someone speak while away, and every case has a way in and a way out.",
  read(story: Story): Reading {
    return guarded(this, story, () => {
      const o = openings(story);
      const n = story.carries.has("names") ? namesInOrder(story, RUNS) : null;
      const acts = [...new Set(story.scenes.map((s) => s.act))].sort((a, b) => a - b);
      const intro = n === null ? [] : introductions(story);
      return {
        read: true,
        examined: o.examined + (n?.examined ?? 0),
        found: [...o.found, ...(n?.found ?? [])],
        printed: [
          `ways in and out: ${plural(o.examined, "case")} read`,
          n === null ? `names: ${story.game} carries none, so the order of introductions is not read` : `names: ${plural(story.scenes.length, "scene")} over ${RUNS} sampled runs`,
          ...acts.map((a) => {
            const here = story.scenes.filter((s) => s.act === a);
            const spine = here.filter((s) => isSpine(s.slot)).length;
            const links = here.filter((s) => s.follows !== undefined).length;
            return `act ${a}: ${spine} spine, ${here.length - spine} pool (${links} linked as follow-ups)`;
          }),
          ...(intro.length === 0 ? [] : [`who introduces whom (${intro.length}): ${intro.slice(0, 14).map((i) => `${i.by} > ${i.person}`).join(", ")}${intro.length > 14 ? ", ..." : ""}`]),
        ],
      };
    });
  },
};

// The frames the facts step draws with Names on (loops/facts.ts `namesFrames`; the rest of ask T7-names-card-size, the
// second game's slice, 2026-12-10: a name on a card face was drawn under the floor, and every recorded frame had Names
// off). One frame of each kind of page, at rest with nothing over it, a frame with no pending choice before one with,
// and never a frame that opens a layer or holds a step mid-play.

import { describe, expect, it } from "vitest";
import { namesFrames } from "./facts.ts";

type Read = { readonly page: { readonly kind: string | null; readonly over: string | null; readonly pending: string | null; readonly busy: boolean } };
const page = (kind: string, more: Partial<Read["page"]> = {}): Read => ({ page: { kind, over: null, pending: null, busy: false, ...more } });

describe("the frames drawn with Names on", () => {
  it("takes one frame of each kind at rest, none pending first, and leaves out a layer, a held step and a frame unread", () => {
    const jobs = [
      { f: { id: "title", tags: [], save: null }, r: page("title") },
      { f: { id: "intro", tags: ["page:fight", "intro"], save: 1 }, r: page("fight", { over: "intro" }) },
      { f: { id: "fight-choice", tags: ["page:fight", "case:a"], save: 2 }, r: page("fight", { pending: "discard" }) },
      { f: { id: "fight-deck", tags: ["page:fight", "drawer:deck"], save: 3 }, r: page("fight", { over: "drawer:deck" }) },
      { f: { id: "fight", tags: ["page:fight", "case:a"], save: 4 }, r: page("fight") },
      { f: { id: "fight-moment", tags: ["page:fight", "moment:play:0"], save: 5 }, r: page("fight") },
      { f: { id: "reward", tags: ["page:reward"], save: 6 }, r: page("reward", { busy: true }) },
      { f: { id: "reward-2", tags: ["page:reward"], save: 7 }, r: page("reward") },
      { f: { id: "run", tags: ["page:run"], save: 8 }, r: null },
      { f: { id: "only-choice", tags: ["page:rest"], save: 9 }, r: page("rest", { pending: "pick" }) },
    ];
    const got = namesFrames(jobs, (j) => j.r as never);
    expect(got.map((f) => [f.id, f.tags, f.save])).toEqual([
      ["title+names", ["names:on"], null],
      ["fight+names", ["page:fight", "case:a", "names:on"], 4],
      ["reward-2+names", ["page:reward", "names:on"], 7],
      ["only-choice+names", ["page:rest", "names:on"], 9],
    ]);
  });
});

// The text game's `story` for a game told by its map's scenes (ask delve A1-story-command): each step that comes to a
// row's scene keeps its lines on its log line, and `story` reprints the last of them, where it said "No story yet".

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { sceneStory } from "../src/index.ts";

const obs = (lines: readonly { readonly name?: string; readonly says: string; readonly narrated?: true }[]): Observation =>
  ({ run: { map: { scenes: [{ id: "a1-middle", panels: [{ panel: "p", lines }] }] } } }) as unknown as Observation;

describe("a map row's scene as the story", () => {
  it("is its lines, a speaker's with the speaker and a narrated line plain", () => {
    expect(sceneStory(obs([{ says: "The wolves came down at dusk.", narrated: true }, { name: "The King", says: "You're building on my *roof*." }]))).toEqual([
      "The story:",
      "  The wolves came down at dusk.",
      "  The King: You're building on my roof.",
    ]);
  });

  it("is nothing where the step played no scene", () => {
    expect(sceneStory({ run: {} } as unknown as Observation)).toEqual([]);
  });
});

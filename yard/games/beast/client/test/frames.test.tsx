// The frames this client scripts are each one page, by an id of its own: the frames pass throws on an id met twice
// (packages/shell/gfx/frames.ts), so a run that meets two kinds of board with days off (the scaffold's pack once it dealt
// plain leads beside its days off, the HU check) stopped every graphics loop. From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/frames.test.tsx

import { describe, expect, it } from "vitest";
import client from "../index.tsx";
import { script } from "./scripted.ts";

describe("this client's scripted frames", () => {
  it("names each frame once", () => {
    script(); // Hands the client the run's one script, so it makes none of its own.
    const ids = client.frames.scripted().map((f) => f.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(ids).toContain("rest");
  });
});

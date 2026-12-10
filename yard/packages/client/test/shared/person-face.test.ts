// A person's face in a disc (shared/ui/Face.tsx `PersonFace`) where no bust is painted (Her Mark 4b, W13): Harlan Dunne
// beside his line at the Last Rally, his face cut from his own painted figure; with no figure on disk either, his
// drawn bust stands in. Rendered to markup in Node.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { PersonFace } from "../../src/shared/ui/Face.tsx";
import { tagsWith } from "../encounter/helpers.ts";

const MANIFEST = {
  stage: { spritePxPerUnit: 1000 },
  characters: {},
  backgrounds: {},
  people: { dunne: { height: 0.441, canvas: [362, 838], baseline: 834, anchor: 183, facing: "left" } },
};

const face = () => renderToStaticMarkup(createElement(PersonFace, { person: "dunne", act: 2, size: 30 }));

describe("a face beside a line where no bust is painted", () => {
  afterAll(async () => {
    await initAssets(noir.content, async () => null);
  });

  it("cuts Dunne's face from his painted figure", async () => {
    await initAssets(noir.content, async () => ({ style: "B", source: "test", real: { "person.dunne": "person.dunne.webp" }, standins: {} }), async () => MANIFEST);
    const html = face();
    expect(tagsWith(html, { "data-face-from": "figure" })).toHaveLength(1);
    expect(html).toContain("person.dunne.webp");
  });

  it("shows his painted bust once there is one, and the drawn bust with neither", async () => {
    await initAssets(noir.content, async () => ({ style: "B", source: "test", real: { "person.dunne": "person.dunne.webp", "bust.dunne": "bust.dunne.webp" }, standins: {} }), async () => MANIFEST);
    expect(face()).toContain("bust.dunne.webp");
    expect(tagsWith(face(), { "data-face-from": "figure" })).toHaveLength(0);
    await initAssets(noir.content, async () => null, async () => MANIFEST);
    const drawn = face();
    expect(tagsWith(drawn, { "data-face-from": "figure" })).toHaveLength(0);
    expect(drawn).toContain("<img");
  });
});

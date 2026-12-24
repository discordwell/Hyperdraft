// A person's face in a disc (shared/ui/Face.tsx `PersonFace`) where no bust is painted (Her Mark 4b, W13): Harlan Dunne
// beside his line at the Last Rally, his face cut from his own painted figure; with no figure on disk either, his
// drawn bust stands in; Alderman Ashworth's cut from the lectern figure he stands on (Her Mark 4d). Rendered to markup
// in Node.

import "../../src/shared/assets/drawings.ts";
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
  people: {
    dunne: { height: 0.441, canvas: [362, 838], baseline: 834, anchor: 183, facing: "left" },
    // The finals' manifest's two Ashworth figures (final/B, Her Mark 4c).
    ashworth: { height: 0.4326, canvas: [255, 822], baseline: 818, anchor: 112, facing: "left" },
    ashworth_lectern: { height: 0.4326, canvas: [311, 822], baseline: 818, anchor: 155, facing: "left" },
  },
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

  // Her Mark 4d, item 1 (story v2 C12, one person, one look): Alderman Ashworth stands only at the Ball's lectern, so his
  // face beside his lines there is cut from that figure, measured on it, and no figure of his own is kept to cut it from.
  it("cuts Ashworth's face from his lectern figure, the one the Ball stands him on", async () => {
    const real = { "person.ashworth": "person.ashworth.webp", "person.ashworth_lectern": "person.ashworth_lectern.webp" };
    await initAssets(noir.content, async () => ({ style: "B", source: "test", real, standins: {} }), async () => MANIFEST);
    const html = renderToStaticMarkup(createElement(PersonFace, { person: "ashworth", act: 3, size: 30 }));
    expect(tagsWith(html, { "data-face-from": "figure" })).toHaveLength(1);
    expect(html).toContain("person.ashworth_lectern.webp");
    expect(html).not.toContain("person.ashworth.webp");
    // The disc's middle on his face: 0.5 of the lectern figure's 311 px and 0.085 of its 822, a disc 0.048 of 822 across.
    const k = 30 / (2 * 0.048 * 822);
    expect(html).toContain(`background-position:${-(0.5 * 311 * k - 15)}px ${-(0.085 * 822 * k - 15)}px`);
  });
});

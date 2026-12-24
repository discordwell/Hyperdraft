// What a built client carries of a file that is made by the build (node/made.ts): what it exports, and nothing that makes it.

import { describe, expect, it } from "vitest";
import { yardMade } from "../node/made.ts";

const CLIENT = "/game/client/index.tsx";
const built = (exports: Readonly<Record<string, unknown>>) => yardMade(CLIENT, () => Promise.resolve(exports)).load as unknown as (id: string) => Promise<string | null>;

describe("a file of a game's client that the build makes", () => {
  it("is its values alone", async () => {
    expect(await built({ picture: "<svg/>", at: [1, 2] })("/game/client/first.made.ts")).toBe('export const picture = "<svg/>";\nexport const at = [1,2];');
  });

  it("is only one named so, in the game's client", async () => {
    for (const id of ["/game/client/first.ts", "/other/first.made.ts"]) expect(await built({ a: 1 })(id)).toBeNull();
  });

  it("stops the build where it exports what no page can be sent as it stands", async () => {
    for (const draw of [() => "", { at: 1, parts: [{ how: () => "" }] }]) await expect(built({ draw })("/game/client/first.made.ts")).rejects.toThrow("draw is no plain value");
  });
});

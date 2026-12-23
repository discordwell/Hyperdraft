// Who of those aboard is seen at home in the drift, and that the picture is whole there and has nothing on it (look/home.ts, asked for so, 2026-12-23).
import { describe, expect, it } from "vitest";
import { TABLE, besideHome, whoIsHome } from "../look/home.ts";
import { atHome, shotOf } from "../look/people.ts";
import { CARDS } from "../look/scenes.ts";
import { standsOf } from "../look/stand.ts";

const seen = (people: readonly string[], more: Partial<Parameters<typeof whoIsHome>[0]> = {}) => whoIsHome({ people, late: false, deals: "1 s3 0.4 0.5", before: null, ...more });
const deals = Array.from({ length: 60 }, (_, i) => `1 s${i} 0.${i} 0.5`);

describe("who is seen at home in the drift", () => {
  it("is nobody while none of them aboard has such a picture, and the same one whenever the page is opened again", () => {
    expect([seen([]), seen(["tam", "pim"])]).toEqual([null, null]);
    for (const deal of deals) expect(seen(["warden", "tam", "norm"], { deals: deal })).toBe(seen(["warden", "tam", "norm"], { deals: deal }));
  });
  it("is each of them in some run, and not the same twice running while there is another", () => {
    const all = ["warden", "tam", "norm", "bernadette"];
    expect(new Set(deals.map((deal) => seen(all, { deals: deal })))).toEqual(new Set(["warden", "norm", "bernadette"]));
    for (const before of ["warden", "norm", "bernadette"]) for (const deal of deals) expect(seen(all, { deals: deal, before })).not.toBe(before);
    expect(seen(["warden"], { before: "warden" })).toBe("warden");
  });
  it("is the cards late in the run when somebody who plays is aboard, and somebody else the next time", () => {
    for (const plays of CARDS.who) expect(seen([plays, "warden"], { late: true })).toBe(TABLE);
    expect([seen(["warden"], { late: true }), seen(["ulla", "warden"], { late: true, before: TABLE }), seen(["ulla"], { late: true, before: TABLE })]).toEqual(["warden", "warden", TABLE]);
  });
});
it("whoever has a picture at work is seen in it when they ask to come aboard", () => {
  expect([shotOf("warden")?.file, shotOf("norm")?.file, atHome("ulla")]).toEqual(["who-warden-work", "who-norm-home", null]);
});
it("the picture is whole beside her, on every page there is", () => {
  const shots = [...["warden", "norm", "bernadette"].map((id) => atHome(id)!), CARDS.shot, { ...CARDS.shot, size: [887, 1774] as const }, { ...CARDS.shot, size: [1254, 1254] as const }];
  for (const [w, h, form] of [[1728, 934, "desk"], [1440, 800, "desk"], [1440, 900, "desk"], [1440, 779, "desk"], [844, 390, "phone"], [740, 360, "phone"]] as const) for (const shot of shots) {
    const bar = form === "phone" ? 40 : 54, { picture: { x, y, w: wide, h: high }, page, down } = besideHome({ size: { w, h }, ...(form === "phone" ? { form } : {}) }, shot, bar), her = standsOf(page);
    expect(Math.abs(wide / high - shot.size[0] / shot.size[1])).toBeLessThan(1e-6);
    expect([x + wide / 2 <= w + 0.01, y - high / 2 >= bar - 0.01, y + high / 2 <= h + 0.01, her.x + her.w / 2 <= x - wide / 2, page.size.h + down === h]).toEqual([true, true, true, true, true]);
  }
});

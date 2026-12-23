// The sounding line (line.tsx): what hangs on it stands in the water of its page however much there is, and the lead goes
// down with her.

import { describe, expect, it } from "vitest";
import { hung } from "../line.tsx";
import { closeHung } from "../phone-line.tsx";
import { depthNow } from "../run-said.ts";

const map = (at: string | null) => ({ at, stops: Array.from({ length: 12 }, (_, row) => ({ id: `s${row}`, row })) }) as unknown as NonNullable<Parameters<typeof depthNow>[0]["map"]>;

describe("the sounding line", () => {
  it("keeps the lead and every keepsake over the foot of the water, in the smallest window's hunt too", () => {
    for (const foot of [500, 568, 698, 850])
      for (const n of [0, 1, 6, 12, 47])
        for (const share of [0, 0.5, 1])
          for (const deeds of [false, true]) {
            const at = hung(n, foot, share, deeds);
            expect(at.lead + 64, `${n} on ${foot}`).toBeLessThanOrEqual(foot);
            expect(at.first + n * at.every, `${n} on ${foot}`).toBeLessThanOrEqual(at.lead);
            if (n <= 12 && foot >= 568) expect(at.every === 0 || at.every >= 24, `${n} on ${foot}: ${at.every}`).toBe(true);
          }
  });

  it("has a finger's room for each thing on a phone, over what stands at its foot, and always a way to the keepsakes", () => {
    for (const [hunt, foot] of [[true, 280], [true, 330], [true, 370], [false, 340], [false, 390], [false, 430]] as const)
      for (const keepsakes of [0, 1, 3, 12])
        for (const others of [0, 1])
          for (const share of [0, 1]) {
            const at = closeHung(foot, { hunt, deeds: hunt, keepsakes, others, share });
            const hang = at.keepsakes + (at.bunch ? 1 : 0) + at.others;
            expect(at.first + 44 * hang, `${keepsakes} on ${foot}`).toBeLessThanOrEqual(at.lead);
            expect(at.lead + 44 + 48, `${keepsakes} on ${foot}`).toBeLessThanOrEqual(foot);
            expect(at.bunch || at.keepsakes === keepsakes, `${keepsakes} on ${foot}`).toBe(true);
          }
  });

  it("goes deeper with each stop and each act, from 0 metres to 4000", () => {
    const way = ([1, 2, 3] as const).flatMap((act) => [null, ...Array.from({ length: 12 }, (_, i) => `s${i}`)].map((at) => depthNow({ act, map: map(at) })));
    expect([way[0]!.metres, way[12]!.metres, way[25]!.metres, way[38]!.metres]).toEqual([0, 200, 1000, 4000]);
    way.slice(1).forEach((d, i) => expect([d.metres >= way[i]!.metres, d.share >= way[i]!.share]).toEqual([true, true]));
    expect([way[0]!.share, way[38]!.share]).toEqual([0, 1]);
  });
});

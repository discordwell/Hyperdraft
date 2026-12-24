// What refuses in Delve (client/no.ts), and the quiet before a boss (client/foe-looks.ts `NEARS`).

import { afterEach, describe, expect, it, vi } from "vitest";
import { workWaits } from "../course.tsx";
import { NEARS } from "../foe-looks.ts";
import { NO_MS, dearAttrs, noOf, sayNo, saidNow } from "../no.ts";
import { KEY } from "../shape.tsx";
import { bossComes, bossNears, nearing, takeBeds } from "../skin/quiet.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("her own No", () => {
  it("is the purse's where a price is too high, and the stone's for anything else", () => {
    const at = (inside: string) => ({ closest: (q: string) => (q.split(", ").includes(inside) ? {} : null) }) as unknown as Element;
    expect(['[data-stock="short"]', '[data-removal="short"]', `[${Object.keys(dearAttrs("You have 20 gold."))[0]!}]`, "[data-choice]"].map((q) => noOf(at(q)))).toEqual(["purse", "purse", "purse", "stone"]);
    expect([noOf(null), dearAttrs(null), dearAttrs("You haven't the ore.")]).toEqual(["stone", {}, {}]);
  });
  it("is over in 350 ms, and there is never one on another", () => {
    vi.useFakeTimers();
    const there: { dataset: Record<string, string> }[] = [];
    vi.stubGlobal("window", { innerWidth: 844, innerHeight: 390 });
    vi.stubGlobal("document", {
      body: { append: (e: (typeof there)[number]) => void there.push(e) },
      createElement: () => {
        const e = { dataset: {}, style: {}, remove: () => void (there.includes(e) && there.splice(there.indexOf(e), 1)) };
        return e;
      },
    });
    const block = { getBoundingClientRect: () => ({ left: 100, top: 200, width: 80, height: 80 }) } as unknown as Element, signs = () => there.map((e) => e.dataset["no"]);
    sayNo("stone", block);
    sayNo("purse", block);
    expect([signs(), saidNow()]).toEqual([["purse"], "purse"]);
    expect(NO_MS).toBeLessThan(350);
    vi.advanceTimersByTime(NO_MS);
    expect(signs()).toEqual([]);
    // On the words that say why (ui/Refused.tsx), not over them: the coin, its lowest part, rolls along their edge.
    const words = { left: 90, top: 190, width: 60, height: 32 } as DOMRect;
    for (const no of ["stone", "purse"] as const) {
      sayNo(no, block, true, words);
      const at = there[0]! as unknown as { style: { left: string; top: string }; innerHTML: string };
      expect(at.style.left).toBe("120px");
      const lowest = Math.max(...[...at.innerHTML.matchAll(/top:([-\d.]+)px"><svg width="\d+" height="(\d+)"/g)].map((m) => Number(m[1]) + Number(m[2]))) + (no === "purse" ? 17 : 0);
      expect(Math.abs(parseFloat(at.style.top) + lowest - words.top), no).toBeLessThanOrEqual(4);
      vi.advanceTimersByTime(NO_MS);
    }
    // With nothing moving it is heard and not seen.
    sayNo("stone", block, false);
    expect([signs(), saidNow()]).toEqual([[], "stone"]);
  });
});

describe("the quiet before a boss", () => {
  it("is longer in every act, and ends in nothing after its last stone", () => {
    const still = NEARS.map((n) => n.ms - n.last);
    expect(NEARS.map((n) => n.ms)).toEqual([...NEARS.map((n) => n.ms)].sort((a, b) => a - b));
    expect(still).toEqual([...still].sort((a, b) => a - b));
    // Regression (played by mouse, 2026-12-24): half a second and more of it was an empty floor.
    for (const ms of still) expect(ms).toBeLessThanOrEqual(350);
    for (const n of NEARS) expect([...n.drips, ...n.runs, n.last]).toEqual([...n.drips, ...n.runs, n.last].sort((a, b) => a - b));
  });
  it("takes a press on Work for its own, as every fight's opening does", () => {
    expect([workWaits("other", "travel:7a"), workWaits("other", KEY.work), workWaits("own", "lay:1@0"), workWaits(null, "travel:7a")]).toEqual([true, false, false, false]);
  });
  it("has his music back with him, and by itself where he is not seen to come", () => {
    vi.useFakeTimers();
    const did: string[] = [];
    takeBeds({ sink: () => {}, end: () => void did.push("ends"), again: () => void did.push("again"), play: () => {} });
    bossComes();
    bossNears(1);
    expect(nearing()).toEqual({ act: 1, gone: 0 });
    bossComes();
    bossComes();
    vi.advanceTimersByTime(9000);
    expect(did).toEqual(["ends", "again"]);
    bossNears(3);
    vi.advanceTimersByTime(NEARS[2]!.ms);
    expect(nearing()?.act, "a moment longer than his way to the stage").toBe(3);
    vi.advanceTimersByTime(NEARS[2]!.ms);
    expect(nearing()).toBeNull();
    expect(did).toEqual(["ends", "again", "ends", "again"]);
  });
});

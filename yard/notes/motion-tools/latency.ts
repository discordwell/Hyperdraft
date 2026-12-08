// The time from an action to the next accepted press (notes/motion-design.md 4.1 rules 1 and 2), on any build: each
// scene's reference state on a held clock, the action pressed, the clock stepped 1000/60 ms a frame until the page takes
// presses again. The clock is held, so each number is the timeline's, the same on every run. Run from yard/ after a
// build: node notes/motion-tools/latency.ts [dist]   (dist: another build, the starting commit's; default the client's)
import type { Observation } from "@yard/core";
import { launch } from "../../packages/client/gfx/browser.ts";
import { serve } from "../../packages/client/gfx/serve.ts";

type Act = { readonly t: "end" } | { readonly t: "play"; readonly card: string; readonly aimed: boolean };
const SCENES: readonly { readonly name: string; readonly ref: string; readonly act: Act }[] = [
  { name: "v2-sal end turn (the Goon, Big Sal walks in)", ref: "v2-sal", act: { t: "end" } },
  { name: "v2-sal Jab", ref: "v2-sal", act: { t: "play", card: "jab", aimed: true } },
  { name: "v2-aim Haymaker+ kill (a 20: a heavy blow)", ref: "v2-aim", act: { t: "play", card: "haymaker", aimed: true } },
  { name: "v2-elite end turn (the Peacoat: heavy)", ref: "v2-elite", act: { t: "end" } },
  { name: "v2-boss end turn (the Ragman: boss)", ref: "v2-boss", act: { t: "end" } },
  { name: "v2-cellar end turn (rats: small)", ref: "v2-cellar", act: { t: "end" } },
  { name: "v2-crowd5 end turn (three Goons, Big Sal, a Mugger)", ref: "v2-crowd5", act: { t: "end" } },
];

const dist = process.argv[2];
const server = await serve(Number(process.env["YARD_MOTION_PORT"] ?? 4877), "B", dist);
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const ev = <T>(js: string): Promise<T> => page.evaluate(js) as Promise<T>;
  for (const s of SCENES) {
    await page.goto(`${server.url}index.html?hooks=1`);
    await ev("window.__yard.ready()");
    await ev("window.__yard.setSpeed('normal')");
    await page.evaluate((r) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: r }), s.ref);
    await ev("window.__yard.settle()");
    await ev("window.__yard.clock.freeze()");
    await ev("window.__yard.clock.advance(400)");
    const o = await ev<Observation>("window.__yard.observation()");
    if (o.screen.view !== "encounter") throw new Error("not a fight");
    const enc = o.screen;
    const a = s.act;
    const key =
      a.t === "end"
        ? o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst)?.key
        : o.legal.find((l) => l.action.t === "play" && l.action.card === enc.hand.find((h) => h.card === a.card)?.uid && a.aimed === ((l.action as { target: number | null }).target !== null))?.key;
    if (key === undefined) throw new Error(`${s.name}: no key`);
    await page.evaluate((k) => void (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), key);
    await page.waitForTimeout(100);
    let ms = 0;
    // The store's snapshot is rebuilt only when it changes, and the 300 ms in which a page takes no press after a replay
    // ends on a timer of real time: an empty select rebuilds it, so idle() reads the held clock.
    while (!(await ev<boolean>("(window.__yard.select(null), window.__yard.idle())"))) {
      await ev(`window.__yard.clock.advance(${1000 / 60})`);
      ms += 1000 / 60;
      if (ms > 20000) throw new Error(`${s.name}: never idle`);
    }
    const moving = await ev<boolean>("window.__yardStage?.probe().moving ?? false");
    console.log(`${s.name}: ${Math.round(ms)} ms to the next accepted press${moving ? " (the stage still moving)" : ""}`);
  }
} finally {
  await browser.close();
  server.close();
}

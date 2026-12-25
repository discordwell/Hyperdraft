// Whether a game is heard (run/listen.ts), of a page whose title's loop is silent though its page says that it plays, and whose
// fight sounds from a frame within the page.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { listen, silenceSaid } from "../run/listen.ts";
import { serveAsSite } from "../run/site-serve.ts";

const PAGE = `<!doctype html><title>t</title><body data-page-kind="title"><button data-control="new-regular">REGULAR</button><script>
const beds = [{ id: "sea", playing: true, error: null }];
window.__yard = { ready: async () => {}, idle: () => true, ahead: () => [], audio: () => ({ context: "running", wants: "sea", beds, log: [], errors: [] }) };
addEventListener("pointerdown", () => {
  const ctx = new AudioContext(), loop = new AudioBufferSourceNode(ctx, { buffer: ctx.createBuffer(1, 48000, 48000), loop: true });
  loop.connect(ctx.destination);
  loop.start();
}, { once: true });
document.querySelector("button").onclick = () => {
  document.body.innerHTML = '<iframe src="fight.html"></iframe>';
  document.body.dataset.pageKind = "fight";
};
</script>`;
const FIGHT = `<!doctype html><title>f</title><script>
const ctx = new AudioContext(), hum = new OscillatorNode(ctx, { frequency: 220 }), low = new GainNode(ctx, { gain: 0.05 });
hum.connect(low).connect(ctx.destination);
hum.start();
</script>`;

it("hears a loop that is silent though its page says it plays, and what sounds in a frame", async () => {
  const dir = testDir("yard-listen-");
  writeFileSync(join(dir, "index.html"), PAGE);
  writeFileSync(join(dir, "fight.html"), FIGHT);
  const server = await serveAsSite(0, dir), browser = await launch([server.trust]);
  try {
    const heard = await listen(browser, server.url, { titleMs: 3000, fightMs: 3000, flat: false });
    expect(silenceSaid(heard)).toMatch(/^silent (\d+) of \1 s on the title, though the page says that sea plays$/);
  } finally {
    await browser.close();
    server.close();
  }
  // The machine has one place for a browser, and another's may take minutes.
}, 600_000);

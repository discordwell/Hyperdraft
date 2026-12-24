// Whether a game is heard (run/listen.ts): what is said of the silent seconds, and one game listened to by a real browser.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { type Look, listen, silenceSaid } from "../run/listen.ts";
import { serveAsSite } from "../run/site-serve.ts";

const look = (db: number, over: Partial<Look> = {}): Look => ({ ms: 700, db, contexts: ["running"], past: [], says: { wants: "sea", beds: [{ id: "sea", playing: true, error: null }] }, ...over });
const ten = (one: Look): readonly Look[] => Array.from({ length: 10 }, () => one);
const title = (...looks: readonly Look[]) => silenceSaid([{ where: "on the title", looks }]);

describe("what is said of the silence", () => {
  it("is one word where there was none, and the seconds and the place where there was", () => {
    expect(silenceSaid([{ where: "on the title", looks: ten(look(-30)) }, { where: "in the first fight", looks: ten(look(-50)) }])).toBe("never silent (7 s on the title, 7 s in the first fight)");
    expect(silenceSaid([{ where: "on the title", looks: [...ten(look(-120)), ...ten(look(-30))] }, { where: "in the first fight", looks: ten(look(-50)) }])).toBe("silent 7 of 14 s on the title, though the page says that sea plays");
  });

  it("names the reason the page gives: no music wanted there, a context asleep, a file that does not play, one not begun", () => {
    expect(title(...ten(look(-120, { says: { wants: null, beds: [] } })))).toBe("silent 7 of 7 s on the title, where the game asks for no music");
    expect(title(...ten(look(-120, { contexts: ["suspended"] })))).toBe("silent 7 of 7 s on the title: its sound is suspended");
    expect(title(...ten(look(-120, { says: { wants: "sea", beds: [{ id: "sea", playing: false, error: "no such file" }] } })))).toBe("silent 7 of 7 s on the title: sea does not play (no such file)");
    expect(title(...ten(look(-120, { says: { wants: "sea", beds: [] } })))).toBe("silent 7 of 7 s on the title: sea has not begun");
    expect(title(...ten(look(-120, { says: null })))).toBe("silent 7 of 7 s on the title");
  });

  it("counts a file that goes to the loudspeakers past every context as heard", () => {
    expect(title(...ten(look(-120, { contexts: [], past: ["sea.m4a"] })))).toBe("never silent (7 s on the title)");
  });
});

// Its title's loop is silent, and its hook says that it plays; its fight sounds, from a frame within the page.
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

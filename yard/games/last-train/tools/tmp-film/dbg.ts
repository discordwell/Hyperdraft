import { Camera, openBrowser, serve } from "./camera.ts";
import { MINE } from "./onward.ts";
const t0 = Date.now(); const say = (x: string) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)} ${x}`);
const b = await openBrowser(false); say("browser");
const s = await serve(process.argv[2]!);
const cam = await Camera.open(b, s.url, "desk", { seed: 1 }); say("open");
await cam.through((y) => y.ready(), null); say("ready");
const st = (MINE[0]!.from as { state(): unknown }).state();
await cam.through((y, own) => y.loadSave(own as never), st as never).catch(() => 0); say("loaded raw");
await cam.through(async (y, own) => { await y.loadSave({ inner: own, seam: [] } as never); }, st as never); say("loaded");
await cam.through(async (y) => { await y.settled(); }, null); say("settled");
for (let i = 0; i < 26; i++) { await cam.tick(100, i % 5 === 0 ? "whole" : "none"); if (i % 5 === 0) say(`tick ${i} ${await cam.ask(() => `${document.documentElement.dataset["turnFrom"]} ${document.getAnimations().length}`, null)}`); }
await cam.picture(); say("picture");
await cam.close(); await b.close(); s.stop();

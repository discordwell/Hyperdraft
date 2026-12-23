// Whether any card's words touch the mark at its foot: every card, plain and upgraded, at every size the game lays one at
// (client/pages/face.tsx, client/table.tsx `HAND_LAY`, the upgrade beside a card), read off a page of a running dev server.
//
//   node games/moult/tools/feet.mjs http://127.0.0.1:5391     exits 1 where one touches, and names it
import { fileURLToPath } from "node:url";
import { launch } from "../../../packages/client/gfx/browser.ts";

const server = process.argv[2] ?? "http://127.0.0.1:5391", page = fileURLToPath(new URL("./feet.page.tsx", import.meta.url));
const tall = (w) => ({ w, h: w * 1.4 }), hand = (w) => ({ w, h: 232, hand: true });
const FORMS = [
  ["desk", { width: 1728, height: 934 }, [...[160, 172, 176, 200].map(tall), { w: 168, h: 235 }, ...[117, 130, 144, 152, 160, 168, 176, 183, 190].map(hand)]],
  ["phone", { width: 844, height: 390 }, [...[160, 164, 172, 200].map(tall), { w: 168, h: 235 }]],
];
const browser = await launch();
/** The least air between a card's name and its right edge, px. */
const SIDE = 8;
let bad = 0;
for (const [form, viewport, sizes] of FORMS) {
  const p = await browser.newPage({ viewport });
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto(`${server}/index.html?hooks=1`);
  await p.waitForFunction(() => window.__yard !== undefined, null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  const all = await p.evaluate(async ([at, of]) => (await import(at)).measure(of), [`/@fs${page}`, sizes]);
  for (const at of new Set(all.map((x) => x.at))) {
    const here = all.filter((x) => x.at === at), touch = here.filter((x) => x.cut || (x.air !== null && x.air < 0.5)), px = {};
    for (const x of here) px[x.px] = (px[x.px] ?? 0) + 1;
    bad += touch.length;
    console.log(`${form} ${at}: ${here.length} faces, ${touch.length} touch${touch.length === 0 ? "" : ` (${touch.slice(0, 8).map((x) => `${x.card} ${x.air}${x.cut ? " cut" : ""}`).join(", ")}${touch.length > 8 ? " ..." : ""})`}; words at ${Object.entries(px).map(([k, n]) => `${k}px ${n}`).join(", ")}; picture whole on ${here.filter((x) => x.art === "0").length}; names under ${SIDE}px from the edge: ${here.filter((x) => x.side < SIDE).map((x) => `${x.card} ${x.side}`).join(", ") || "none"}`);
  }
  await p.close();
}
await browser.close();
process.exit(bad === 0 ? 0 : 1);

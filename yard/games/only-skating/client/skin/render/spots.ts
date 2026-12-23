// Draws a fight where it stands, its foes in it and her on her board, for looking at a spot's set (../spots/) as it is
// made: the shell's own 3D stage on the client's own layout, no game started and nothing built first.
//
//   node games/only-skating/client/skin/render/spots.ts <fight,fight,...> [--size 1728x934,1024x768,844x390]      from yard/
//        [--sharp 0.4]              a quick look: fewer pixels
//        [--foes knight,trooper]    other foes than the fight's own
//        [--play bell-1:0.4,...]    a thing that moves, so far along; fall-1:1@0.56/0.733 at a man's feet there
//        [--time 2.5]               the stage's clock
//        [--bare]                   the set alone, nobody on it
//        [--chalk lit]              the ring on the trick's thing: plain (as it was left), lit, done, gone, off
//        [--where]                  no picture: how much of that ring lies on something, and where near it more would
//        [--machine yes]            her Wood Chipper: no (waiting), yes (a card in sight), wide (over it), fed, chew:0.4
//        [--old]                    the act's own place, as a fight with no spot has it
//
// A picture each in /tmp/spots/<fight>.<size>.png; where each foe's feet and number stand, as shares; and what the set
// weighs beside the act's own place.

import { mkdirSync } from "node:fs";
import { openStudio } from "./studio.ts";

const arg = (name: string): string | null => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? (process.argv[i + 1] ?? null) : null;
};
const fights = (process.argv[2] ?? "").split(",").filter((f) => f !== "" && !f.startsWith("--"));
const sizes = (arg("size") ?? "1728x934").split(",").map((s) => s.split("x").map(Number) as [number, number]);
const foes = arg("foes")?.split(","), sharp = arg("sharp"), OUT = "/tmp/spots";
const plays = (arg("play") ?? "").split(",").filter((p) => p !== "").map((p) => {
  const [name, rest = "1"] = p.split(":") as [string, string?], [at, where] = rest.split("@") as [string, string?], [x, y] = (where ?? "").split("/").map(Number);
  return [name, Number(at), where === undefined ? null : { x: x!, y: y! }] as const;
});

mkdirSync(OUT, { recursive: true });
const studio = await openStudio("spots.html", `${OUT}/.vite-cache`, "only-skating spots");
let bad = false;
try {
  const page = await studio.ctx.newPage();
  const say = (text: string): void => { bad = true; console.error(text.slice(0, 900)); };
  page.on("pageerror", (e) => say(String(e.stack ?? e)));
  page.on("console", (m) => { if (m.type() === "error" || m.text().startsWith("Using illustrated")) say(m.text()); });
  await page.goto(`${studio.url}${sharp === null ? "" : `?sharp=${sharp}`}`);
  await page.waitForFunction("window.__spots !== undefined", undefined, { timeout: 120_000 });
  // --where: no picture; how much of the chalk lies on something, and where near its sign more of it would.
  if (process.argv.includes("--where")) for (const fight of fights) for (const [w, h] of sizes) console.log(`${fight} ${w}x${h} ${JSON.stringify(await page.evaluate(`window.__spots.chalkFor(${JSON.stringify({ fight, w, h })})`))}`);
  else for (const fight of fights) for (const [w, h] of sizes) {
    const began = Date.now(), ask = { fight, w, h, ...(foes === undefined ? {} : { foes }), time: Number(arg("time") ?? 0), plays, bare: process.argv.includes("--bare"), old: process.argv.includes("--old"), chalk: arg("chalk") ?? "plain", machine: arg("machine") };
    await page.setViewportSize({ width: w, height: h });
    const file = `${OUT}/${fight}.${w}x${h}.png`;
    const said = await page.evaluate(`window.__spots.draw(${JSON.stringify(ask)})`);
    await page.screenshot({ path: file, timeout: 120_000 });
    console.log(`${file} ${JSON.stringify(said)} ${Date.now() - began} ms`);
  }
} finally {
  await studio.close();
}
process.exit(bad ? 1 : 0);

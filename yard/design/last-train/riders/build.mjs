// Writes index.html: the nine riders with their carriages, each a way into one fight of the game with that carriage on the train,
// and one way into a whole run with all of them. One file, everything inside; the fights are the game's own page.
//   node build.mjs        (from anywhere; the riders, their sentences and their pictures are read from the game)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { game } from "../../../games/last-train/content/index.ts";
import { RIDERS } from "../../../games/last-train/content/riders.ts";
import { carriageWords } from "../../../games/last-train/mechanics/road/terms.ts";

const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, "../../..");
const GAME = "https://hyperdraft.discordwell.com/roguelike/last-train/";
const data = (path, type) => `data:${type};base64,${readFileSync(path).toString("base64")}`;
const picture = (name) => data(join(yard, `../art-runs/yard-last-train/final/night-line/char.${name}.idle.webp`), "image/webp");
const letters = (name) => data(join(yard, `games/last-train/client/fonts/${name}.woff2`), "font/woff2");

/** How wide each stands on the carriage, in shares of it. */
const WIDE = { mabel: 0.42, old_milkers: 0.66, cow_on_the_line: 0.36, night_shift: 0.44, ezra: 0.56, nell: 0.88, lookout: 0.215, lamplighter: 0.48, top_pen: 0.6 };
const ACTS = ["", "Act 1", "Act 2", "Act 3"];

const rider = ([key, r]) => `
      <a class="rider" target="_blank" rel="noopener" href="${GAME}?trial&amp;start=${key.replaceAll("_", "-")}">
        <span class="stands"><img class="who" alt="" src="${picture(key)}" style="width:${WIDE[key] * 100}%"><i class="car"></i></span>
        <span class="plate"><b>${r.name}</b><span>${carriageWords(game, key)}</span></span>
      </a>`;
const act = (n) => `
    <section class="act act${n}"><h2>${ACTS[n]}</h2>${Object.entries(RIDERS).filter(([, r]) => r.act === n).map(rider).join("")}
    </section>`;

writeFileSync(join(here, "index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Last Train: riders' carriages</title>
<!-- written by build.mjs: change that -->
<style>
@font-face { font-family: "Cut"; font-weight: 100 900; font-stretch: 62% 125%; font-style: italic; src: url(${letters("archivo-cut")}) format("woff2"); }
@font-face { font-family: "Words"; font-weight: 100 900; font-stretch: 62% 125%; src: url(${letters("archivo-words")}) format("woff2"); }
:root { --plum: #4A2C63; --deep: #3F2955; --bone: #F2EBDB; --lemon: #F4EC5A; --slate: #4D5B78; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; background: var(--deep); color: var(--bone); font: 450 18px/1.35 "Words", "Arial Narrow", Arial, sans-serif; font-stretch: 90%; }
h1, h2, b, .run { font-family: "Cut", "Arial Narrow", Arial, sans-serif; font-style: italic; font-weight: 900; font-stretch: 68%; text-transform: uppercase; line-height: 1; word-spacing: .14em; }
header { display: grid; grid-template-columns: 1fr auto; gap: 14px 40px; align-items: center; padding: 22px 32px 20px; max-width: 1560px; margin: 0 auto; }
h1 { font-size: clamp(34px, 4.2vw, 56px); color: var(--lemon); margin-bottom: 8px; }
header p { max-width: 62em; }
header p + p { margin-top: 4px; }
.go { text-align: right; }
.run { display: inline-block; padding: 16px 30px 14px; background: var(--lemon); color: var(--deep); font-size: 30px; text-decoration: none; transform: skewX(-8deg); border-radius: 6px; box-shadow: 0 5px 0 #0004; }
.go p { font-size: 16px; margin-top: 12px; max-width: 24em; }
.act { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; padding: 34px 32px 14px; }
.act h2 { position: absolute; left: 32px; top: 10px; font-size: 20px; }
.act1 { background: linear-gradient(#5B2A86, #C9559F); }
.act2 { background: linear-gradient(#23386F, #4C7FB5); }
.act3 { background: linear-gradient(#12412F, #3FA35A); }
.rider { display: grid; grid-template-columns: 43% 1fr; gap: 12px; align-items: end; color: inherit; text-decoration: none; border-radius: 10px; }
.stands { position: relative; display: block; height: 100%; min-height: 148px; }
.who { position: absolute; left: 50%; bottom: 33px; transform: translateX(-50%); max-height: calc(100% - 33px); object-fit: contain; object-position: bottom; transition: transform .16s ease-out; }
.car { position: absolute; left: 0; bottom: 0; width: 100%; aspect-ratio: 1852 / 415; background: url(${picture("car_empty")}) center / 100% 100%; }
.plate { display: block; align-self: stretch; background: var(--bone); color: var(--plum); border: 2px solid var(--deep); border-radius: 8px; padding: 12px 14px; min-height: 128px; }
.plate b { display: block; font-size: 23px; margin-bottom: 6px; }
.plate span { font-weight: 560; }
.rider:hover .plate, .rider:focus-visible .plate { border-color: var(--lemon); box-shadow: 0 0 0 3px var(--lemon); }
.rider:hover .who, .rider:focus-visible .who { transform: translateX(-50%) translateY(-6px); }
.rider:focus-visible, .run:focus-visible { outline: 3px solid var(--bone); outline-offset: 3px; }
@media (max-width: 1100px) { .act { grid-template-columns: 1fr 1fr; } }
@media (max-width: 760px) {
  header { grid-template-columns: 1fr; padding: 18px 16px; } .go { text-align: left; }
  .act { grid-template-columns: 1fr; padding: 38px 16px 16px; } .act h2 { left: 16px; }
}
@media (prefers-reduced-motion: reduce) { .who { transition: none; } }
</style>
</head>
<body>
  <header>
    <div>
      <h1>Riders' carriages</h1>
      <p>Whoever you pick up brings a carriage of their own. The card you couple on it gets what the carriage does.</p>
      <p>Press a rider to play one hard fight with them aboard and their carriage on the train.</p>
    </div>
    <div class="go">
      <a class="run" target="_blank" rel="noopener" href="${GAME}?variant=riders-carriages">Play a run</a>
      <p>You meet them at the Pick-ups, and from your second run on Buck's carriage does one of these too. A run begun here takes the place of a saved one.</p>
    </div>
  </header>
  <main>${[1, 2, 3].map(act).join("")}
  </main>
</body>
</html>
`);
console.log("index.html", Object.keys(RIDERS).length, "riders");

// Counts the visible text on each mock page the way count.mjs counted today's client:
// words (two or more letters), numerals, single key letters; card rules text and card
// furniture (name, cost) apart; an open tooltip apart.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const require = createRequire("/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages/client/package.json");
const { chromium } = require("@playwright/test");
const browser = await chromium.launch();
const out = {};
for (const file of process.argv.slice(2)) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(pathToFileURL(file).href);
  const nodes = await page.evaluate(() => {
    const res = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const t = n.textContent.replace(/\s+/g, " ").trim();
      if (!t || !n.parentElement || n.parentElement.closest("script,style")) continue;
      const el = n.parentElement;
      const zone = el.closest(".tip") ? "tooltip" : el.closest(".rules") ? "rules" : el.closest(".card") ? "card" : "screen";
      res.push({ t, zone });
    }
    return res;
  });
  const toks = (z) => nodes.filter((x) => x.zone === z).flatMap((x) => x.t.split(" "));
  const words = (ts) => ts.filter((x) => (x.match(/[A-Za-z]/g) ?? []).length > 1);
  const nums = (ts) => ts.filter((x) => /[0-9]/.test(x) && !/[A-Za-z]/.test(x));
  const name = file.split("/").pop().replace(".html", "");
  out[name] = { words: words(toks("screen")).length, wordList: words(toks("screen")).join(" "), numerals: nums(toks("screen")).length, cardWords: words(toks("card")).length, tooltipWords: words(toks("tooltip")).length };
  await page.close();
}
console.log(JSON.stringify(out, null, 1));
await browser.close();

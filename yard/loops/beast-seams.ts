// Every seam of the Beast's end pressed once in a real browser, each from a start right before it: the Doorman shut in, both
// ways after him, both fights with SCP-3125, and the last page. Regression (2026-12-25): with every type and test right,
// both ways led back to the page before them on the site, and no run could be won.
//
//   node loops/beast-seams.ts [URL]
//
// URL: where the game stands: the site's address ends in a slash, tools/play-server's in /index.html, for at a bare slash that server
// sends the page on without `?start=`, and every way then stands still on the title. With none, the client built in
// packages/shell/dist/beast is served. About a minute. Exits 0 (every seam goes on), or 1 with where it stood still.

import { join } from "node:path";
import { TYPED } from "../games/beast/content/act3/script.ts";
import { withBrowser } from "../packages/lock/src/index.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import { serve } from "../packages/shell/gfx/serve.ts";

type Page = Awaited<ReturnType<Awaited<ReturnType<typeof launch>>["newPage"]>>;
/** What is pressed, and what stands on the page once that has led on: a button that can be pressed, or words. */
type Leg = { readonly name: string; readonly press: RegExp; readonly till: { readonly button: RegExp } | { readonly words: string } };

const END = /^end turn/i, ON = /^(continue|after-play)/i, WIN = /^take the w/i, GO = /^enter with ruth/i, AGAIN = /^shoot it again/i;
const toTheLastPage: Leg = { name: "the ending goes to its last page", press: ON, till: { button: AGAIN } };
const asked: Leg = { name: "he is asked which way", press: ON, till: { button: WIN } };

const WAYS: Readonly<Record<string, readonly Leg[]>> = {
  "doorman-caught": [{ name: "the Doorman is shut in for good", press: END, till: { button: ON } }, asked, { name: "Take the W", press: WIN, till: { button: ON } }, toTheLastPage],
  "after-the-doorman": [asked, { name: "Enter with Ruth", press: GO, till: { button: ON } }, { name: "the first fight can be played", press: ON, till: { button: END } }],
  "last-caught": [
    { name: "its hand is shut in", press: END, till: { button: ON } },
    { name: "the second fight can be played", press: ON, till: { button: END } },
    { name: "Ruth sits down at the computer", press: END, till: { words: TYPED[0]!.text } },
    { name: "the turn after can be played", press: ON, till: { button: END } },
  ],
  "last-turn": [{ name: "the last turn ends", press: END, till: { button: ON } }, toTheLastPage],
};

/** The buttons a mouse would reach, each with its middle; one with a sign alone goes by its name in the code (the sign to play, on a page nobody has pressed yet). */
const live = (p: Page) =>
  p.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("button, [role=button]")].flatMap((b) => {
      const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return r.width < 4 || b.closest("[inert]") !== null || top === null || !(b === top || b.contains(top)) ? [] : [{ says: b.innerText.trim() || (b.dataset["control"] ?? ""), x, y }];
    }),
  );
const said = async (p: Page): Promise<string> => (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, " ");

const PRESSES = 16, WAITS = 40, REST = 900, SIZE = { width: 1500, height: 811 };

/** Goes through one way; what stood still, or null. */
async function through(p: Page, legs: readonly Leg[]): Promise<string | null> {
  for (const { name, press, till } of legs) {
    let presses = 0, there = false;
    for (let i = 0; i < WAITS && !there; i++) {
      const buttons = await live(p);
      // What leads on is looked for after the first press: END TURN stands on the page before it and after it.
      there = "words" in till ? (await said(p)).includes(till.words) : buttons.some((b) => till.button.test(b.says)) && !buttons.some((b) => press.test(b.says) && !till.button.test(b.says) && press !== ON);
      if (there) break;
      const b = buttons.find((x) => press.test(x.says));
      if (b !== undefined) {
        if (++presses > PRESSES) return `${name}: it goes round in a circle, on "${(await said(p)).slice(0, 90)}"`;
        await p.mouse.click(b.x, b.y);
      }
      await p.waitForTimeout(REST);
    }
    if (!there) return `${name}: it stands still on "${(await said(p)).slice(0, 90)}"`;
    console.log(`  ${name} (${presses} pressed)`);
  }
  return null;
}

async function main(url: string | undefined): Promise<number> {
  return withBrowser("the seams of the Beast's end", async (env) => {
    Object.assign(process.env, env);
    const server = url === undefined ? await serve(0, join(import.meta.dirname, "../packages/shell/dist/beast")) : null;
    const browser = await launch();
    let bad = 0;
    try {
      for (const [start, legs] of Object.entries(WAYS)) {
        const p = await browser.newPage({ viewport: SIZE }), errors: string[] = [];
        p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
        console.log(start);
        await p.goto(`${url ?? server!.url}?start=${start}`);
        await p.waitForFunction(() => document.querySelector("button") !== null, null, { timeout: 90_000 });
        const stood = await through(p, legs);
        if (stood !== null || errors.length > 0) bad++;
        if (stood !== null) console.log(`  STOOD STILL. ${stood}`);
        for (const e of errors) console.log(`  AN ERROR ON THE PAGE. ${e}`);
        await p.close();
      }
    } finally {
      await browser.close();
      server?.close();
    }
    console.log(bad === 0 ? "every seam goes on" : `${bad} of ${Object.keys(WAYS).length} ways do not go on`);
    return bad === 0 ? 0 : 1;
  });
}

if (import.meta.main) process.exit(await main(process.argv[2]));

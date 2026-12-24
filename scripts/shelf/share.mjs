// The picture a friend sees who is sent the link: frontend/public/share.jpg, 1200 by 630, made of the shelf's own
// pictures (shoot.mjs), so it is as new as they are. Only games whose pictures are ours are on it.
//
//   node scripts/shelf/share.mjs        after shoot.mjs; needs `playwright` as that one does
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
/** The large one, then the row under it. */
const ON_IT = ['four-dollars', 'beast', 'delve', 'mothlight', 'last-train', 'viviston'];
const src = (id) => `data:image/webp;base64,${readFileSync(join(ROOT, `frontend/src/shelf/pictures/${id}.webp`)).toString('base64')}`;
const [large, ...rest] = ON_IT.map((id) => `<img src="${src(id)}">`);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Geist:wght@400&display=block">
<style>
  body { margin: 0; width: 1200px; height: 630px; background: #f8f3ea; color: #10161f; display: grid; grid-template: 1fr 196px / 440px 1fr; }
  div { display: grid; align-content: center; padding: 0 0 0 48px; }
  h1 { margin: 0; font: 400 82px/1 "Instrument Serif"; letter-spacing: -.01em; }
  p { margin: 14px 0 0; font: 400 25px/1.35 Geist; color: #3a424d; max-width: 330px; }
  img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 25%; min-height: 0; }
  body > img { border-left: 2px solid #10161f; }
  section { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2px; border-top: 2px solid #10161f; background: #10161f; min-height: 0; }
  section img { height: 194px; }
</style>
<div><h1>HYPERDRAFT</h1><p>Card games, each with rules of its own. Pull one off the shelf.</p></div>${large}<section>${rest.join('')}</section>`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(ROOT, 'frontend/public/share.jpg'), type: 'jpeg', quality: 86 });
await browser.close();

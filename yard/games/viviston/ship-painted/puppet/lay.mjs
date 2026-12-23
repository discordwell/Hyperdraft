// One pen for every picture: lays a manner over the pictures the game has. WebP in, WebP out, alpha kept, no picture is changed.
//   node lay.mjs <folder with viviston's art, client/art> <out folder> [--as pen|atlas|chalk|oil|print|flat|line] [--in client/art] [--only name,name] [--width px]
// Every picture is drawn at the size it stands on the page (SHOWN below), at two pixels for one: a stroke is 4.6 page pixels wide on a card as on a ship.
import { createServer } from 'node:http'; import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { basename, dirname, extname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), flag = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args.splice(i, 2)[1]; }, as = flag('as', 'pen'), only = flag('only', ''), width = flag('width', ''), across = flag('across', ''), folder = flag('in', ''), [root, out] = args;
const HEADS = JSON.parse(readFileSync(join(here, 'heads.json'), 'utf8'));
/** For each folder: how wide (or high) it is shown, more than once where it stands at more than one size, and what it is made of. */
const SHOWN = {
  'art/foe': { widths: [420], matter: 'metal', shift: 0.18, swell: 0.055, across: 0.85 },
  'art/part': { heights: [150, 380], matter: 'hers', shift: 0.05, swell: 0.1, local: 0.25 },
  'client/art/organ': { widths: [150, 380], matter: 'hers', shift: 0.05, swell: 0.1, local: 0.25 },
  'client/art/whole': { heights: [600], matter: 'person', person: true, shift: 0.08, swell: 0.07 },
  'client/art/log': { widths: [720], matter: 'own', shift: 0.05, swell: 0.05, local: 0.2 },
  'client/art/sky': { widths: [1728], matter: 'own', dense: 1, shift: 0.1, swell: 0.03 },
};
const jobs = Object.entries(SHOWN).filter(([dir]) => dir.startsWith(folder)).flatMap(([dir, how]) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith('.webp') && !f.includes('.relief')).map((f) => ({ dir, how, id: basename(f, '.webp') })) : [])).filter((j) => only === '' || only.split(',').includes(j.id));
const { chromium } = createRequire(join(here, '../../../../node_modules/.pnpm/playwright-core@1.65.0/node_modules/playwright-core/package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp' }, server = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u.startsWith('/src/') ? join(root, u.slice(5)) : join(here, u); if (u.includes('..') || !existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let page = null, laid = 0, bytes = 0, was = 0; const t0 = Date.now(), each = new Map();
for (const { dir, how, id } of jobs) {
  if (laid % 12 === 0) { await page?.close(); page = await b.newPage(); page.on('pageerror', (e) => console.log('ERROR', e.message.slice(0, 1500))); await page.goto(`http://127.0.0.1:${server.address().port}/lay.html`, { waitUntil: 'commit' }); await page.waitForFunction(() => window.lay !== undefined); }
  const { widths, heights, ...rest } = how, sizes = width === '' ? widths ?? heights : [Number(width)];
  for (const size of sizes) {
    const got = await page.evaluate(async ([name, as, o]) => window.lay(name, as, o), [`${dir}/${id}`, as, { ...rest, ...(across === '' ? {} : { across: Number(across) }), ...(widths || width !== '' ? { shown: size } : { high: size }), ...(rest.person && HEADS[id] ? { head: HEADS[id] } : {}) }]).catch((e) => ({ fail: e.message.slice(0, 1500) }));
    if (got.fail) { console.log('FAILED', dir, id, got.fail); continue; }
    const f = join(out, as, dir, `${id}${sizes.length > 1 ? `@${size}` : ''}.webp`), d = Buffer.from(got.url.slice(got.url.indexOf(',') + 1), 'base64'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, d); laid++; bytes += d.length; const e = each.get(dir) ?? { files: 0, ms: 0, bytes: 0 }; e.files++; e.ms += got.ms; e.bytes += d.length; each.set(dir, e);
  }
  was += statSync(join(root, dir, `${id}.webp`)).size;
}
for (const [dir, e] of each) console.log(`  ${dir}: ${e.files} files, ${(e.ms / 60000).toFixed(1)} minutes, ${(e.bytes / 1e6).toFixed(1)} MB`);
console.log(`${as}: ${laid} files from ${jobs.length} pictures, ${((Date.now() - t0) / 60000).toFixed(1)} minutes, ${(bytes / 1e6).toFixed(1)} MB (the pictures themselves ${(was / 1e6).toFixed(1)} MB)`);
await b.close(); server.close();

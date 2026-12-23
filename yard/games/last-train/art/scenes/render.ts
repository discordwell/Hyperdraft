// Render both editable opening panels. Run from yard with Node 24.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from '../../../../packages/shell/gfx/browser.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const YARD = resolve(HERE, '../../../..');
const ROOT = resolve(YARD, '..');
const WIDTH = 1672;
const HEIGHT = 941;

type SceneName = 'bbq' | 'losertown';

function parseArgs(argv: readonly string[]): { scenes: SceneName[]; out: string } {
  const scenes: SceneName[] = [];
  let out = join('/tmp', `last-train-scenes-${Date.now()}`);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    if (arg === '--out') out = resolve(argv[++i] ?? out);
    else if (arg === 'bbq' || arg === 'losertown') scenes.push(arg);
    else if (arg === 'all') scenes.push('bbq', 'losertown');
    else throw new Error(`render: unknown argument ${arg}`);
  }
  return { scenes: scenes.length ? scenes : ['bbq', 'losertown'], out };
}

function dataUrl(file: string): string {
  const ext = file.endsWith('.woff2') ? 'font/woff2' : file.endsWith('.png') ? 'image/png' : 'image/webp';
  return `data:${ext};base64,${readFileSync(file).toString('base64')}`;
}

async function bundle(): Promise<string> {
  const req = createRequire(join(YARD, 'packages/shell/package.json'));
  const rolldownAt = createRequire(req.resolve('vite/package.json')).resolve('rolldown');
  const vite = (await import(pathToFileURL(rolldownAt).href)) as { rolldown: (o: unknown) => Promise<{ generate(o: unknown): Promise<{ output: { code: string }[] }>; close(): Promise<void> }> };
  const built = await vite.rolldown({ input: join(HERE, 'page.ts'), platform: 'browser', resolve: { alias: { three: join(YARD, 'packages/shell/node_modules/three') } }, logLevel: 'warn' });
  const generated = await built.generate({ format: 'iife' });
  await built.close();
  return generated.output[0]!.code;
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  const code = await bundle();
  const assetDir = join(ROOT, 'art-runs/yard-last-train/final/night-line');
  const assets = {
    daisyAside: dataUrl(join(HERE, 'assets/daisy_aside.png')),
    daisyLook: dataUrl(join(HERE, 'assets/daisy_look.png')),
    devilBook: dataUrl(join(HERE, 'assets/devil_book.png')),
  };
  const font = dataUrl(join(YARD, 'games/last-train/client/fonts/archivo-words.woff2'));
  mkdirSync(args.out, { recursive: true });
  console.log(`output ${args.out}`);
  const browser = await launch(['--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(`page error: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
    await page.setContent('<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:#21183d}</style></head><body></body></html>');
    for (const scene of args.scenes) {
      await page.evaluate(([s, a, f]) => { (window as unknown as { __SCENE_CONFIG: unknown }).__SCENE_CONFIG = { scene: s, assets: a, font: f }; }, [scene, assets, font] as const);
      await page.addScriptTag({ content: code });
      await page.waitForFunction(() => Boolean((window as unknown as { __lastTrainScene?: unknown }).__lastTrainScene), undefined, { timeout: 30_000 });
      await page.evaluate(async s => { await (window as unknown as { __lastTrainScene: { render(n: string): Promise<void> } }).__lastTrainScene.render(s); }, scene);
      const file = join(args.out, `${scene}.png`);
      await page.screenshot({ path: file, type: 'png', timeout: 60_000 });
      console.log(`${file} ${WIDTH}x${HEIGHT}`);
      if (errors.length) { for (const error of errors.splice(0)) console.error(error); return 1; }
      await page.evaluate(() => { document.body.replaceChildren(); delete (window as unknown as { __lastTrainScene?: unknown }).__lastTrainScene; });
    }
    return 0;
  } finally {
    await browser.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(await main());

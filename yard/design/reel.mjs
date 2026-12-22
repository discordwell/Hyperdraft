import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(new URL('../packages/client/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const directory = process.argv[2];
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-gl=angle','--use-angle=metal'] : ['--enable-unsafe-swiftshader'] });
let frame = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', error => { throw error; });
  for (const game of ['last-train', 'only-skating']) {
    await page.goto(`${process.env.YARD_URL ?? 'http://127.0.0.1:8167/design/'}?game=${game}&motion=lively`);
    await page.waitForSelector('.volume canvas');
    await page.evaluate(() => { stopPlayback = true; main.classList.add('playing'); });
    const clips = game === 'last-train' ? [
      [42, {}], [36, { who: 'enemy0', at: 'player', pose: 'brand_hand', hit: true }],
      [24, { who: 'player', slot: 1, pose: 'couple' }],
      [40, { who: 'player', at: 'enemy0', slot: 1, pose: 'steam_hammer', hit: true, defeat: true }],
    ] : [
      [20, {}], [36, { who: 'player', pose: 'grind' }], [42, { who: 'player', at: 'enemy0', pose: 'kickflip', hit: true }],
      [36, { who: 'enemy1', at: 'player', pose: 'unbending', hit: true }],
      [54, { who: 'player', at: 'enemy0', pose: 'seven_twenty', hit: true, defeat: true }],
      [44, { who: 'enemy0', at: 'player', pose: 'brute', hit: true }],
      [48, { who: 'enemy0', at: 'player', pose: 'attendant', hit: true }],
      [46, { who: 'enemy0', at: 'player', pose: 'vent_maw', hit: true }],
      [48, { who: 'enemy1', at: 'player', pose: 'ash_votary', hit: true }],
      [62, { who: 'enemy0', at: 'player', pose: 'hour_gullet', hit: true }],
      [46, { who: 'enemy0', at: 'player', pose: 'third_shift', hit: true }],
      [48, { who: 'enemy1', at: 'player', pose: 'seam_splitter', hit: true }],
      [56, { who: 'enemy0', at: 'player', pose: 'pit_choir', hit: true }],
      [48, { who: 'player', at: 'enemy0', pose: 'kickflip', hit: true }],
      [52, { who: 'player', pose: 'fist_bump' }],
    ];
    for (const [count, move] of clips) {
      const encounter = ['brute','attendant','vent_maw','hour_gullet','third_shift','pit_choir'].indexOf(move.pose);
      if (encounter >= 0) await page.evaluate(act => {
        start(act); stopPlayback = true; main.classList.add('playing');
      }, encounter + 1);
      if (move.pose === 'couple') await page.evaluate(() => { cars[1] = 'steam_hammer'; layoutStage(); });
      for (let index = 0; index < count; index++) {
        const data = await page.evaluate(([time, move, phase]) => {
          drawStage(time, move, phase);
          return surface.toDataURL('image/jpeg', .94).split(',')[1];
        }, [frame / 24 * 1000, move, index / (count - 1)]);
        await writeFile(join(directory, `${frame++}.jpg`), Buffer.from(data, 'base64'));
      }
    }
  }
} finally {
  await browser.close();
}

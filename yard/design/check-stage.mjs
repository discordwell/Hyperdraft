import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from '../packages/shell/node_modules/vite/dist/node/index.js';
import { resolve } from 'node:path';

const require = createRequire(new URL('../packages/shell/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const root = resolve(import.meta.dirname, '../packages/shell');
const server = await createServer({
  root, configFile: false, appType: 'custom', server: { host: '127.0.0.1', port: 0 },
  resolve: { dedupe: ['react', 'react-dom', 'three', 'pixi.js'] },
  optimizeDeps: { entries: [], include: ['react', 'react-dom/client', 'three', 'pixi.js', 'react/jsx-dev-runtime'] },
  plugins: [{ name: 'preview',
    resolveId(id) { if (id === '/fixture.js') return resolve(root, 'fixture.js'); },
    load(id) {
      if (id === resolve(root, 'fixture.js')) return `import React from 'react'; import { createRoot } from 'react-dom/client'; export {React,createRoot};`;
    },
    configureServer(instance) {
    instance.middlewares.use('/page', (_, response) => {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><body><div id="root"></div></body>');
    });
  } }],
});
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  await server.listen();
  for (const game of ['last-train', 'only-skating']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()); });
    await page.goto(`${server.resolvedUrls.local[0]}page`);
    const path = resolve(root, `../../games/${game}/client/skin/theatre.tsx`);
    const result = await page.evaluate(async ({ game, path }) => {
      const { React, createRoot } = await import('/fixture.js');
      const { Theatre } = await import(`/@fs/${path}`);
      const train = game === 'last-train';
      let time = 0, deliver, api;
      const root = createRoot(document.querySelector('#root'));
      const keys = train ? ['engine', 'player', 'car_coal_shovel', 'car_steam_hammer', 'car_caboose', 'hound'] : ['player', 'trooper'];
      const figures = keys.map((art, index) => ({ id: art, art, kind: 'fighter', feet: { x: 150 + index * 140, y: 300 }, height: 140 }));
      const props = {
        scene: { figures, backdrop: 'test', rect: { x: 0, y: 0, w: 1024, h: 480 }, acting: 'player' },
        replay: { progress: () => null, subscribe: callback => { deliver = callback; return () => {}; }, setReach() {}, setPlaced() {}, setGoing() {} },
        clock: { now: () => time, loop() {} }, motion: () => 'lively', onPresent() {}, onApi: value => { api = value; },
      };
      root.render(React.createElement(Theatre, props));
      for (let attempt = 0; !api && attempt < 60; attempt++) await new Promise(requestAnimationFrame);
      if (!api) throw Error('Theatre did not mount');
      const who = train ? 'car_steam_hammer' : 'player', at = keys.at(-1);
      const send = (beats, snap = false) => deliver({ at: time, beats, dur: 600, replay: 1, snap });
      send([{ beat: 'pose', who, pose: train ? 'steam_hammer' : 'seven_twenty' }, { beat: 'attack', who, at: [at], hits: 1 }]);
      time = 400;
      api.draw();
      const attack = api.probe();
      time = 600;
      send([{ beat: 'hit', who: at, amount: 9 }]);
      const hit = api.probe();
      if (!train) {
        send([{ beat: 'pose', who, pose: 'fist_bump' }]);
        time += 600;
        api.draw();
        if (!api.probe().moving || api.probe().figures.some(item => item.flash)) throw Error('Expected a non-damaging salute');
      }
      send([], true);
      const stopped = !api.probe().moving;
      root.unmount();
      return [attack.figures.length === keys.length, attack.moving, hit.figures.some(item => item.flash), stopped, api === null];
    }, { game, path }).catch(error => { throw Error(`${error}\n${errors.join('\n')}`); });
    assert.deepEqual(errors, []);
    assert.deepEqual(result, [true, true, true, true, true]);
    console.log(`${game} stage passed`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}

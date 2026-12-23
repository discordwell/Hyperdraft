// The first seconds of a match: node begin.mjs <port> <desk|phone> <seed>
const T = process.env.HOME + '/tools/';
const { open } = await import(T + 'browse.mjs'), { film, listenIn } = await import(T + 'film.mjs');
const [port, size = 'desk', seed = '7'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'pokemon', level: 'regular', seed: Number(seed) }) })).json();
const { page, problems, close } = await open({ size, delay: 30 });
await listenIn(page); await page.goto(`${base}/draft/pokemon`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])));
await page.mouse.click(size === 'phone' ? 195 : 860, 20); await wait(1500);
const reel = await film(page, `./shots/film-begin-${size}-${seed}`);
reel.mark('the page is opened'); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk'); await wait(5000);
console.log(JSON.stringify(await reel.end()), await problems()); await close();

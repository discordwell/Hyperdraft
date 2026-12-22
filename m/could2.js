await page.goto('http://127.0.0.1:8262/play/6b4209e26a9d43d8'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(6000);
const at = async (re) => page.evaluate((s) => { const e=[...document.querySelectorAll('.ty-fig')].filter((e)=>new RegExp(s).test(e.getAttribute('aria-label')??'')).pop(); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height*.6]}, re.source);
const [x,y] = await at(/Llanowar/); await page.mouse.click(x,y); await wait(1500); await shot('c1-'+size); return [x,y];

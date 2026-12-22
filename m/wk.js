const bad=[];page.on('pageerror',e=>bad.push(String(e).slice(0,400)));
await page.goto('http://127.0.0.1:8262/draft/mtg/wiki'); await page.waitForSelector('main, .wiki, h1',{timeout:60000}); await wait(5000);
await shot('wiki-top-'+size);
const h=await page.evaluate(()=>document.documentElement.scrollHeight);
await page.evaluate(()=>{const e=[...document.querySelectorAll('h2,h3')].map(x=>x.textContent);window.__h=e}); const heads=await page.evaluate(()=>window.__h.slice(0,40));
await page.evaluate(()=>{const e=document.querySelector('[id^="card-src-cards-llanowar"]');e&&e.scrollIntoView({block:'start'})}); await wait(2500); await shot('wiki-card-'+size);
await page.evaluate(()=>{const e=document.querySelector('[id^="deck-"]');e&&e.scrollIntoView({block:'start'})}); await wait(2500); await shot('wiki-deck-'+size);
return {h,heads,bad};

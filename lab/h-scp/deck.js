const wait = (ms) => new Promise((r) => setTimeout(r, ms)), press = (f) => [...document.querySelectorAll('a,button')].find(f).click();
press((e) => e.textContent.trim() === 'Decks'); await wait(900);
press((e) => /Graves Job/.test(e.textContent)); await wait(1200);
const c = document.querySelectorAll('.wk-cardbox')[1]; c.scrollIntoView({ block: 'center' }); await wait(300);
const r = c.getBoundingClientRect();
return [[r.x + r.width / 2, r.y + r.height / 2].map(Math.round), document.body.innerText.split('\n').filter((l) => /Each theft|against/i.test(l))];

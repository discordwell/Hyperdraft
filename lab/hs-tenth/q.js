const out=[]; await start(B,'hearthstone','regular',9048); await wait(6500);
out.push(await page.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.className+'|'+(b.getAttribute('aria-label')??'')+'|'+b.textContent.trim()).join('\n')));
await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.classList.contains('t-end')||/End turn/.test(b.textContent+(b.getAttribute('aria-label')??'')))?.click());
await wait(1500); await shot('q0'); out.push(JSON.stringify(await state().catch(e=>''+e)).slice(0,600)); await wait(1500); await shot('q1');
return out.join('\n')

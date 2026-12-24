await page2(); await open(20); const out=[];
const st=await find('.','.hs-trough[data-who=you] .hs-stone'); out.push(st.map(s=>s.label+'@'+Math.round(s.x)+','+Math.round(s.y)).join('; '));
const s=st[1]; await go(900,300,4); await go(s.x,s.y,6); await wait(1400); out.push('told: '+await told()); await sh('b1-hover');
await G.P.mouse.down(); await go(s.x+8,s.y-12,3); await wait(700); await sh('b1-up'); out.push('mana: '+await G.P.evaluate(()=>document.querySelector('.hs-mana[data-who=you]').outerHTML.replace(/<path[^>]*>/g,'').slice(0,400)));
await go(900,840,10); await wait(700); await sh('b1-over'); await go(900,300,6); await wait(300); await G.P.mouse.up(); await wait(900); await sh('b1-put');
out.push('after: '+await G.P.evaluate(()=>document.querySelectorAll('.hs-mana .hs-will').length));
return out.join('\n')+'\n'+errs();

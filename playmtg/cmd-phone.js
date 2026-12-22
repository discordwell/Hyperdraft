s.L=log;
await s.st0(); await s.drag(s.id('Lightning Strike'),[45,85],{shot:'phV'}); await s.w(1200); await s.w(3500); await shot('phW'); log(await s.btns()); log((await s.txt()).slice(-150)); log(await problems());
await s.btn(/^Other decks/); await s.w(2500); await shot('phX'); log(page.url());

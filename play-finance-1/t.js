// texts of everything on the board and in the hand, by hovering
S.read = async (names) => { const out = []; for (const n of names) { const a = await S.at(n); if (!a.length) { out.push(n + ' absent'); continue; } const b = a[a.length - 1]; await S.page.mouse.move(864, 640); await sleep(250); await S.page.mouse.move(b.x, b.y, { steps: 3 }); await sleep(1000); const t = (await S.page.innerText('body')).replace(/\n+/g, ' | '); out.push(n + ' :: ' + t.slice(-420)); } return out.join('\n'); };
return 'ok';

const out=[];
for (const [n,S1] of [['desk',D],['phone',P]]) {
  const p=S1.page;
  await p.goto(B+'/draft/hearthstone'); await wait(1500); await S1.shot(n+'-door');
  const id=await p.evaluate(async()=>{const r=await fetch('/api/table',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game:'hearthstone',seed:7,guest:'foe'})});return (await r.json()).id});
  await p.evaluate(()=>{localStorage.clear()});
  await p.goto(B+'/play/'+id); await wait(1800); await S1.shot(n+'-connect');
  out.push(n, await S1.problems());
}
return out;

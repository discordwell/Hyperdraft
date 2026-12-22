S.go=async(tag)=>{const l=await S.watch(tag); const r=[]; const seen=S.seen||(S.seen={}); for(const x of await S.hand()){const nm=x.split(' ').slice(1).join(' '); if(!seen[nm]){seen[nm]=await S.hold(`[data-thing=${x.split(' ')[0]}]`); await S.close(); r.push([nm,seen[nm]]);}} return {l,r,hand:await S.hand(),b:(await S.brief()).filter(x=>!/andles|\|Undo/.test(x))};};
S.undo=async()=>{const ub=await page.getByRole('button',{name:/Undo/}).boundingBox(); await S.tap([ub.x+ub.width/2,ub.y+ub.height/2]); await page.waitForTimeout(1500);};
return 'ok'

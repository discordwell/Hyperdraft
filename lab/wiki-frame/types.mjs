// what the types of the frame's root reach
import fs from 'node:fs'; import path from 'node:path';
const seen=new Map(); const ext=new Map();
const go=(f,from)=>{ if(seen.has(f))return; seen.set(f,from); const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/^(?:import|export)\s[^;]*?from\s+"([^"]+)"/gms)){ const t=m[1]; if(!t.startsWith('.')){if(!ext.has(t))ext.set(t,f);continue} const p=path.resolve(path.dirname(f),t); if(fs.existsSync(p))go(p,f); else ext.set(t,f)} };
go(path.resolve(process.argv[2]),null);
console.log(seen.size,'files with the types'); for(const [t,f] of ext) console.log(t,'<-',f.split('/packages/')[1]);
const via=(x)=>{const out=[];while(x){out.push(x.split('/packages/')[1]);x=seen.get(x)}return out.reverse().join(' > ')};
for(const [f] of seen) if(/shell\/src\/game\.ts$|session\/record\.ts$/.test(f)) console.log(via(f));

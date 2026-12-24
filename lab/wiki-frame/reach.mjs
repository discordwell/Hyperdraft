import fs from 'node:fs'; import path from 'node:path';
const root=process.argv[2]; const seen=new Map(); const ext=new Set();
const go=(f,from)=>{ if(seen.has(f))return; seen.set(f,from); const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/^(import|export)\s+(type\s+)?[^;]*?from\s+"([^"]+)"/gms)){ if(m[2])continue; const t=m[3]; if(!t.startsWith('.')){ext.add(t);continue} const p=path.resolve(path.dirname(f),t); if(fs.existsSync(p))go(p,f); else console.log('missing',t,'in',f)} };
go(path.resolve(root),null);
for(const [f] of seen) console.log(fs.statSync(f).size, f.split('/packages/')[1]); console.log([...ext]);

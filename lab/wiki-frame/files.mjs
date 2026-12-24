// every file the frame's root reaches, its types too
import fs from 'node:fs'; import path from 'node:path';
const seen=new Set(); const go=(f)=>{ if(seen.has(f))return; seen.add(f); for(const m of fs.readFileSync(f,'utf8').matchAll(/^(?:import|export)\s[^;]*?from\s+"([^"]+)"/gms)) if(m[1].startsWith('.')) go(path.resolve(path.dirname(f),m[1])); };
go(path.resolve(process.argv[2])); for(const f of seen) console.log(f.slice(f.indexOf('/yard/')+1));

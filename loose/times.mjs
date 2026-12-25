import fs from 'fs';
const r=JSON.parse(fs.readFileSync('/tmp/cm.json'));let s=0;
for(const f of r.testResults){const t=(f.endTime-f.startTime)/1000;s+=t;console.log(t.toFixed(1),f.assertionResults.length,f.name.split('/table/')[1]);for(const a of f.assertionResults) if(a.duration>+(process.argv[2]??300)||a.status!=='passed')console.log('   ',a.status,Math.round(a.duration),a.title.slice(0,130));}
console.log('sum',s.toFixed(1),r.numPassedTests,r.numFailedTests);

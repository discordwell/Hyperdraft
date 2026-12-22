#!/bin/bash
# s.sh NAME ID [desk|phone]: a screenshot of a match as it stands, with whatever the page says went wrong
echo "const bad=[];page.on('console',m=>{if(m.type()==='error')bad.push(m.text().slice(0,300))});page.on('pageerror',e=>bad.push(String(e).slice(0,400)));await page.goto('http://127.0.0.1:8262/play/$2'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(${4:-5500}); await shot('$1-'+size); return bad.slice(0,6)" | /tmp/m/r ${3:-desk}

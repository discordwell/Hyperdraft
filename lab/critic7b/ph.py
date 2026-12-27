# ph.py name:x,y ... : holds a finger at each, prints; last "term:x,y" also touches the first word in the explanation
import sys,subprocess,json
js="const o=[]; const HH=async(n,x,y)=>{o.push(n+': '+JSON.stringify((await hold(x,y,'p-'+n))?.text??null)); await page.keyboard.press('Escape'); await wait(250)};\n"
for a in sys.argv[1:]:
    n,p=a.split(':'); x,y=p.split(',')
    if n=='term':
        js+=f"await hold({x},{y},'p-term'); await wait(300); const box=await page.evaluate(()=>[...document.querySelectorAll('.t-read .t-term')].map(e=>{{const r=e.getBoundingClientRect();return [e.textContent,e.tagName,Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]}})); o.push(JSON.stringify(box)); if(box[0]){{ await tap(box[0][2],box[0][3]); await wait(700); o.push('after touch: '+JSON.stringify(await read())+' '+page.url().slice(-40)); await shot('p-touched') }}\n"
    else: js+=f"await HH('{n}',{x},{y});\n"
js+="return o.join('\\n')"
print(subprocess.run(['~/lab/critic7b/p'],input=js.encode(),stdout=subprocess.PIPE).stdout.decode()[:7000])

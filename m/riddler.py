import json,re
from PIL import Image, ImageDraw, ImageEnhance
p='~/wt/mtg/frontend/src/table/games/mtg/outlines.json'; raw=open(p).read(); o=json.loads(raw)
old=o['Quantum Riddler']['d']
pts=[tuple(map(int,x)) for x in re.findall(r'(\d+) (\d+)',old)]
i=pts.index((335,266)) if (335,266) in pts else None
mine=[(457,0),(275,0),(283,18),(291,38),(299,48),(284,52),(262,62),(246,69),(232,58),(210,48),(180,40),(150,34),(120,31),(100,33),(85,39),(77,45),(90,54),(110,65),(130,77),(150,87),(170,95),(190,100),(202,99),(209,99),(203,106),(196,114),(186,122),(186,128),(195,135),(205,147),(217,157),(227,168),(233,173),(222,174),(210,171),(199,168),(195,163),(201,157),(188,155),(165,155),(158,166),(148,178),(170,183),(192,186),(199,187),(194,193),(187,204),(180,217),(174,209),(168,197),(160,191),(150,196),(140,206),(128,209),(122,205),(119,190),(117,174),(113,164),(102,166),(96,179),(93,190),(100,197),(100,215),(106,232),(116,240),(127,239),(129,250),(125,259),(108,254),(90,236),(74,212),(63,186),(57,166),(53,167),(57,188),(67,216),(84,246),(104,267),(121,277),(135,282),(150,286),(175,286),(195,280),(207,270),(204,283),(199,293),(190,300),(188,306),(193,310),(195,316),(205,320),(213,319),(219,322),(221,327),(216,336),(218,341),(225,335),(232,336),(231,343),(236,345),(243,335),(251,329),(255,321),(256,312),(254,300),(259,288),(272,288),(281,290),(280,308),(276,335),(267,370),(255,403),(244,436),(256,421),(270,396),(282,366),(290,330),(294,290),(291,262),(289,249),(304,257)]
new=mine+pts[i:]
d='M'+'L'.join(f'{x} {y}' for x,y in new)+'Z'
xs=[a for a,_ in new]; ys=[b for _,b in new]; box=[min(xs),min(ys),max(xs)-min(xs),max(ys)-min(ys)]
print(old[-30:],box)
m=ImageEnhance.Brightness(Image.open('/tmp/m/shots/qr.webp').convert('RGB')).enhance(1.6).resize((1252,914)); k=ImageDraw.Draw(m); k.line([(x*2,y*2) for x,y in new+[new[0]]],fill=(255,255,0),width=2); m.crop((60,0,960,900)).save('/tmp/m/shots/h2.png')
o['Quantum Riddler'].update(d=d,box=box,tall=250)
import sys
if len(sys.argv)>1:
    line=lambda n,c: json.dumps({n:c},separators=(',',':'))[1:-1]
    a=raw.index('"Quantum Riddler"'); b=raw.index('\n',a) ; print(repr(raw[a:a+60]), repr(raw[b-5:b+3]))
    json.dump(o,open('/tmp/m/outlines.new','w'))
lines=raw.split('\n'); j=next(n for n,l in enumerate(lines) if l.startswith('"Quantum Riddler"'))
c=o['Quantum Riddler']; c['lift']=0.16
keep=json.loads('{'+lines[j].rstrip(',')+'}')['Quantum Riddler']
lines[j]='"Quantum Riddler": '+json.dumps({k:c[k] for k in keep},separators=(',',':'))+(',' if lines[j].endswith(',') else '')
open(p,'w').write('\n'.join(lines))

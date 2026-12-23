from PIL import Image, ImageDraw, ImageFilter
a=Image.open('~/pictures/frontend/public/scp-art/kbo/kbo-hero-rook-team-helix.png').convert('RGB')
c=a.crop((0,238,375,967)); K=4
P=[(127,96),(126,62),(139,41),(165,28),(195,24),(226,36),(245,58),(251,88),(264,92),(300,99),(325,110),(337,130),(338,236),(347,242),(348,268),(345,308),(346,325),(341,333),(338,330),(339,438),(329,446),(305,432),(297,425),(299,455),(301,480),(298,520),(306,548),(314,563),(307,585),(290,592),(287,615),(289,640),(308,648),(318,664),(306,681),(270,700),(250,714),(232,712),(227,690),(225,640),(223,600),(216,570),(214,530),(213,500),(205,514),(190,515),(178,500),(168,470),(158,445),(148,427),(126,414),(119,440),(108,451),(111,419),(100,416),(95,446),(79,440),(84,400),(75,361),(60,355),(50,312),(42,290),(40,276),(18,270),(13,250),(19,215),(35,190),(55,160),(75,138),(82,124),(100,121),(110,111),(130,107)]
m=Image.new('L',(c.width*K,c.height*K),0); ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in P],fill=255); m=m.filter(ImageFilter.GaussianBlur(3.2*K)).point(lambda v:max(0,min(255,int((v-128)*6+128)))).resize(c.size,Image.LANCZOS)
pad=14; full=Image.new('L',(c.width+2*pad,c.height+2*pad),0); full.paste(m,(pad,pad))
rim=full.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(3)).point(lambda v:max(0,min(255,int((v-110)*7))))
lift=lambda v:min(255,int(255*((v/255)**.5)*1.08))
from PIL import ImageEnhance
img=Image.new('RGB',full.size,(0,0,0)); img.paste(c.point(lift),(pad,pad))
out=Image.new('RGB',full.size,(250,246,234)); out.paste(img,(0,0),full.filter(ImageFilter.GaussianBlur(.6))); out=out.convert('RGBA'); out.putalpha(rim)
out=out.crop(out.getchannel('A').getbbox()); k=560/out.height; out=out.resize((round(out.width*k),560),Image.LANCZOS)
out.save('~/lab/mend2-scp/cut/helix.webp',quality=86); print(out.size)
W=Image.new('RGB',(1100,1100),(60,140,140))
o=Image.open('~/wt/mend2-scp/frontend/src/table/games/scp/people/helix.webp').convert('RGBA'); W.paste(o,(10,10),o); W.paste(out,(300,10),out)
s=Image.open('~/wt/mend2-scp/frontend/src/table/games/scp/people/sato.webp').convert('RGBA'); print(s.size); W.paste(s,(600,10),s)
for i,p in enumerate((o,out,s)): q=p.copy(); q.thumbnail((140,140)); W.paste(q,(20+i*160,620),q)
W.save('~/lab/mend2-scp/helix4.png')

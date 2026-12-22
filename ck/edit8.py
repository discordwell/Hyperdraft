exec(open('/tmp/ck/edit1.py').read().split("ed('room.js',")[0])
def sub(f,pairs):
    t=open(f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w').write(t)
sub('machines.js',[("function plate(g,face,side,flip=1){const {x,y,w}=L.face,","function plate(g,face,side,flip=1){const {y,w}=L.face,x=L.face.x+(L.face.dx||0),")])
sub('main.js',[
 ("function tick(t){stands()\n","function tick(t){stands();L.face.dx=mix(L.face.dx||0,phone&&M.seat=='op'?56:0,ease(.2))\n"),
 ("H-79,w:W-L.undo.x+27,h:78}","H-83,w:W-L.undo.x+27,h:81}"),
])
sub('room.js',[("hand:{x0:22,x1:374,","hand:{x0:27,x1:376,"),("undo:{x:262,y:H-47,r:24},end:{x:335,y:H-47,r:31}","undo:{x:262,y:H-51,r:24},end:{x:335,y:H-51,r:31}")])
sub('play.js',[("const yb=y+Math.min(it.h/2,b.h*.5)-q*.25;if(k)","const yb=y+Math.min(it.h/2,b.h*.5)-q*.25;if(phone&&i%2==0)x=b.x-Math.min(it.w/2,b.w*.47)+q*.8+(p&&k?q*2.25:0);if(k)")])

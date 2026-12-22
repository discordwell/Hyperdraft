from lib import *
import socket, os
rss=lambda: int(os.popen("ps -o rss= -p $(cat /tmp/look3/pid)").read())//1024
c,m=new("hearthstone"); s=call("sit",code=c,name="x")[1]; h=handles(s)
print("rss",rss())
# whose answers tell inner things?
for mv in (["\x00"*50000],["a"]*9000,[""],[],["{}"],["../../etc"],[h[0]]*3000,["None"],"notalist",[1,2],[None],[["x"]]):
    try: t,p=call("play",code=c,moves=mv); print(repr(mv)[:25],round(t,1),p[:230].replace("\n"," | "))
    except Exception as e: print(repr(mv)[:25],repr(e), getattr(e,"read",lambda:b"")()[:200])
# asked and gone
def gone(i):
    c2,_=codes[i%len(codes)]
    b=json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"play","arguments":{"code":c2,"moves":[H[i%len(codes)]]}}}).encode()
    k=socket.create_connection(("127.0.0.1",8431)); k.sendall(b"POST /mcp HTTP/1.1\r\nHost: x\r\nContent-Type: application/json\r\nAccept: application/json, text/event-stream\r\nContent-Length: %d\r\n\r\n"%len(b)+b); time.sleep(.2); k.close()
codes=[new("kindling") for _ in range(10)]; H=[handles(call("look",code=a)[1])[0] for a,_ in codes]
with ThreadPoolExecutor(50) as ex: list(ex.map(gone,range(400)))
b=time.time(); print("page while 400 abandoned:",round(http("/api/table/games")[0],2))
time.sleep(25); v,_=new("kindling"); hh=handles(call("look",code=v)[1]); t,p=call("play",code=v,moves=[hh[0]]); print("afterwards",round(t,1),"WINS" in p,"rss",rss())
t,p=call("look",code=codes[0][0]); print("a seat of theirs",round(t,1),p[:80].replace("\n"," "))
# the person concedes while a line is weighed
c,m=new("hearthstone",against="person"); call("sit",code=c,name="x")
st=http(f"/api/table/{m}")[1]; print("moving",st["moving"], "code shown", st["guest"]["code"])

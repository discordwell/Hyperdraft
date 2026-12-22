from lib import *
import socket, sys
def gone(tool,args):
    b=json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":tool,"arguments":args}}).encode()
    k=socket.create_connection(("127.0.0.1",8431)); k.sendall(b"POST /mcp HTTP/1.1\r\nHost: x\r\nContent-Type: application/json\r\nAccept: application/json, text/event-stream\r\nContent-Length: %d\r\n\r\n"%len(b)+b); time.sleep(.2); k.close()
for tool in ("wait","play","wait","play"):
    codes=[new("kindling") for _ in range(10)]; H=[handles(call("look",code=a)[1])[0] for a,_ in codes]
    arg=lambda i: {"code":codes[i%10][0],**({"moves":[H[i%10]]} if tool=="play" else {})}
    with ThreadPoolExecutor(50) as ex: list(ex.map(lambda i: gone(tool,arg(i)),range(200)))
    lag=[]
    e=time.time()+18
    while time.time()<e: lag.append(round(http("/api/table/games")[0],2)); time.sleep(.5)
    print(tool,"page times",lag,flush=True); time.sleep(6)

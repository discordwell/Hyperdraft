import gc, time, sys, threading
sys.path.insert(0, ".")
t = {}
def look(phase, info):
    if phase == "start": t["at"] = time.perf_counter()
    else:
        d = time.perf_counter() - t["at"]
        if d > 0.04: print(f"GC gen{info['generation']} {d*1000:.0f} ms in {threading.current_thread().name}", flush=True)
gc.callbacks.append(look)
import uvicorn
uvicorn.run("src.server.main:socket_app", port=int(sys.argv[1]), log_level="warning")

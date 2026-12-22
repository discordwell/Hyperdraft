import gc, time
b=[0]; tops=[]
def cb(phase, info):
    if phase=="start": b[0]=time.monotonic()
    else: tops.append((round(time.monotonic()-b[0],2), info["generation"], info["collected"]))
gc.callbacks.append(cb)
import atexit; atexit.register(lambda: print("   gc stops:", sorted(tops)[-4:], "in all", round(sum(t[0] for t in tops),2)))
import resource; atexit.register(lambda: print("   MB at most", resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024))
exec(compile(open("/tmp/look9_slow.py").read(), "slow", "exec"))

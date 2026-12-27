import sys; sys.path.insert(0,'.'); sys.path.insert(0,'/tmp')
import q1, time
t=time.process_time()
print([q1.match("Druid",b,3,"quick","quick") for b in q1.C], time.process_time()-t)

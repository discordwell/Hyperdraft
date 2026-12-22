# soon.py: a server on 8242 whose overtime comes early, to look at the clock
import sys
sys.path.insert(0, '~/wt/clankers')
import src.engine.clankers_core as C
C.OVERTIME = 9
import uvicorn
from src.server.main import socket_app
uvicorn.run(socket_app, host='127.0.0.1', port=8242, log_level='warning')

import sys, os; sys.path.insert(0, os.getcwd())
import uvicorn
from src.server import bot_room
bot_room.LONGEST = 1200
from src.server.main import socket_app
uvicorn.run(socket_app, host="127.0.0.1", port=8207)

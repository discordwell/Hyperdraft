import sys; sys.path.insert(0,'/tmp/scp-even-head')
from dataclasses import replace
from src.ai.scp import bot
bot.LEVELS['hard']=replace(bot.LEVELS['hard'],sure=0)
import pytest; sys.exit(pytest.main(['-q','--no-header','-p','no:cacheprovider','/tmp/scp-even-head/tests/ai/scp/test_win.py']))

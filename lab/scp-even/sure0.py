import sys; sys.path.insert(0,'~/wt/scp-balance')
from dataclasses import replace
from src.ai.scp import bot
bot.LEVELS['hard']=replace(bot.LEVELS['hard'],sure=0)
import pytest; sys.exit(pytest.main(['-q','--no-header','-p','no:cacheprovider','~/wt/scp-balance/tests/ai/scp/test_win.py']))

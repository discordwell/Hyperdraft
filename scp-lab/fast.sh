#!/bin/bash
# builds a slim compiled copy of the SCP core and bots in ~/scp-lab/fast
W=~/wt/scp; F=~/scp-lab/fast; rm -rf $F; mkdir -p $F/src/engine $F/src/cards/scp $F/src/ai/scp $F/src/ai/core
touch $F/src/__init__.py $F/src/engine/__init__.py $F/src/cards/__init__.py $F/src/ai/__init__.py $F/src/ai/scp/__init__.py $F/src/ai/core/__init__.py $F/src/cards/scp/__init__.py
cp $W/src/engine/scp_core.py $F/src/engine/; cp $W/src/cards/scp/{guards,thieves,site}.py $F/src/cards/scp/
cp $W/src/ai/scp/{quick,value,bot,port}.py $F/src/ai/scp/; cp $W/src/ai/scp/weights.json $F/src/ai/scp/ 2>/dev/null; cp $W/src/ai/core/port.py $F/src/ai/core/
cd $F; ~/scp-lab/cy/bin/cythonize -q -i -3 -j 4 -X infer_types=True src/engine/scp_core.py src/ai/scp/quick.py src/ai/scp/value.py src/ai/scp/bot.py src/ai/scp/port.py src/cards/scp/guards.py src/cards/scp/thieves.py 2>&1 | grep -iE "error" | head
ls src/*/scp*.so src/ai/scp/*.so

#!/bin/bash
# bash zetonline.sh "omschrijving" : bouwt de webapp, zet hem in main en de bron in branch bron
set -e; cd /home/claude/web && node bouw.js; cd /home/claude/dijkwacht-repo; find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +; cp -r /home/claude/web/uit/. .; git add -A; git commit -qm "$1" || true; git push origin main 2>&1 | tail -1
sed -i "s/'v1')/'v1')/" /tmp/kopie.py; python3 -I /tmp/kopie.py > /dev/null; cp /home/claude/web/{bouw.js,web.js,sw.bron.js,zetonline.sh} /tmp/bron/web/; cp /tmp/kopie.py /tmp/bron/web/; cd /tmp/bron; rm -rf test/paden/kopie-voor test/v1; sed -i '/<meta name="claude:search"/d' spel/index.html; git add -A; git commit -qm "$1" || true; git push origin bron 2>&1 | tail -1

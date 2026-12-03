#!/bin/bash
# Records the computer and phone version of each video id given, on one local server port with its own database copy.
# Usage: PORT=8791 DEMO=<dir with seed.sql, judged.sql, cookies.json> scripts/tutorials/rerecord-all.sh id id ...
# Outputs go to $S/out (computer) and $S/outm (phone); finished versions are listed in $S/rr.done as "id:d" / "id:m", failures in $S/rr.failed.
# Run several with different ports to record in parallel (each port needs: npx wrangler d1 migrations apply socal-lights --local --persist-to /tmp/state-<port>).
cd "$(dirname "$0")/../.."
S=${S:-/tmp/claude-0/-home-user-socal-lights-app/a6006ced-60e4-514a-904a-06730a07b2af/scratchpad}
export TTS_ENGINE=kokoro KOKORO_VOICE=af_heart PORT=${PORT:-8791}; touch $S/rr.done $S/rr.failed
for id in "$@"; do
  for k in d m; do
    grep -qx "$id:$k" $S/rr.done && continue
    for try in 1 2; do
      res=$(MOBILE=$([ $k = m ] && echo 1 || echo 0) scripts/tutorials/rec1.sh $id 2>&1 | tail -25)
      if echo "$res" | grep -q " length " && ! echo "$res" | grep -q "QA FAILED"; then echo "$id:$k" >> $S/rr.done; echo "$(date +%T) done $id:$k $(echo "$res" | grep ' length ')" >> $S/rr.log; break; fi
      echo "$(date +%T) FAILED $id:$k try $try: $(echo "$res" | grep -m1 'Error\|FAILED' | cut -c1-200)" >> $S/rr.log
      [ $try = 2 ] && echo "$id:$k" >> $S/rr.failed
    done
  done
done
echo "$(date +%T) WORKER $PORT FINISHED" >> $S/rr.log

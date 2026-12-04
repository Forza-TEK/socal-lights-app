# SoCal Lights social pipeline (see Project doc "SoCal-Lights-posting-runbook")
- narr.py  : Kokoro male voice (am_michael) with correct "SoCal" phonemes -> narr.wav
- build.py : renders the 1080x1920 Short (PIL frames -> ffmpeg), mixes narr.wav + synthesized Jingle Bells
- frames/  : 540x960 app screenshots used by build.py (replace per event)
Push finished MP4s to media/ on this branch (social-media); public raw URL is the upload source.

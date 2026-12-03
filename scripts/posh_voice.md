# Posh voice-over in the reference soundtrack

`public/posh/ref_audio_posh.wav` (intermediate) = reference soundtrack with "Tuxedo Society"
replaced by new lines in the cloned voices ("Last night at Posh.", "Welcome to the dinner circle.",

1. `python3 -m demucs --two-stems=vocals -n htdemucs public/posh/ref_audio.wav`
2. Narrator prompt = vocals 0.84–2.66 s ("Previously on Tuxedo Society").
3. Chatterbox TTS (`ChatterboxTTS.from_pretrained`), text "Previously on Posh.",
   exaggeration 0.4, cfg_weight 0.6, seed 5; keep only "Posh" (0.89–1.42 s).
4. Mix: original audio up to the end of "on" (1.72 s, before the T of "Tuxedo"), then the instrumental stem
   until 2.66 s (20/30 ms crossfades); "Posh" placed at 1.84 s, loudness-matched to the
   original "Tuxedo Society".
5. `posh_soundtrack.wav` = that mix untouched, faded out (cos^2) from
   20.92 s to 22.44 s under the Duomo, then silence to 24 s for the end logo.

## Render

```bash
npx remotion render PoshRecap out/PoshRecap.mp4 --browser-executable=/opt/pw-browsers/chromium --crf=16 --concurrency=1
```

`--concurrency=1` + intra-only proxies: with parallel tabs OffthreadVideo
occasionally returned a wrong/garbled frame (one-frame jerks).

## v10 voices

Takes from 12 Chatterbox settings per line (exaggeration 0.3/0.5/0.7 x cfg 0.3/0.6 x
temperature 0.6/0.9), each also passed through ChatterboxVC with the original
speaker as target; picked by speaker-embedding similarity to the original line
(Chatterbox VoiceEncoder) among takes Whisper transcribes correctly. Chosen:
`public/posh/voice/` n_9, l1_7, l2_2v, l3_8, mixed with

```bash
python3 scripts/make_posh_voice.py <scratch> public/posh/voice n_9 l1_7 l2_2v l3_8 1.5 2.0 2.0 1.6
```

## v11 voices (ElevenLabs, from the client)

`public/posh/voice/el_n.wav` (narrator, atempo 1.12 to fit), `el_l1.wav`, `el_l3.wav`;
"Black tie. No rules." has no voice yet (its subtitle is commented out). EQ-matched to the
original lines, small synthetic room (wet 0.22), soft-limited:

```bash
python3 scripts/make_posh_voice.py <scratch> public/posh/voice el_n el_l1 - el_l3 0.8 0.8 0 0.8 0.22
```

# Posh voice-over in the reference soundtrack

`public/posh/ref_audio_posh.wav` (intermediate) = reference soundtrack with "Tuxedo Society"
replaced by "Posh" in the narrator's cloned voice:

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

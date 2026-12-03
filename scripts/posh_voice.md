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
5. `posh_soundtrack.wav` = that mix with two bars of the groove removed
   (18.58 -> 22.41 s, downbeat to downbeat at ~125 BPM, 15 ms crossfade),
   padded with silence to 25.8 s for the end logo.

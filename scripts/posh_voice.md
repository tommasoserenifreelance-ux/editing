# Posh voice-over in the reference soundtrack

`public/posh/ref_audio_posh.wav` = reference soundtrack with "Tuxedo Society"
replaced by "Posh" in the narrator's cloned voice:

1. `python3 -m demucs --two-stems=vocals -n htdemucs public/posh/ref_audio.wav`
2. Narrator prompt = vocals 0.84–2.66 s ("Previously on Tuxedo Society").
3. Chatterbox TTS (`ChatterboxTTS.from_pretrained`), text "Previously on Posh.",
   exaggeration 0.4, cfg_weight 0.6, seed 5; keep only "Posh" (0.89–1.42 s).
4. Mix: original audio, except 1.50–2.66 s where the instrumental stem is used
   (30 ms crossfades); "Posh" placed at 1.555 s, loudness-matched to the
   original "Tuxedo Society".

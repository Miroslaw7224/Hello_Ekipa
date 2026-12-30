"""Mówi kwestie lokalnym XTTS-v2 (instalacja z Czytnika). Wejście: JSON [{plik, zapisy, jez, glos, proby}], wyjście: <plik>~<próba>.wav.
Uruchamia to generuj.ts; model ma licencję niekomercyjną (CPML), więc nagrania są tylko robocze."""
import contextlib
import json
import os
import sys

import librosa
import numpy as np
import soundfile as sf
import torch
from TTS.api import TTS

HZ = 24000
RMS = 0.11  # głośność zbliżona do nagrań w public/glosy

zadania = json.load(open(sys.argv[1], encoding="utf-8"))
model = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to("cuda").synthesizer.tts_model
for z in zadania:
    g = model.speaker_manager.speakers[z["glos"]]
    os.makedirs(os.path.dirname(z["plik"]), exist_ok=True)
    for proba in z["proby"]:
        torch.manual_seed(1000 + proba)
        with contextlib.redirect_stdout(sys.stderr):
            wynik = model.inference(z["zapisy"][proba % len(z["zapisy"])], z["jez"], g["gpt_cond_latent"].to("cuda"), g["speaker_embedding"].to("cuda"), temperature=0.65, repetition_penalty=5.0, enable_text_splitting=False)
        y, _ = librosa.effects.trim(np.asarray(wynik["wav"], dtype=np.float32), top_db=38)
        y = y * min(RMS / max(1e-4, float(np.sqrt(np.mean(y**2)))), 0.95 / max(1e-4, float(np.abs(y).max())))
        sf.write(f"{z['plik']}~{proba}.wav", np.concatenate([np.zeros(HZ // 10, np.float32), y, np.zeros(HZ // 6, np.float32)]), HZ)

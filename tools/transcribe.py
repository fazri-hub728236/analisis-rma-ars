"""Word timings for narasi.wav with faster-whisper "small" (Indonesian).

    python tools/transcribe.py      -> tools/whisper_raw.json

The raw words are then aligned to naskah.txt by tools/build_captions.py.
"""

import json
from pathlib import Path

import subprocess

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
script = (ROOT / "naskah.txt").read_text(encoding="utf-8")

# decode with ffmpeg (the installed PyAV is too new for faster-whisper 1.2.1)
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / "narasi.wav"), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0

model = WhisperModel("small", device="cpu", compute_type="int8")
segments, info = model.transcribe(
    audio,
    language="id",
    word_timestamps=True,
    beam_size=5,
    vad_filter=False,
    initial_prompt="Arsenal, Real Madrid, Ødegaard, Gyökeres, Mbappé, Hincapié, Diomande, Valverde, Camavinga, Bellingham, Saliba, Arteta, Konsa, Declan Rice.",
)
words = []
for seg in segments:
    for w in seg.words:
        words.append({"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "p": round(w.probability, 3)})

(ROOT / "tools" / "whisper_raw.json").write_text(json.dumps({"duration": info.duration, "words": words}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(words), "words, audio", info.duration)

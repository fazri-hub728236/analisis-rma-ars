"""Align whisper word timings to naskah.txt, then write captions.json and scenes.json.

    python tools/build_captions.py

- Every caption word is spelled exactly as in naskah.txt (names included: Ødegaard, Gyökeres,
  Mbappé, Hincapié). Whisper only supplies the times.
- Script words whisper heard differently (or merged/split) get times shared out over the gap
  between their matched neighbours, by character length.
- Each paragraph of naskah.txt is one scene. A scene starts at its first word; it ends where the
  next one starts; the last ends 2 s after the narration's last word.
Source files (naskah.txt, narasi.wav) are only read.
"""

import difflib
import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
raw = json.loads((ROOT / "tools" / "whisper_raw.json").read_text(encoding="utf-8"))
paras = [p.strip() for p in (ROOT / "naskah.txt").read_text(encoding="utf-8").splitlines() if p.strip()]
assert len(paras) == 9, len(paras)

dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / "narasi.wav")], capture_output=True, text=True).stdout)


def norm(t):
    t = unicodedata.normalize("NFKD", t.lower().replace("ø", "o"))
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", t)


# script tokens (hyphenated words like "empat-dua" stay one caption word)
script = []
for si, p in enumerate(paras, start=1):
    for tok in p.split():
        script.append({"text": tok, "scene": si})

# whisper tokens: split a hyphenated word whisper wrote as one, so both sides compare alike
heard = [w for w in raw["words"] if norm(w["text"])]
a = [norm(w["text"]) for w in script]
b = [norm(w["text"]) for w in heard]

times = [None] * len(script)
sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1):
            times[i1 + k] = (heard[j1 + k]["start"], heard[j1 + k]["end"])
    elif tag == "replace" and j2 > j1:
        # same stretch heard differently: spread that stretch's time over the script words
        t0, t1 = heard[j1]["start"], heard[j2 - 1]["end"]
        lens = [max(1, len(a[i])) for i in range(i1, i2)]
        tot, acc = sum(lens), 0
        for k, i in enumerate(range(i1, i2)):
            s = t0 + (t1 - t0) * acc / tot
            acc += lens[k]
            times[i] = (s, t0 + (t1 - t0) * acc / tot)

# anything still missing: fill the gap between neighbours
i = 0
while i < len(times):
    if times[i] is None:
        j = i
        while j < len(times) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(times) else dur
        lens = [max(1, len(a[k])) for k in range(i, j)]
        tot, acc = sum(lens), 0
        for k in range(i, j):
            s = t0 + (t1 - t0) * acc / tot
            acc += lens[k - i]
            times[k] = (s, t0 + (t1 - t0) * acc / tot)
        i = j
    else:
        i += 1

words = []
for w, (s, e) in zip(script, times):
    words.append({"text": w["text"], "start": round(s, 3), "end": round(max(e, s + 0.05), 3), "scene": w["scene"]})

matched = sum(1 for tag, i1, i2, *_ in sm.get_opcodes() if tag == "equal" for _ in range(i2 - i1))
narr_end = words[-1]["end"]
(ROOT / "captions.json").write_text(json.dumps({
    "source": "narasi.wav",
    "model": "faster-whisper small (id)",
    "spelling": "naskah.txt",
    "audio_duration": round(dur, 3),
    "narration_end": narr_end,
    "words": words,
}, ensure_ascii=False, indent=1), encoding="utf-8")

scenes = []
for si, p in enumerate(paras, start=1):
    first = next(w for w in words if w["scene"] == si)
    scenes.append({"id": si, "start": first["start"] if si > 1 else 0.0, "first_sentence": re.split(r"(?<=[.!?])\s", p)[0]})
for k, s in enumerate(scenes):
    s["end"] = scenes[k + 1]["start"] if k + 1 < len(scenes) else round(narr_end + 2.0, 3)
    s["duration"] = round(s["end"] - s["start"], 3)
(ROOT / "scenes.json").write_text(json.dumps({"total_duration": scenes[-1]["end"], "scenes": [{k: s[k] for k in ("id", "start", "end", "duration", "first_sentence")} for s in scenes]}, ensure_ascii=False, indent=1), encoding="utf-8")

print(f"script words {len(script)}, heard {len(heard)}, matched exactly {matched}, narration ends {narr_end}, film {scenes[-1]['end']}")

"""Build the film's full soundtrack as assets/audio/mix.m4a (read-only sources stay untouched).

- narasi.wav: the lead voice, delayed by the 0.8 s cover.
- musik.mp3: from 0, 30 %, ducked under the narration (sidechain), 2 s fade-out at the end.
- sfx/penonton_ramai.mp3: looped through scenes 1-5 at 8 %, fades out into scene 6.
- every other cue is placed on a word time from captions.json (or a visual time from the scenes),
  60 % unless the cue says otherwise.
- the result is loudness-normalised to -14 LUFS integrated, -1 dBTP (two-pass loudnorm).

Run: python tools/build_audio.py
"""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COVER = 0.8
TOTAL = 128.44
SFX = ROOT / "sfx"
OUT = ROOT / "assets" / "audio" / "mix.m4a"

words = json.loads((ROOT / "captions.json").read_text(encoding="utf-8"))["words"]
scenes = {s["id"]: s for s in json.loads((ROOT / "scenes.json").read_text(encoding="utf-8"))["scenes"]}


def bare(t):
    return re.sub(r"[^\w-]", "", t.lower())


def w(scene, text, nth=1, edge="start"):
    """Narration time of the nth word in a scene that starts with text."""
    hits = [x for x in words if x["scene"] == scene and bare(x["text"]).startswith(text)]
    return hits[nth - 1][edge]


def sc(n):
    return scenes[n]["start"]


cues = []  # (file, film time in narration seconds or absolute with cover flag, volume)


def cue(name, t, vol=0.6, absolute=False):
    cues.append((name, t if absolute else t + COVER, vol))


# cover
cue("impact.mp3", 0.12, absolute=True)
# scene 1
cue("whoosh.mp3", sc(1))
cue("glitch.mp3", 9.8)  # goal line fills fast
cue("whoosh.mp3", 11.3)  # rewind
# scene 2
cue("peluit_kickoff.mp3", sc(2))
cue("swoosh_panah.mp3", w(2, "mengirim"))
cue("impact.mp3", w(2, "satu-nol"))
cue("sorakan_gol.mp3", w(2, "satu-nol"), 0.4)
# scene 3
cue("swoosh_panah.mp3", w(3, "umpan"))
cue("impact.mp3", w(3, "dua-nol"))
cue("sorakan_gol.mp3", w(3, "dua-nol"), 0.4)
cue("ding.mp3", w(3, "empat"))  # "… baru berjalan empat menit"
# scene 4
cue("impact.mp3", 39.9)  # Ødegaard's goal flash
cue("sorakan_gol.mp3", 39.9, 0.3)
riser_len = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(SFX / "riser.mp3")]))
cue("riser.mp3", w(4, "jebakannya") - riser_len)  # ends right on the word
cue("glitch.mp3", w(4, "jebakannya"))
cue("swoosh_panah.mp3", w(4, "menemukan"))
cue("impact.mp3", w(4, "gol"))
cue("sorakan_gol.mp3", w(4, "gol"), 0.4)
cue("ding.mp3", w(4, "assist"))
# scene 5
cue("impact.mp3", w(5, "tiga-dua"))
cue("sorakan_gol.mp3", w(5, "tiga-dua"), 0.3)
cue("impact.mp3", w(5, "empat-dua"))
cue("sorakan_gol.mp3", w(5, "empat-dua"), 0.4)
cue("peluit_akhir.mp3", w(5, "empat-dua", edge="end") + 0.3)  # half-time
# scene 6 — stat cards (times match js/scenes/s06.js)
cue("whoosh.mp3", sc(6))
for t_card, t_count in [(71.7, 72.2), (74.1, 74.3), (77.5, 77.7), (80.9, 81.1)]:
    cue("pop.mp3", t_card)
    for i in range(9):  # numbers count up over 0.9 s
        cue("tick.mp3", t_count + i * 0.1, 0.3)
cue("ding.mp3", w(6, "momen"))
# scene 7
cue("whoosh.mp3", sc(7))
cue("pop.mp3", w(7, "arteta"))  # substitution card (s07.js: 92.26)
cue("impact.mp3", 95.75, 0.3)  # post
cue("impact.mp3", 96.62, 0.3)  # post
cue("peluit_akhir.mp3", w(7, "sudah"))
# scene 8 — fact cards (s08.js)
for t_page in (102.6, 106.7, 109.9, 114.56):
    cue("pop.mp3", t_page)
for i in range(8):
    cue("tick.mp3", 110.3 + i * 1.9 / 7, 0.3)
cue("ding.mp3", w(8, "messi"))
# scene 9
cue("whoosh.mp3", sc(9))
cue("pop.mp3", 120.2)  # question
cue("ding.mp3", 125.64 + 0.15)  # FOLLOW card (film.js)

crowd_end = sc(6) + COVER

inputs = ["-i", str(ROOT / "narasi.wav"), "-i", str(ROOT / "musik.mp3"), "-stream_loop", "-1", "-i", str(SFX / "penonton_ramai.mp3")]
for name, _, _ in cues:
    inputs += ["-i", str(SFX / name)]

ms = lambda t: max(0, int(round(t * 1000)))
f = []
f.append(f"[0:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms(COVER)}:all=1,apad=whole_dur={TOTAL},asplit=2[voice][key]")
f.append(
    "[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.30,"
    f"atrim=0:{TOTAL},afade=t=out:st={TOTAL - 2}:d=2[mus0]"
)
f.append("[mus0][key]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=450:makeup=1[mus]")
f.append(
    f"[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{crowd_end + 1.2},volume=0.08,"
    f"afade=t=out:st={crowd_end - 0.3}:d=1.5[crowd]"
)
labels = ["[voice]", "[mus]", "[crowd]"]
for i, (name, t, vol) in enumerate(cues):
    k = i + 3
    f.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={ms(t)}:all=1[c{i}]")
    labels.append(f"[c{i}]")
f.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=first,atrim=0:{TOTAL}[mix]")
graph = ";".join(f)

OUT.parent.mkdir(parents=True, exist_ok=True)
tmp = OUT.with_name("mix_raw.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[mix]", "-ar", "48000", str(tmp)], check=True)

# two-pass loudnorm to -14 LUFS / -1 dBTP
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(meas[meas.rindex("{"): meas.rindex("}") + 1])
ln = (
    f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
    f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", ln, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(OUT)], check=True)
tmp.unlink()
print(f"{len(cues)} cues; wrote {OUT.relative_to(ROOT)}")

# Makes public/audio/placeholder-track.m4a (run with the .tools/rembg python, then
# afconvert -f m4af -d aac -b 96000 track.wav public/audio/placeholder-track.m4a).

# Placeholder track: a soft, slow four-chord loop (electric-piano-like plucks, round bass,
# brushed hats), made from scratch so there is nothing to license. 72 bpm, 32 beats.
import sys, wave
import numpy as np

SR = 44100
BPM = 72
beat = 60 / BPM
bars = 8
length = int(SR * beat * 4 * bars)
out = np.zeros(length)

def note(freq, start, dur, vol, decay=2.2, bright=0.25):
    n0 = int(start * SR)
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * decay) * np.minimum(1, t / 0.008)
    w = np.sin(2 * np.pi * freq * t) + bright * np.sin(4 * np.pi * freq * t) * np.exp(-t * 6)
    w += 0.08 * np.sin(2 * np.pi * freq * 1.003 * t)  # slight chorus
    seg = (w * env * vol)
    end = min(length, n0 + n)
    out[n0:end] += seg[: end - n0]
    if n0 + n > length:  # wrap the tail so the loop is seamless
        out[: n0 + n - length] += seg[end - n0 :]

def hz(m):
    return 440 * 2 ** ((m - 69) / 12)

# Cmaj9, Am9, Fmaj7(#11), G6 : two bars each
chords = [
    (48, [60, 64, 67, 71, 74]),
    (45, [57, 60, 64, 67, 71]),
    (41, [57, 60, 64, 65, 69]),
    (43, [59, 62, 64, 67, 71]),
]
pattern = [0, 2, 1, 3, 4, 3, 2, 1]  # gentle arpeggio, eighth notes
for c, (root, tones) in enumerate(chords):
    t0 = c * 8 * beat
    note(hz(root - 12), t0, 8 * beat, 0.32, decay=0.5, bright=0.1)
    note(hz(root), t0 + 4 * beat, 4 * beat, 0.16, decay=0.7, bright=0.1)
    for b in range(2):
        for k, idx in enumerate(pattern):
            swing = 0.06 * beat if k % 2 else 0
            note(hz(tones[idx]), t0 + b * 4 * beat + k * beat / 2 + swing, 2.5, 0.11, decay=1.6)
    for m in tones[1:4]:  # soft pad
        note(hz(m), t0, 8 * beat, 0.035, decay=0.25, bright=0)

rng = np.random.default_rng(7)
for k in range(bars * 8):  # brushed hats on the off-beats
    if k % 2:
        n0 = int(k * beat / 2 * SR)
        n = int(0.09 * SR)
        noise = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 45) * 0.025
        noise = np.diff(noise, prepend=0)  # brighter
        out[n0 : n0 + n] += noise[: max(0, min(n, length - n0))]

out /= np.max(np.abs(out)) * 1.15
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())
print(f"{length / SR:.1f}s")

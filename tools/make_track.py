"""Synthesizes the bundled practice track: an original 82 BPM loop (kick, hat, bass, pad)."""
import math, struct, sys, wave

RATE, BPM, BARS = 22050, 82, 20
BEAT = 60 / BPM
total = int(RATE * BEAT * 4 * BARS)
out = [0.0] * total
# A minor, F, C, G: root and chord tones in Hz.
CHORDS = [(110.0, (220.0, 261.63, 329.63)), (87.31, (174.61, 220.0, 261.63)),
          (130.81, (261.63, 329.63, 392.0)), (98.0, (196.0, 246.94, 293.66))]

def add(start, length, fn):
    s = int(start * RATE)
    for i in range(int(length * RATE)):
        if s + i < total:
            out[s + i] += fn(i / RATE)

for bar in range(BARS):
    root, tones = CHORDS[bar % 4]
    t0 = bar * 4 * BEAT
    add(t0, 4 * BEAT, lambda t: sum(math.sin(2 * math.pi * f * t) for f in tones) * 0.05
        * min(1, t / 0.3) * min(1, (4 * BEAT - t) / 0.3))
    for b in range(4):
        tb = t0 + b * BEAT
        add(tb, 0.25, lambda t: math.sin(2 * math.pi * (45 + 90 * math.exp(-t * 28)) * t) * math.exp(-t * 14) * 0.55)
        add(tb, BEAT * 0.9, lambda t: math.sin(2 * math.pi * root * t) * math.exp(-t * 3) * 0.22)
        add(tb + BEAT / 2, 0.05, lambda t: math.sin(2 * math.pi * 6200 * t) * math.sin(2 * math.pi * 8900 * t)
            * math.exp(-t * 90) * 0.18)

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v)) * 32000)) for v in out))
print(total / RATE, "s")

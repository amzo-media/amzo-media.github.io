"""Synthesizes the tech sound design (no voice) from src/timeline.json.
Writes public/sfx.wav (used by the composition)."""
import json, os, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(ROOT, 'src', 'timeline.json')))
SR = 48000
FPS = tl['fps']
DUR = tl['duration'] / FPS
N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def sec(scene, frame):
    return (tl['scenes'][scene][0] + frame) / FPS

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    if i < 0:
        sig = sig[-i:]; i = 0
    sig = sig[: N - i]
    l = gain * np.cos((pan + 1) * np.pi / 4); r = gain * np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * l * 1.414
    R[i:i + len(sig)] += sig * r * 1.414

def env(n, a, d):
    e = np.ones(n)
    na = max(1, int(a * SR)); nd = max(1, int(d * SR))
    e[:na] = np.linspace(0, 1, na)
    e[-nd:] *= np.linspace(1, 0, nd) ** 2
    return e

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)

def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)

def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)

def whoosh(t_peak, length=0.7, gain=0.5):
    n = int(length * SR)
    noise = rng.standard_normal(n)
    # sweeping band via chunks
    out = np.zeros(n)
    chunks = 24
    for k in range(chunks):
        a, b = k * n // chunks, (k + 1) * n // chunks
        fc = 300 + (k / chunks) ** 2 * 5000
        seg = bp(noise, fc * 0.6, min(fc * 1.6, 20000))[a:b]
        out[a:b] = seg
    tt = np.linspace(0, 1, n)
    e = np.where(tt < 0.75, (tt / 0.75) ** 2.2, np.exp(-(tt - 0.75) * 18))
    add(out * e * 0.9, t_peak - length * 0.75, gain, pan=-0.3)
    add(out[::-1][:n] * 0 + out * e * 0.9, t_peak - length * 0.75 + 0.012, gain, pan=0.3)

def impact(t, gain=0.8):
    n = int(1.4 * SR)
    tt = np.arange(n) / SR
    f = 32 + 70 * np.exp(-tt * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2)
    click = hp(rng.standard_normal(n), 1500) * np.exp(-tt * 60) * 0.5
    body = lp(rng.standard_normal(n), 400) * np.exp(-tt * 8) * 0.6
    add(sub + click + body, t, gain)

def blip(t, f0=1200, gain=0.22, pan=0.0, up=True):
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    f = f0 * (1 + (0.6 if up else -0.3) * tt / 0.12)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    add(s * np.exp(-tt * 30) * env(n, 0.002, 0.02), t, gain, pan)

def ding(t, f0=1318.5, gain=0.3):
    n = int(1.2 * SR)
    tt = np.arange(n) / SR
    mod = np.sin(2 * np.pi * f0 * 1.4 * tt) * 2.5 * np.exp(-tt * 6)
    s = np.sin(2 * np.pi * f0 * tt + mod) * np.exp(-tt * 4)
    s += 0.5 * np.sin(2 * np.pi * f0 * 1.5 * tt) * np.exp(-tt * 5)
    add(s * env(n, 0.002, 0.2), t, gain)

def tick(t, gain=0.12, pan=0.0):
    n = int(0.03 * SR)
    tt = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 2500, 7000) * np.exp(-tt * 200)
    add(s, t, gain, pan)

def shimmer(t, gain=0.16, notes=(1046.5, 1318.5, 1568, 2093, 2637)):
    for k, f in enumerate(notes):
        n = int(0.9 * SR)
        tt = np.arange(n) / SR
        s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5) * env(n, 0.004, 0.2)
        add(s, t + k * 0.045, gain, pan=-0.6 + k * 0.3)

def riser(t0, t1, gain=0.35):
    n = int((t1 - t0) * SR)
    tt = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    chunks = 30
    for k in range(chunks):
        a, b = k * n // chunks, (k + 1) * n // chunks
        fc = 400 + (k / chunks) ** 2 * 7000
        out[a:b] = bp(noise, fc * 0.7, min(fc * 1.4, 20000))[a:b]
    f = 200 + 900 * tt ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    add((out * 0.8 + tone) * tt ** 2.5, t0, gain)

def scan(t, length=1.6, gain=0.12):
    n = int(length * SR)
    tt = np.arange(n) / SR
    f = 400 + 2600 * (tt / length)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * tt))
    add(s * env(n, 0.05, 0.3), t, gain, pan=0.2)

def data_chatter(t, length, gain=0.05):
    k = 0
    tt = t
    while tt < t + length:
        blip(tt, 1800 + rng.random() * 2400, gain, pan=rng.random() * 1.6 - 0.8, up=bool(rng.random() > 0.5))
        tt += 0.04 + rng.random() * 0.06
        k += 1

# ---------- ambient tech bed (quiet; leaves space for VO) ----------
def bed():
    tt = np.arange(N) / SR
    chords = [(55.0, 82.41, 130.81, 164.81), (49.0, 73.42, 116.54, 155.56), (43.65, 65.41, 130.81, 174.61), (46.25, 69.3, 138.59, 164.81)]
    out = np.zeros(N)
    seg = int(5 * SR)
    for ci in range(int(np.ceil(N / seg))):
        a, b = ci * seg, min((ci + 1) * seg, N)
        ch = chords[ci % len(chords)]
        t_loc = tt[a:b]
        s = np.zeros(b - a)
        for f in ch:
            for det in (-0.4, 0.4):
                ph = 2 * np.pi * (f + det) * t_loc
                s += (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.12
        out[a:b] = s
    # crossfade smoothing via lowpass + slow filter wobble approximation
    out = lp(out, 900, 4)
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * tt)
    out *= lfo
    # pulse arpeggio (soft, 120 BPM 16ths) for tech motion
    arp = np.zeros(N)
    step = SR // 8
    notes = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 783.99]
    for k in range(N // step):
        n = int(0.11 * SR)
        a = k * step
        if a + n > N: break
        f = notes[k % len(notes)] * (0.5 if (k // 32) % 2 else 1)
        x = np.arange(n) / SR
        arp[a:a + n] += np.sin(2 * np.pi * f * x) * np.exp(-x * 40)
    arp = lp(arp, 3000)
    master_env = np.interp(tt, [0, 1.0, 29.5, 30.2, 33.5, 36, 38.2, 39.0, 40], [0, 1, 1, 0.5, 1.15, 1.0, 1.0, 0.7, 0])
    arp_env = np.interp(tt, [0, 0.8, 29.6, 30.0, 32.4, 33.0, 37.8, 38.4], [0, 1, 1, 0, 0, 1, 1, 0])
    return out * master_env * 0.45, arp * arp_env * master_env * 0.06

b, a_ = bed()
L += b + a_ * 0.8; R += b * 0.95 + a_

# ---------- events ----------
# opening boot
riser(0.0, 0.5, 0.18)
shimmer(0.05, 0.08)
# S1
impact(sec('s1', tl['s1']['head1']), 0.45)
impact(sec('s1', tl['s1']['head2']), 0.7)
whoosh(sec('s1', tl['s1']['head2']), 0.5, 0.25)
for i, fr in enumerate(tl['s1']['notifs']):
    blip(sec('s1', fr), 900 + i * 110, 0.22, pan=-0.5 if i % 2 == 0 else 0.5)
    tick(sec('s1', fr) + 0.06, 0.1)

# transitions
for k in ['s2', 's3', 's4', 's5']:
    t = tl['scenes'][k][0] / FPS
    whoosh(t, 0.75, 0.55)
    impact(t, 0.55)

# S2
shimmer(sec('s2', tl['s2']['icon']), 0.15)
impact(sec('s2', tl['s2']['head2']), 0.55)
whoosh(sec('s2', 42), 0.5, 0.2)
scan(sec('s2', tl['s2']['scan']), 1.7, 0.12)
data_chatter(sec('s2', tl['s2']['scan']), 1.6, 0.035)
for fr in tl['s2']['urgent']:
    blip(sec('s2', fr), 700, 0.25, up=False); blip(sec('s2', fr) + 0.07, 900, 0.2, up=False)
whoosh(sec('s2', 128), 0.35, 0.12)
whoosh(sec('s2', tl['s2']['swapB'] + 4), 0.55, 0.3)
for i, fr in enumerate(tl['s2']['events']):
    blip(sec('s2', fr), 600 + i * 150, 0.2, pan=-0.4 + i * 0.27)
whoosh(sec('s2', tl['s2']['swapC'] + 4), 0.55, 0.3)
for i, fr in enumerate(tl['s2']['tasks']):
    data_chatter(sec('s2', fr - 28), 0.8, 0.02)
    ding(sec('s2', fr), 1046.5 * (1.122 ** i), 0.12)

# S3
shimmer(sec('s3', tl['s3']['muse']), 0.16, notes=(784, 988, 1175, 1568, 1976))
for i in range(4):
    tick(sec('s3', tl['s3']['muse'] + i * 4), 0.15)
whoosh(sec('s3', 64), 0.5, 0.22)
impact(sec('s3', tl['s3']['head'] + 12), 0.5)
for i in range(3):
    blip(sec('s3', tl['s3']['chips'] + i * 5), 1100, 0.12)
whoosh(sec('s3', 110), 0.6, 0.25)
for fr in (tl['s3']['m1'], tl['s3']['m2'], tl['s3']['m3']):
    blip(sec('s3', fr), 1400, 0.22); blip(sec('s3', fr) + 0.05, 1900, 0.16)
for k in range(int((tl['s3']['m2'] - tl['s3']['typing']) / 3)):
    tick(sec('s3', tl['s3']['typing'] + k * 3 + rng.integers(0, 2)), 0.08, pan=0.3)
blip(sec('s3', tl['s3']['card']), 800, 0.22)
whoosh(sec('s3', tl['s3']['card'] + 6), 0.35, 0.12)
# tap + approval
tick(sec('s3', tl['s3']['tap']), 0.35)
blip(sec('s3', tl['s3']['tap']), 500, 0.3, up=False)
ding(sec('s3', tl['s3']['tap'] + 3), 1318.5, 0.28)
ding(sec('s3', tl['s3']['tap'] + 7), 1975.5, 0.2)

# S4
riser(sec('s4', 4), sec('s4', tl['s4']['morph']), 0.4)
impact(sec('s4', tl['s4']['morph']), 0.95)
shimmer(sec('s4', tl['s4']['morph'] + 4), 0.2, notes=(1046.5, 1318.5, 1568, 2093, 2637, 3136))
ding(sec('s4', tl['s4']['morph'] + 8), 1568, 0.2)
for fr in tl['s4']['words']:
    tick(sec('s4', fr), 0.15)
impact(sec('s4', tl['s4']['words'][1] + 8), 0.6)

# S5
for i, fr in enumerate(tl['s5']['words']):
    impact(sec('s5', fr), 0.18 if i < 5 else 0.4)
    tick(sec('s5', fr), 0.16)
whoosh(sec('s5', tl['s5']['logo'] + 2), 0.6, 0.3)
shimmer(sec('s5', tl['s5']['logo'] + 4), 0.2, notes=(523.25, 659.25, 783.99, 1046.5, 1318.5, 1568))
impact(sec('s5', tl['s5']['logo'] + 2), 0.5)

# ---------- master ----------
mix = np.stack([L, R], axis=1)
# gentle soft clip + normalize to -1 dBFS peak
mix = np.tanh(mix * 0.9)
peak = np.max(np.abs(mix))
mix = mix / peak * 0.89
fade = int(0.4 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = os.path.join(ROOT, 'public', 'sfx.wav')
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print('wrote', out, round(DUR, 2), 's')

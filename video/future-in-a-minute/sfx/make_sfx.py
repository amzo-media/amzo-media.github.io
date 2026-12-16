"""Synthesizes the tech sound design (no voice) from src/timeline.json.
Writes public/mix.wav (VO + ducked SFX, used by the composition) and out/stems/*.wav."""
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
L = np.zeros(N); R = np.zeros(N)   # events bus
BL = np.zeros(N); BR = np.zeros(N) # bed bus (ducked hard under VO)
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

def crush(x, bits=4, hold=8):
    x = np.repeat(x[::hold], hold)[: len(x)]
    q = 2 ** (bits - 1)
    return np.round(x * q) / q

def ai_transition(t, gain=1.0):
    """Crisp 'AI / digital' transition: reverse data-riser -> glitch stutter -> FM zap -> sub hit -> ping-pong echo."""
    # 1. reversed resonant data riser into the cut (0.45s)
    n = int(0.45 * SR); tt = np.arange(n) / SR
    f = 3200 - 2900 * (tt / 0.45)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * tt)))
    noise = hp(rng.standard_normal(n), 3000) * 0.35
    rise = (tone * 0.5 + noise)[::-1] * np.linspace(0, 1, n) ** 3
    add(crush(rise, 6, 2), t - 0.45, 0.55 * gain, pan=-0.4)
    add(crush(rise, 6, 2), t - 0.43, 0.55 * gain, pan=0.4)
    # 2. glitch stutter: 7 bit-crushed square bursts at random pitches, alternating L/R
    for k in range(7):
        bn = int(0.028 * SR); bt = np.arange(bn) / SR
        fr = [880, 1760, 1320, 2640, 990, 1980, 3520][k]
        sq = np.sign(np.sin(2 * np.pi * fr * bt)) * 0.6 + rng.standard_normal(bn) * 0.25
        add(crush(sq, 3, 6) * env(bn, 0.001, 0.008), t - 0.02 + k * 0.034, 0.32 * gain, pan=-0.8 if k % 2 else 0.8)
    # 3. FM laser zap downward (the clear "AI" signature)
    n = int(0.42 * SR); tt = np.arange(n) / SR
    fc = 120 + 2600 * np.exp(-tt * 11)
    mod = np.sin(2 * np.pi * np.cumsum(fc * 2.01) / SR) * 3.0 * np.exp(-tt * 6)
    zap = np.sin(2 * np.pi * np.cumsum(fc) / SR + mod) * np.exp(-tt * 5.5)
    add(zap, t, 0.42 * gain)
    # 4. tight sub hit + click
    n = int(0.9 * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-tt * 14)) / SR) * np.exp(-tt * 5)
    click = hp(rng.standard_normal(n), 4000) * np.exp(-tt * 120) * 0.6
    add(sub + click, t, 0.7 * gain)
    # 5. ping-pong echoes of a short digital chirp
    n = int(0.09 * SR); tt = np.arange(n) / SR
    chirp = np.sin(2 * np.pi * np.cumsum(1800 + 2400 * tt / 0.09) / SR) * np.exp(-tt * 35)
    for k in range(4):
        add(crush(chirp, 5, 3), t + 0.12 + k * 0.125, 0.2 * gain * (0.6 ** k), pan=0.7 if k % 2 == 0 else -0.7)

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
    s4 = tl['scenes']['s4'][0] / FPS; s5 = tl['scenes']['s5'][0] / FPS; lg = s5 + tl['s5']['logo'] / FPS
    master_env = np.interp(tt, [0, 1.0, s4 - 0.5, s4 + 0.2, s4 + 3.5, s5, lg, lg + 0.8, DUR], [0, 1, 1, 0.5, 1.15, 1.0, 1.0, 0.7, 0])
    arp_env = np.interp(tt, [0, 0.8, s4 - 0.4, s4, s4 + 2.4, s4 + 3.0, lg - 0.2, lg + 0.4], [0, 1, 1, 0, 0, 1, 1, 0])
    return out * master_env * 0.45, arp * arp_env * master_env * 0.06

b, a_ = bed()
BL += b + a_ * 0.8; BR += b * 0.95 + a_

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
    ai_transition(tl['scenes'][k][0] / FPS)

# S2
shimmer(sec('s2', tl['s2']['icon']), 0.15)
impact(sec('s2', tl['s2']['head2']), 0.55)
whoosh(sec('s2', tl['s2']['panelA']), 0.5, 0.2)
scan(sec('s2', tl['s2']['scan']), 1.7, 0.12)
data_chatter(sec('s2', tl['s2']['scan']), 1.6, 0.035)
for fr in tl['s2']['urgent']:
    blip(sec('s2', fr), 700, 0.25, up=False); blip(sec('s2', fr) + 0.07, 900, 0.2, up=False)
whoosh(sec('s2', tl['s2']['sort']), 0.35, 0.14)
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
whoosh(sec('s3', tl['s3']['move'] + 12), 0.5, 0.22)
impact(sec('s3', tl['s3']['head'] + 12), 0.5)
for fr in tl['s3']['chips']:
    blip(sec('s3', fr), 1100, 0.16)
whoosh(sec('s3', tl['s3']['chat'] + 8), 0.6, 0.25)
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
allw = tl['s5']['words'] + tl['s5']['words2'] + tl['s5']['words3']
for i, fr in enumerate(allw):
    impact(sec('s5', fr), 0.18 if i < 5 else 0.35)
    tick(sec('s5', fr), 0.16)
whoosh(sec('s5', tl['s5']['logo'] + 2), 0.6, 0.3)
shimmer(sec('s5', tl['s5']['logo'] + 4), 0.2, notes=(523.25, 659.25, 783.99, 1046.5, 1318.5, 1568))
impact(sec('s5', tl['s5']['logo'] + 2), 0.5)

# ---------- voiceover ----------
import subprocess, tempfile
VO = np.zeros(N)
vo = tl.get('vo')
if vo:
    src = os.path.join(ROOT, vo['file'])
    for k, seg in enumerate(vo['segments']):
        a, b = seg['src']
        with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
            af = f"atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={vo['tempo']},highpass=f=75,equalizer=f=3500:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=4:release=90:makeup=2"
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', str(SR), '-ac', '1', tmp.name], check=True)
            sr_, x = wavfile.read(tmp.name)
        x = x.astype(np.float64) / 32768.0
        fade = int(0.015 * SR); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
        i = int(seg['at'] * SR); x = x[: N - i]
        VO[i:i + len(x)] += x
    VO = VO / (np.max(np.abs(VO)) + 1e-9) * 0.9

# sidechain envelope from VO (smoothed RMS)
win = int(0.05 * SR)
rms = np.sqrt(np.convolve(VO ** 2, np.ones(win) / win, mode='same'))
active = np.clip(rms / 0.05, 0, 1)
k = int(0.25 * SR)
active = np.convolve(active, np.ones(k) / k, mode='same')
bed_gain = 1 - 0.72 * active      # bed ~ -11 dB under voice
evt_gain = 1 - 0.35 * active      # transitions/SFX stay clearly audible (~ -4 dB)

def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)

bed_st = np.stack([BL, BR], 1); evt_st = np.stack([L, R], 1)
bed_st = norm(bed_st) * 0.22 * bed_gain[:, None]
evt_st = norm(evt_st) * 0.75 * evt_gain[:, None]
vo_st = np.stack([VO, VO], 1) * 0.95
mix = np.tanh((bed_st + evt_st + vo_st) * 1.05)
mix = mix / np.max(np.abs(mix)) * 0.89
fade = int(0.4 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

def save(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    wavfile.write(path, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

save(os.path.join(ROOT, 'public', 'mix.wav'), mix)
save(os.path.join(ROOT, 'out', 'stems', 'voiceover.wav'), vo_st * 0.95)
save(os.path.join(ROOT, 'out', 'stems', 'sfx_music_no_vo.wav'), np.tanh(norm(np.stack([BL, BR], 1)) * 0.3 + norm(np.stack([L, R], 1)) * 0.8))
print('wrote mix + stems', round(DUR, 2), 's')

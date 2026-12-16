"""Final sound design from real ElevenLabs sound effects (sfx/el/*.mp3) + ElevenLabs voiceover.
Reads src/timeline.json. Writes public/mix.wav and out/stems/*.wav."""
import json, os, subprocess, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(ROOT, 'src', 'timeline.json')))
SR = 48000; FPS = tl['fps']; DUR = tl['duration'] / FPS; N = int(DUR * SR)
EL = os.path.join(ROOT, 'sfx', 'el')

def load(path, af=None):
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        cmd = ['ffmpeg', '-v', 'error', '-y', '-i', path]
        if af: cmd += ['-af', af]
        subprocess.run(cmd + ['-ar', str(SR), '-ac', '2', tmp.name], check=True)
        _, x = wavfile.read(tmp.name)
    return x.astype(np.float64) / 32768.0

NAMES = ['swoosh_1', 'swoosh_2', 'swoosh_3', 'pop', 'chime', 'logo', 'tap', 'stamp_1', 'impact_2']
# gentle low-pass on everything so nothing hisses; no peak-normalising of quiet/noisy files
S = {k: load(os.path.join(EL, f'{k}.mp3'), 'lowpass=f=9000') for k in NAMES}
for k in S:
    S[k] = S[k] / (np.abs(S[k]).max() + 1e-9)

FX = np.zeros((N, 2))
def put(name, t, gain, align='start'):
    x = S[name] * gain
    if align == 'peak':
        t = t - np.argmax(np.abs(x).sum(1)) / SR
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i]
    FX[i:i + len(x)] += x

sec = lambda sc, fr: (tl['scenes'][sc][0] + fr) / FPS
_n = [0]
def swoosh(t, g):
    _n[0] += 1; put(f'swoosh_{_n[0] % 3 + 1}', t, g, 'peak')

# scene cuts: one clean soft swoosh each
for k in ['s2', 's3', 's4', 's5']:
    swoosh(tl['scenes'][k][0] / FPS, 0.32)
# S1: completed-task slips -> very soft pops
for i, fr in enumerate(tl['s1']['notifs']):
    put('pop', sec('s1', fr + 2), 0.12)
# S2: sheets slide (quiet), stamps on urgent mail, ticks on tasks
for k in ('panelA', 'swapB', 'swapC'):
    swoosh(sec('s2', tl['s2'][k] + 6), 0.14)
for fr in tl['s2']['urgent']:
    put('stamp_1', sec('s2', fr), 0.3)
for fr in tl['s2']['tasks']:
    put('tap', sec('s2', fr), 0.14)
# S3: phone slides up, chat pops, approve tap + chime
swoosh(sec('s3', tl['s3']['chat'] + 8), 0.16)
for fr in (tl['s3']['m1'], tl['s3']['m2'], tl['s3']['card'], tl['s3']['m3']):
    put('pop', sec('s3', fr), 0.18)
put('tap', sec('s3', tl['s3']['tap']), 0.3)
put('chime', sec('s3', tl['s3']['tap'] + 4), 0.2)
# S4: ? -> check, stamp
put('impact_2', sec('s4', tl['s4']['morph'] + 2), 0.2)
put('chime', sec('s4', tl['s4']['morph'] + 10), 0.18)
put('stamp_1', sec('s4', tl['s4']['morph'] + 20), 0.32)
# S5: logo
put('logo', sec('s5', tl['s5']['logo'] + 6) - 0.15, 0.35)

# ---------- music bed ----------
MUS = load(os.path.join(ROOT, 'sfx', 'music.mp3'), 'atrim=start=1.5,asetpts=PTS-STARTPTS')
MUS = MUS[:N] if len(MUS) >= N else np.vstack([MUS, np.zeros((N - len(MUS), 2))])
MUS = MUS / (np.sqrt(np.mean(MUS[: int(30 * SR)] ** 2)) + 1e-9) * 0.1  # ~ -20 dBFS rms
fi = int(0.3 * SR); MUS[:fi] *= np.linspace(0, 1, fi)[:, None]

# ---------- voiceover ----------
VO = np.zeros(N)
vo = tl['vo']
for seg in vo['segments']:
    a, b = seg['src']
    af = f"atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={vo['tempo']},highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=100:makeup=2"
    x = load(os.path.join(ROOT, vo['file']), af).mean(1)
    f = int(0.02 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(seg['at'] * SR); x = x[: N - i]
    VO[i:i + len(x)] += x
VO = VO / (np.abs(VO).max() + 1e-9) * 0.9

# light ducking of the effects under the voice (keeps them audible but natural)
win = int(0.05 * SR)
rms = np.sqrt(np.convolve(VO ** 2, np.ones(win) / win, mode='same'))
act = np.convolve(np.clip(rms / 0.05, 0, 1), np.ones(int(0.2 * SR)) / int(0.2 * SR), mode='same')
fx = FX * (1 - 0.25 * act)[:, None]
mus = MUS * (1 - 0.55 * act)[:, None]  # music sits under the voice, rises in the gaps

mix = np.stack([VO, VO], 1) + fx * 0.9 + mus
mix = mix / np.abs(mix).max() * 0.89
fade = int(1.2 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

def save(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    wavfile.write(path, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
save(os.path.join(ROOT, 'public', 'mix.wav'), mix)
save(os.path.join(ROOT, 'out', 'stems', 'voiceover.wav'), np.stack([VO, VO], 1))
save(os.path.join(ROOT, 'out', 'stems', 'sfx_no_vo.wav'), FX / (np.abs(FX).max() + 1e-9) * 0.89)
save(os.path.join(ROOT, 'out', 'stems', 'music.wav'), MUS / (np.abs(MUS).max() + 1e-9) * 0.89)
print('ok', round(DUR, 2))

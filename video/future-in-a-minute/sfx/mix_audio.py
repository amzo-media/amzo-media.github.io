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

S = {k: load(os.path.join(EL, f'{k}.mp3')) for k in ['whoosh_1', 'whoosh_2', 'whoosh_3', 'whoosh_4', 'impact_1', 'impact_2', 'impact_3', 'pop', 'chime', 'riser', 'logo', 'tap', 'paper_1', 'paper_2', 'slap_1', 'slap_2', 'stamp_1', 'stamp_2']}
for k in S:  # peak-normalise every sample so gains below are comparable
    S[k] = S[k] / (np.abs(S[k]).max() + 1e-9)

FX = np.zeros((N, 2))
def put(name, t, gain, align='start'):
    x = S[name] * gain
    if align == 'peak':  # place so the loudest point lands on t
        t = t - np.argmax(np.abs(x).sum(1)) / SR
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i]
    FX[i:i + len(x)] += x

sec = lambda sc, fr: (tl['scenes'][sc][0] + fr) / FPS
_n = [0]
def slap(t, g=0.45):
    _n[0] += 1; put(f'slap_{_n[0] % 2 + 1}', t, g)
def paper(t, g=0.6):
    _n[0] += 1; put(f'paper_{_n[0] % 2 + 1}', t, g, 'peak')
def stamp(t, g=0.55):
    _n[0] += 1; put(f'stamp_{_n[0] % 2 + 1}', t, g)

# scene cuts: kraft-paper sheet sweeps across -> paper swoosh + a soft air whoosh underneath
for n, k in enumerate(['s2', 's3', 's4', 's5']):
    t = tl['scenes'][k][0] / FPS
    paper(t, 0.75)
    put(f'whoosh_{n % 4 + 1}', t, 0.22, 'peak')
# S1
slap(sec('s1', 3), 0.5); slap(sec('s1', 15), 0.4)
for i, fr in enumerate(tl['s1']['notifs']):
    slap(sec('s1', fr + 2), 0.42 - i * 0.015)
# S2
slap(sec('s2', tl['s2']['icon'] + 1), 0.35)
slap(sec('s2', 51), 0.45)
paper(sec('s2', tl['s2']['panelA'] + 4), 0.45)
for fr in tl['s2']['urgent']:
    stamp(sec('s2', fr), 0.55)
paper(sec('s2', tl['s2']['swapB'] + 4), 0.5)
for fr in tl['s2']['events']:
    slap(sec('s2', fr + 2), 0.3)
paper(sec('s2', tl['s2']['swapC'] + 4), 0.5)
for fr in tl['s2']['tasks']:
    put('tap', sec('s2', fr), 0.22)
# S3
for i in range(4):
    slap(sec('s3', tl['s3']['muse'] + i * 5 + 2), 0.35)
put('whoosh_1', sec('s3', tl['s3']['move'] + 12), 0.15, 'peak')
slap(sec('s3', tl['s3']['head'] + 15), 0.4)
paper(sec('s3', 150 + 8), 0.5)
for fr in tl['s3']['chips']:
    slap(sec('s3', fr + 1), 0.35)
for fr in (tl['s3']['m1'], tl['s3']['m2'], tl['s3']['card'], tl['s3']['m3']):
    put('pop', sec('s3', fr), 0.26)
put('tap', sec('s3', tl['s3']['tap']), 0.5)
put('chime', sec('s3', tl['s3']['tap'] + 4), 0.3)
# S4: ? gets crumpled away -> paper disc slaps down -> stamp
slap(sec('s4', 9), 0.45)
riser_len = len(S['riser']) / SR
put('riser', sec('s4', tl['s4']['morph']) - riser_len, 0.18)
paper(sec('s4', tl['s4']['morph']), 0.5)
put('impact_2', sec('s4', tl['s4']['morph'] + 2), 0.35)
put('chime', sec('s4', tl['s4']['morph'] + 10), 0.25)
stamp(sec('s4', tl['s4']['morph'] + 20), 0.6)
# S5
slap(sec('s5', tl['s5']['words3'][1] + 5), 0.4)
paper(sec('s5', tl['s5']['logo'] + 2), 0.55)
put('logo', sec('s5', tl['s5']['logo'] + 6) - 0.15, 0.45)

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
fx = FX * (1 - 0.3 * act)[:, None]

mix = np.stack([VO, VO], 1) + fx * 0.9
mix = mix / np.abs(mix).max() * 0.89
fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

def save(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    wavfile.write(path, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
save(os.path.join(ROOT, 'public', 'mix.wav'), mix)
save(os.path.join(ROOT, 'out', 'stems', 'voiceover.wav'), np.stack([VO, VO], 1))
save(os.path.join(ROOT, 'out', 'stems', 'sfx_no_vo.wav'), FX / (np.abs(FX).max() + 1e-9) * 0.89)
print('ok', round(DUR, 2))

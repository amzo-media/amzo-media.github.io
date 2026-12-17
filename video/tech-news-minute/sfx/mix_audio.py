"""Builds public/mix.wav (music + precise SFX, no voiceover) and out/stems/*.wav.

Run from the project root:  python3 sfx/mix_audio.py
Event frames mirror src/timeline.ts (30 fps). Edit EVENTS to re-time sounds.
"""
import os
import subprocess
import numpy as np

SR = 48000
FPS = 30
DUR = 55.0
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX = os.path.join(ROOT, 'sfx')


def load(path, extra=''):
    af = 'aformat=channel_layouts=stereo' + (',' + extra if extra else '')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', af, '-f', 'f32le', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def db(x):
    return 10 ** (x / 20)


N = int(DUR * SR)
music = np.zeros((N, 2), np.float32)
fx = np.zeros((N, 2), np.float32)

# ---------- SFX library (lowpassed for a soft, non-harsh top end) ----------
LIB = {
    'swoosh_1': load(f'{SFX}/el/swoosh_1.mp3', 'lowpass=f=9000'),
    'swoosh_2': load(f'{SFX}/el/swoosh_2.mp3', 'lowpass=f=9000'),
    'swoosh_3': load(f'{SFX}/el/swoosh_3.mp3', 'lowpass=f=9000'),
    'riser': load(f'{SFX}/el/riser.mp3', 'lowpass=f=9000'),
    'tap': load(f'{SFX}/el/tap.mp3', 'lowpass=f=9000'),
    'pop': load(f'{SFX}/el/pop.mp3', 'lowpass=f=9000'),
    'blip': load(f'{SFX}/blip_1.mp3', 'lowpass=f=10000'),
    'blip2': load(f'{SFX}/blip_2.mp3', 'lowpass=f=10000'),
    'type1': load(f'{SFX}/typing_1.mp3', 'highpass=f=150,lowpass=f=9000'),
    'type2': load(f'{SFX}/typing_2.mp3', 'highpass=f=150,lowpass=f=9000'),
    'boom': load(f'{SFX}/boom_2.mp3', 'lowpass=f=6000'),
    'boom_b': load(f'{SFX}/boom_1.mp3', 'lowpass=f=6000'),
}


def peak_idx(a):
    env = np.abs(a).max(axis=1)
    return int(np.argmax(env))


def put(name, frame, gain_db, align='start'):
    a = LIB[name] * db(gain_db)
    start = int(frame / FPS * SR)
    if align == 'peak':
        start -= peak_idx(a)
    if align == 'end':
        start -= len(a)
    s0 = max(0, start)
    a = a[s0 - start:]
    e = min(N, s0 + len(a))
    fx[s0:e] += a[: e - s0]


# scene starts (global frames)
INTRO, QUICK, TRANS, MUSE, SUNO, OUTRO = 0, 150, 480, 780, 1140, 1500
CUTS = [150, 480, 780, 1140, 1500]

# transitions: soft swoosh peaking on each cut
for i, c in enumerate(CUTS):
    put(['swoosh_1', 'swoosh_2', 'swoosh_3'][i % 3], c, -6, 'peak')

# title hits (soft sub boom)
put('boom', INTRO + 58, -5)                # big "3"
put('boom_b', QUICK + 22, -10)             # اكتب بصوتك
put('boom_b', TRANS + 8, -10)              # ترجمة مباشرة
put('boom_b', MUSE + 20, -10)              # Muse Realtime Voice
put('boom', MUSE + 150, -9)                # counter lands on +200
put('boom_b', SUNO + 20, -10)              # Suno Spin
put('riser', OUTRO + 40, -14, 'end')       # lead into final question
put('boom', OUTRO + 40, -6)                # وش بتجرّب أول؟

# UI details
for fr in [6, 16, 26]:
    put('pop', INTRO + fr, -14)
put('blip', QUICK + 6, -12)                 # brand
put('blip2', QUICK + 120, -12)              # Quick Write pill
put('type1', QUICK + 96, -2)                # dictated text appears
put('blip', QUICK + 200, -11)               # voice command
put('type2', QUICK + 236, -3)               # text rewritten
put('blip2', QUICK + 250, -13)              # note chip
for fr in [70, 100, 160, 190]:              # translation bubbles
    put('blip', TRANS + fr, -12)
for fr in [236, 252]:
    put('blip2', TRANS + fr, -12)
put('blip', MUSE + 160, -12)                # chip
put('pop', MUSE + 196, -14)                 # persona panel
for fr in [216, 240]:
    put('tap', MUSE + fr, -12)
for fr in [96, 150, 204, 258]:              # Spin control moves
    put('tap', SUNO + fr, -10)
for fr in [290, 302]:
    put('blip2', SUNO + fr, -12)
for fr in [4, 12, 20]:
    put('pop', OUTRO + fr, -14)

# ---------- music bed ----------
# take 2: calm intro, builds at 19.2s -> skip 3.2s so the build lands on the 16s cut
m = load(f'{SFX}/music_2.mp3', 'atrim=start=3.2,asetpts=PTS-STARTPTS,afade=t=in:d=0.3')
L = min(N, len(m))
music[:L] = m[:L]
# lift the quiet intro section so the hook has energy
g = np.ones(N, np.float32)
a0, a1 = int(15.6 * SR), int(16.0 * SR)
g[:a0] = db(6)
g[a0:a1] = np.linspace(db(6), 1, a1 - a0)
music *= g[:, None]
fade = int(1.5 * SR)
music[N - fade:] *= np.linspace(1, 0, fade)[:, None]
# small dip under each transition so the swoosh reads clearly
env = np.ones(N, np.float32)
for c in CUTS:
    t = int(c / FPS * SR)
    w = int(0.35 * SR)
    win = 1 - 0.3 * np.hanning(2 * w)
    env[t - w:t + w] *= win
music *= env[:, None]

os.makedirs(f'{ROOT}/out/stems', exist_ok=True)


def write(arr, path, ln=None):
    tmp = path + '.raw'
    arr.astype(np.float32).tofile(tmp)
    af = ['-af', ln] if ln else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', tmp, *af,
                    '-ar', str(SR), '-c:a', 'pcm_s16le', path], check=True)
    os.remove(tmp)


music_g = music * db(-4)
mix = music_g + fx
write(mix, f'{ROOT}/public/mix.wav', 'loudnorm=I=-14:TP=-1.5:LRA=11')
# stems for adding a voiceover later: music sits lower (≈ -24 LUFS) under speech
write(music, f'{ROOT}/out/stems/music_bed_for_vo.wav', 'loudnorm=I=-24:TP=-2:LRA=11')
write(fx * db(-3), f'{ROOT}/out/stems/sfx.wav')
write(music_g, f'{ROOT}/out/stems/music_full.wav')
print('ok')

import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SUNO_GRAD} from '../theme';
import {FONT} from '../fonts';
import {T} from '../timeline';
import {Brand, Chip, clamp, ease, Glass, hexA, SceneCam, Title} from '../components';

const S = T.suno;
const STYLES = ['هادئ', 'إلكتروني', 'سينمائي', 'حماسي'];
const BPMS = [92, 104, 118, 128];
const INSTR = ['طبول', 'بيس', 'سنث', 'بيانو'];

/* index of the current "move" (0..3) */
const useStep = () => {
  const f = useCurrentFrame();
  let s = 0;
  S.moves.forEach((m, i) => {
    if (f >= m) s = i;
  });
  return s;
};

const Knob: React.FC<{value: number; label: string; color: string}> = ({value, label, color}) => {
  const ang = -135 + value * 270;
  const r = 70;
  const arc = (v: number) => {
    const a = ((-135 + v * 270 - 90) * Math.PI) / 180;
    return [90 + Math.cos(a) * r, 90 + Math.sin(a) * r];
  };
  const [sx, sy] = arc(0);
  const [ex, ey] = arc(value);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
      <svg width={180} height={180}>
        <defs>
          <linearGradient id={'g' + label} x1="0" x2="1">
            <stop offset="0" stopColor={C.sunoA} />
            <stop offset="1" stopColor={C.sunoB} />
          </linearGradient>
        </defs>
        <circle cx={90} cy={90} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={12} fill="none" />
        <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${value * 270 > 180 ? 1 : 0} 1 ${ex} ${ey}`} stroke={`url(#g${label})`} strokeWidth={12} fill="none" strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${color})`}} />
        <circle cx={90} cy={90} r={48} fill="#22242C" stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
        <line x1={90} y1={90} x2={90 + Math.cos(((ang - 90) * Math.PI) / 180) * 38} y2={90 + Math.sin(((ang - 90) * Math.PI) / 180) * 38} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </svg>
      <div style={{fontFamily: FONT, fontSize: 26, color: C.muted, fontWeight: 600}}>{label}</div>
    </div>
  );
};

export const Suno: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const step = useStep();
  const ui = spring({frame: f - S.ui, fps, config: {damping: 18, stiffness: 90}});
  const sinceMove = f - S.moves[step];
  const moveP = f >= S.moves[0] ? interpolate(sinceMove, [0, 16], [0, 1], {...clamp, easing: ease}) : 0;
  const prevBpm = step === 0 ? 80 : BPMS[step - 1];
  const bpm = f >= S.moves[0] ? Math.round(prevBpm + (BPMS[step] - prevBpm) * moveP) : 80;
  const tempoKnob = (bpm - 70) / 70;
  const prevStyle = step === 0 ? 0 : step - 1;
  const styleKnob = f >= S.moves[0] ? (prevStyle + (step - prevStyle) * moveP) / 3 : 0;
  const beatLen = (60 / bpm) * 30;
  const beatPhase = (f % beatLen) / beatLen;
  const kick = Math.exp(-beatPhase * 6);
  const instOn = (i: number) => (f < S.moves[0] ? i === 0 : [[0, 1], [0, 1, 2], [0, 1, 2, 3], [0, 2, 3]][step].includes(i));

  return (
    <SceneCam len={len}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 395, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Brand name="Suno" color={C.sunoB} grad={SUNO_GRAD} at={S.brand} size={60} />
        </div>
        <div style={{position: 'absolute', top: 480, left: 60, right: 60}}>
          <Title text="Suno Spin" at={S.title} size={120} dir="ltr" glow={hexA(C.sunoB, 0.55)} />
        </div>
        <div style={{position: 'absolute', top: 650, left: 60, right: 60}}>
          <Title text="اصنع الموسيقى بدون كتابة أوامر" at={S.sub} size={52} weight={600} color={C.text} stagger={2} />
        </div>

        {/* mixer UI */}
        <div style={{position: 'absolute', left: 80, right: 80, top: 760, perspective: 1600, opacity: Math.min(ui * 1.4, 1)}}>
          <div style={{transform: `rotateX(${(1 - ui) * 50 + 10}deg) translateY(${(1 - ui) * 300}px) scale(${1 + kick * 0.006})`, transformOrigin: '50% 100%'}}>
            <Glass color={C.sunoB} style={{padding: '30px 34px'}}>
              {/* visualizer */}
              <div style={{height: 170, display: 'flex', alignItems: 'flex-end', gap: 6, marginBottom: 26}}>
                {new Array(40).fill(0).map((_, i) => {
                  const base = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.55 + f * 0.13) * Math.cos(i * 0.21 - f * 0.07));
                  const h = 12 + 150 * base * (0.55 + 0.45 * kick) * (0.6 + 0.4 * Math.sin((i / 39) * Math.PI));
                  return <div key={i} style={{flex: 1, height: h, borderRadius: 4, background: `linear-gradient(0deg, ${C.sunoA}, ${C.sunoB})`, boxShadow: `0 0 10px ${hexA(C.sunoB, 0.5)}`}} />;
                })}
              </div>
              {/* BPM + style */}
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', direction: 'rtl', marginBottom: 18}}>
                <div style={{fontFamily: FONT, color: C.text}}>
                  <div style={{fontSize: 26, color: C.muted, fontWeight: 600}}>الطابع</div>
                  <div style={{position: 'relative', height: 64, width: 280, overflow: 'hidden'}}>
                    {STYLES.map((s, i) => {
                      const started = f >= S.moves[0];
                      const cur = started ? step : 0;
                      const isCur = i === cur;
                      const isPrev = started && step > 0 && i === cur - 1;
                      if (!isCur && !isPrev) return null;
                      const p = started && step > 0 ? moveP : 1;
                      const top = isCur ? (1 - p) * 64 : -p * 64;
                      const op = isCur ? p : 1 - p;
                      return (
                        <div key={s} style={{position: 'absolute', right: 0, top, fontSize: 48, fontWeight: 700, background: SUNO_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', lineHeight: 1.3, whiteSpace: 'nowrap', opacity: op}}>
                          {s}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div style={{textAlign: 'center', direction: 'ltr'}}>
                  <div style={{fontFamily: FONT, fontSize: 84, fontWeight: 700, color: '#fff', lineHeight: 1, fontVariantNumeric: 'tabular-nums', textShadow: `0 0 30px ${hexA(C.sunoA, 0.6)}`}}>{bpm}</div>
                  <div style={{fontFamily: FONT, fontSize: 24, color: C.muted, fontWeight: 600, letterSpacing: 4}}>BPM</div>
                </div>
              </div>
              {/* knobs */}
              <div style={{display: 'flex', justifyContent: 'space-around', direction: 'rtl'}}>
                <Knob value={tempoKnob} label="الإيقاع" color={C.sunoA} />
                <Knob value={styleKnob} label="الطابع" color={C.sunoB} />
              </div>
              {/* instrument toggles */}
              <div style={{display: 'flex', gap: 16, direction: 'rtl', marginTop: 14}}>
                {INSTR.map((n, i) => {
                  const on = instOn(i);
                  return (
                    <div key={n} style={{flex: 1, height: 84, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: on ? '#fff' : C.dim, background: on ? SUNO_GRAD : 'rgba(255,255,255,0.05)', border: `1.5px solid ${on ? 'transparent' : 'rgba(255,255,255,0.1)'}`, boxShadow: on ? `0 0 ${14 + kick * 16}px ${hexA(C.sunoB, 0.6)}` : undefined, transform: `scale(${on ? 1 + kick * 0.03 : 1})`}}>
                      {n}
                    </div>
                  );
                })}
              </div>
            </Glass>
          </div>
        </div>

        {/* finger / touch indicator that "moves" the controls */}
        {S.moves.map((m, i) => {
          const p = interpolate(f, [m - 4, m, m + 18, m + 24], [0, 1, 1, 0], clamp);
          if (p <= 0) return null;
          const x = i % 2 === 0 ? 690 : 360;
          return <div key={m} style={{position: 'absolute', left: x - 40, top: 1180 - 40, width: 80, height: 80, borderRadius: 40, border: '3px solid rgba(255,255,255,0.9)', background: 'rgba(255,255,255,0.15)', opacity: p, transform: `scale(${0.7 + 0.3 * p})`}} />;
        })}

        <div style={{position: 'absolute', top: 1395, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22, direction: 'ltr'}}>
          <Chip at={S.chips[0]} color={C.sunoA} size={36} dir="ltr">iOS</Chip>
          <Chip at={S.chips[1]} color={C.sunoB} size={36} dir="ltr">Android</Chip>
        </div>
      </AbsoluteFill>
    </SceneCam>
  );
};

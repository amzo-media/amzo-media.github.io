import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import tl from './timeline.json';
import {C, GRAD_V} from './theme';
import {AR} from './fonts';
import {KineticLine, clamp, ease, rnd} from './components';

const T = tl.s4;

export const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const m = T.morph;
  const qIn = interpolate(f, [0, 18], [0, 1], {...clamp, easing: ease});
  const qOut = interpolate(f, [m - 8, m + 8], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const ring = interpolate(f, [m, m + 16], [0, 1], {...clamp, easing: ease});
  const check = interpolate(f, [m + 6, m + 22], [0, 1], {...clamp, easing: ease});
  const burst = interpolate(f, [m + 4, m + 40], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const glow = interpolate(f, [m + 4, m + 14, m + 60], [0, 1, 0.55], clamp);
  const spin = f * 0.8;
  const cy = 940;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 300, left: 40, right: 40}}>
        <KineticLine words={['الذكاء', 'الاصطناعي', 'ينتقل']} start={T.line} size={70} weight={800} color={C.inkMuted} />
      </div>
      {/* light rays */}
      <div style={{position: 'absolute', left: 540 - 700, top: cy - 700, width: 1400, height: 1400, borderRadius: '50%', background: `conic-gradient(from ${spin}deg, transparent 0deg, rgba(108,123,255,0.22) 20deg, transparent 40deg, transparent 90deg, rgba(180,92,255,0.2) 110deg, transparent 130deg, transparent 180deg, rgba(67,198,255,0.2) 200deg, transparent 220deg, transparent 270deg, rgba(108,123,255,0.2) 290deg, transparent 310deg)`, opacity: 0.4 + glow * 0.6, maskImage: 'radial-gradient(circle, black 20%, transparent 70%)', WebkitMaskImage: 'radial-gradient(circle, black 20%, transparent 70%)'}} />
      {/* 3D rings */}
      <div style={{position: 'absolute', left: 540 - 300, top: cy - 300, width: 600, height: 600, perspective: 1200}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', inset: i * 30, borderRadius: '50%', border: `3px solid ${['#43C6FF', '#6C7BFF', '#B45CFF'][i]}`, opacity: 0.35 + glow * 0.4, transform: `rotateX(${70 - i * 10}deg) rotateZ(${spin * (i % 2 ? -1.5 : 1.2) + i * 40}deg)`, boxShadow: `0 0 30px ${['#43C6FF', '#6C7BFF', '#B45CFF'][i]}`}} />
        ))}
      </div>
      {/* question mark */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: cy - 330,
          textAlign: 'center',
          fontFamily: AR,
          fontWeight: 900,
          fontSize: 520,
          lineHeight: 1.2,
          background: GRAD_V,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          opacity: qIn * (1 - qOut),
          transform: `scale(${interpolate(qIn, [0, 1], [0.4, 1]) * (1 - qOut * 0.6)}) rotateZ(${qOut * 90}deg) translateY(${Math.sin(f / 12) * 10}px)`,
          filter: `drop-shadow(0 20px 40px rgba(80,70,230,0.35)) blur(${qOut * 20}px)`,
        }}
      >
        ؟
      </div>
      {/* check */}
      <svg width="600" height="600" viewBox="0 0 600 600" style={{position: 'absolute', left: 240, top: cy - 300, overflow: 'visible'}}>
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#43C6FF" />
            <stop offset="55%" stopColor="#7A6BFF" />
            <stop offset="100%" stopColor="#C05CFF" />
          </linearGradient>
        </defs>
        <circle cx="300" cy="300" r="210" fill={`rgba(78,70,235,${0.95 * check})`} stroke="url(#cg)" strokeWidth="16" strokeDasharray={2 * Math.PI * 210} strokeDashoffset={2 * Math.PI * 210 * (1 - ring)} strokeLinecap="round" transform="rotate(-90 300 300)" style={{filter: `drop-shadow(0 0 ${30 * glow}px #7A6BFF)`}} />
        <path d="M195 305 L270 380 L410 225" fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="330" strokeDashoffset={330 * (1 - check)} style={{filter: `drop-shadow(0 0 ${8 + 30 * glow}px #9fd8ff) drop-shadow(0 0 ${50 * glow}px #7A6BFF)`}} />
      </svg>
      {/* burst particles */}
      {burst > 0 &&
        new Array(36).fill(0).map((_, i) => {
          const a = (i / 36) * Math.PI * 2 + rnd(i) * 0.3;
          const d = 200 + burst * (300 + rnd(i + 4) * 260);
          const s = 6 + rnd(i + 7) * 8;
          return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * d - s / 2, top: cy + Math.sin(a) * d - s / 2, width: s, height: s, borderRadius: '50%', background: i % 2 ? '#43C6FF' : '#B45CFF', boxShadow: `0 0 ${s * 3}px ${i % 2 ? '#43C6FF' : '#B45CFF'}`, opacity: 1 - burst}} />;
        })}
      {/* shockwave */}
      {burst > 0 && burst < 1 && <div style={{position: 'absolute', left: 540 - 300, top: cy - 300, width: 600, height: 600, borderRadius: '50%', border: '6px solid rgba(90,90,240,0.7)', transform: `scale(${0.7 + burst * 1.4})`, opacity: 1 - burst}} />}
      <div style={{position: 'absolute', top: 1340, left: 40, right: 40}}>
        <KineticLine words={['من', 'الإجابة']} start={T.words[0]} size={104} color={C.inkMuted} stagger={4} />
        <KineticLine words={['إلى', {t: 'التنفيذ', hl: true}]} start={T.words[1]} size={136} style="slam" stagger={8} />
      </div>
    </AbsoluteFill>
  );
};

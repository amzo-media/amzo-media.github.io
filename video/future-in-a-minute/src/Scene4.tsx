import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {Headline, Stamp, clamp, ease, rnd, torn} from './components';

const T = tl.s4;

export const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = T.morph;
  const qIn = spring({frame: f - 8, fps, config: {damping: 12, stiffness: 120}});
  const qOut = interpolate(f, [m - 6, m + 8], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const disc = spring({frame: f - m - 2, fps, config: {damping: 11, mass: 0.7, stiffness: 170}});
  const check = interpolate(f, [m + 6, m + 20], [0, 1], {...clamp, easing: ease});
  const burst = interpolate(f, [m, m + 34], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const cy = 960;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 290, right: 64, left: 64}}>
        <Headline words={['الذكاء', 'الاصطناعي', 'ينتقل']} start={T.line} size={84} color={C.inkMuted} />
      </div>
      {/* paper question mark: shakes, then gets crumpled away */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 200,
          top: cy - 330,
          width: 400,
          opacity: (1 - qOut) * Math.min(qIn * 2, 1),
          transform: `translateY(${(1 - qIn) * 300 + qOut * 300}px) scale(${qIn * (1 - qOut * 0.75)}) rotate(${Math.sin(f / 5) * (f > m - 30 ? 6 : 2) + qOut * 160}deg)`,
          filter: 'drop-shadow(0 18px 20px rgba(70,45,15,0.35))',
        }}
      >
        <Img src={staticFile('cut/qmark.png')} style={{width: '100%'}} />
      </div>
      {/* paper confetti */}
      {burst > 0 &&
        burst < 1 &&
        new Array(28).fill(0).map((_, i) => {
          const a = (i / 28) * Math.PI * 2 + rnd(i) * 0.4;
          const d = 120 + burst * (260 + rnd(i + 4) * 300);
          const w = 26 + rnd(i + 7) * 30;
          const cols = ['#fff', C.marker, C.navy, '#E6D7B8'];
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 540 + Math.cos(a) * d - w / 2,
                top: cy + Math.sin(a) * d + burst * burst * 200 - w / 2,
                width: w,
                height: w * 0.7,
                background: cols[i % 4],
                clipPath: torn(i, {l: true, r: true, t: true, b: true}, 8, 5),
                transform: `rotate(${i * 47 + burst * 400}deg)`,
                opacity: 1 - burst * burst,
                boxShadow: '0 2px 3px rgba(0,0,0,0.2)',
              }}
            />
          );
        })}
      {/* white paper disc + marker check */}
      {f >= m && (
        <div style={{position: 'absolute', left: 540 - 270, top: cy - 270, width: 540, height: 540, transform: `scale(${disc}) rotate(${(1 - disc) * -40}deg)`, filter: 'drop-shadow(0 18px 22px rgba(70,45,15,0.35))'}}>
          <div style={{width: '100%', height: '100%', borderRadius: '50%', background: C.paper, border: '14px solid #fff', boxSizing: 'border-box', backgroundImage: `url(${staticFile('tex/paper.jpg')})`, backgroundSize: 'cover'}} />
          <svg width={540} height={540} viewBox="0 0 540 540" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <path d="M140 285 C 175 310, 205 350, 235 395 C 290 300, 350 215, 425 150" fill="none" stroke={C.green} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
          </svg>
          <Stamp text="تم التنفيذ" at={m + 20} size={50} rot={-14} style={{left: 250, top: 420}} />
        </div>
      )}
      <div style={{position: 'absolute', top: 1360, right: 64, left: 64}}>
        <Headline words={['من', 'الإجابة']} start={T.words[0]} size={104} align="center" color={C.inkMuted} />
        <Headline words={['إلى', {t: 'التنفيذ', hl: true}]} start={T.words[1]} size={140} align="center" stagger={7} />
      </div>
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SUNO_GRAD} from '../theme';
import {FONT} from '../fonts';
import {T} from '../timeline';
import {clamp, Glass, hexA, SceneCam, Title} from '../components';

const O = T.outro;
const ITEMS = [
  {name: 'Claude', sub: 'اكتب وترجم بصوتك', color: C.claude},
  {name: 'Meta Muse', sub: '+200 صوت للمطورين', color: C.meta},
  {name: 'Suno Spin', sub: 'موسيقى بدون أوامر', color: C.sunoB, grad: SUNO_GRAD},
];

export const Outro: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <SceneCam len={len} noExit>
      <AbsoluteFill>
        {ITEMS.map((it, i) => {
          const s = spring({frame: f - O.cards[i], fps, config: {damping: 15, stiffness: 110}});
          const from = [-900, 0, 900][i];
          const pick = Math.floor(f / 12) % 3 === i && f > O.title + 20 ? 1 : 0;
          return (
            <div
              key={it.name}
              style={{
                position: 'absolute',
                left: 140,
                right: 140,
                top: 520 + i * 200,
                height: 170,
                transform: `translateX(${(1 - s) * from}px) translateY(${(1 - s) * (i === 1 ? 500 : 0)}px) rotateY(${(1 - s) * (i - 1) * 40}deg) scale(${1 + pick * 0.03})`,
                opacity: Math.min(s * 1.5, 1),
                filter: `blur(${(1 - Math.min(s, 1)) * 12}px)`,
              }}
            >
              <Glass color={it.color} style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 46px', boxShadow: `0 30px 60px rgba(0,0,0,0.6), 0 0 ${40 + pick * 40}px ${hexA(it.color, 0.25 + pick * 0.3)}`}}>
                <div style={{fontFamily: FONT, fontSize: 32, color: C.muted, fontWeight: 500, direction: 'rtl'}}>{it.sub}</div>
                <div style={{display: 'flex', alignItems: 'center', gap: 16, direction: 'ltr'}}>
                  <div style={{width: 20, height: 20, borderRadius: 10, background: it.grad ?? it.color, boxShadow: `0 0 20px ${it.color}`}} />
                  <div style={{fontFamily: FONT, fontSize: 52, fontWeight: 700, ...(it.grad ? {background: it.grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {color: it.color})}}>{it.name}</div>
                </div>
              </Glass>
            </div>
          );
        })}
        <div style={{position: 'absolute', top: 1170, left: 60, right: 60}}>
          <Title text="وش *بتجرّب* أول؟" at={O.title} size={118} accent="#C9BFFF" glow="rgba(156,140,255,0.5)" />
        </div>
        <div style={{position: 'absolute', top: 1345, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 36, color: C.muted, fontWeight: 500, direction: 'rtl', opacity: interpolate(f, [O.title + 24, O.title + 40], [0, 1], clamp)}}>
          قول لي بالتعليقات
        </div>
      </AbsoluteFill>
    </SceneCam>
  );
};

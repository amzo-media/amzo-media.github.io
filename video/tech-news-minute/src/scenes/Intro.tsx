import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {FONT} from '../fonts';
import {T} from '../timeline';
import {clamp, ease, Glass, hexA, SceneCam, Title, Wave} from '../components';

const I = T.intro;

const Keyboard: React.FC = () => {
  const f = useCurrentFrame();
  const rows = [10, 9, 7];
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', transform: 'rotateX(38deg)', transformStyle: 'preserve-3d'}}>
      {rows.map((n, r) => (
        <div key={r} style={{display: 'flex', gap: 10}}>
          {new Array(n).fill(0).map((_, i) => {
            const k = (r * 11 + i * 7) % 17;
            const press = Math.max(0, Math.sin((f - k * 3) * 0.35)) > 0.92 ? 1 : 0;
            return (
              <div
                key={i}
                style={{
                  width: r === 2 && i === 3 ? 0 : 30,
                  minWidth: 30,
                  height: 30,
                  flexGrow: 0,
                  borderRadius: 7,
                  background: press ? C.claude : 'linear-gradient(180deg,#3A3D47,#22242B)',
                  boxShadow: press ? `0 0 16px ${C.claude}, 0 1px 0 #111` : '0 5px 0 #0D0E12, inset 0 1px 0 rgba(255,255,255,0.15)',
                  transform: `translateY(${press * 4}px)`,
                }}
              />
            );
          })}
        </div>
      ))}
      <div style={{width: 230, height: 30, borderRadius: 7, background: 'linear-gradient(180deg,#3A3D47,#22242B)', boxShadow: '0 5px 0 #0D0E12'}} />
    </div>
  );
};

const Piano: React.FC = () => {
  const f = useCurrentFrame();
  const white = 9;
  return (
    <div style={{position: 'relative', width: 330, height: 170, transform: 'rotateX(30deg)'}}>
      <div style={{display: 'flex', gap: 5, height: '100%'}}>
        {new Array(white).fill(0).map((_, i) => {
          const on = Math.floor(f / 7) % white === (i * 4) % white;
          return <div key={i} style={{flex: 1, borderRadius: '0 0 8px 8px', background: on ? `linear-gradient(180deg,#fff,${C.sunoA})` : 'linear-gradient(180deg,#F4F5F8,#C9CCD4)', boxShadow: on ? `0 0 24px ${C.sunoA}` : '0 6px 0 #6A6D76'}} />;
        })}
      </div>
      {[0, 1, 3, 4, 5, 7].map((i) => (
        <div key={i} style={{position: 'absolute', top: 0, left: (i + 1) * (330 / white) - 14, width: 26, height: 100, borderRadius: '0 0 6px 6px', background: 'linear-gradient(180deg,#2A2C33,#0A0B0E)'}} />
      ))}
    </div>
  );
};

export const Intro: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cards = [
    {x: 0, y: 0, rot: 0, color: C.claude, el: <Wave n={22} w={300} h={170} color={C.claude} />, label: 'صوت'},
    {x: -300, y: 120, rot: 14, color: C.meta, el: <Keyboard />, label: 'كتابة'},
    {x: 300, y: 120, rot: -14, color: C.sunoB, el: <Piano />, label: 'موسيقى'},
  ];
  const order = [1, 0, 2];
  const three = spring({frame: f - I.three, fps, config: {damping: 12, stiffness: 120}});
  const gather = interpolate(f, [I.three - 8, I.three + 20], [0, 1], {...clamp, easing: ease});
  return (
    <SceneCam len={len} noEnter>
      <AbsoluteFill style={{perspective: 1400}}>
        {/* cards */}
        {order.map((ci, idx) => {
          const c = cards[ci];
          const at = I.cards[idx];
          const s = spring({frame: f - at, fps, config: {damping: 16, stiffness: 110}});
          const float = Math.sin((f + ci * 20) / 18) * 10;
          const fromX = ci === 1 ? -900 : ci === 2 ? 900 : 0;
          const fromY = ci === 0 ? -900 : 300;
          const x = interpolate(s, [0, 1], [fromX, c.x]) * (1 - gather * 0.1);
          const y = interpolate(s, [0, 1], [fromY, c.y]) + float - gather * 330;
          const sc = 1 - gather * 0.38;
          return (
            <div
              key={ci}
              style={{
                position: 'absolute',
                left: 540 - 200 + x,
                top: 760 + y,
                width: 400,
                height: 330,
                transform: `rotateY(${c.rot * (1 - gather * 0.5) + (1 - s) * 50}deg) rotateX(${(1 - s) * 30}deg) scale(${sc})`,
                opacity: Math.min(s * 1.5, 1),
                filter: `blur(${(1 - Math.min(s, 1)) * 14}px)`,
                zIndex: ci === 0 ? 3 : 1,
              }}
            >
              <Glass color={c.color} style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26}}>
                <div style={{height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 600}}>{c.el}</div>
                <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 32, color: hexA(c.color === C.meta ? '#8EC1FF' : c.color, 1)}}>{c.label}</div>
              </Glass>
            </div>
          );
        })}

        {/* big 3 */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 860,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 300,
            lineHeight: 1,
            color: 'transparent',
            backgroundImage: `linear-gradient(180deg,#ffffff 20%, #8E96B8 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            opacity: Math.min(three * 1.4, 1),
            transform: `scale(${interpolate(three, [0, 1], [2.2, 1])})`,
            filter: `blur(${(1 - Math.min(three, 1)) * 20}px) drop-shadow(0 0 40px rgba(140,150,255,0.5))`,
          }}
        >
          3
        </div>
        <div style={{position: 'absolute', left: 90, right: 90, top: 1190}}>
          <Title text="تحديثات جديدة في *الذكاء* *الاصطناعي*" at={I.title} size={78} accent="#A9B4FF" glow="rgba(124,140,255,0.45)" />
        </div>
      </AbsoluteFill>
    </SceneCam>
  );
};

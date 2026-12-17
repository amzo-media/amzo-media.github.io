import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {FONT} from '../fonts';
import {T} from '../timeline';
import {Chip, clamp, ease, hexA, SceneCam, Title, Wave} from '../components';

const R = T.translate;
const LANGS = ['AR', 'EN', 'FR', 'ES', 'DE', 'TR', 'IT', 'PT', 'ID', 'NL', 'PL', 'SV'];

const Person: React.FC<{x: number; color: string; flip?: boolean; talking: number}> = ({x, color, flip, talking}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: 1020, width: 220, height: 420, transform: flip ? 'scaleX(-1)' : undefined}}>
      {/* rim light silhouette */}
      <div style={{position: 'absolute', left: 55, top: 0, width: 110, height: 130, borderRadius: '50%', background: 'linear-gradient(110deg, #1B1D24 60%, ' + color + ')', boxShadow: `6px 0 30px ${hexA(color, 0.35)}`}} />
      <div style={{position: 'absolute', left: 0, top: 150, width: 220, height: 280, borderRadius: '110px 110px 30px 30px', background: 'linear-gradient(110deg, #15171D 55%, ' + color + ')', boxShadow: `8px 0 40px ${hexA(color, 0.3)}`}} />
      {/* speech rings */}
      {[0, 1].map((i) => {
        const p = ((f + i * 12) % 24) / 24;
        return <div key={i} style={{position: 'absolute', left: 150 + p * 50, top: 40 - p * 10, width: 30, height: 60, borderRight: `4px solid ${color}`, borderRadius: '50%', opacity: (1 - p) * talking}} />;
      })}
    </div>
  );
};

const Bubble: React.FC<{text: string; at: number; out: number; color: string; side: 'left' | 'right'; dir: 'rtl' | 'ltr'; y: number; tag: string}> = ({text, at, out, color, side, dir, y, tag}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 15, stiffness: 140}});
  const o = interpolate(f, [out, out + 10], [1, 0], clamp);
  if (f < at) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        [side]: 70,
        maxWidth: 600,
        padding: '22px 32px 26px',
        borderRadius: 34,
        [side === 'left' ? 'borderBottomLeftRadius' : 'borderBottomRightRadius']: 8,
        background: `linear-gradient(160deg, ${hexA(color, 0.3)}, ${hexA(color, 0.1)})`,
        border: `2px solid ${hexA(color, 0.6)}`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 40px ${hexA(color, 0.2)}`,
        direction: dir,
        opacity: Math.min(s * 1.5, 1) * o,
        transform: `translateY(${(1 - s) * 40 - (1 - o) * 30}px) scale(${0.85 + 0.15 * s})`,
        transformOrigin: side === 'left' ? '0% 100%' : '100% 100%',
        filter: `blur(${(1 - Math.min(s, 1)) * 8 + (1 - o) * 8}px)`,
      } as React.CSSProperties}
    >
      <div style={{fontFamily: FONT, fontSize: 22, fontWeight: 700, color, letterSpacing: 1, marginBottom: 6}}>{tag}</div>
      <div style={{fontFamily: FONT, fontSize: 40, fontWeight: 600, color: C.text, lineHeight: 1.4}}>{text}</div>
    </div>
  );
};

export const Translate: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ph = spring({frame: f - R.phone, fps, config: {damping: 16, stiffness: 90}});
  const aTalk = f > R.a1 - 6 && f < R.a1out ? 1 : 0;
  const bTalk = f > R.b1 - 6 && f < R.b1out ? 1 : 0;
  // translation pulse moving across the phone
  const pulse = (at: number) => interpolate(f, [at + 6, at + 30], [0, 1], {...clamp, easing: ease});
  const globe = interpolate(f, [R.globe, R.globe + 20], [0, 1], clamp);
  return (
    <SceneCam len={len}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 400, left: 70, right: 70}}>
          <Title text="ترجمة مباشرة *بـ50* لغة" at={R.title} size={96} accent={C.claudeLight} glow={hexA(C.claude, 0.45)} />
        </div>

        {/* language orbit ring behind phone */}
        <div style={{position: 'absolute', left: 540 - 330, top: 850, width: 660, height: 660, opacity: globe * 0.9, transform: `rotateX(66deg) rotateZ(${f * 0.6}deg)`}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `2px dashed ${hexA(C.claude, 0.4)}`}} />
        </div>
        {LANGS.map((l, i) => {
          const a = (i / LANGS.length) * Math.PI * 2 + f * 0.012;
          const x = 540 + Math.cos(a) * 340;
          const y = 1180 + Math.sin(a) * 110;
          const depth = (Math.sin(a) + 1) / 2;
          const isAr = l === 'AR';
          return (
            <div key={l} style={{position: 'absolute', left: x - 40, top: y - 24, width: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 26 + depth * 10, color: isAr ? C.claudeLight : C.muted, opacity: globe * (0.25 + depth * 0.75), zIndex: depth > 0.5 ? 5 : 1, filter: `blur(${(1 - depth) * 2}px)`}}>
              {l}
            </div>
          );
        })}

        {/* people */}
        <div style={{opacity: interpolate(f, [R.phone - 10, R.phone + 10], [0, 1], clamp)}}>
          <Person x={30 - (1 - ph) * 200} color={C.claude} talking={aTalk} />
          <Person x={830 + (1 - ph) * 200} color={C.neutral} flip talking={bTalk} />
        </div>

        {/* phone */}
        <div style={{position: 'absolute', left: 540 - 130, top: 960, width: 260, height: 480, perspective: 1200, zIndex: 8}}>
          <div style={{width: '100%', height: '100%', transform: `translateY(${(1 - ph) * 500}px) rotateY(${(1 - ph) * 40 + Math.sin(f / 30) * 6}deg) rotateX(8deg)`, borderRadius: 48, background: 'linear-gradient(150deg,#2D3038,#0D0E12)', padding: 12, boxShadow: `0 40px 80px rgba(0,0,0,0.7), 0 0 60px ${hexA(C.claude, 0.25)}, inset 0 0 0 2px rgba(255,255,255,0.12)`}}>
            <div style={{width: '100%', height: '100%', borderRadius: 38, background: 'linear-gradient(180deg,#14151B,#0A0B0F)', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24}}>
              <div style={{position: 'absolute', top: 14, width: 90, height: 26, borderRadius: 13, background: '#000'}} />
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, color: C.text, direction: 'ltr'}}>AR · EN</div>
              <Wave n={16} w={200} h={90} color={aTalk ? C.claude : bTalk ? C.neutral : C.dim} amp={aTalk || bTalk ? 1 : 0.25} />
              <div style={{width: 84, height: 84, borderRadius: 42, background: C.claude, boxShadow: `0 0 ${30 + 20 * Math.sin(f / 6)}px ${C.claude}`}} />
              {/* translating sweep */}
              {[R.a1, R.b1].map((at) => {
                const p = pulse(at);
                return p > 0 && p < 1 ? <div key={at} style={{position: 'absolute', left: 0, right: 0, top: `${p * 100}%`, height: 6, background: C.claudeLight, boxShadow: `0 0 30px ${C.claude}`}} /> : null;
              })}
            </div>
          </div>
        </div>

        {/* exchanged bubbles */}
        <Bubble text="وين أقرب محطة مترو؟" at={R.a1} out={R.b1 - 10} color={C.claude} side="right" dir="rtl" y={580} tag="عربي" />
        <Bubble text="Where's the nearest metro station?" at={R.a1 + 30} out={R.b1 - 10} color={C.neutral} side="left" dir="ltr" y={745} tag="ENGLISH" />
        <Bubble text="It's two minutes away, on the left." at={R.b1} out={R.chips[0] - 8} color={C.neutral} side="left" dir="ltr" y={580} tag="ENGLISH" />
        <Bubble text="دقيقتين من هنا، على اليسار." at={R.b1 + 30} out={R.chips[0] - 8} color={C.claude} side="right" dir="rtl" y={800} tag="عربي" />

        <div style={{position: 'absolute', top: 690, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          <Chip at={R.chips[0]} color={C.claude} size={40}>العربية مدعومة</Chip>
          <Chip at={R.chips[1]} color="#ffffff" size={30}>تجريبي للمشتركين المؤهلين</Chip>
        </div>
      </AbsoluteFill>
    </SceneCam>
  );
};

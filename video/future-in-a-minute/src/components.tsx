import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, GRAD} from './theme';
import {AR, LAT} from './fonts';
import tl from './timeline.json';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

// deterministic pseudo random
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- Background: black + blue/purple orbs + 3D grid + particles ---------------- */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const orb = (x: number, y: number, r: number, color: string, o: number) => (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
        opacity: o,
      }}
    />
  );
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {orb(820 + Math.sin(t * 0.35) * 140, 420 + Math.cos(t * 0.3) * 120, 760, 'rgba(47,107,255,0.55)', 0.75)}
      {orb(220 + Math.cos(t * 0.28) * 160, 1350 + Math.sin(t * 0.33) * 160, 820, 'rgba(150,80,255,0.5)', 0.7)}
      {orb(560 + Math.sin(t * 0.21) * 220, 900 + Math.cos(t * 0.24) * 200, 520, 'rgba(67,198,255,0.22)', 0.6)}
      {/* perspective grid floor */}
      <div style={{position: 'absolute', inset: 0, perspective: 900, perspectiveOrigin: '50% 30%'}}>
        <div
          style={{
            position: 'absolute',
            left: -1200,
            width: 3480,
            top: 1300,
            height: 2400,
            transform: 'rotateX(78deg)',
            transformOrigin: '50% 0%',
            backgroundImage:
              'linear-gradient(rgba(108,123,255,0.35) 2px, transparent 2px), linear-gradient(90deg, rgba(108,123,255,0.35) 2px, transparent 2px)',
            backgroundSize: '120px 120px',
            backgroundPosition: `0px ${(f * 3) % 120}px`,
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.0) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 80%)',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.0) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 80%)',
            opacity: 0.55,
          }}
        />
      </div>
      {/* particles */}
      {new Array(46).fill(0).map((_, i) => {
        const sx = rnd(i) * 1080;
        const speed = 0.6 + rnd(i + 9) * 1.8;
        const y = (((rnd(i + 3) * 1920 - f * speed) % 1920) + 1920) % 1920;
        const s = 2 + rnd(i + 5) * 4;
        const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * (0.6 + rnd(i) * 1.5) + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: sx + Math.sin(t * 0.5 + i) * 18,
              top: y,
              width: s,
              height: s,
              borderRadius: '50%',
              background: i % 3 === 0 ? '#B45CFF' : '#6FD3FF',
              boxShadow: `0 0 ${s * 4}px ${i % 3 === 0 ? '#B45CFF' : '#43C6FF'}`,
              opacity: tw * 0.7,
            }}
          />
        );
      })}
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.85) 100%)'}} />
      {/* scanlines */}
      <AbsoluteFill
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- HUD: show title, live dot, segment counter, progress ---------------- */
export const HUD: React.FC<{segment: number; total: number}> = ({segment, total}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const inn = interpolate(f, [0, 18], [0, 1], {...clamp, easing: ease});
  const hudOut = tl.scenes.s5[0] + tl.s5.logo - 12;
  const out = interpolate(f, [hudOut, hudOut + 16], [1, 0], clamp);
  const pulse = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{opacity: inn * out, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 64,
          right: 64,
          height: 92,
          direction: 'rtl',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transform: `translateY(${(1 - inn) * -40}px)`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{width: 18, height: 18, borderRadius: 9, background: '#FF3B5C', boxShadow: `0 0 ${10 + pulse * 18}px #FF3B5C`, opacity: 0.6 + pulse * 0.4}} />
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.white, lineHeight: 1}}>
            المستقبل في{' '}
            <span style={{background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>دقيقة</span>
          </div>
        </div>
        <div
          style={{
            fontFamily: LAT,
            fontWeight: 700,
            fontSize: 30,
            color: C.muted,
            letterSpacing: 4,
            direction: 'ltr',
            border: `2px solid ${C.line}`,
            borderRadius: 40,
            padding: '8px 22px',
            background: 'rgba(10,12,30,0.5)',
          }}
        >
          <span style={{color: C.white}}>{String(segment).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
        </div>
      </div>
      {/* progress */}
      <div style={{position: 'absolute', top: 206, left: 64, right: 64, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.08)', overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: `${(f / durationInFrames) * 100}%`,
            background: GRAD,
            boxShadow: '0 0 14px #6C7BFF',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Kinetic typography: word-by-word 3D reveal (never splits Arabic letters) ---------------- */
type Word = {t: string; hl?: boolean; lat?: boolean};
export const KineticLine: React.FC<{
  words: (string | Word)[];
  start: number;
  size: number;
  stagger?: number;
  weight?: number;
  color?: string;
  style?: 'rise' | 'slam';
  exitAt?: number;
  lineHeight?: number;
  times?: number[];
}> = ({words, start, size, stagger = 4, weight = 900, color = C.white, style = 'rise', exitAt, lineHeight = 1.35, times}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const exit = exitAt !== undefined ? interpolate(f, [exitAt, exitAt + 10], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}) : 0;
  return (
    <div
      style={{
        direction: 'rtl',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: size * 0.26,
        perspective: 1000,
        lineHeight,
      }}
    >
      {words.map((w0, i) => {
        const w: Word = typeof w0 === 'string' ? {t: w0} : w0;
        const local = f - (times ? times[i] : start + i * stagger);
        const s = spring({frame: local, fps, config: style === 'slam' ? {damping: 14, mass: 0.7, stiffness: 180} : {damping: 18, mass: 0.8, stiffness: 120}});
        const o = interpolate(local, [0, 6], [0, 1], clamp);
        const blur = interpolate(local, [0, 9], [14, 0], clamp) + exit * 16;
        const tr =
          style === 'slam'
            ? `scale(${interpolate(s, [0, 1], [2.4, 1])}) translateZ(0)`
            : `translateY(${interpolate(s, [0, 1], [size * 0.9, 0])}px) rotateX(${interpolate(s, [0, 1], [-75, 0])}deg)`;
        const hlStyle: React.CSSProperties = w.hl
          ? {background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 ${size * 0.25}px rgba(120,110,255,0.6))`}
          : {color};
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: w.lat ? LAT : AR,
              fontWeight: w.lat ? 800 : weight,
              fontSize: size,
              opacity: o * (1 - exit),
              transform: `${tr} translateY(${exit * -40}px)`,
              transformOrigin: '50% 100%',
              filter: `blur(${blur}px)`,
              textShadow: w.hl ? undefined : '0 6px 30px rgba(0,0,0,0.6)',
              paddingBottom: size * 0.06,
              ...hlStyle,
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------- Glass card ---------------- */
export const Glass: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; glow?: string}> = ({style, children, glow = 'rgba(108,123,255,0.35)'}) => (
  <div
    style={{
      background: 'linear-gradient(160deg, rgba(36,42,86,0.78) 0%, rgba(14,16,36,0.86) 100%)',
      border: '2px solid rgba(150,165,255,0.28)',
      borderRadius: 36,
      boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 60px ${glow}, inset 0 1px 0 rgba(255,255,255,0.12)`,
      direction: 'rtl',
      ...style,
    }}
  >
    {children}
  </div>
);

/* ---------------- Pill tag ---------------- */
export const Pill: React.FC<{children: React.ReactNode; style?: React.CSSProperties; color?: string}> = ({children, style, color = C.cyan}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 28px',
      borderRadius: 999,
      border: `2px solid ${color}66`,
      background: `${color}1A`,
      color: C.white,
      fontFamily: AR,
      fontWeight: 700,
      fontSize: 36,
      direction: 'rtl',
      lineHeight: 1.3,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Check: React.FC<{size?: number; color?: string; progress?: number}> = ({size = 40, color = C.ok, progress = 1}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill={`${color}22`} stroke={color} strokeWidth="3" />
    <path d="M11 20.5 L17.5 27 L29.5 14" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - progress)} />
  </svg>
);

/* ---------------- Scene wrapper: cinematic zoom-blur in / out ---------------- */
export const SceneWrap: React.FC<{len: number; children: React.ReactNode; noExit?: boolean}> = ({len, children, noExit}) => {
  const f = useCurrentFrame();
  const inP = interpolate(f, [0, 14], [0, 1], {...clamp, easing: ease});
  const outP = noExit ? 0 : interpolate(f, [len - 9, len], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const scale = interpolate(inP, [0, 1], [1.18, 1]) * interpolate(outP, [0, 1], [1, 1.22]);
  const blur = (1 - inP) * 22 + outP * 26;
  return (
    <AbsoluteFill style={{transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: Math.min(inP * 1.4, 1) * (1 - outP)}}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- Transition flash at scene cuts ---------------- */
export const CutFlash: React.FC<{at: number[]}> = ({at}) => {
  const f = useCurrentFrame();
  let v = 0;
  let sweep = -1;
  for (const a of at) {
    const d = f - a;
    if (d > -10 && d < 14) {
      v = Math.max(v, interpolate(d, [-10, 0, 14], [0, 1, 0], clamp));
      sweep = interpolate(d, [-10, 14], [-0.3, 1.3], clamp);
    }
  }
  if (v <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(140,150,255,${0.55 * v}) 0%, rgba(80,60,200,${0.3 * v}) 40%, transparent 75%)`}} />
      <div
        style={{
          position: 'absolute',
          left: -200,
          right: -200,
          top: sweep * 1920 - 60,
          height: 120,
          background: 'linear-gradient(180deg, transparent, rgba(160,200,255,0.75), transparent)',
          filter: 'blur(8px)',
          opacity: v,
          transform: 'rotate(-8deg)',
        }}
      />
      <AbsoluteFill style={{background: `rgba(255,255,255,${Math.pow(v, 3) * 0.35})`}} />
    </AbsoluteFill>
  );
};

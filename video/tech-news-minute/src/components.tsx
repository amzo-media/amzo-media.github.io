import React from 'react';
import {AbsoluteFill, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, SCENE_ACCENT} from './theme';
import {FONT} from './fonts';
import {CUTS, SCENES, SceneKey} from './timeline';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/* accent colour for the current global frame, cross-fading around each cut */
export const useAccent = () => {
  const f = useCurrentFrame();
  const keys = Object.keys(SCENES) as SceneKey[];
  const stops: number[] = [];
  const cols: string[] = [];
  keys.forEach((k, i) => {
    const [a, b] = SCENES[k];
    const s = i === 0 ? a : a + 12;
    const e = i === keys.length - 1 ? b : b - 12;
    stops.push(s, e);
    cols.push(SCENE_ACCENT[k], SCENE_ACCENT[k]);
  });
  return interpolateColors(f, stops, cols);
};

/* ---------------- Cinematic stage: black, volumetric light, reflective 3D floor, dust, grain ---------------- */
export const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const acc = useAccent();
  const t = f / 30;
  const beam = (x: number, rot: number, w: number, o: number) => (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: -300,
        width: w,
        height: 2000,
        transform: `rotate(${rot}deg)`,
        transformOrigin: '50% 0%',
        background: `linear-gradient(180deg, ${acc} 0%, transparent 85%)`,
        clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
        filter: 'blur(40px)',
        opacity: o,
        mixBlendMode: 'screen',
      }}
    />
  );
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* back glow */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at 50% 42%, ${acc}33 0%, transparent 70%)`}} />
      {beam(540 + Math.sin(t * 0.4) * 60, -14 + Math.sin(t * 0.3) * 4, 520, 0.22)}
      {beam(540 + Math.cos(t * 0.35) * 60, 14 + Math.cos(t * 0.25) * 4, 520, 0.22)}
      {beam(540, Math.sin(t * 0.2) * 3, 380, 0.16)}
      {/* reflective floor */}
      <div style={{position: 'absolute', inset: 0, perspective: 1000, perspectiveOrigin: '50% 40%'}}>
        <div
          style={{
            position: 'absolute',
            left: -1400,
            width: 3880,
            top: 1420,
            height: 2600,
            transform: 'rotateX(80deg)',
            transformOrigin: '50% 0%',
            backgroundImage: `linear-gradient(${hexA('#ffffff', 0.09)} 2px, transparent 2px), linear-gradient(90deg, ${hexA('#ffffff', 0.09)} 2px, transparent 2px)`,
            backgroundSize: '140px 140px',
            backgroundPosition: `0px ${(f * 2.4) % 140}px`,
            maskImage: 'linear-gradient(180deg, transparent 0%, black 15%, transparent 70%)',
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 15%, transparent 70%)',
          }}
        />
      </div>
      {/* horizon glow line */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1400, height: 80, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${acc}55, transparent 70%)`, filter: 'blur(10px)'}} />
      {/* dust in the light */}
      {new Array(40).fill(0).map((_, i) => {
        const x = 200 + rnd(i) * 680 + Math.sin(t * 0.3 + i) * 30;
        const y = ((rnd(i + 5) * 1500 - f * (0.3 + rnd(i + 2) * 0.6)) % 1500 + 1500) % 1500;
        const s = 1.5 + rnd(i + 9) * 3;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: 0.15 + 0.35 * Math.abs(Math.sin(t + i)), filter: 'blur(0.5px)'}} />;
      })}
      {/* vignette + grain */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 45%, rgba(0,0,0,0.85) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.5, transform: `translate(${(rnd(f) - 0.5) * 20}px, ${(rnd(f + 1) - 0.5) * 20}px)`}}>
        <Img src={staticFile('tex/grain.png')} style={{width: '110%', height: '110%', marginLeft: '-5%', marginTop: '-5%'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- HUD (inside top safe area) ---------------- */
export const HUD: React.FC<{seg: number}> = ({seg}) => {
  const f = useCurrentFrame();
  const acc = useAccent();
  const inn = interpolate(f, [4, 20], [0, 1], {...clamp, easing: ease});
  const out = interpolate(f, [SCENES.outro[0] + 30, SCENES.outro[0] + 44], [1, 0], clamp);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <div style={{position: 'absolute', top: 250, left: 90, right: 90, height: 64, direction: 'rtl', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: inn * out, transform: `translateY(${(1 - inn) * -30}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '8px 22px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', border: `1.5px solid ${hexA('#ffffff', 0.14)}`, backdropFilter: 'blur(8px)'}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: '#FF3B3B', boxShadow: `0 0 ${8 + pulse * 12}px #FF3B3B`}} />
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.text}}>أخبار التقنية في دقيقة</div>
      </div>
      {/* three news dots */}
      <div style={{display: 'flex', gap: 10, direction: 'rtl'}}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{width: seg === i ? 44 : 14, height: 14, borderRadius: 7, background: seg === i ? acc : seg > i ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.18)', boxShadow: seg === i ? `0 0 14px ${acc}` : undefined}} />
        ))}
      </div>
    </div>
  );
};

/* ---------------- Word-by-word title (never splits Arabic letters) ---------------- */
export const Title: React.FC<{
  text: string;
  at: number;
  size: number;
  color?: string;
  weight?: number;
  stagger?: number;
  dir?: 'rtl' | 'ltr';
  accent?: string; // optional colour for words wrapped in *...*
  glow?: string;
  align?: 'center' | 'start';
}> = ({text, at, size, color = C.text, weight = 700, stagger = 3, dir = 'rtl', accent, glow, align = 'center'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{direction: dir, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: size * 0.26, lineHeight: 1.35}}>
      {words.map((w0, i) => {
        const hl = w0.startsWith('*') && w0.endsWith('*');
        const w = hl ? w0.slice(1, -1) : w0;
        const local = f - at - i * stagger;
        const s = spring({frame: local, fps, config: {damping: 16, mass: 0.7, stiffness: 150}});
        const o = interpolate(local, [0, 6], [0, 1], clamp);
        const blur = interpolate(local, [0, 8], [12, 0], clamp);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: FONT,
              fontWeight: weight,
              fontSize: size,
              color: hl && accent ? accent : color,
              opacity: o,
              transform: `translateY(${(1 - s) * size * 0.6}px) scale(${interpolate(s, [0, 1], [0.9, 1])})`,
              filter: `blur(${blur}px)` + (glow ? ` drop-shadow(0 0 ${size * 0.25}px ${glow})` : ''),
              whiteSpace: 'nowrap',
              paddingBottom: size * 0.05,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------- Glass chip ---------------- */
export const Chip: React.FC<{at: number; children: React.ReactNode; color: string; size?: number; style?: React.CSSProperties; dir?: 'rtl' | 'ltr'}> = ({at, children, color, size = 34, style, dir = 'rtl'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 15, stiffness: 160}});
  if (f < at) return null;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: `${size * 0.28}px ${size * 0.8}px ${size * 0.34}px`,
        borderRadius: 999,
        background: `linear-gradient(180deg, ${hexA(color, 0.22)}, ${hexA(color, 0.08)})`,
        border: `2px solid ${hexA(color, 0.6)}`,
        boxShadow: `0 0 30px ${hexA(color, 0.25)}, inset 0 1px 0 rgba(255,255,255,0.15)`,
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: size,
        color: C.text,
        direction: dir,
        whiteSpace: 'nowrap',
        lineHeight: 1.3,
        opacity: Math.min(s * 1.5, 1),
        transform: `translateY(${(1 - s) * 30}px) scale(${0.85 + 0.15 * s})`,
        filter: `blur(${(1 - Math.min(s, 1)) * 8}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ---------------- Glass panel ---------------- */
export const Glass: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; color?: string}> = ({style, children, color = '#ffffff'}) => (
  <div
    style={{
      background: 'linear-gradient(165deg, rgba(34,36,44,0.92), rgba(12,13,17,0.94))',
      border: `1.5px solid ${hexA(color, 0.3)}`,
      borderRadius: 34,
      boxShadow: `0 40px 80px rgba(0,0,0,0.6), 0 0 60px ${hexA(color, 0.18)}, inset 0 1px 0 rgba(255,255,255,0.08)`,
      overflow: 'hidden',
      position: 'relative',
      ...style,
    }}
  >
    {children}
  </div>
);

/* ---------------- Animated waveform bars ---------------- */
export const Wave: React.FC<{n?: number; w: number; h: number; color: string; amp?: number; seed?: number; speed?: number; gap?: number; round?: boolean}> = ({n = 32, w, h, color, amp = 1, seed = 1, speed = 1, gap = 0.45, round = true}) => {
  const f = useCurrentFrame();
  const bw = w / n;
  return (
    <div style={{width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
      {new Array(n).fill(0).map((_, i) => {
        const env = Math.sin((i / (n - 1)) * Math.PI);
        const v = 0.5 + 0.5 * Math.sin(f * 0.22 * speed + i * 0.9 + seed) * Math.cos(f * 0.13 * speed + i * 0.37 + seed * 2);
        const hh = Math.max(6, h * (0.12 + 0.88 * Math.abs(v) * (0.35 + 0.65 * env)) * amp);
        return <div key={i} style={{width: bw * (1 - gap), height: hh, borderRadius: round ? bw : 2, background: color, boxShadow: `0 0 12px ${hexA(color.startsWith('#') ? color : '#ffffff', 0.6)}`}} />;
      })}
    </div>
  );
};

/* ---------------- Platform badge (plain wordmark, no official logo) ---------------- */
export const Brand: React.FC<{name: string; color: string; at: number; grad?: string; size?: number}> = ({name, color, at, grad, size = 56}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 14, stiffness: 120}});
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 18, direction: 'ltr', opacity: Math.min(s * 1.4, 1), transform: `translateY(${(1 - s) * 40}px)`, filter: `blur(${(1 - Math.min(s, 1)) * 10}px)`}}>
      <div style={{width: size * 0.32, height: size * 0.32, borderRadius: '50%', background: grad ?? color, boxShadow: `0 0 ${size * 0.5}px ${color}`}} />
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.2,
          letterSpacing: 1,
          ...(grad ? {background: grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {color}),
        }}
      >
        {name}
      </div>
    </div>
  );
};

/* ---------------- Camera: dolly + entry/exit with directional blur (motion blur look) ---------------- */
export const SceneCam: React.FC<{len: number; children: React.ReactNode; noExit?: boolean; noEnter?: boolean; dir?: number}> = ({len, children, noExit, noEnter, dir = 1}) => {
  const f = useCurrentFrame();
  const inP = noEnter ? 1 : interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const outP = noExit ? 0 : interpolate(f, [len - 12, len], [0, 1], {...clamp, easing: easeIn});
  const dolly = 1 + (f / len) * 0.05;
  const scale = dolly * interpolate(inP, [0, 1], [1.25, 1]) * interpolate(outP, [0, 1], [1, 0.82]);
  const ty = (1 - inP) * 260 * dir + outP * -320 * dir;
  const rx = (1 - inP) * -10 + outP * 8;
  const blur = (1 - inP) * 16 + outP * 18;
  return (
    <AbsoluteFill style={{perspective: 1600}}>
      <AbsoluteFill
        style={{
          transform: `translateY(${ty}px) rotateX(${rx}deg) scale(${scale})`,
          filter: blur > 0.4 ? `blur(${blur}px)` : undefined,
          opacity: Math.min(inP * 1.6, 1) * (1 - outP * 0.9),
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* light flash streak at cuts */
export const CutFlare: React.FC = () => {
  const f = useCurrentFrame();
  const acc = useAccent();
  for (const c of CUTS) {
    const d = f - c;
    if (d > -8 && d < 12) {
      const p = interpolate(d, [-8, 0, 12], [0, 1, 0], clamp);
      const x = interpolate(d, [-8, 12], [-300, 1380], clamp);
      return (
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
          <div style={{position: 'absolute', left: x - 300, top: 0, width: 600, height: 1920, background: `linear-gradient(90deg, transparent, ${hexA('#ffffff', 0.2 * p)}, transparent)`, transform: 'skewX(-12deg)', filter: 'blur(20px)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 940, height: 6, background: `linear-gradient(90deg, transparent, ${acc}, transparent)`, opacity: p, filter: 'blur(2px)', boxShadow: `0 0 40px ${acc}`}} />
          <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, ${acc}44, transparent 60%)`, opacity: p}} />
        </AbsoluteFill>
      );
    }
  }
  return null;
};

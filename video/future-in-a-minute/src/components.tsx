import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C} from './theme';
import {AR, HEAD, LAT} from './fonts';
import tl from './timeline.json';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

// deterministic pseudo random
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* torn-paper edge as a CSS polygon. Edges: which sides are torn. */
export const torn = (seed: number, sides: {l?: boolean; r?: boolean; t?: boolean; b?: boolean}, amp = 1.6, n = 26) => {
  const pts: string[] = [];
  const j = (k: number) => (rnd(seed * 31 + k) - 0.5) * 2 * amp;
  // top edge (left -> right)
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${sides.t ? amp + j(i) : 0}%`);
  // right edge (top -> bottom)
  for (let i = 1; i <= n; i++) pts.push(`${sides.r ? 100 - amp + j(100 + i) : 100}% ${(i / n) * 100}%`);
  // bottom edge (right -> left)
  for (let i = n - 1; i >= 0; i--) pts.push(`${(i / n) * 100}% ${sides.b ? 100 - amp + j(200 + i) : 100}%`);
  // left edge (bottom -> top)
  for (let i = n - 1; i >= 1; i--) pts.push(`${sides.l ? amp + j(300 + i) : 0}% ${(i / n) * 100}%`);
  return `polygon(${pts.join(',')})`;
};

/* ---------------- Background: beige graph paper with grain ---------------- */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const drift = f * 0.25;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          backgroundImage: [
            `linear-gradient(${C.gridMajor} 2px, transparent 2px)`,
            `linear-gradient(90deg, ${C.gridMajor} 2px, transparent 2px)`,
            `linear-gradient(${C.grid} 1px, transparent 1px)`,
            `linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
          ].join(','),
          backgroundSize: '180px 180px, 180px 180px, 36px 36px, 36px 36px',
          backgroundPosition: `${-drift}px ${drift * 0.6}px`,
        }}
      />
      <AbsoluteFill>
        <Img src={staticFile('tex/grain.png')} style={{width: '100%', height: '100%'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(120,88,45,0.28) 100%)'}} />
    </AbsoluteFill>
  );
};

/* ---------------- HUD: navy show tag + stamped counter + ink progress line ---------------- */
export const HUD: React.FC<{segment: number; total: number}> = ({segment, total}) => {
  const f = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const inn = spring({frame: f - 2, fps, config: {damping: 14, stiffness: 140}});
  const hudOut = tl.scenes.s5[0] + tl.s5.logo - 12;
  const out = interpolate(f, [hudOut, hudOut + 14], [1, 0], clamp);
  const pulse = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{opacity: out, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 104,
          right: 60,
          direction: 'rtl',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '10px 26px 14px',
          background: C.navy,
          color: '#fff',
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize: 40,
          lineHeight: 1.25,
          transform: `rotate(-1.5deg) scale(${inn})`,
          transformOrigin: '100% 50%',
          boxShadow: '0 8px 0 rgba(0,0,0,0.12)',
        }}
      >
        <div style={{width: 16, height: 16, borderRadius: 8, background: C.red, opacity: 0.5 + pulse * 0.5}} />
        المستقبل في دقيقة
      </div>
      <div
        style={{
          position: 'absolute',
          top: 108,
          left: 60,
          fontFamily: LAT,
          fontWeight: 800,
          fontSize: 34,
          color: C.ink,
          letterSpacing: 3,
          direction: 'ltr',
          border: `4px solid ${C.ink}`,
          padding: '6px 18px',
          transform: `rotate(2deg) scale(${inn})`,
          background: 'rgba(255,253,247,0.7)',
        }}
      >
        {String(segment).padStart(2, '0')}
        <span style={{opacity: 0.45}}> / {String(total).padStart(2, '0')}</span>
      </div>
      {/* hand-drawn progress line */}
      <svg width={960} height={20} style={{position: 'absolute', top: 214, left: 60}}>
        <path d="M960 10 C 700 6, 400 14, 0 9" stroke="rgba(30,30,40,0.12)" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path
          d="M960 10 C 700 6, 400 14, 0 9"
          stroke={C.red}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - f / durationInFrames}
        />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- Headline: right-aligned, word pops, marker highlight + navy labels ---------------- */
export type Word = {t: string; hl?: boolean; lat?: boolean; label?: boolean};
export const Headline: React.FC<{
  words: (string | Word)[];
  start: number;
  size: number;
  stagger?: number;
  times?: number[];
  align?: 'right' | 'center';
  color?: string;
  weight?: number;
  exitAt?: number;
}> = ({words, start, size, stagger = 4, times, align = 'right', color = C.ink, weight = 800, exitAt}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const exit = exitAt !== undefined ? interpolate(f, [exitAt, exitAt + 8], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}) : 0;
  return (
    <div
      style={{
        direction: 'rtl',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'right' ? 'flex-start' : 'center',
        columnGap: size * 0.24,
        rowGap: size * 0.1,
        lineHeight: 1.32,
      }}
    >
      {words.map((w0, i) => {
        const w: Word = typeof w0 === 'string' ? {t: w0} : w0;
        const at = times ? times[i] : start + i * stagger;
        const local = f - at;
        const s = spring({frame: local, fps, config: {damping: 12, mass: 0.6, stiffness: 190}});
        const o = interpolate(local, [0, 3], [0, 1], clamp);
        const mark = interpolate(local, [4, 13], [0, 1], {...clamp, easing: ease});
        const rot = (rnd(i + size) - 0.5) * (w.label ? 6 : 3);
        const base: React.CSSProperties = {
          position: 'relative',
          display: 'inline-block',
          fontFamily: w.lat ? LAT : HEAD,
          fontWeight: w.lat ? 800 : weight,
          fontSize: size,
          opacity: o * (1 - exit),
          transform: `translateY(${(1 - s) * size * 0.5 + exit * -30}px) scale(${interpolate(s, [0, 1], [1.35, 1])}) rotate(${w.label || w.hl ? rot : 0}deg)`,
          transformOrigin: '50% 70%',
          color,
          whiteSpace: 'nowrap',
        };
        if (w.label) {
          return (
            <span key={i} style={{...base, color: '#fff', background: C.navy, padding: `${size * 0.02}px ${size * 0.22}px ${size * 0.1}px`, boxShadow: '0 6px 0 rgba(0,0,0,0.12)'}}>
              {w.t}
            </span>
          );
        }
        return (
          <span key={i} style={base}>
            {w.hl && (
              <span
                style={{
                  position: 'absolute',
                  right: -size * 0.12,
                  top: size * 0.3,
                  height: size * 1.0,
                  width: `calc(${mark * 100}% + ${size * 0.24 * mark}px)`,
                  background: C.marker,
                  zIndex: -1,
                  transform: 'skewX(-4deg)',
                  borderRadius: 4,
                }}
              />
            )}
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------- Sticker cutout: slapped onto the page with a shadow ---------------- */
export const Cutout: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  at: number;
  rot?: number;
  outAt?: number;
  from?: 'pop' | 'left' | 'right' | 'bottom' | 'top';
  float?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({src, x, y, w, at, rot = 0, outAt, from = 'pop', float = 1, style, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - at;
  if (local < -1) return null;
  const s = spring({frame: local, fps, config: {damping: 13, mass: 0.7, stiffness: 150}});
  const out = outAt !== undefined ? interpolate(f, [outAt, outAt + 10], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}) : 0;
  let tx = 0;
  let ty = 0;
  let sc = 1;
  if (from === 'pop') sc = interpolate(s, [0, 1], [1.35, 1]);
  if (from === 'left') tx = (1 - s) * -1100;
  if (from === 'right') tx = (1 - s) * 1100;
  if (from === 'bottom') ty = (1 - s) * 1300;
  if (from === 'top') ty = (1 - s) * -1300;
  const lift = from === 'pop' ? interpolate(s, [0, 1], [40, 0]) : 0;
  const wob = Math.sin((f + at * 7) / 28) * 0.9 * float;
  const bob = Math.sin((f + at * 3) / 34) * 5 * float;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        opacity: interpolate(local, [0, 3], [0, 1], clamp) * (1 - out),
        transform: `translate(${tx + out * -260}px, ${ty + bob + out * 80}px) scale(${sc * (1 - out * 0.2)}) rotate(${rot + wob + out * -12}deg)`,
        filter: `drop-shadow(0 ${10 + lift}px ${14 + lift}px rgba(70,45,15,${0.32 - lift * 0.003}))`,
        ...style,
      }}
    >
      <Img src={staticFile(`cut/${src}.png`)} style={{width: '100%', display: 'block'}} />
      {children}
    </div>
  );
};

/* ---------------- Masking-tape strip ---------------- */
export const Tape: React.FC<{x: number; y: number; w?: number; rot?: number; at: number; seed?: number}> = ({x, y, w = 170, rot = -8, at, seed = 1}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 6], [0, 1], {...clamp, easing: ease});
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: 48,
        background: 'rgba(238,228,200,0.82)',
        clipPath: torn(seed, {l: true, r: true}, 4, 8),
        transform: `rotate(${rot}deg) scale(${interpolate(p, [0, 1], [1.3, 1])})`,
        opacity: p,
        boxShadow: 'inset 0 0 12px rgba(150,120,70,0.25)',
        zIndex: 5,
      }}
    />
  );
};

/* ---------------- Push pin ---------------- */
export const Pin: React.FC<{x: number; y: number; at: number; color?: string}> = ({x, y, at, color = C.red}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 10, stiffness: 220}});
  if (f < at) return null;
  return (
    <svg width={60} height={70} viewBox="0 0 60 70" style={{position: 'absolute', left: x - 30, top: y - 60 - (1 - s) * 120, zIndex: 6, overflow: 'visible'}}>
      <ellipse cx={34} cy={64} rx={10 * s} ry={4 * s} fill="rgba(60,40,20,0.35)" />
      <line x1={30} y1={40} x2={32} y2={64} stroke="#777" strokeWidth={3} />
      <circle cx={30} cy={26} r={20} fill={color} />
      <circle cx={23} cy={19} r={6} fill="rgba(255,255,255,0.55)" />
    </svg>
  );
};

/* ---------------- Paper card (white sheet with grain, slight tilt) ---------------- */
export const Paper: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; tornEdges?: boolean; seed?: number; lined?: boolean}> = ({style, children, tornEdges, seed = 2, lined}) => (
  <div style={{position: 'absolute', filter: 'drop-shadow(0 14px 18px rgba(70,45,15,0.3))', ...style}}>
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: C.paper,
        backgroundImage: lined
          ? `url(${staticFile('tex/paper.jpg')}), repeating-linear-gradient(180deg, transparent 0 63px, rgba(80,110,170,0.22) 63px 65px)`
          : `url(${staticFile('tex/paper.jpg')})`,
        backgroundBlendMode: 'multiply',
        backgroundSize: 'cover, auto',
        clipPath: tornEdges ? torn(seed, {b: true}, 1.2, 30) : undefined,
        direction: 'rtl',
      }}
    >
      {children}
    </div>
  </div>
);

/* ---------------- Rubber stamp ---------------- */
export const Stamp: React.FC<{text: string; at: number; size?: number; color?: string; rot?: number; style?: React.CSSProperties}> = ({text, at, size = 34, color = C.red, rot = -10, style}) => {
  const f = useCurrentFrame();
  const local = f - at;
  if (local < 0) return null;
  const p = interpolate(local, [0, 5], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  return (
    <div
      style={{
        position: 'absolute',
        fontFamily: HEAD,
        fontWeight: 800,
        fontSize: size,
        color,
        border: `${Math.max(3, size * 0.1)}px solid ${color}`,
        borderRadius: 8,
        padding: `0 ${size * 0.35}px ${size * 0.08}px`,
        lineHeight: 1.35,
        transform: `rotate(${rot}deg) scale(${interpolate(p, [0, 1], [2.2, 1])})`,
        opacity: p * 0.88,
        mixBlendMode: 'multiply',
        whiteSpace: 'nowrap',
        direction: 'rtl',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/* ---------------- Hand-drawn check (marker stroke) ---------------- */
export const Check: React.FC<{size?: number; color?: string; progress?: number}> = ({size = 40, color = C.green, progress = 1}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{overflow: 'visible', flexShrink: 0}}>
    <path d="M6 22 C 10 25, 13 29, 16 33 C 21 22, 27 13, 36 6" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
  </svg>
);

/* ---------------- Scene wrapper: tiny settle on entry (the paper wipe does the cut) ---------------- */
export const SceneWrap: React.FC<{len: number; children: React.ReactNode; noExit?: boolean}> = ({children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  return <AbsoluteFill style={{transform: `scale(${1.05 - 0.05 * p}) rotate(${(1 - p) * -0.8}deg)`}}>{children}</AbsoluteFill>;
};

/* ---------------- Transition: a torn kraft-paper sheet sweeps across at each cut ---------------- */
export const CutFlash: React.FC<{at: number[]}> = ({at}) => {
  const f = useCurrentFrame();
  for (let k = 0; k < at.length; k++) {
    const d = f - at[k];
    if (d > -11 && d < 11) {
      // enters from the right, fully covers at d=0, exits left
      const x = interpolate(d, [-11, 0, 11], [1250, -60, -1500], {...clamp, easing: Easing.inOut(Easing.cubic)});
      const dir = k % 2 === 0 ? 1 : -1;
      return (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <div
            style={{
              position: 'absolute',
              top: -200,
              left: dir === 1 ? x : undefined,
              right: dir === -1 ? x : undefined,
              width: 1220,
              height: 2320,
              transform: `rotate(${dir * -5}deg)`,
              filter: 'drop-shadow(0 0 30px rgba(50,30,10,0.45))',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                backgroundImage: `url(${staticFile('tex/kraft.jpg')})`,
                backgroundSize: 'cover',
                clipPath: torn(k + 5, {l: true, r: true}, 2.2, 40),
              }}
            >
              {/* faint newspaper columns printed on the sheet */}
              <div style={{position: 'absolute', inset: '12% 12%', backgroundImage: 'repeating-linear-gradient(180deg, rgba(60,40,20,0.13) 0 6px, transparent 6px 22px)', opacity: 0.6, maskImage: 'linear-gradient(90deg, black 0 30%, transparent 30% 35%, black 35% 65%, transparent 65% 70%, black 70%)', WebkitMaskImage: 'linear-gradient(90deg, black 0 30%, transparent 30% 35%, black 35% 65%, transparent 65% 70%, black 70%)'}} />
            </div>
          </div>
        </AbsoluteFill>
      );
    }
  }
  return null;
};

export {AR, LAT, HEAD};

import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {FONT} from '../fonts';
import {T} from '../timeline';
import {Brand, Chip, clamp, ease, Glass, hexA, rnd, SceneCam, Title, Wave} from '../components';

const M = T.muse;

/* network of voice nodes (each a tiny different waveform) */
const NODES = new Array(15).fill(0).map((_, i) => {
  const ring = i === 0 ? 0 : i < 6 ? 1 : 2;
  const k = ring === 1 ? i - 1 : i - 6;
  const cnt = ring === 1 ? 5 : 9;
  const a = (k / cnt) * Math.PI * 2 + ring * 0.4;
  const r = ring === 0 ? 0 : ring === 1 ? 190 : 360;
  return {x: Math.cos(a) * r, y: Math.sin(a) * r * 0.62, ring, i};
});

const Net: React.FC = () => {
  const f = useCurrentFrame();
  const rot = f * 0.004;
  const pts = NODES.map((n) => {
    const c = Math.cos(rot * (n.ring === 2 ? 1 : -1.4));
    const s = Math.sin(rot * (n.ring === 2 ? 1 : -1.4));
    return {...n, x: n.x * c - (n.y / 0.62) * s, y: (n.x * s + (n.y / 0.62) * c) * 0.62};
  });
  const edges: [number, number][] = [];
  pts.forEach((p, i) => {
    if (p.ring === 1) edges.push([0, i]);
    if (p.ring === 2) edges.push([1 + ((i - 6) % 5), i]);
  });
  return (
    <div style={{position: 'absolute', left: 540, top: 1060}}>
      <svg width={1000} height={700} style={{position: 'absolute', left: -500, top: -350, overflow: 'visible'}}>
        {edges.map(([a, b], k) => {
          const A = pts[a], B = pts[b];
          const appear = interpolate(f, [M.net + k * 2, M.net + k * 2 + 14], [0, 1], clamp);
          const t = ((f * 0.025 + rnd(k)) % 1);
          return (
            <g key={k} opacity={appear}>
              <line x1={500 + A.x} y1={350 + A.y} x2={500 + A.x + (B.x - A.x) * appear} y2={350 + A.y + (B.y - A.y) * appear} stroke={hexA(C.metaLight, 0.35)} strokeWidth={2} />
              <circle cx={500 + A.x + (B.x - A.x) * t} cy={350 + A.y + (B.y - A.y) * t} r={4} fill={C.metaLight} opacity={appear} />
            </g>
          );
        })}
      </svg>
      {pts.map((p) => {
        const appear = spring({frame: f - M.net - p.i * 3, fps: 30, config: {damping: 14}});
        const size = p.ring === 0 ? 150 : p.ring === 1 ? 104 : 80;
        const depth = 0.75 + 0.25 * ((p.y / 223 + 1) / 2);
        return (
          <div
            key={p.i}
            style={{
              position: 'absolute',
              left: p.x - size / 2,
              top: p.y - size / 2,
              width: size,
              height: size,
              borderRadius: '50%',
              background: p.ring === 0 ? `radial-gradient(circle at 35% 30%, ${C.metaLight}, ${C.meta})` : 'radial-gradient(circle at 35% 30%, #1E2A44, #0A0F1C)',
              border: `2px solid ${hexA(C.metaLight, p.ring === 0 ? 0.9 : 0.5)}`,
              boxShadow: `0 0 ${p.ring === 0 ? 60 : 24}px ${hexA(C.meta, 0.6)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${appear * depth})`,
              zIndex: Math.round(p.y + 400),
            }}
          >
            <Wave n={p.ring === 0 ? 9 : 6} w={size * 0.6} h={size * 0.42} color={p.ring === 0 ? '#fff' : C.metaLight} seed={p.i * 1.7} speed={0.6 + rnd(p.i) * 1.2} />
          </div>
        );
      })}
    </div>
  );
};

const Slider: React.FC<{label: string; at: number; from: number; to: number; ends: [string, string]}> = ({label, at, from, to, ends}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at, at + 26, at + 50, at + 70], [from, to, to - 0.12, to], {...clamp, easing: ease});
  return (
    <div style={{direction: 'rtl', marginBottom: 26}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 30, color: C.text, fontWeight: 600, marginBottom: 14}}>
        <span>{label}</span>
        <span style={{color: C.muted, fontSize: 26, fontWeight: 500}}>{v < 0.5 ? ends[0] : ends[1]}</span>
      </div>
      <div style={{position: 'relative', height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.1)'}}>
        <div style={{position: 'absolute', right: 0, width: `${v * 100}%`, height: '100%', borderRadius: 6, background: `linear-gradient(270deg, ${C.meta}, ${C.metaLight})`, boxShadow: `0 0 18px ${C.meta}`}} />
        <div style={{position: 'absolute', right: `calc(${v * 100}% - 18px)`, top: -12, width: 36, height: 36, borderRadius: 18, background: '#fff', boxShadow: `0 0 20px ${C.metaLight}`}} />
      </div>
    </div>
  );
};

export const Muse: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const count = Math.round(interpolate(f, [M.counter[0], M.counter[1]], [0, 200], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)}));
  const cIn = spring({frame: f - M.counter[0], fps, config: {damping: 14}});
  const done = spring({frame: f - M.counter[1], fps, config: {damping: 8, stiffness: 200}});
  // network shrinks/fades to make room for the persona panel
  const toPanel = interpolate(f, [M.panel - 20, M.panel + 6], [0, 1], {...clamp, easing: ease});
  const panel = spring({frame: f - M.panel, fps, config: {damping: 17, stiffness: 100}});
  return (
    <SceneCam len={len}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Brand name="Meta" color={C.meta} at={M.brand} size={60} />
        </div>
        <div style={{position: 'absolute', top: 490, left: 60, right: 60}}>
          <Title text="Muse Realtime Voice" at={M.title} size={92} dir="ltr" glow={hexA(C.meta, 0.6)} color="#EAF2FF" />
        </div>

        <div style={{opacity: 1 - toPanel * 0.75, transform: `translateY(${toPanel * 120}px) scale(${1 - toPanel * 0.25})`, transformOrigin: '50% 1060px', filter: `blur(${toPanel * 4}px)`}}>
          <Net />
        </div>

        {/* counter */}
        <div style={{position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', opacity: Math.min(cIn * 1.4, 1), transform: `scale(${(0.7 + 0.3 * cIn) * (1 + done * 0.06 - (f > M.counter[1] + 10 ? 0.06 * done : 0))})`}}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 200, lineHeight: 1.1, direction: 'ltr', color: '#fff', textShadow: `0 0 60px ${C.meta}`, fontVariantNumeric: 'tabular-nums'}}>
            +{count}
          </div>
        </div>
        <div style={{position: 'absolute', top: 880, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Chip at={M.chip} color={C.meta} size={40}>أكثر من 200 صوت للمطورين</Chip>
        </div>

        {/* persona / style panel */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 1010, perspective: 1400, opacity: Math.min(panel * 1.4, 1)}}>
          <div style={{transform: `rotateX(${(1 - panel) * 40 + 6}deg) translateY(${(1 - panel) * 200}px)`}}>
            <Glass color={C.meta} style={{padding: '34px 44px 14px'}}>
              <Slider label="الشخصية" at={M.sliders[0]} from={0.2} to={0.78} ends={['هادئة', 'حماسية']} />
              <Slider label="أسلوب الحديث" at={M.sliders[1]} from={0.7} to={0.3} ends={['رسمي', 'عفوي']} />
            </Glass>
          </div>
        </div>
      </AbsoluteFill>
    </SceneCam>
  );
};

import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {AR, LAT} from './fonts';
import {Check, KineticLine, clamp, ease} from './components';

const NOTIFS = [
  'تم الرد على ١٢ رسالة',
  'تم حجز موعدك غداً',
  'تم دفع فاتورة الكهرباء',
  'تم ترتيب بريدك الوارد',
  'تم تأكيد رحلة الأسبوع',
  'تم تلخيص اجتماع اليوم',
  'تم إرسال التقرير للفريق',
  'تم تجديد الاشتراك',
];
// positions around the phone (center x=540, phone center y≈1130)
const POS = [
  {x: 300, y: 760, z: 120},
  {x: 780, y: 880, z: 160},
  {x: 260, y: 1010, z: 220},
  {x: 800, y: 1150, z: 140},
  {x: 290, y: 1290, z: 200},
  {x: 770, y: 1420, z: 180},
  {x: 320, y: 1540, z: 120},
  {x: 760, y: 680, z: 90},
];

const Phone: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 2, fps, config: {damping: 20, stiffness: 70}});
  const ry = interpolate(s, [0, 1], [-60, -16]) + Math.sin(f / 26) * 5;
  const rx = 10 + Math.sin(f / 31) * 3;
  const y = interpolate(s, [0, 1], [260, 0]) + Math.sin(f / 20) * 14;
  const doneCount = tl.s1.notifs.filter((n) => f >= n).length;
  return (
    <div style={{position: 'absolute', left: 540 - 225, top: 690, width: 450, height: 900, perspective: 1600}}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translateY(${y}px) rotateY(${ry}deg) rotateX(${rx}deg)`,
          transformStyle: 'preserve-3d',
          opacity: interpolate(f, [0, 10], [0, 1], clamp),
        }}
      >
        {/* side thickness illusion */}
        <div style={{position: 'absolute', inset: 0, borderRadius: 70, background: 'linear-gradient(90deg,#2a2f55,#0c0e1e)', transform: 'translateZ(-22px)', boxShadow: '0 0 120px rgba(108,123,255,0.55)'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 70,
            padding: 16,
            background: 'linear-gradient(145deg,#3a4078,#11132a 60%,#2a1d55)',
            boxShadow: 'inset 0 0 0 2px rgba(170,180,255,0.35)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 56,
              overflow: 'hidden',
              position: 'relative',
              background: 'radial-gradient(ellipse at 50% 20%, #23307a 0%, #0b0d24 55%, #05050d 100%)',
            }}
          >
            <div style={{position: 'absolute', top: 18, left: '50%', width: 130, height: 34, marginLeft: -65, borderRadius: 20, background: '#000'}} />
            {/* moon */}
            <div style={{position: 'absolute', top: 96, left: '50%', marginLeft: -26, width: 52, height: 52, borderRadius: '50%', boxShadow: '-14px 8px 0 0 #C9D4FF', transform: 'rotate(-20deg)', filter: 'drop-shadow(0 0 12px #9fb0ff)'}} />
            <div style={{position: 'absolute', top: 170, width: '100%', textAlign: 'center', fontFamily: LAT, fontWeight: 500, fontSize: 112, color: '#EAF0FF', letterSpacing: -2, lineHeight: 1}}>03:00</div>
            <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: AR, fontWeight: 600, fontSize: 30, color: C.muted, direction: 'rtl'}}>وضع النوم مفعّل</div>
            {/* stacked mini notifs inside screen */}
            <div style={{position: 'absolute', top: 380, left: 22, right: 22, display: 'flex', flexDirection: 'column', gap: 14}}>
              {new Array(Math.min(doneCount, 5)).fill(0).map((_, i) => {
                const idx = doneCount - 1 - i;
                const local = f - tl.s1.notifs[idx];
                const o = interpolate(local, [0, 6], [0, 1], clamp);
                return (
                  <div
                    key={idx}
                    style={{
                      height: 76,
                      borderRadius: 22,
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '0 16px',
                      direction: 'rtl',
                      opacity: o * (1 - i * 0.14),
                      transform: `translateY(${(1 - o) * -30}px) scale(${1 - i * 0.02})`,
                    }}
                  >
                    <Check size={36} />
                    <div style={{fontFamily: AR, fontWeight: 700, fontSize: 24, color: C.white, whiteSpace: 'nowrap'}}>{NOTIFS[idx]}</div>
                  </div>
                );
              })}
            </div>
            <div style={{position: 'absolute', bottom: 22, left: '50%', marginLeft: -70, width: 140, height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.6)'}} />
          </div>
        </div>
      </div>
    </div>
  );
};

const FlyNotif: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = tl.s1.notifs[i];
  const local = f - start;
  if (local < 0) return null;
  const s = spring({frame: local, fps, config: {damping: 15, stiffness: 140}});
  const p = POS[i];
  const life = interpolate(local, [18, 28], [1, 0.0], clamp);
  const outBlur = interpolate(local, [16, 28], [0, 18], clamp);
  const z = interpolate(s, [0, 1], [-900, p.z]);
  const side = p.x < 540 ? -1 : 1;
  const drift = local * 1.6 * side + interpolate(local, [16, 28], [0, side * 260], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: p.x - 230 + drift,
        top: p.y - 52,
        width: 460,
        height: 104,
        transform: `perspective(1200px) translateZ(${z}px) rotateY(${side * -14}deg)`,
        opacity: interpolate(local, [0, 5], [0, 1], clamp) * Math.max(life, 0.0),
        filter: outBlur > 0.2 ? `blur(${outBlur}px)` : undefined,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 30,
          background: 'linear-gradient(135deg, rgb(40,52,120), rgb(30,18,70))',
          border: '2px solid rgba(140,160,255,0.45)',
          boxShadow: '0 14px 34px rgba(40,30,110,0.35), 0 0 30px rgba(108,123,255,0.35)',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '0 24px',
          direction: 'rtl',
        }}
      >
        <Check size={52} progress={interpolate(local, [3, 12], [0, 1], clamp)} />
        <div style={{fontFamily: AR, fontWeight: 800, fontSize: 32, color: C.white, whiteSpace: 'nowrap'}}>{NOTIFS[i]}</div>
      </div>
    </div>
  );
};

export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const counter = tl.s1.notifs.filter((n) => f >= n).length;
  return (
    <AbsoluteFill>
      <Phone />
      {tl.s1.notifs.map((_, i) => (
        <FlyNotif key={i} i={i} />
      ))}
      <div style={{position: 'absolute', top: 270, left: 50, right: 50}}>
        <KineticLine words={['ماذا', 'لو', 'أنجز', 'مهامك']} start={tl.s1.head1} size={100} />
        <KineticLine words={[{t: 'وأنت', hl: true}, {t: 'نائم؟', hl: true}]} start={tl.s1.head2} size={150} style="slam" stagger={6} lineHeight={1.3} />
      </div>
      {/* tasks counter */}
      <div
        style={{
          position: 'absolute',
          bottom: 250,
          width: '100%',
          textAlign: 'center',
          direction: 'rtl',
          fontFamily: AR,
          fontWeight: 700,
          fontSize: 34,
          color: C.inkMuted,
          opacity: interpolate(f, [20, 30], [0, 1], {...clamp, easing: ease}),
        }}
      >
        مهام مكتملة: <span style={{fontFamily: LAT, fontWeight: 800, color: '#0FA37A', fontSize: 40}}>{counter}</span>
      </div>
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {AR, HEAD, LAT} from './fonts';
import {Check, Cutout, Headline, Paper, Tape, clamp, ease, rnd} from './components';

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

/* paper slips land one on top of the other into a pile */
const Slip: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const at = tl.s1.notifs[i];
  const local = f - at;
  if (local < 0) return null;
  const s = spring({frame: local, fps, config: {damping: 14, mass: 0.6, stiffness: 170}});
  const side = i % 2 === 0 ? 1 : -1;
  const rot = (rnd(i + 2) - 0.5) * 9;
  const ox = (rnd(i + 11) - 0.5) * 70;
  const oy = (rnd(i + 21) - 0.5) * 26;
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - 330 + ox,
        top: 1500 + oy,
        width: 660,
        height: 124,
        transform: `translate(${(1 - s) * side * 900}px, ${(1 - s) * -200}px) rotate(${rot + (1 - s) * side * 25}deg)`,
        zIndex: 10 + i,
      }}
    >
      <Paper style={{inset: 0}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, height: '100%', padding: '0 34px'}}>
          <Check size={54} progress={interpolate(local, [4, 14], [0, 1], clamp)} />
          <div style={{fontFamily: AR, fontWeight: 800, fontSize: 40, color: C.ink, whiteSpace: 'nowrap'}}>{NOTIFS[i]}</div>
        </div>
      </Paper>
      {i % 3 === 0 && <Tape x={250} y={-24} w={150} rot={-4 + rot} at={at + 3} seed={i} />}
    </div>
  );
};

export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const counter = tl.s1.notifs.filter((n) => f >= n).length;
  const cIn = interpolate(f, [tl.s1.notifs[0], tl.s1.notifs[0] + 8], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      {/* sleeping man + clock */}
      <Cutout src="sleeper" x={110} y={700} w={900} at={2} rot={-2} />
      <Cutout src="clock" x={40} y={640} w={250} at={14} rot={-10} float={1.5} />
      {/* headline */}
      <div style={{position: 'absolute', top: 290, right: 64, left: 64}}>
        <Headline words={['ماذا', 'لو', 'أنجز', 'مهامك']} start={tl.s1.head1} size={104} />
        <Headline words={[{t: 'وأنت نائم؟', hl: true}]} start={tl.s1.head2} size={138} />
      </div>
      {tl.s1.notifs.map((_, i) => (
        <Slip key={i} i={i} />
      ))}
      {/* counter label */}
      <div
        style={{
          position: 'absolute',
          top: 1420,
          right: 150,
          zIndex: 40,
          background: C.navy,
          color: '#fff',
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize: 34,
          padding: '6px 22px 10px',
          direction: 'rtl',
          transform: `rotate(-3deg) scale(${cIn})`,
          boxShadow: '0 6px 0 rgba(0,0,0,0.12)',
        }}
      >
        مهام مكتملة: <span style={{fontFamily: LAT, color: C.marker}}>{counter}</span>
      </div>
    </AbsoluteFill>
  );
};

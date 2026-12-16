import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import tl from './timeline.json';
import {C, GRAD} from './theme';
import {AR, LAT} from './fonts';
import {Check, Glass, KineticLine, Pill, clamp, ease} from './components';

const T = tl.s2;

export const Sparkle: React.FC<{size: number; rot?: number}> = ({size, rot = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
    <defs>
      <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#43C6FF" />
        <stop offset="50%" stopColor="#6C7BFF" />
        <stop offset="100%" stopColor="#C05CFF" />
      </linearGradient>
    </defs>
    <path d="M50 0 C53 30 70 47 100 50 C70 53 53 70 50 100 C47 70 30 53 0 50 C30 47 47 30 50 0 Z" fill="url(#sg)" style={{filter: 'drop-shadow(0 0 18px rgba(120,120,255,0.9))'}} />
  </svg>
);

/* ---------- Panel A: inbox triage ---------- */
const MAILS = [
  {from: 'العميل - شركة النخبة', sub: 'تعديل العقد قبل الساعة ١٢', urgent: true},
  {from: 'نشرة التسوق', sub: 'عروض نهاية الأسبوع', urgent: false},
  {from: 'المدير المباشر', sub: 'اجتماع طارئ اليوم', urgent: true},
  {from: 'تطبيق اللياقة', sub: 'ملخص نشاطك الأسبوعي', urgent: false},
  {from: 'البنك', sub: 'تأكيد عملية التحويل', urgent: true},
  {from: 'مجموعة الأصدقاء', sub: 'صور رحلة الشتاء', urgent: false},
];
const Inbox: React.FC<{f: number}> = ({f}) => {
  const rowH = 118;
  // sorted order: urgent first
  const urgentIdx = MAILS.map((m, i) => (m.urgent ? i : -1)).filter((i) => i >= 0);
  const normalIdx = MAILS.map((m, i) => (!m.urgent ? i : -1)).filter((i) => i >= 0);
  const sorted = [...urgentIdx, ...normalIdx];
  const sortP = interpolate(f, [T.sort, T.sort + 18], [0, 1], {...clamp, easing: ease});
  const scanY = interpolate(f, [T.scan, T.scan + 50], [-20, MAILS.length * rowH], clamp);
  const found = T.urgent.filter((u) => f >= u).length;
  return (
    <div style={{position: 'relative', padding: '30px 34px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
        <div style={{fontFamily: AR, fontWeight: 800, fontSize: 42, color: C.white}}>البريد الوارد</div>
        <div style={{fontFamily: AR, fontWeight: 700, fontSize: 28, color: C.urgent, opacity: found ? 1 : 0}}>
          {found} {found === 1 ? 'رسالة عاجلة' : 'رسائل عاجلة'}
        </div>
      </div>
      <div style={{position: 'relative', height: MAILS.length * rowH}}>
        {MAILS.map((m, i) => {
          const urgentOrder = T.urgent[urgentIdx.indexOf(i)];
          const isFlag = m.urgent && f >= urgentOrder;
          const flagP = m.urgent ? interpolate(f, [urgentOrder, urgentOrder + 8], [0, 1], clamp) : 0;
          const y0 = i * rowH;
          const y1 = sorted.indexOf(i) * rowH;
          const y = y0 + (y1 - y0) * sortP;
          const dim = !m.urgent ? interpolate(sortP, [0, 1], [1, 0.45]) : 1;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: y,
                left: 0,
                right: 0,
                height: rowH - 14,
                borderRadius: 22,
                background: isFlag ? 'rgba(255,90,122,0.12)' : 'rgba(255,255,255,0.05)',
                border: `2px solid ${isFlag ? 'rgba(255,90,122,0.55)' : 'rgba(255,255,255,0.08)'}`,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: '0 22px',
                opacity: dim,
                transform: `translateX(${m.urgent ? -sortP * 0 : 0}px) scale(${1 + flagP * 0.02 * (1 - sortP)})`,
              }}
            >
              <div style={{width: 64, height: 64, borderRadius: 32, background: m.urgent ? 'linear-gradient(135deg,#FF5A7A,#B45CFF)' : 'linear-gradient(135deg,#43C6FF,#6C7BFF)', flexShrink: 0}} />
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{fontFamily: AR, fontWeight: 800, fontSize: 30, color: C.white, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{m.from}</div>
                <div style={{fontFamily: AR, fontWeight: 600, fontSize: 26, color: C.muted, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{m.sub}</div>
              </div>
              {m.urgent && (
                <div
                  style={{
                    fontFamily: AR,
                    fontWeight: 800,
                    fontSize: 26,
                    color: '#fff',
                    background: C.urgent,
                    borderRadius: 14,
                    padding: '4px 16px',
                    transform: `scale(${flagP})`,
                    boxShadow: '0 0 20px rgba(255,90,122,0.7)',
                  }}
                >
                  عاجل
                </div>
              )}
            </div>
          );
        })}
        {f >= T.scan && f <= T.scan + 54 && (
          <div style={{position: 'absolute', left: -10, right: -10, top: scanY, height: 6, background: 'linear-gradient(90deg, transparent, #43C6FF, #B45CFF, transparent)', boxShadow: '0 0 30px #6C7BFF, 0 0 60px #43C6FF'}} />
        )}
      </div>
    </div>
  );
};

/* ---------- Panel B: calendar ---------- */
const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const EVENTS = [
  {d: 0, start: 0, len: 1.4, t: 'اجتماع الفريق', c: '#43C6FF'},
  {d: 1, start: 1.8, len: 1.2, t: 'موعد الطبيب', c: '#B45CFF'},
  {d: 3, start: 0.6, len: 1.6, t: 'عرض للعميل', c: '#6C7BFF'},
  {d: 2, start: 2.9, len: 1.2, t: 'رياضة', c: '#3BE8B0'},
];
const Calendar: React.FC<{f: number}> = ({f}) => {
  const {fps} = useVideoConfig();
  const colW = 148;
  const hourH = 130;
  return (
    <div style={{padding: '30px 34px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
        <div style={{fontFamily: AR, fontWeight: 800, fontSize: 42, color: C.white}}>جدول المواعيد</div>
        <div style={{fontFamily: AR, fontWeight: 700, fontSize: 28, color: C.cyan}}>تنظيم تلقائي</div>
      </div>
      <div style={{display: 'flex', gap: 10, marginBottom: 12}}>
        {DAYS.map((d) => (
          <div key={d} style={{width: colW, textAlign: 'center', fontFamily: AR, fontWeight: 700, fontSize: 26, color: C.muted}}>
            {d}
          </div>
        ))}
      </div>
      <div style={{position: 'relative', height: hourH * 4.3}}>
        {DAYS.map((d, i) => (
          <div key={d} style={{position: 'absolute', right: i * (colW + 10), top: 0, width: colW, bottom: 0, borderRadius: 18, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)'}} />
        ))}
        {[1, 2, 3, 4].map((h) => (
          <div key={h} style={{position: 'absolute', left: 0, right: 0, top: h * hourH, height: 1, background: 'rgba(255,255,255,0.07)'}} />
        ))}
        {EVENTS.map((e, i) => {
          const local = f - T.events[i];
          const s = spring({frame: local, fps, config: {damping: 14, stiffness: 160}});
          const o = interpolate(local, [0, 4], [0, 1], clamp);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                right: e.d * (colW + 10) + 6,
                width: colW - 12,
                top: e.start * hourH + interpolate(s, [0, 1], [-160, 0]),
                height: e.len * hourH - 8,
                borderRadius: 16,
                background: `linear-gradient(160deg, ${e.c}55, ${e.c}22)`,
                borderRight: `6px solid ${e.c}`,
                boxShadow: `0 0 26px ${e.c}55`,
                opacity: o,
                padding: '10px 12px',
                fontFamily: AR,
                fontWeight: 800,
                fontSize: 24,
                color: C.white,
                lineHeight: 1.35,
              }}
            >
              {e.t}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- Panel C: background tasks ---------- */
const TASKS = ['تلخيص رسائل اليوم', 'حجز قاعة الاجتماع', 'تذكير بموعد الطبيب', 'إرسال الملفات للفريق'];
const Tasks: React.FC<{f: number}> = ({f}) => {
  const spin = f * 9;
  return (
    <div style={{padding: '30px 34px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26}}>
        <div style={{fontFamily: AR, fontWeight: 800, fontSize: 42, color: C.white}}>مهام في الخلفية</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: AR, fontWeight: 700, fontSize: 28, color: C.cyan}}>
          <div style={{width: 30, height: 30, borderRadius: 15, border: '4px solid rgba(67,198,255,0.25)', borderTopColor: C.cyan, transform: `rotate(${spin}deg)`}} />
          يعمل الآن
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
        {TASKS.map((t, i) => {
          const done = T.tasks[i];
          const startP = done - 30;
          const p = interpolate(f, [startP, done], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
          const isDone = f >= done;
          return (
            <div key={t} style={{borderRadius: 22, background: 'rgba(255,255,255,0.05)', border: `2px solid ${isDone ? 'rgba(59,232,176,0.5)' : 'rgba(255,255,255,0.08)'}`, padding: '18px 24px'}}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <div style={{fontFamily: AR, fontWeight: 800, fontSize: 32, color: C.white, lineHeight: 1.4}}>{t}</div>
                {isDone ? <Check size={48} progress={interpolate(f, [done, done + 8], [0, 1], clamp)} /> : <div style={{fontFamily: LAT, fontWeight: 700, fontSize: 26, color: C.muted}}>{Math.round(p * 100)}%</div>}
              </div>
              <div style={{marginTop: 12, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.08)', overflow: 'hidden', direction: 'rtl'}}>
                <div style={{width: `${p * 100}%`, height: '100%', background: isDone ? C.ok : GRAD, boxShadow: '0 0 14px #6C7BFF'}} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- 3D carousel of panels ---------- */
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [T.panelA, T.panelA + 20], [0, 1], {...clamp, easing: ease});
  const panels = [
    {from: T.panelA, to: T.swapB, el: <Inbox f={f} />, label: 'فرز البريد'},
    {from: T.swapB, to: T.swapC, el: <Calendar f={f} />, label: 'إدارة المواعيد'},
    {from: T.swapC, to: 9999, el: <Tasks f={f} />, label: 'تنفيذ في الخلفية'},
  ];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 760, height: 900, perspective: 1800}}>
      {panels.map((p, i) => {
        const inP = i === 0 ? enter : interpolate(f, [p.from - 6, p.from + 12], [0, 1], {...clamp, easing: ease});
        const outP = interpolate(f, [p.to - 6, p.to + 12], [0, 1], {...clamp, easing: ease});
        if (inP <= 0 || outP >= 1) return null;
        const ry = interpolate(inP, [0, 1], [-70, -8]) + interpolate(outP, [0, 1], [0, 70]);
        const tx = interpolate(inP, [0, 1], [-520, 0]) + interpolate(outP, [0, 1], [0, 620]);
        const tz = interpolate(inP, [0, 1], [-400, 0]) + interpolate(outP, [0, 1], [0, -500]);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) rotateX(${6 + Math.sin(f / 30) * 2}deg)`,
              opacity: Math.min(inP * 1.5, 1) * (1 - outP),
              transformStyle: 'preserve-3d',
            }}
          >
            <Glass style={{width: '100%'}}>{p.el}</Glass>
          </div>
        );
      })}
    </div>
  );
};

export const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const icon = spring({frame: f - T.icon, fps, config: {damping: 12, stiffness: 90}});
  const step = f < T.swapB ? 0 : f < T.swapC ? 1 : 2;
  const steps = ['فرز البريد العاجل', 'إدارة جدول المواعيد', 'تنفيذ المهام في الخلفية'];
  return (
    <AbsoluteFill>
      {/* brand lockup */}
      <div style={{position: 'absolute', top: 268, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, direction: 'ltr'}}>
        <div style={{transform: `scale(${icon}) rotate(${(1 - icon) * -180}deg)`}}>
          <Sparkle size={76} rot={f * 0.6} />
        </div>
        <div style={{fontFamily: LAT, fontWeight: 800, fontSize: 64, background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', opacity: icon, transform: `translateX(${(1 - icon) * 40}px)`}}>
          Gemini
        </div>
        <Pill style={{opacity: icon, fontSize: 32, padding: '6px 22px'}}>جوجل</Pill>
      </div>
      <div style={{position: 'absolute', top: 380, left: 40, right: 40}}>
        <KineticLine words={['جوجل', 'تطلق', 'مساعداً']} start={T.head1} size={96} />
        <KineticLine words={[{t: 'ينفذ', hl: true}, {t: 'المهام', hl: true}]} start={T.head2} size={124} style="slam" stagger={6} />
      </div>
      {/* step chips */}
      <div style={{position: 'absolute', top: 680, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(f, [T.panelA + 4, T.panelA + 18], [0, 1], clamp)}}>
        <div key={step} style={{transform: `translateY(${interpolate(f - [T.panelA, T.swapB, T.swapC][step], [0, 10], [20, 0], clamp)}px)`, opacity: interpolate(f - [T.panelA, T.swapB, T.swapC][step], [0, 8], [0, 1], clamp)}}>
          <Pill color={'#7A3CF0'}>
            <span style={{fontFamily: LAT, fontWeight: 800, fontSize: 28, color: '#2E7BFF'}}>0{step + 1}</span>
            {steps[step]}
          </Pill>
        </div>
      </div>
      <Stage />
    </AbsoluteFill>
  );
};

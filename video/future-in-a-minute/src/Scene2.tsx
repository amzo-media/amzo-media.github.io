import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {AR, HEAD, LAT} from './fonts';
import {Check, Cutout, Headline, Paper, Stamp, Tape, clamp, ease} from './components';

const T = tl.s2;
const SW = 900; // sheet width
const SH = 800; // sheet height

/* ---------- Sheet 1: inbox triage ---------- */
const MAILS = [
  {from: 'العميل - شركة النخبة', sub: 'تعديل العقد قبل الساعة ١٢', urgent: 0},
  {from: 'نشرة التسوق', sub: 'عروض نهاية الأسبوع', urgent: -1},
  {from: 'المدير المباشر', sub: 'اجتماع طارئ اليوم', urgent: 1},
  {from: 'تطبيق اللياقة', sub: 'ملخص نشاطك الأسبوعي', urgent: -1},
  {from: 'البنك', sub: 'تأكيد عملية التحويل', urgent: 2},
  {from: 'مجموعة الأصدقاء', sub: 'صور رحلة الشتاء', urgent: -1},
];
const ROW = 108;
const TOP = 130;
// sorted order: urgent first (keep relative order)
const ORDER = [...MAILS.map((m, i) => ({m, i}))].sort((a, b) => (a.m.urgent >= 0 ? 0 : 1) - (b.m.urgent >= 0 ? 0 : 1) || a.i - b.i).map((x) => x.i);

const Inbox: React.FC<{f: number}> = ({f}) => {
  const sortP = interpolate(f, [T.sort, T.sort + 16], [0, 1], {...clamp, easing: ease});
  const scanY = interpolate(f, [T.scan, T.urgent[2] + 4], [0, MAILS.length * ROW], clamp);
  const scanO = interpolate(f, [T.scan, T.scan + 4, T.urgent[2], T.urgent[2] + 8], [0, 1, 1, 0], clamp);
  const found = T.urgent.filter((u) => f >= u).length;
  return (
    <>
      <div style={{position: 'absolute', top: 30, right: 44, left: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: C.ink}}>البريد الوارد</div>
        <div style={{fontFamily: AR, fontWeight: 800, fontSize: 30, color: C.red, opacity: found ? 1 : 0}}>
          {found} {found === 1 ? 'رسالة عاجلة' : 'رسائل عاجلة'}
        </div>
      </div>
      {/* highlighter scan bar */}
      <div style={{position: 'absolute', right: 30, left: 30, top: TOP + scanY - 14, height: 28, background: C.marker, opacity: scanO * 0.85, mixBlendMode: 'multiply', transform: 'skewY(-1deg)'}} />
      {MAILS.map((m, i) => {
        const slot = ORDER.indexOf(i);
        const y = TOP + interpolate(sortP, [0, 1], [i, slot]) * ROW;
        const isU = m.urgent >= 0 && f >= T.urgent[m.urgent];
        return (
          <div key={i} style={{position: 'absolute', right: 44, left: 44, top: y, height: ROW - 8, display: 'flex', alignItems: 'center', gap: 22, borderBottom: '2px dashed rgba(60,50,40,0.18)'}}>
            <svg width={56} height={42} viewBox="0 0 56 42" style={{flexShrink: 0}}>
              <rect x={2} y={2} width={52} height={38} rx={4} fill="#fff" stroke={C.ink} strokeWidth={3} />
              <path d="M3 4 L28 24 L53 4" fill="none" stroke={C.ink} strokeWidth={3} />
            </svg>
            <div style={{flex: 1}}>
              <div style={{fontFamily: AR, fontWeight: 800, fontSize: 34, color: C.ink, lineHeight: 1.3}}>{m.from}</div>
              <div style={{fontFamily: AR, fontWeight: 600, fontSize: 27, color: C.inkMuted, lineHeight: 1.3}}>{m.sub}</div>
            </div>
            {m.urgent >= 0 && <Stamp text="عاجل" at={T.urgent[m.urgent]} size={34} rot={-12} style={{position: 'relative'}} />}
          </div>
        );
      })}
    </>
  );
};

/* ---------- Sheet 2: calendar with sticky notes ---------- */
const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const EVENTS = [
  {d: 0, start: 0.2, t: 'اجتماع الفريق', c: '#FFE88A'},
  {d: 1, start: 2.0, t: 'موعد الطبيب', c: '#FFC4CF'},
  {d: 3, start: 0.8, t: 'عرض للعميل', c: '#BFE3FF'},
  {d: 2, start: 3.1, t: 'رياضة', c: '#C8F0C4'},
];
const Calendar: React.FC<{f: number}> = ({f}) => {
  const {fps} = useVideoConfig();
  const colW = (SW - 88) / 5;
  const hourH = 130;
  return (
    <>
      <div style={{position: 'absolute', top: 30, right: 44, left: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: C.ink}}>جدول المواعيد</div>
        <div style={{fontFamily: AR, fontWeight: 800, fontSize: 30, color: C.green}}>تنظيم تلقائي</div>
      </div>
      <div style={{position: 'absolute', top: 120, right: 44, left: 44, height: SH - 160, display: 'flex', direction: 'rtl'}}>
        {DAYS.map((d, i) => (
          <div key={d} style={{width: colW, borderLeft: i < 4 ? '2px solid rgba(60,50,40,0.16)' : undefined, height: '100%'}}>
            <div style={{textAlign: 'center', fontFamily: AR, fontWeight: 800, fontSize: 28, color: C.inkMuted, paddingBottom: 10, borderBottom: `3px solid ${C.ink}`}}>{d}</div>
          </div>
        ))}
      </div>
      {EVENTS.map((e, i) => {
        const at = T.events[i];
        const s = spring({frame: f - at, fps, config: {damping: 11, stiffness: 160}});
        if (f < at) return null;
        const rot = [-4, 3, -2, 5][i];
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              right: 44 + e.d * colW + 8,
              top: 190 + e.start * hourH,
              width: colW + (i === 2 ? 60 : 30),
              height: 150,
              background: e.c,
              boxShadow: '0 10px 14px rgba(70,45,15,0.25)',
              transform: `translateY(${(1 - s) * -140}px) scale(${interpolate(s, [0, 1], [1.3, 1])}) rotate(${rot}deg)`,
              opacity: Math.min(s * 2, 1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 10,
              fontFamily: AR,
              fontWeight: 800,
              fontSize: 30,
              lineHeight: 1.3,
              textAlign: 'center',
              color: C.ink,
              zIndex: 3,
            }}
          >
            {e.t}
            <div style={{position: 'absolute', top: -14, left: '30%', width: '40%', height: 28, background: 'rgba(238,228,200,0.85)', transform: 'rotate(-3deg)'}} />
          </div>
        );
      })}
    </>
  );
};

/* ---------- Sheet 3: background tasks checklist ---------- */
const TASKS = ['تلخيص رسائل اليوم', 'حجز قاعة الاجتماع', 'تذكير بموعد الطبيب', 'إرسال الملفات للفريق'];
const Tasks: React.FC<{f: number}> = ({f}) => (
  <>
    <div style={{position: 'absolute', top: 30, right: 44, left: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: C.ink}}>مهام في الخلفية</div>
      <div style={{fontFamily: LAT, fontWeight: 800, fontSize: 34, color: C.green}}>{T.tasks.filter((t) => f >= t).length}/4</div>
    </div>
    {TASKS.map((t, i) => {
      const at = T.tasks[i];
      const p = interpolate(f, [at, at + 9], [0, 1], {...clamp, easing: ease});
      const strike = interpolate(f, [at + 6, at + 16], [0, 1], {...clamp, easing: ease});
      return (
        <div key={i} style={{position: 'absolute', right: 50, left: 50, top: 160 + i * 150, height: 120, display: 'flex', alignItems: 'center', gap: 28}}>
          <div style={{position: 'relative', width: 70, height: 70, border: `5px solid ${C.ink}`, borderRadius: 6, flexShrink: 0, transform: 'rotate(-3deg)'}}>
            <div style={{position: 'absolute', left: 2, top: -16}}>
              <Check size={78} progress={p} />
            </div>
          </div>
          <div style={{position: 'relative', fontFamily: AR, fontWeight: 800, fontSize: 44, color: f >= at ? C.inkMuted : C.ink}}>
            {t}
            <div style={{position: 'absolute', right: -6, top: '56%', height: 6, width: `calc(${strike * 100}% + 12px)`, background: C.green, borderRadius: 3, opacity: 0.85}} />
          </div>
        </div>
      );
    })}
  </>
);

/* ---------- Sheets swap like papers being slid on a desk ---------- */
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sheets = [
    {from: T.panelA, to: T.swapB, el: <Inbox f={f} />, tab: 'فرز البريد العاجل', rot: -1.5, lined: true},
    {from: T.swapB, to: T.swapC, el: <Calendar f={f} />, tab: 'إدارة المواعيد', rot: 1.2, lined: false},
    {from: T.swapC, to: 9999, el: <Tasks f={f} />, tab: 'تنفيذ في الخلفية', rot: -1, lined: true},
  ];
  return (
    <>
      {sheets.map((p, i) => {
        const s = spring({frame: f - p.from + 4, fps, config: {damping: 16, stiffness: 110}});
        const outP = interpolate(f, [p.to - 4, p.to + 10], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
        if (f < p.from - 4 || outP >= 1) return null;
        const tx = (1 - s) * 1150 + outP * -1250;
        const r = p.rot + (1 - s) * 14 - outP * 16;
        return (
          <div key={i} style={{position: 'absolute', left: 90, top: 900, width: SW, height: SH, transform: `translateX(${tx}px) rotate(${r}deg)`, zIndex: 2 + i}}>
            <Paper style={{inset: 0}} lined={p.lined} tornEdges seed={i + 3}>
              {p.el}
            </Paper>
            <div style={{position: 'absolute', top: -40, right: 40, background: C.navy, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 32, padding: '4px 20px 8px', transform: 'rotate(-2deg)', direction: 'rtl', boxShadow: '0 5px 0 rgba(0,0,0,0.12)', whiteSpace: 'nowrap'}}>
              <span style={{fontFamily: LAT, color: C.marker}}>0{i + 1}</span> {p.tab}
            </div>
            <Tape x={SW - 120} y={SH - 30} w={160} rot={-35} at={p.from + 4} seed={i + 7} />
          </div>
        );
      })}
    </>
  );
};

export const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lab = spring({frame: f - T.icon, fps, config: {damping: 12, stiffness: 160}});
  // pointing hand follows the urgent rows
  const handIn = interpolate(f, [T.urgent[0] - 10, T.urgent[0]], [0, 1], {...clamp, easing: ease});
  const handOut = interpolate(f, [T.sort + 4, T.sort + 16], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const rowY = (k: number) => 900 + TOP + [0, 2, 4][k] * ROW + 10;
  const hy = f < T.urgent[1] ? rowY(0) : f < T.urgent[2] ? interpolate(f, [T.urgent[1] - 6, T.urgent[1]], [rowY(0), rowY(1)], {...clamp, easing: ease}) : interpolate(f, [T.urgent[2] - 6, T.urgent[2]], [rowY(1), rowY(2)], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      {/* product label */}
      <div style={{position: 'absolute', top: 270, right: 64, display: 'flex', gap: 14, direction: 'rtl', transform: `scale(${lab}) rotate(-2deg)`, transformOrigin: '100% 50%'}}>
        <div style={{background: C.navy, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 36, padding: '4px 22px 10px'}}>جوجل</div>
        <div style={{background: C.paper, color: C.ink, fontFamily: LAT, fontWeight: 800, fontSize: 36, padding: '4px 22px 10px', border: `3px solid ${C.ink}`}}>Gemini</div>
      </div>
      <div style={{position: 'absolute', top: 360, right: 64, left: 64}}>
        <Headline words={['جوجل', 'تطلق', 'مساعداً']} start={T.head1} size={84} />
        <Headline words={[{t: 'ينفذ المهام', hl: true}]} start={T.head2} size={128} />
      </div>
      <Stage />
      <Cutout src="mail" x={30} y={680} w={400} at={T.panelA - 14} rot={-8} style={{zIndex: 8}} />
      {handIn > 0 && handOut < 1 && (
        <div style={{position: 'absolute', left: 935 + (1 - handIn) * 500 + handOut * 500, top: hy - 30, width: 470, zIndex: 9, filter: 'drop-shadow(0 14px 16px rgba(70,45,15,0.35))', transform: `rotate(${Math.sin(f / 6) * 1.5}deg)`}}>
          <Img src={staticFile('cut/hand.png')} style={{width: '100%'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {AR, HEAD, LAT} from './fonts';
import {Check, Cutout, Headline, clamp, ease, torn} from './components';

const T = tl.s3;
const PHONE_IN = T.chat;

const grow = (f: number, at: number, h: number) => interpolate(f, [at, at + 9], [0, h], {...clamp, easing: ease});

const Bubble: React.FC<{f: number; at: number; mine?: boolean; h: number; children: React.ReactNode; time?: string}> = ({f, at, mine, h, children, time}) => {
  const p = interpolate(f, [at, at + 9], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{height: grow(f, at, h), flexShrink: 0, display: 'flex', justifyContent: mine ? 'flex-start' : 'flex-end', alignItems: 'flex-end'}}>
      <div
        style={{
          maxWidth: 400,
          background: mine ? '#D9FDD3' : '#FFFFFF',
          color: '#111B21',
          borderRadius: 20,
          borderTopRightRadius: mine ? 4 : 20,
          borderTopLeftRadius: mine ? 20 : 4,
          padding: '10px 18px 8px',
          fontFamily: AR,
          fontWeight: 700,
          fontSize: 25,
          lineHeight: 1.5,
          opacity: p,
          transform: `scale(${0.7 + 0.3 * p})`,
          transformOrigin: mine ? '100% 100%' : '0% 100%',
          boxShadow: '0 2px 3px rgba(0,0,0,0.12)',
        }}
      >
        {children}
        {time && (
          <div style={{fontFamily: LAT, fontWeight: 500, fontSize: 15, color: '#667781', textAlign: 'left', marginTop: 2, direction: 'ltr'}}>
            {time} {mine && <span style={{color: '#53BDEB'}}>✓✓</span>}
          </div>
        )}
      </div>
    </div>
  );
};

/* WhatsApp-style chat drawn into the phone screen of the cutout */
const Chat: React.FC = () => {
  const f = useCurrentFrame();
  const approved = f >= T.tap + 4;
  const tapP = interpolate(f, [T.tap - 22, T.tap - 3], [0, 1], {...clamp, easing: ease});
  const press = interpolate(f, [T.tap - 3, T.tap, T.tap + 6], [1, 0.9, 1], clamp);
  const ripple = interpolate(f, [T.tap, T.tap + 16], [0, 1], clamp);
  const typingVisible = f >= T.typing && f < T.m2;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', direction: 'rtl', background: '#EFE7DE', borderRadius: 46, overflow: 'hidden'}}>
      <div style={{height: 50, flexShrink: 0, background: '#F7F5F2'}} />
      <div style={{height: 92, background: '#F7F5F2', display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', flexShrink: 0, borderBottom: '1px solid #ddd'}}>
        <div style={{width: 60, height: 60, borderRadius: 30, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LAT, fontWeight: 800, fontSize: 30, color: '#fff'}}>M</div>
        <div style={{flex: 1}}>
          <div style={{fontFamily: LAT, fontWeight: 700, fontSize: 28, color: '#111B21', lineHeight: 1.2, textAlign: 'right'}}>Muse</div>
          <div style={{fontFamily: AR, fontWeight: 600, fontSize: 18, color: typingVisible ? C.green : '#667781', lineHeight: 1.3}}>{typingVisible ? 'يكتب الآن...' : 'مساعد ذكي · متصل'}</div>
        </div>
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 12, padding: '14px 16px 26px', overflow: 'hidden'}}>
        <Bubble f={f} at={T.m1} mine h={156} time="9:41">
          اطلب هدية لعيد ميلاد أمي، وأرسل دعوة العشاء للعائلة بالإيميل
        </Bubble>
        {f >= T.typing && f < T.m2 + 4 && (
          <div style={{display: 'flex', justifyContent: 'flex-end', height: grow(f, T.typing, 56) * (f >= T.m2 ? 0 : 1)}}>
            <div style={{background: '#fff', borderRadius: 20, padding: '14px 20px', display: 'flex', gap: 8}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: '#8696A0', opacity: 0.4 + 0.6 * Math.abs(Math.sin((f - i * 4) / 5))}} />
              ))}
            </div>
          </div>
        )}
        <Bubble f={f} at={T.m2} h={110} time="9:41">
          جهّزت كل شيء، وأحتاج موافقتك قبل التنفيذ:
        </Bubble>
        {/* approval card */}
        <div style={{height: grow(f, T.card, 280), flexShrink: 0, display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end'}}>
          <div
            style={{
              width: 430,
              background: '#fff',
              borderRadius: 20,
              padding: 18,
              border: `3px solid ${approved ? C.wa : C.navy}`,
              opacity: interpolate(f, [T.card, T.card + 9], [0, 1], clamp),
              transform: `scale(${interpolate(f, [T.card, T.card + 9], [0.8, 1], clamp)})`,
              transformOrigin: '0% 100%',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10}}>
              <div style={{width: 62, height: 62, borderRadius: 14, background: '#F1ECE2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <svg width="38" height="38" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke={C.ink} strokeWidth="2" /><path d="M12 8v4l3 2" stroke={C.ink} strokeWidth="2" fill="none" strokeLinecap="round" /><rect x="9" y="1" width="6" height="4" rx="1" fill={C.ink} /><rect x="9" y="19" width="6" height="4" rx="1" fill={C.ink} /></svg>
              </div>
              <div>
                <div style={{fontFamily: AR, fontWeight: 600, fontSize: 18, color: '#667781', lineHeight: 1.3}}>طلب شراء</div>
                <div style={{fontFamily: AR, fontWeight: 800, fontSize: 26, color: '#111B21', lineHeight: 1.35}}>ساعة يد كلاسيكية</div>
              </div>
            </div>
            <div style={{fontFamily: AR, fontWeight: 700, fontSize: 21, color: C.inkMuted, lineHeight: 1.4, marginBottom: 12}}>+ إرسال بريد الدعوة إلى ٨ أشخاص</div>
            <div style={{display: 'flex', gap: 12}}>
              <div style={{position: 'relative', flex: 1.5, height: 60}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: approved ? '#1DAA61' : C.wa, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: AR, fontWeight: 900, fontSize: 26, color: '#06281a', transform: `scale(${press})`, overflow: 'hidden'}}>
                  {approved ? (
                    <>
                      <Check size={28} color="#06281a" />
                      تمت الموافقة
                    </>
                  ) : (
                    'موافقة'
                  )}
                  {ripple > 0 && ripple < 1 && <div style={{position: 'absolute', left: '50%', top: '50%', width: 300, height: 300, marginLeft: -150, marginTop: -150, borderRadius: '50%', background: 'rgba(255,255,255,0.5)', transform: `scale(${ripple})`, opacity: 1 - ripple}} />}
                </div>
                {/* fingertip */}
                {tapP > 0 && f < T.tap + 24 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: 74,
                      height: 74,
                      marginLeft: -37,
                      marginTop: -37,
                      borderRadius: 37,
                      background: 'rgba(20,20,20,0.18)',
                      border: '4px solid rgba(20,20,20,0.75)',
                      transform: `translate(${(1 - tapP) * 160}px, ${(1 - tapP) * 220}px) scale(${press})`,
                      opacity: interpolate(f, [T.tap + 10, T.tap + 24], [1, 0], clamp),
                    }}
                  />
                )}
              </div>
              <div style={{flex: 1, height: 60, borderRadius: 14, border: '2px solid #8696A0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 800, fontSize: 24, color: '#54656F', opacity: approved ? 0.35 : 1}}>تعديل</div>
            </div>
          </div>
        </div>
        <Bubble f={f} at={T.m3} h={110} time="9:42">
          تم الطلب، وأُرسلت الدعوة بنجاح.
        </Bubble>
      </div>
    </div>
  );
};

/* "Muse" as ransom-note paper letters */
const LETTERS = [
  {l: 'M', bg: C.ink, fg: '#fff', r: -7},
  {l: 'u', bg: C.marker, fg: C.ink, r: 5},
  {l: 's', bg: '#fff', fg: C.ink, r: -4},
  {l: 'e', bg: C.navy, fg: '#fff', r: 8},
];

export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const move = interpolate(f, [T.move, T.move + 22], [0, 1], {...clamp, easing: ease});
  const scale = interpolate(move, [0, 1], [2.3, 1]);
  const y = interpolate(move, [0, 1], [880, 300]);
  const metaIn = spring({frame: f - T.move - 10, fps, config: {damping: 12, stiffness: 160}});
  return (
    <AbsoluteFill>
      {/* Muse letters */}
      <div style={{position: 'absolute', top: y - 70, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, direction: 'ltr', zIndex: 20}}>
        <div style={{display: 'flex', gap: 10, transform: `scale(${scale})`}}>
          {LETTERS.map((L, i) => {
            const s = spring({frame: f - T.muse - i * 5, fps, config: {damping: 11, mass: 0.6, stiffness: 190}});
            return (
              <div key={i} style={{filter: 'drop-shadow(0 6px 6px rgba(70,45,15,0.3))', opacity: Math.min(s * 2, 1), transform: `translateY(${(1 - s) * -50}px) scale(${interpolate(s, [0, 1], [1.5, 1])}) rotate(${L.r}deg)`}}>
                <div style={{background: L.bg, color: L.fg, fontFamily: LAT, fontWeight: 800, fontSize: 84, lineHeight: 1.1, padding: '0 16px 6px', clipPath: torn(i + 40, {l: true, r: true, t: true, b: true}, 3, 10)}}>{L.l}</div>
              </div>
            );
          })}
        </div>
        <div style={{background: C.navy, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 38, padding: '4px 22px 10px', transform: `scale(${metaIn}) rotate(-3deg)`, opacity: metaIn}}>ميتا</div>
      </div>
      {/* map of India */}
      <Cutout src="map" x={14} y={640} w={250} at={T.head + 14} rot={-9} />
      <div style={{position: 'absolute', top: 400, right: 64, left: 64}}>
        <Headline words={['مساعد', 'ميتا', 'الذكي']} start={T.head} size={92} />
        <Headline words={[{t: 'يصل إلى الهند', hl: true}]} start={T.head + 12} size={112} />
      </div>
      {/* hand holding phone, chat drawn into its screen */}
      <Cutout src="phone" x={-114} y={720} w={1072} at={PHONE_IN} from="bottom" rot={0} float={0.4}>
        <div style={{position: 'absolute', left: '38.0%', top: '4.9%', width: '46.0%', height: '69.6%'}}>
          <Chat />
        </div>
      </Cutout>
      {/* feature labels stuck on the side */}
      {['واتساب', 'آيفون', 'تفويض المهام'].map((c, i) => {
        const s = spring({frame: f - T.chips[i], fps, config: {damping: 11, stiffness: 180}});
        if (f < T.chips[i]) return null;
        return (
          <div
            key={c}
            style={{
              position: 'absolute',
              left: 24 + (i === 1 ? 26 : 0),
              top: 1040 + i * 130,
              background: i === 2 ? C.marker : C.navy,
              color: i === 2 ? C.ink : '#fff',
              fontFamily: HEAD,
              fontWeight: 800,
              fontSize: 32,
              padding: '4px 20px 8px',
              direction: 'rtl',
              whiteSpace: 'nowrap',
              transform: `scale(${interpolate(s, [0, 1], [1.6, 1])}) rotate(${[-6, 4, -3][i]}deg)`,
              opacity: Math.min(s * 2, 1),
              boxShadow: '0 8px 10px rgba(70,45,15,0.3)',
              zIndex: 30,
            }}
          >
            {c}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

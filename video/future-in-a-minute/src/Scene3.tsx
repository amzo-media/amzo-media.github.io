import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import tl from './timeline.json';
import {C, GRAD} from './theme';
import {AR, LAT} from './fonts';
import {Check, KineticLine, Pill, clamp, ease} from './components';

const T = tl.s3;
const WA_OUT = '#005C4B';
const WA_IN = '#1F2C34';

const grow = (f: number, at: number, h: number) => interpolate(f, [at, at + 10], [0, h], {...clamp, easing: ease});

const Bubble: React.FC<{f: number; at: number; mine?: boolean; h: number; children: React.ReactNode; time?: string}> = ({f, at, mine, h, children, time}) => {
  const p = interpolate(f, [at, at + 10], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{height: grow(f, at, h), flexShrink: 0, overflow: 'visible', display: 'flex', justifyContent: mine ? 'flex-start' : 'flex-end', alignItems: 'flex-end'}}>
      <div
        style={{
          maxWidth: 560,
          background: mine ? WA_OUT : WA_IN,
          color: '#E9EDEF',
          borderRadius: 26,
          borderTopRightRadius: mine ? 6 : 26,
          borderTopLeftRadius: mine ? 26 : 6,
          padding: '16px 24px 12px',
          fontFamily: AR,
          fontWeight: 700,
          fontSize: 30,
          lineHeight: 1.5,
          opacity: p,
          transform: `scale(${0.7 + 0.3 * p})`,
          transformOrigin: mine ? '100% 100%' : '0% 100%',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        }}
      >
        {children}
        {time && (
          <div style={{fontFamily: LAT, fontWeight: 500, fontSize: 18, color: 'rgba(233,237,239,0.6)', textAlign: 'left', marginTop: 4, direction: 'ltr'}}>
            {time} {mine && <span style={{color: '#53BDEB'}}>✓✓</span>}
          </div>
        )}
      </div>
    </div>
  );
};

const Chat: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f - T.chat, fps, config: {damping: 18, stiffness: 80}});
  const approved = f >= T.tap + 4;
  const tapP = interpolate(f, [T.tap - 26, T.tap - 4], [0, 1], {...clamp, easing: ease});
  const press = interpolate(f, [T.tap - 4, T.tap, T.tap + 6], [1, 0.9, 1], clamp);
  const ripple = interpolate(f, [T.tap, T.tap + 18], [0, 1], clamp);
  const typingVisible = f >= T.typing && f < T.m2;
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 810, height: 820, perspective: 1800}}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translateY(${(1 - enter) * 500}px) rotateX(${interpolate(enter, [0, 1], [40, 7])}deg) rotateY(${8 + Math.sin(f / 40) * 2}deg)`,
          opacity: enter,
          borderRadius: 44,
          overflow: 'hidden',
          background: '#0B141A',
          border: '2px solid rgba(150,165,255,0.3)',
          boxShadow: '0 40px 90px rgba(30,25,80,0.4), 0 0 60px rgba(108,123,255,0.35)',
          display: 'flex',
          flexDirection: 'column',
          direction: 'rtl',
        }}
      >
        {/* header */}
        <div style={{height: 116, background: '#1F2C34', display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', flexShrink: 0}}>
          <div style={{width: 72, height: 72, borderRadius: 36, background: GRAD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LAT, fontWeight: 800, fontSize: 36, color: '#fff', boxShadow: '0 0 24px #6C7BFF'}}>M</div>
          <div style={{flex: 1}}>
            <div style={{fontFamily: LAT, fontWeight: 700, fontSize: 34, color: '#E9EDEF', lineHeight: 1.2, textAlign: 'right'}}>Muse</div>
            <div style={{fontFamily: AR, fontWeight: 600, fontSize: 22, color: '#8696A0', lineHeight: 1.3}}>{typingVisible ? 'يكتب الآن...' : 'مساعد ذكي · متصل'}</div>
          </div>
          <div style={{fontFamily: AR, fontWeight: 700, fontSize: 22, color: '#25D366', border: '2px solid #25D36655', borderRadius: 999, padding: '2px 16px'}}>واتساب</div>
        </div>
        {/* messages */}
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 18, padding: '20px 24px 28px', overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 0%, #111d26, #0B141A)'}}>
          <Bubble f={f} at={T.m1} mine h={168} time="9:41">
            اطلب هدية لعيد ميلاد أمي، وأرسل دعوة العشاء للعائلة بالإيميل
          </Bubble>
          {f >= T.typing && f < T.m2 + 4 && (
            <div style={{display: 'flex', justifyContent: 'flex-end', height: grow(f, T.typing, 70) * (f >= T.m2 ? 0 : 1)}}>
              <div style={{background: WA_IN, borderRadius: 24, padding: '18px 26px', display: 'flex', gap: 10}}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#8696A0', opacity: 0.4 + 0.6 * Math.abs(Math.sin((f - i * 4) / 5))}} />
                ))}
              </div>
            </div>
          )}
          <Bubble f={f} at={T.m2} h={120} time="9:41">
            جهّزت كل شيء، وأحتاج موافقتك قبل التنفيذ:
          </Bubble>
          {/* approval card */}
          <div style={{height: grow(f, T.card, 290), flexShrink: 0, display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end'}}>
            <div
              style={{
                width: 600,
                background: WA_IN,
                borderRadius: 26,
                padding: 22,
                border: `2px solid ${approved ? '#25D36688' : 'rgba(108,123,255,0.55)'}`,
                boxShadow: approved ? '0 0 30px rgba(37,211,102,0.35)' : '0 0 30px rgba(108,123,255,0.35)',
                opacity: interpolate(f, [T.card, T.card + 10], [0, 1], clamp),
                transform: `scale(${interpolate(f, [T.card, T.card + 10], [0.8, 1], clamp)})`,
                transformOrigin: '0% 100%',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14}}>
                <div style={{width: 74, height: 74, borderRadius: 18, background: 'linear-gradient(135deg,#2a3570,#4b2a80)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width="44" height="44" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="#C9D4FF" strokeWidth="2" /><path d="M12 8v4l3 2" stroke="#C9D4FF" strokeWidth="2" fill="none" strokeLinecap="round" /><rect x="9" y="1" width="6" height="4" rx="1" fill="#C9D4FF" /><rect x="9" y="19" width="6" height="4" rx="1" fill="#C9D4FF" /></svg>
                </div>
                <div>
                  <div style={{fontFamily: AR, fontWeight: 600, fontSize: 22, color: '#8696A0', lineHeight: 1.3}}>طلب شراء</div>
                  <div style={{fontFamily: AR, fontWeight: 800, fontSize: 30, color: '#E9EDEF', lineHeight: 1.35}}>ساعة يد كلاسيكية</div>
                </div>
              </div>
              <div style={{fontFamily: AR, fontWeight: 700, fontSize: 24, color: '#C9D4FF', lineHeight: 1.4, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10}}>
                <svg width="30" height="30" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2" fill="none" stroke="#C9D4FF" strokeWidth="2" /><path d="M3 6l9 7 9-7" fill="none" stroke="#C9D4FF" strokeWidth="2" /></svg>
                + إرسال بريد الدعوة إلى ٨ أشخاص
              </div>
              <div style={{display: 'flex', gap: 14}}>
                <div style={{position: 'relative', flex: 1.4, height: 70, borderRadius: 18, background: approved ? '#1DAA61' : '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: AR, fontWeight: 900, fontSize: 30, color: '#06281a', transform: `scale(${press})`, overflow: 'hidden'}}>
                  {approved ? <><Check size={36} color="#06281a" />تمت الموافقة</> : 'موافقة'}
                  {ripple > 0 && ripple < 1 && <div style={{position: 'absolute', left: '50%', top: '50%', width: 400, height: 400, marginLeft: -200, marginTop: -200, borderRadius: '50%', background: 'rgba(255,255,255,0.45)', transform: `scale(${ripple})`, opacity: 1 - ripple}} />}
                </div>
                <div style={{flex: 1, height: 70, borderRadius: 18, border: '2px solid #8696A0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 800, fontSize: 28, color: '#C5CDD3', opacity: approved ? 0.35 : 1}}>تعديل</div>
              </div>
              {!approved && f >= T.card + 10 && (
                <div style={{marginTop: 12, fontFamily: AR, fontWeight: 700, fontSize: 22, color: '#F5C451', opacity: 0.55 + 0.45 * Math.sin(f / 4)}}>بانتظار موافقتك</div>
              )}
            </div>
          </div>
          <Bubble f={f} at={T.m3} h={120} time="9:42">
            تم الطلب، وأُرسلت الدعوة بنجاح.
          </Bubble>
        </div>
      </div>
      {/* tap finger */}
      {tapP > 0 && f < T.tap + 30 && (
        <div
          style={{
            position: 'absolute',
            left: interpolate(tapP, [0, 1], [700, 410]),
            top: interpolate(tapP, [0, 1], [860, 672]) + (f >= T.m3 ? interpolate(f, [T.m3, T.m3 + 10], [0, -132], clamp) : 0),
            width: 90,
            height: 90,
            borderRadius: 45,
            background: 'rgba(255,255,255,0.28)',
            border: '4px solid rgba(255,255,255,0.9)',
            boxShadow: '0 0 30px rgba(255,255,255,0.6)',
            transform: `scale(${press})`,
            opacity: interpolate(f, [T.tap + 16, T.tap + 30], [1, 0], clamp),
          }}
        />
      )}
    </div>
  );
};

export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  // Muse logo: big center -> moves to top lockup
  const move = interpolate(f, [T.move, T.move + 24], [0, 1], {...clamp, easing: ease});
  const letters = 'Muse'.split('');
  const scale = interpolate(move, [0, 1], [2.6, 1]);
  const y = interpolate(move, [0, 1], [880, 330]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: y - 80, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, direction: 'ltr'}}>
        <div style={{display: 'flex', transform: `scale(${scale})`}}>
          {letters.map((l, i) => {
            const s = spring({frame: f - T.muse - i * 4, fps, config: {damping: 13, stiffness: 120}});
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontFamily: LAT,
                  fontWeight: 800,
                  fontSize: 92,
                  lineHeight: 1.2,
                  background: GRAD,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  filter: `drop-shadow(0 0 ${20 - move * 10}px rgba(150,110,255,0.85)) blur(${(1 - Math.min(s, 1)) * 10}px)`,
                  opacity: Math.min(s * 1.5, 1),
                  transform: `translateY(${(1 - s) * 60}px) rotateY(${(1 - s) * 90}deg)`,
                }}
              >
                {l}
              </span>
            );
          })}
        </div>
        <div style={{opacity: move, width: move * 150, overflow: 'hidden', display: 'flex'}}>
          <Pill style={{fontSize: 32, padding: '6px 22px', whiteSpace: 'nowrap'}} color={'#7A3CF0'}>ميتا</Pill>
        </div>
      </div>
      <div style={{position: 'absolute', top: 420, left: 40, right: 40}}>
        <KineticLine words={['مساعد', 'ميتا', 'الذكي']} start={T.head} size={92} />
        <KineticLine words={[{t: 'يصل', hl: true}, {t: 'إلى', hl: true}, {t: 'الهند', hl: true}]} start={T.head + 12} size={118} style="slam" stagger={5} />
      </div>
      <div style={{position: 'absolute', top: 718, width: '100%', display: 'flex', justifyContent: 'center', gap: 16, direction: 'rtl'}}>
        {['واتساب', 'آيفون', 'تفويض المهام'].map((c, i) => {
          const p = interpolate(f, [T.chips[i], T.chips[i] + 10], [0, 1], {...clamp, easing: ease});
          return (
            <div key={c} style={{opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
              <Pill style={{fontSize: 30, padding: '6px 22px'}} color={i === 0 ? '#12A150' : '#2E7BFF'}>{c}</Pill>
            </div>
          );
        })}
      </div>
      <Chat />
    </AbsoluteFill>
  );
};

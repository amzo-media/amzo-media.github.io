import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {FONT} from '../fonts';
import {T} from '../timeline';
import {Brand, Chip, clamp, ease, Glass, hexA, SceneCam, Title, Wave} from '../components';

const Q = T.quick;
const MSG1 = 'هلا أحمد، تم تأكيد الاجتماع يوم الأحد الساعة 10 الصبح.';
const MSG2 = 'مرحبًا أحمد، نؤكد لكم موعد الاجتماع يوم الأحد الساعة العاشرة صباحًا.';

/* types the message word by word – keeps Arabic letters joined */
const Typed: React.FC<{text: string; start: number; per: number; color?: string}> = ({text, start, per, color = C.text}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const n = Math.floor(interpolate(f, [start, start + words.length * per], [0, words.length], clamp));
  const caret = f >= start && Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{direction: 'rtl', fontFamily: FONT, fontSize: 40, lineHeight: 1.6, color, fontWeight: 500}}>
      {words.slice(0, n).map((w, i) => {
        const age = f - (start + i * per);
        return (
          <span key={i} style={{opacity: interpolate(age, [0, 4], [0.2, 1], clamp), filter: `blur(${interpolate(age, [0, 4], [4, 0], clamp)}px)`}}>
            {w}{' '}
          </span>
        );
      })}
      <span style={{display: 'inline-block', width: 4, height: 44, background: C.claude, verticalAlign: 'middle', opacity: caret ? 1 : 0}} />
    </div>
  );
};

const Mic: React.FC<{active: number}> = ({active}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: 130, height: 130}}>
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 14) % 42) / 42;
        return <div key={i} style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `3px solid ${C.claude}`, transform: `scale(${1 + p * 1.2})`, opacity: (1 - p) * 0.7 * active}} />;
      })}
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${C.claudeLight}, ${C.claude})`, boxShadow: `0 0 50px ${hexA(C.claude, 0.7)}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
          <rect x="9" y="3" width="6" height="11" rx="3" fill="#fff" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
      </div>
    </div>
  );
};

export const Quick: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const win = spring({frame: f - Q.window, fps, config: {damping: 18, stiffness: 100}});
  const waveIn = interpolate(f, [Q.wave, Q.wave + 10], [0, 1], clamp);
  // wave flies into the text area and collapses (wave -> text)
  const toText = interpolate(f, [Q.type - 14, Q.type + 4], [0, 1], {...clamp, easing: ease});
  const waveBack = interpolate(f, [Q.cmd - 6, Q.cmd + 6], [0, 1], clamp) * (1 - interpolate(f, [Q.edit - 4, Q.edit + 6], [0, 1], clamp));
  const morph = interpolate(f, [Q.edit, Q.edit + 14], [0, 1], {...clamp, easing: ease});
  const tilt = interpolate(f, [Q.window, Q.window + 60, len], [18, 6, 2], clamp);
  return (
    <SceneCam len={len}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Brand name="Claude" color={C.claude} at={Q.brand} size={60} />
        </div>
        <div style={{position: 'absolute', top: 490, left: 80, right: 80}}>
          <Title text="اكتب *بصوتك*" at={Q.title} size={112} accent={C.claudeLight} glow={hexA(C.claude, 0.5)} />
        </div>

        {/* desktop app window, 3D tilted */}
        <div style={{position: 'absolute', left: 90, right: 90, top: 720, perspective: 1600}}>
          <div style={{transform: `rotateX(${tilt}deg) translateY(${(1 - win) * 300}px) scale(${0.9 + 0.1 * win})`, opacity: Math.min(win * 1.5, 1), transformOrigin: '50% 100%'}}>
            <Glass color={C.claude} style={{height: 560}}>
              {/* title bar */}
              <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px', borderBottom: `1px solid ${C.line}`, direction: 'ltr'}}>
                {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
                <div style={{flex: 1, textAlign: 'center', fontFamily: FONT, fontSize: 26, color: C.muted, direction: 'rtl'}}>رسالة جديدة</div>
              </div>
              <div style={{padding: '26px 40px', direction: 'rtl'}}>
                <div style={{fontFamily: FONT, fontSize: 28, color: C.muted, borderBottom: `1px solid ${C.line}`, paddingBottom: 16, marginBottom: 22}}>
                  إلى: <span style={{color: C.text}}>أحمد</span>
                  <span style={{marginRight: 40}}>الموضوع: </span>
                  <span style={{color: C.text}}>موعد الاجتماع</span>
                </div>
                <div style={{position: 'relative', minHeight: 200}}>
                  <div style={{opacity: 1 - morph, filter: `blur(${morph * 10}px)`, position: 'absolute', inset: 0}}>
                    <Typed text={MSG1} start={Q.type} per={4} />
                  </div>
                  {f >= Q.edit && (
                    <div style={{opacity: morph, filter: `blur(${(1 - morph) * 10}px)`, position: 'absolute', inset: 0, transform: `translateY(${(1 - morph) * 20}px)`}}>
                      <Typed text={MSG2} start={Q.edit} per={2} />
                    </div>
                  )}
                </div>
              </div>
              {/* voice waveform: lives in the window, morphs into text */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 40,
                  display: 'flex',
                  justifyContent: 'center',
                  opacity: waveIn * (1 - toText) + waveBack,
                  transform: `translateY(${-toText * 200}px) scaleY(${1 - toText * 0.9})`,
                }}
              >
                <Wave n={36} w={700} h={140} color={C.claude} amp={1} />
              </div>
            </Glass>
          </div>
        </div>

        {/* mic + voice command bubble */}
        <div style={{position: 'absolute', top: 1325, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, direction: 'rtl'}}>
          <div style={{transform: `scale(${spring({frame: f - Q.wave + 10, fps, config: {damping: 12}})})`}}>
            <Mic active={f < Q.type || (f > Q.cmd - 6 && f < Q.edit) ? 1 : 0.15} />
          </div>
          {f >= Q.cmd && (
            <Chip at={Q.cmd} color={C.claude} size={38}>
              «خلّها أكثر رسمية»
            </Chip>
          )}
          {f < Q.cmd && <Chip at={Q.pill} color={C.claude} size={38} dir="ltr">Quick Write</Chip>}
        </div>
        <div style={{position: 'absolute', top: 1460, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: interpolate(f, [Q.cmd - 4, Q.cmd + 2], [1, 1], clamp)}}>
          {f >= Q.note && (
            <Chip at={Q.note} color="#ffffff" size={30}>
              تجريبي ويشمل الحساب المجاني
            </Chip>
          )}
        </div>
      </AbsoluteFill>
    </SceneCam>
  );
};

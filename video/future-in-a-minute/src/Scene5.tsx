import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {HEAD} from './fonts';
import {Cutout, Headline, Tape, clamp, ease} from './components';

const T = tl.s5;

export const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = spring({frame: f - T.logo + 4, fps, config: {damping: 15, stiffness: 110}});
  const logo = interpolate(f, [T.logo + 6, T.logo + 18], [0, 1], {...clamp, easing: ease});
  const line = interpolate(f, [T.logo + 12, T.logo + 26], [0, 1], {...clamp, easing: ease});
  const tag = interpolate(f, [T.logo + 18, T.logo + 30], [0, 1], {...clamp, easing: ease});
  const qUp = interpolate(f, [T.logo - 8, T.logo + 8], [0, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 300, right: 64, left: 64, opacity: 1 - qUp}}>
        <Headline words={[{t: 'والسؤال الآن...', label: true}]} start={T.intro} size={60} />
      </div>
      <div style={{position: 'absolute', top: 470, right: 64, left: 64, opacity: 1 - qUp, transform: `translateY(${qUp * -60}px)`}}>
        <Headline words={['كم', 'مهمة', 'من', 'مهامك', 'اليومية']} start={0} times={T.words} size={96} />
        <Headline words={[{t: 'مستعد تسلّمها', hl: true}]} start={0} times={[T.words2[0]]} size={124} />
        <Headline words={['للذكاء', 'الاصطناعي؟']} start={0} times={T.words3} size={104} />
      </div>
      <div style={{position: 'absolute', top: 1210, right: 64, left: 64, opacity: 1 - qUp}}>
        <Headline words={[{t: 'قول لي بالتعليقات', label: true}]} start={T.cta} size={54} />
      </div>
      <Cutout src="hand" x={560} y={1320} w={560} at={T.words3[1] + 4} rot={6} outAt={T.logo - 10} />
      {/* end card */}
      {f >= T.logo - 6 && (
        <div
          style={{
            position: 'absolute',
            left: 90,
            top: 640,
            width: 900,
            height: 760,
            transform: `translateY(${(1 - card) * 1400}px) rotate(${(1 - card) * 12 - 1.5}deg)`,
            filter: 'drop-shadow(0 24px 30px rgba(70,45,15,0.35))',
          }}
        >
          <div style={{position: 'absolute', inset: 0, background: '#F6EEDD', backgroundImage: `url(${staticFile('tex/paper.jpg')})`, backgroundBlendMode: 'multiply', backgroundSize: 'cover', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <Img src={staticFile('logo-white.png')} style={{width: 540, filter: 'brightness(0)', opacity: logo, transform: `scale(${0.9 + logo * 0.1})`}} />
            <div style={{width: 520 * line, height: 4, background: C.ink, margin: '56px 0 40px', borderRadius: 2}} />
            <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 52, color: C.ink, direction: 'rtl', opacity: tag, transform: `translateY(${(1 - tag) * 20}px)`}}>
              المستقبل في <span style={{background: C.marker, padding: '0 14px'}}>دقيقة</span>
            </div>
          </div>
          <Tape x={-40} y={-10} w={200} rot={-35} at={T.logo + 6} seed={3} />
          <Tape x={760} y={-10} w={200} rot={35} at={T.logo + 8} seed={4} />
        </div>
      )}
    </AbsoluteFill>
  );
};

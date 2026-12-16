import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {KineticLine, clamp, ease} from './components';

const T = tl.s5;

export const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const up = interpolate(f, [T.logo - 6, T.logo + 14], [0, 1], {...clamp, easing: ease});
  const logo = interpolate(f, [T.logo, T.logo + 18], [0, 1], {...clamp, easing: ease});
  const sweep = interpolate(f, [T.logo + 6, T.logo + 34], [-0.4, 1.4], clamp);
  const line = interpolate(f, [T.logo + 4, T.logo + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 470 - up * 120, left: 40, right: 40, transform: `scale(${1 - up * 0.12})`}}>
        <KineticLine words={['كم', 'مهمة', 'من', 'مهامك', 'اليومية']} start={0} times={T.words} size={92} style="slam" />
        <KineticLine words={[{t: 'مستعد', hl: true}, {t: 'تسلّمها', hl: true}]} start={0} times={T.words2} size={130} style="slam" />
        <KineticLine words={['للذكاء', 'الاصطناعي؟']} start={0} times={T.words3} size={104} style="slam" />
      </div>
      <div style={{position: 'absolute', top: 300, left: 40, right: 40, opacity: 1 - up}}>
        <KineticLine words={['والسؤال', 'الآن...']} start={T.intro} size={62} weight={700} color={C.inkMuted} stagger={8} />
      </div>
      {/* signature */}
      <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{width: 520 * line, height: 3, background: 'linear-gradient(90deg, transparent, #6C7BFF, #B45CFF, transparent)', marginBottom: 70, boxShadow: '0 0 20px #6C7BFF'}} />
        <div style={{position: 'relative', width: 500, height: 178, opacity: logo, transform: `translateY(${(1 - logo) * 40}px) scale(${0.9 + logo * 0.1})`, filter: `blur(${(1 - logo) * 12}px) drop-shadow(0 10px ${20 * logo}px rgba(60,50,160,0.25))`}}>
          <Img src={staticFile('logo-white.png')} style={{width: 500, height: 178, filter: 'brightness(0)'}} />
          {/* light sweep masked by logo */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(100deg, transparent ${sweep * 100 - 15}%, rgba(90,110,255,0.95) ${sweep * 100}%, transparent ${sweep * 100 + 15}%)`,
              maskImage: `url(${staticFile('logo-white.png')})`,
              WebkitMaskImage: `url(${staticFile('logo-white.png')})`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

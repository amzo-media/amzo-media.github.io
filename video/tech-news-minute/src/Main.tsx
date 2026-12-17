import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {loadFonts} from './fonts';
import {CUTS, SCENES} from './timeline';
import {CutFlare, HUD, Stage} from './components';
import {Intro} from './scenes/Intro';
import {Quick} from './scenes/Quick';
import {Translate} from './scenes/Translate';
import {Muse} from './scenes/Muse';
import {Suno} from './scenes/Suno';
import {Outro} from './scenes/Outro';

const LIST = [
  ['intro', Intro],
  ['quick', Quick],
  ['translate', Translate],
  ['muse', Muse],
  ['suno', Suno],
  ['outro', Outro],
] as const;

const segOf = (f: number) => (f < SCENES.quick[0] ? 0 : f < SCENES.muse[0] ? 1 : f < SCENES.suno[0] ? 2 : f < SCENES.outro[0] ? 3 : 4);

const Scenes: React.FC = () => (
  <>
    {LIST.map(([k, Comp]) => {
      const [a, b] = SCENES[k];
      return (
        <Sequence key={k} from={a} durationInFrames={b - a} name={k}>
          <Comp len={b - a} />
        </Sequence>
      );
    })}
  </>
);

export const Main: React.FC = () => {
  loadFonts();
  const f = useCurrentFrame();
  const nearCut = CUTS.some((c) => Math.abs(f - c) <= 9);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Stage />
      {/* real camera motion blur only around the cuts, where motion is fast */}
      {nearCut ? (
        <CameraMotionBlur samples={6} shutterAngle={200}>
          <Scenes />
        </CameraMotionBlur>
      ) : (
        <Scenes />
      )}
      <CutFlare />
      <HUD seg={segOf(f)} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

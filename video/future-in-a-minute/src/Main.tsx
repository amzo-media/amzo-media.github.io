import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import tl from './timeline.json';
import {loadFonts} from './fonts';
import {Background, CutFlash, HUD, SceneWrap} from './components';
import {Scene1} from './Scene1';
import {Scene2} from './Scene2';
import {Scene3} from './Scene3';
import {Scene4} from './Scene4';
import {Scene5} from './Scene5';

loadFonts();

const S = tl.scenes;
const list: [keyof typeof S, React.FC][] = [
  ['s1', Scene1],
  ['s2', Scene2],
  ['s3', Scene3],
  ['s4', Scene4],
  ['s5', Scene5],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const seg = list.findIndex(([k]) => f >= S[k][0] && f < S[k][1]) + 1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Background />
      {list.map(([k, Comp], i) => {
        const [a, b] = S[k];
        return (
          <Sequence key={k} from={a} durationInFrames={b - a} name={k}>
            <SceneWrap len={b - a} noExit={i === list.length - 1}>
              <Comp />
            </SceneWrap>
          </Sequence>
        );
      })}
      <HUD segment={Math.max(seg, 1)} total={5} />
      <CutFlash at={[S.s2[0], S.s3[0], S.s4[0], S.s5[0]]} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

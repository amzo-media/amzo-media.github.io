import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import tl from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="FutureInAMinute"
    component={Main}
    durationInFrames={tl.duration}
    fps={tl.fps}
    width={1080}
    height={1920}
  />
);

import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {FPS, DURATION} from './timeline';

export const Root: React.FC = () => (
  <Composition id="TechNewsMinute" component={Main} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);

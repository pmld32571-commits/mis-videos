import React from 'react';
import {Composition} from 'remotion';
import {Carrera} from './Carrera';
import {Video} from './Video';
export const Root: React.FC = () => (
  <>
    <Composition id="Moneda" component={Video} width={1080} height={1920} fps={30} durationInFrames={240} />
    <Composition id="Carrera" component={Carrera} width={1080} height={1920} fps={60} durationInFrames={180} />
  </>
);

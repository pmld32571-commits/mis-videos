import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {despegues, monedaX, pose, velocidad} from './rig/carrera';
import {Escenario, Maquina} from './rig/Escenario';
import {acota, claves, suaveS} from './rig/mate';
import {Personaje} from './rig/Personaje';
import {inercia} from './rig/resortes';
import {MonedaSVG} from './rig/MonedaSVG';

const Polvo: React.FC<{x: number; edad: number; s: number}> = ({x, edad, s}) => {
  const q = edad / 13;
  if (q <= 0 || q >= 1) return null;
  const e = 1 - (1 - q) ** 2.4;
  return (
    <g>
      {[[-1, 0.5, 26], [-0.55, 1, 34], [-0.1, 0.62, 24], [-1.5, 0.2, 18]].map(([dx, dy, r], i) => {
        const R = r * (0.35 + 0.8 * e) * (1 - q * q) * s;
        return <circle key={i} cx={x - 30 + dx * 95 * e * s} cy={-R * 0.7 - dy * 52 * e * s} r={R} fill="#e9e3de" stroke="#4d474b" strokeWidth={3.5 * (1 - q)} />;
      })}
    </g>
  );
};

export const Carrera: React.FC = () => {
  const {fps} = useVideoConfig();
  const t = (useCurrentFrame() * 30) / fps;
  const p = pose(t);
  const rapidez = velocidad(t);
  // la cámara reacciona tarde: primero se le escapa, luego lo alcanza
  const cam = claves(t, [[-1, 60], [8, 90], [16, 100], [24, 315], [34, 795], [44, 1330], [54, 1888], [64, 2458], [75, 3090], [90, 3945], [100, 4510]]);
  const zoom = claves(t, [[-1, 1.24], [13, 1.34], [26, 1.12], [50, 1.14], [90, 1.24]]);
  const golpe = t > 20 ? Math.exp(-(t - 20) / 3.5) : 0;
  const camY = claves(t, [[-1, -545], [13, -480], [26, -545], [90, -510]]) + 12 * golpe * Math.sin(t * 2.6) + (p.cadera.y + 474) * 0.18;
  const gesto = {
    susto: suaveS(t / 3) * (1 - suaveS((t - 9) / 3)),
    esfuerzo: suaveS((t - 11) / 4),
    parpadeo: Math.max(0, 1 - Math.abs(t - 10) / 1.4, 1 - Math.abs(t - 62) / 1.3),
  };
  const mx = monedaX(t);
  const sombra = (x: number, y: number, r: number) => {
    const k = acota(1 + y / 420, 0.35, 1);
    return <ellipse cx={x} cy={4} rx={r * k} ry={15 * k} fill="#6d676c" opacity={0.5 * k} />;
  };
  return (
    <AbsoluteFill style={{background: '#5b7ccf'}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <g transform={`translate(540 960) rotate(${claves(t, [[-1, 0], [13, 1.2], [22, -1.8], [40, 0], [90, -0.8]])}) scale(${zoom}) translate(${-cam} ${-camY})`}>
          <Escenario cam={cam} rapidez={rapidez} t={t} />
          <Maquina />
          {sombra(p.cadera.x + 10, p.cadera.y + 470, 190)}
          {despegues.map((d) => <Polvo key={d.t} x={d.x} edad={t - d.t} s={d.t > 20 && d.t < 23 ? 1.9 : 1} />)}
          <Personaje p={p} i={inercia(t)} gesto={gesto} />
          <ellipse cx={mx - 10} cy={34} rx={46} ry={9} fill="#6d676c" opacity={0.55} />
          <MonedaSVG x={mx} y={-18} r={50} giro={24 + 9 * Math.sin(t / 5)} rueda={((mx / 50) * 180) / Math.PI} />
          {rapidez > 20 && [0, 1, 2].map((k) => (
            <path key={k} d={`M${mx - 66 - k * 9} ${-48 + k * 30}h${-(60 + 38 * ((k + 1) % 3))}`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

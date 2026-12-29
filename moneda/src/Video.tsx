import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Moneda} from './Moneda';

// Cada dibujo (panel central) mide 1080x814; todas las posiciones están en esas coordenadas.
const W = 1080;
const H = 814;
const tramo = (f: number, a: number[], b: number[], e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const temblor = (f: number, semilla: string, amp: number) => {
  const n = (k: string) => {
    const i = Math.floor(f / 2);
    const t = (f / 2) % 1;
    return ((1 - t) * random(semilla + k + i) + t * random(semilla + k + (i + 1)) - 0.5) * 2 * amp;
  };
  return {x: n('x'), y: n('y'), r: n('r') * 0.12};
};

const Camara: React.FC<{cx: number; cy: number; z: number; rot?: number; fondo: string; children: React.ReactNode}> = ({
  cx, cy, z, rot = 0, fondo, children,
}) => {
  // el encuadre nunca sale del dibujo, ni siquiera inclinado
  const a = Math.abs((rot * Math.PI) / 180);
  const alto = 1920 * Math.cos(a) + 1080 * Math.sin(a);
  const ancho = 1080 * Math.cos(a) + 1920 * Math.sin(a);
  const Z = Math.max(z, (alto + 4) / H);
  const mx = ancho / 2 / Z;
  const my = alto / 2 / Z;
  const X = Math.min(W - mx, Math.max(mx, cx));
  const Y = Math.min(H - my, Math.max(my, cy));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#5b7ccf'}}>
      <div style={{position: 'absolute', width: W, height: H, transformOrigin: '0 0',
        transform: `translate(540px,960px) rotate(${rot}deg) scale(${Z}) translate(${-X}px,${-Y}px)`}}>
        <Capa src={fondo} />
        {children}
      </div>
    </AbsoluteFill>
  );
};
const Capa: React.FC<{src: string; t?: string; o?: string; clip?: string}> = ({src, t, o, clip}) => (
  <div style={{position: 'absolute', inset: 0, transform: t, transformOrigin: o}}>
    <Img src={staticFile(src)} style={{position: 'absolute', width: W, height: H, clipPath: clip}} />
  </div>
);
const Dibujo: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{children}</svg>
);
const Sombra: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 0.38}) => (
  <g opacity={o}>
    <ellipse cx={x - r * 0.35} cy={y + r * 0.05} rx={r * 0.62} ry={r * 0.12} fill="#4b4a50" transform={`rotate(-14 ${x} ${y})`} />
    <ellipse cx={x} cy={y} rx={r * 0.24} ry={r * 0.07} fill="#26252a" />
  </g>
);

// 1 · Acerca la moneda a la ranura
const Escena1: React.FC = () => {
  const f = useCurrentFrame();
  const p = tramo(f, [6, 50], [0, 1]);
  const cuerpo = 26 * p;
  const brazo = -40 + 203 * p;
  const sube = -14 * p + Math.sin(f / 5) * 0.8;
  const tira = (92 + brazo - cuerpo) / 92; // el antebrazo sale de la manga
  return (
    <Camara fondo="e1_fondo.jpg" cx={tramo(f, [0, 52], [545, 868])} cy={tramo(f, [0, 52], [400, 395])}
      z={tramo(f, [0, 62], [2.4, 2.95])} rot={tramo(f, [0, 62], [-1, 0.6])}>
      <Capa src="e1_brazo.png" clip={`inset(0 ${W - 734}px 0 0)`} o="640px 0"
        t={`translate(${cuerpo}px,${sube}px) scaleX(${tira})`} />
      <Capa src="e1_brazo.png" clip="inset(0 0 0 729px)" t={`translate(${brazo}px,${sube}px)`} />
      <Capa src="e1_chico.png" o="520px 814px" t={`translateX(${cuerpo}px) rotate(${p * 1}deg)`} />
    </Camara>
  );
};

// 2 · La moneda cae
const Escena2: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.max(0, f - 7) / 47;
  const caida = t * t;
  const x = 618 + 60 * t + 10 * caida;
  const y = 112 + 700 * caida + 60 * t;
  const r = 20 + 62 * t + 230 * caida;
  const sac = temblor(f, 'b', 1.5);
  return (
    <Camara fondo="e2_fondo.jpg" cx={tramo(f, [0, 50], [520, 640]) + sac.x} cy={tramo(f, [6, 46], [180, 560], Easing.in(Easing.quad)) + sac.y}
      z={tramo(f, [0, 12, 50], [3.4, 3.1, 2.55])} rot={tramo(f, [0, 54], [2, -3])}>
      <Capa src="e2_brazo.png" o="226px 160px" t={`rotate(${tramo(f, [4, 12, 22], [0, -2.2, 0.8])}deg)`} />
      <Dibujo>
        <Moneda x={x} y={y} r={r} eje={48 + 30 * (t - 0.62)} giro={72 + 330 * (t - 0.62)} rueda={260 * t} />
      </Dibujo>
    </Camara>
  );
};

// 3 · Rueda hacia la cámara
const Escena3: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 64;
  const r = 17 * Math.exp(2.95 * t);
  const x = 600 - 62 * Math.sin(t * 2.2) + 14 * Math.sin(t * 9) * t;
  const suelo = 640 + (r - 17) * 0.78;
  const vaiven = Math.sin(f / 4.2);
  const sac = temblor(f, 'c', 0.6 + 2.6 * t);
  const paso = Math.abs(Math.sin(f / 7)) * 5;
  return (
    <Camara fondo="e3_fondo.jpg" cx={tramo(f, [0, 64], [620, 555]) + sac.x} cy={420 + sac.y}
      z={tramo(f, [0, 64], [2.45, 2.75])} rot={tramo(f, [0, 64], [1.5, -2]) + sac.r}>
      <Capa src="e3_chico.png" o="540px 640px"
        t={`translateY(${-paso + 8 * t}px) rotate(${Math.sin(f / 7) * 0.8}deg) scale(${1 + 0.16 * t})`} />
      <Dibujo>
        <Sombra x={x} y={suelo} r={r} />
        <Moneda x={x} y={suelo - r * 0.985} r={r} eje={94 + 7 * vaiven} giro={-(74 + 12 * vaiven)} rueda={f * 17} grosor={0.24} />
      </Dibujo>
    </Camara>
  );
};

// 4 · Se agacha y la atrapa
const ATRAPA = 34;
const Escena4: React.FC = () => {
  const f = useCurrentFrame();
  const baja = tramo(f, [0, 20], [1, 0], Easing.out(Easing.cubic));
  const golpe = f >= ATRAPA ? Math.exp(-(f - ATRAPA) / 4) : 0;
  const ang = tramo(f, [0, 12, 24, ATRAPA], [-16, -20, -14, 13], Easing.inOut(Easing.quad));
  const alza = tramo(f, [0, 20, ATRAPA], [-55, -42, 0], Easing.in(Easing.quad));
  const av = tramo(f, [0, ATRAPA], [0, 1], Easing.out(Easing.quad));
  const cx = 425 + 182 * av;
  const suelo = 640 + 12 * av;
  const r = 34 + 12 * av;
  const cae = tramo(f, [ATRAPA - 3, ATRAPA + 3], [0, 1]);
  const sac = temblor(f, 'd', 1 + 9 * golpe);
  return (
    <Camara fondo="e4_fondo.jpg" cx={tramo(f, [0, 34], [500, 560]) + sac.x} cy={tramo(f, [0, 40], [400, 470]) + sac.y}
      z={tramo(f, [0, 32, 60], [2.45, 2.75, 3.15])} rot={tramo(f, [0, 34, 60], [-2.5, 1, 0]) + sac.r}>
      <Dibujo>
        <Sombra x={cx} y={suelo} r={r} o={0.38 * (1 - cae)} />
        <Moneda x={cx + 4 * cae} y={suelo - r * 0.98 * (1 - 0.45 * cae)} r={r * (1 - 0.15 * cae)}
          eje={interpolate(cae, [0, 1], [96 + 6 * Math.sin(f / 3), 176])} giro={-62 - 10 * cae} rueda={f * 15 * (1 - cae * 0)} />
      </Dibujo>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 545px',
        transform: `translateY(${-34 * baja + 5 * golpe}px) scale(${1 - 0.04 * baja},${1 + 0.1 * baja - 0.02 * golpe})`}}>
        <Capa src="e4_brazo.png" o="624px 425px" t={`rotate(${ang}deg) translateY(${alza}px)`} />
        <Capa src="e4_chico.png" />
      </div>
      <Dibujo>
        {f >= ATRAPA && f < ATRAPA + 9 && [150, 172, 196, 8, 30, 55, 125].map((a) => {
          const q = (f - ATRAPA) / 9;
          const c = Math.cos((a * Math.PI) / 180);
          const s = Math.sin((a * Math.PI) / 180);
          const d0 = 62 + 34 * q;
          const d1 = d0 + 26 * (1 - q);
          return <line key={a} x1={608 + c * d0} y1={632 + s * d0 * 0.6} x2={608 + c * d1} y2={632 + s * d1 * 0.6}
            stroke="#2a2729" strokeWidth={2.6 * (1 - q) + 0.4} strokeLinecap="round" />;
        })}
      </Dibujo>
    </Camara>
  );
};

export const Video: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={62}><Escena1 /></Sequence>
    <Sequence from={62} durationInFrames={54}><Escena2 /></Sequence>
    <Sequence from={116} durationInFrames={64}><Escena3 /></Sequence>
    <Sequence from={180} durationInFrames={60}><Escena4 /></Sequence>
  </AbsoluteFill>
);

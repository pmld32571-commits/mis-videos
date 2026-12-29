import React from 'react';
import {random} from 'remotion';
import {contorno, curva, v} from './mate';

const L = '#14121a';
// Capa que se repite al avanzar; prof = fracción de la velocidad de la cámara
const Capa: React.FC<{cam: number; prof: number; cada: number; children: (i: number) => React.ReactNode}> = ({cam, prof, cada, children}) => {
  const x = cam * prof;
  const i0 = Math.floor((x - 900) / cada);
  const n = Math.ceil(2100 / cada) + 1;
  return <>{Array.from({length: n}, (_, k) => i0 + k).map((i) => <g key={i} transform={`translate(${cam - x + i * cada} 0)`}>{children(i)}</g>)}</>;
};
// Cúmulo de bultos redondos, como las nubes de los dibujos
const nube = (s: number) => {
  const r = (k: number) => random(`n${s}-${k}`);
  const xs = [-330, -285, -215, -170, -95, -20, 50, 100, 170, 235, 290, 340];
  const ys = [0, -62, -84, -170, -262, -290, -232, -150, -128, -62, -48, 0];
  let d = `M${xs[0]} 0`;
  for (let i = 1; i < xs.length; i++) {
    const x = xs[i] + (i < xs.length - 1 ? 22 * (r(i) - 0.5) : 0);
    const y = i < xs.length - 1 ? ys[i] * (0.8 + 0.35 * r(i + 20)) : 0;
    const R = 44 + 22 * r(i + 40);
    d += `A${R} ${R} 0 0 1 ${x} ${y}`;
  }
  return d + 'Z';
};
const Casa: React.FC<{i: number}> = ({i}) => {
  const a = 150 + 60 * random('c' + i);
  const t = 40 + 26 * random('t' + i);
  return (
    <g stroke={L} strokeWidth={4} strokeLinejoin="round" transform={`translate(${40 * random('x' + i)} ${-245 - 20 * random('y' + i)})`}>
      <path d={`M0 0H${a}V120H0Z`} fill={i % 3 ? '#cfcdd6' : '#b9b3b4'} />
      <path d={`M-26 6L${a * 0.22} ${-t}H${a * 0.78}L${a + 26} 6Z`} fill={i % 2 ? '#6b6a74' : '#7a767c'} />
      {[0.3, 0.45, 0.6, 0.72].map((k) => <path key={k} d={`M${a * k} ${-t + 4}L${a * (k + (k - 0.5) * 0.7)} 2`} strokeWidth={2} />)}
      <path d={contorno([v(a + 10, 40), v(a + 20, -6), v(a + 60, -26), v(a + 96, -4), v(a + 112, 40)], [v(a + 112, 40), v(a + 10, 40)])} fill="#4f8b4c" />
    </g>
  );
};

export const Escenario: React.FC<{cam: number; rapidez: number; t: number}> = ({cam, rapidez, t}) => (
  <g>
    <defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a6cc6" /><stop offset="1" stopColor="#7394e0" /></linearGradient></defs>
    <rect x={cam - 1500} y={-2200} width={3000} height={2300} fill="url(#cielo)" />
    <Capa cam={cam} prof={0.04} cada={760}>{(i) => <path d={nube(i)} transform={`translate(${i % 2 ? 60 : 0} ${i % 2 ? -345 : -330}) scale(${i % 2 ? 0.8 : 1.35})`} fill="#e9eaf6" />}</Capa>
    <rect x={cam - 1500} y={-372} width={3000} height={300} fill="#5b83d2" />
    <Capa cam={cam} prof={0.07} cada={420}>{(i) => <path d={`M${40 * random('o' + i)} -345h170M90 -330h240M-40 -312h120`} stroke="#dfe6f8" strokeWidth={5} strokeLinecap="round" />}</Capa>
    <Capa cam={cam} prof={0.22} cada={330}>{(i) => <Casa i={i} />}</Capa>
    <rect x={cam - 1500} y={-160} width={3000} height={120} fill="#5d8a58" stroke={L} strokeWidth={4} />
    <Capa cam={cam} prof={0.45} cada={900}>{(i) => (
      <g stroke={L} strokeWidth={5}>
        <path d="M0 -120L10 -1500H34L30 -120Z" fill="#8a8177" />
        <path d="M-60 -1190H100M-46 -1130H88" strokeWidth={14} />
        <path d="M-60 -1196C200 -1080 600 -1080 840 -1196M100 -1196C360 -1060 760 -1060 1000 -1196" fill="none" strokeWidth={3} />
      </g>)}
    </Capa>
    {/* barrera blanca */}
    <Capa cam={cam} prof={0.82} cada={360}>{() => (
      <g stroke={L} strokeWidth={4}><rect x={0} y={-150} width={26} height={118} fill="#b9bac8" /></g>)}
    </Capa>
    <g stroke={L} strokeWidth={5}>
      <rect x={cam - 1500} y={-170} width={3000} height={64} fill="#dcdce8" />
      <path d={`M${cam - 1500} -138H${cam + 1500}`} stroke="#a9aabb" strokeWidth={8} />
    </g>
    <Capa cam={cam} prof={0.82} cada={360}>{() => <g fill={L}><circle cx={7} cy={-154} r={3.5} /><circle cx={19} cy={-122} r={3.5} /></g>}</Capa>
    <rect x={cam - 1500} y={-46} width={3000} height={900} fill="#c1bbb9" />
    <path d={`M${cam - 1500} -46H${cam + 1500}`} stroke={L} strokeWidth={5} />
    <rect x={cam - 1500} y={-44} width={3000} height={22} fill="#d6d1ce" />
    {/* grietas y manchas: se alargan con la velocidad */}
    <Capa cam={cam} prof={1} cada={300}>{(i) => {
      const r = (k: string) => random(k + i);
      const e = 1 + rapidez / 34;
      return (
        <g strokeLinecap="round" fill="none">
          <path d={curva([v(0, 90 + 190 * r('a')), v(34 * e, 96 + 190 * r('a')), v(70 * e, 88 + 190 * r('a'))])} stroke="#8d8689" strokeWidth={5} />
          <path d={`M${120 + 60 * r('b')} ${30 + 40 * r('c')}h${40 * e}`} stroke="#a49d9f" strokeWidth={4} />
          <path d={`M${60 * r('d')} ${270 + 150 * r('e')}h${90 * e}`} stroke="#a9a2a3" strokeWidth={7} />
        </g>
      );
    }}</Capa>
    {/* líneas de velocidad */}
    {rapidez > 30 && Array.from({length: 7}, (_, k) => {
      const c = Math.floor(t / 5 + k * 0.37);
      const q = (t / 5 + k * 0.37) % 1;
      return <path key={k} d={`M${cam + 900 - 1900 * q} ${-1150 + 1000 * random(`v${k}-${c}`)}h${260 + 160 * random(`w${k}-${c}`)}`}
        stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.55 * Math.min(1, (rapidez - 30) / 25)} />;
    })}
  </g>
);

/** Máquina expendedora de la que sale corriendo (la referencia de la escena 1). */
export const Maquina: React.FC = () => (
  <g stroke={L} strokeWidth={5} strokeLinejoin="round" transform="translate(-790 -26)">
    <path d="M0 0V-1010H430V0Z" fill="#d9503f" />
    <path d="M430 0V-1010L480 -985V-20Z" fill="#a83a32" />
    <rect x={36} y={-960} width={358} height={470} fill="#dfe3ee" />
    {[0, 1, 2].map((f) => (
      <g key={f}>
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <g key={c}>
            <rect x={52 + c * 56} y={-925 + f * 150} width={40} height={86} rx={7} fill={['#c93f3b', '#3f8a5a', '#e0a63a', '#4a6fc0', '#e8e2d8', '#d9743f'][(c * 2 + f) % 6]} strokeWidth={3.5} />
            <path d={`M${54 + c * 56} ${-890 + f * 150}h36`} stroke="#f3efe9" strokeWidth={9} />
          </g>
        ))}
        <path d={`M36 ${-832 + f * 150}H394`} strokeWidth={12} stroke="#aeb2c2" />
      </g>
    ))}
    <rect x={250} y={-450} width={130} height={170} rx={14} fill="#33353d" />
    <circle cx={315} cy={-400} r={26} fill="#8b8f9b" /><rect x={309} y={-420} width={12} height={40} fill={L} />
    <rect x={60} y={-200} width={300} height={120} rx={10} fill="#33353d" />
  </g>
);

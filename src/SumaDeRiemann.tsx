import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import 'katex/dist/katex.min.css';
import katex from 'katex';
import {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Easing,
  continueRender,
  cancelRender,
  delayRender,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import {A, B, alturas, f, suma} from './riemann';

const C = {
  fondo: '#0d1220',
  panel: '#161d30',
  texto: '#ffffff',
  suave: '#b4bccd',
  eje: '#66708a',
  azul: '#3987e5',
  naranja: '#d95926',
};

// Escenas, en cuadros (30 por segundo)
const ESCENAS = {
  pregunta: [0, 105],
  dividir: [105, 240],
  sumar: [240, 450],
  refinar: [450, 660],
  limite: [660, 795],
  cierre: [795, 900],
} as const;

const INICIO_RECT = [262, 316, 370];
const PASOS = [
  {cuadro: 480, n: 6},
  {cuadro: 520, n: 12},
  {cuadro: 556, n: 24},
  {cuadro: 588, n: 48},
  {cuadro: 616, n: 96},
];
const DUR_PASO = 22;

const rampa = (t: number, ini: number, dur: number) =>
  interpolate(t, [ini, ini + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const visible = (t: number, [ini, fin]: readonly [number, number]) =>
  (ini === 0 ? 1 : rampa(t, ini, 12)) * (fin === 900 ? 1 : 1 - rampa(t, fin - 10, 10));

// Coordenadas matemáticas -> píxeles
const X = (x: number) => 130 + x * 262;
const Y = (y: number) => 1220 - y * 66;

const PUNTOS = Array.from({length: 121}, (_, i) => A + (i * (B - A)) / 120);
const CURVA = PUNTOS.map((x, i) => `${i ? 'L' : 'M'}${X(x)},${Y(f(x))}`).join('');
const REGION = `${CURVA}L${X(B)},${Y(0)}L${X(A)},${Y(0)}Z`;

const Mate: React.FC<{children: string; size?: number; color?: string}> = ({
  children,
  size = 56,
  color = C.texto,
}) => (
  <div
    style={{fontSize: size, color, lineHeight: 1.2, whiteSpace: 'nowrap'}}
    dangerouslySetInnerHTML={{
      __html: katex.renderToString(children, {displayMode: false, throwOnError: true}),
    }}
  />
);

const Titular: React.FC<{
  rango: readonly [number, number];
  titulo: string;
  children: React.ReactNode;
}> = ({rango, titulo, children}) => {
  const t = useCurrentFrame();
  const o = visible(t, rango);
  if (o === 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 190,
        left: 80,
        right: 80,
        textAlign: 'center',
        opacity: o,
      }}
    >
      <div style={{fontSize: 72, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1.5}}>
        {titulo}
      </div>
      <div style={{fontSize: 42, lineHeight: 1.35, color: C.suave, marginTop: 20}}>{children}</div>
    </div>
  );
};

const Panel: React.FC<{rango: readonly [number, number]; children: React.ReactNode}> = ({
  rango,
  children,
}) => {
  const t = useCurrentFrame();
  const o = visible(t, rango);
  if (o === 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 1325,
        left: 80,
        width: 920,
        height: 300,
        borderRadius: 32,
        background: C.panel,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        opacity: o,
      }}
    >
      {children}
    </div>
  );
};

/** Alturas dibujadas en este cuadro; al duplicar n, cada mitad derecha crece hasta la curva. */
const alturasEn = (t: number) => {
  let hs = alturas(3).map((h, i) => h * rampa(t, INICIO_RECT[i], 28));
  for (const {cuadro, n} of PASOS) {
    if (t < cuadro) break;
    const p = rampa(t, cuadro, DUR_PASO);
    const previas = alturas(n / 2);
    hs = alturas(n).map((h, i) => {
      const previa = previas[Math.floor(i / 2)];
      return previa + (h - previa) * p;
    });
  }
  return hs;
};

const Grafica: React.FC = () => {
  const t = useCurrentFrame();
  const hs = alturasEn(t);
  const n = hs.length;
  const dx = (B - A) / n;
  const hueco = Math.min(4, (X(dx) - X(0)) * 0.14);
  const trazo = rampa(t, 12, 50);
  const region = rampa(t, 55, 25);
  const cortes = rampa(t, 118, 25);
  const etiquetas = 1 - rampa(t, 455, 15);
  const continuo = rampa(t, 690, 40);

  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* Región bajo la curva: lo que queda visible es lo que falta por cubrir */}
      <path d={REGION} fill={C.naranja} opacity={region * 0.5} />

      {hs.map((h, i) =>
        h > 0 ? (
          <rect
            key={i}
            x={X(A + i * dx) + hueco / 2}
            y={Y(h)}
            width={X(dx) - X(0) - hueco}
            height={Y(0) - Y(h)}
            fill={C.azul}
          />
        ) : null,
      )}
      <path d={REGION} fill={C.azul} opacity={continuo} />

      {/* Ejes */}
      <line x1={X(0) - 30} x2={X(3.25)} y1={Y(0)} y2={Y(0)} stroke={C.eje} strokeWidth={3} />
      <line x1={X(0)} x2={X(0)} y1={Y(0) + 20} y2={Y(10.4)} stroke={C.eje} strokeWidth={3} />
      {[0, 1, 2, 3].map((v) => (
        <text key={v} x={X(v)} y={Y(0) + 56} fill={C.suave} fontSize={34} textAnchor="middle">
          {v}
        </text>
      ))}

      {/* Cortes del intervalo */}
      {[1, 2, 3].map((v) => (
        <line
          key={v}
          x1={X(v)}
          x2={X(v)}
          y1={Y(0)}
          y2={Y(f(v) * cortes)}
          stroke={C.texto}
          strokeWidth={3}
          strokeDasharray="10 10"
          opacity={cortes * 0.7 * (1 - rampa(t, 245, 15))}
        />
      ))}

      <path
        d={CURVA}
        fill="none"
        stroke={C.texto}
        strokeWidth={7}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={`${trazo} 2`}
        opacity={t < 13 ? 0 : 1}
      />

      {/* Punto izquierdo de cada rectángulo: ahí se mide la altura */}
      {[0, 1, 2].map((v) => {
        const o = rampa(t, INICIO_RECT[v] + 14, 12) * etiquetas;
        return (
          <g key={v} opacity={o}>
            <circle cx={X(v)} cy={Y(f(v))} r={13} fill={C.texto} stroke={C.fondo} strokeWidth={4} />
            <text
              x={X(v + 0.5)}
              y={Y(f(v) / 2) + 13}
              fill={C.texto}
              fontSize={38}
              fontWeight={600}
              textAnchor="middle"
            >
              {`f(${v}) = ${f(v)}`}
            </text>
          </g>
        );
      })}

      <text
        x={X(1.5)}
        y={Y(0.95)}
        fill={C.texto}
        fontSize={52}
        fontWeight={800}
        textAnchor="middle"
        opacity={region * (1 - rampa(t, 95, 10))}
      >
        ¿Área?
      </text>
    </svg>
  );
};

const Dato: React.FC<{nombre: string; valor: string}> = ({nombre, valor}) => (
  <div style={{width: 400, textAlign: 'center'}}>
    <div style={{fontSize: 36, color: C.suave}}>{nombre}</div>
    <div style={{fontSize: 92, fontWeight: 800, fontVariantNumeric: 'tabular-nums'}}>{valor}</div>
  </div>
);

const Aparece: React.FC<{desde: number; children: React.ReactNode}> = ({desde, children}) => (
  <div style={{opacity: rampa(useCurrentFrame(), desde, 12)}}>{children}</div>
);

export const SumaDeRiemann: React.FC = () => {
  const t = useCurrentFrame();
  const [espera] = useState(() => delayRender('Cargando fuentes'));

  useEffect(() => {
    const fuentes = [
      '400 40px Inter',
      '600 40px Inter',
      '800 40px Inter',
      '400 40px KaTeX_Main',
      'italic 400 40px KaTeX_Math',
      '400 40px KaTeX_Size1',
      '400 40px KaTeX_Size2',
    ];
    Promise.all(fuentes.map((x) => document.fonts.load(x)))
      .then(() => continueRender(espera))
      .catch(cancelRender);
  }, [espera]);

  const hs = alturasEn(t);

  return (
    <AbsoluteFill style={{background: C.fondo, color: C.texto, fontFamily: 'Inter, sans-serif'}}>
      <Titular rango={ESCENAS.pregunta} titulo="Suma de Riemann">
        ¿Cómo medir el área bajo una curva?
      </Titular>
      <Titular rango={ESCENAS.dividir} titulo="1. Divide">
        Corta el intervalo de 0 a 3 en<br />n = 3 partes iguales
      </Titular>
      <Titular rango={ESCENAS.sumar} titulo="2. Suma rectángulos">
        La altura es el valor de la función<br />en el extremo izquierdo
      </Titular>
      <Titular rango={ESCENAS.refinar} titulo="3. Usa más rectángulos">
        Lo que falta por cubrir, en naranja,<br />es cada vez menor
      </Titular>
      <Titular rango={ESCENAS.limite} titulo="4. Llega al límite">
        Cuando n tiende a infinito,<br />la suma tiende al área exacta
      </Titular>
      <Titular rango={ESCENAS.cierre} titulo="Eso es la integral">
        El límite de las sumas de Riemann
      </Titular>

      <Grafica />

      <Panel rango={ESCENAS.pregunta}>
        <Mate size={72}>{'f(x) = x^2 + 1'}</Mate>
      </Panel>
      <Panel rango={ESCENAS.dividir}>
        <div style={{fontSize: 38, color: C.suave}}>Ancho de cada parte</div>
        <Mate size={58}>{'\\Delta x = \\dfrac{b-a}{n} = \\dfrac{3-0}{3} = 1'}</Mate>
      </Panel>
      <Panel rango={ESCENAS.sumar}>
        <div style={{fontSize: 38, color: C.suave}}>Área ≈ suma de (altura × ancho)</div>
        <div style={{display: 'flex', gap: 16}}>
          <Aparece desde={INICIO_RECT[0] + 14}><Mate size={66}>{'1\\cdot 1'}</Mate></Aparece>
          <Aparece desde={INICIO_RECT[1] + 14}><Mate size={66}>{'+\\;2\\cdot 1'}</Mate></Aparece>
          <Aparece desde={INICIO_RECT[2] + 14}><Mate size={66}>{'+\\;5\\cdot 1'}</Mate></Aparece>
          <Aparece desde={404}><Mate size={66}>{'{}=8'}</Mate></Aparece>
        </div>
      </Panel>
      <Panel rango={ESCENAS.refinar}>
        <div style={{display: 'flex'}}>
          <Dato nombre="Rectángulos (n)" valor={String(hs.length)} />
          <Dato nombre="Suma" valor={suma(hs).toFixed(2).replace('.', ',')} />
        </div>
      </Panel>
      <Panel rango={[ESCENAS.limite[0], ESCENAS.cierre[1]]}>
        <Mate size={41}>
          {'\\displaystyle\\lim_{n\\to\\infty}\\sum_{i=0}^{n-1} f(x_i)\\,\\Delta x = \\int_0^3 (x^2+1)\\,dx = 12'}
        </Mate>
      </Panel>
    </AbsoluteFill>
  );
};

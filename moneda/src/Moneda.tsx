import React from 'react';
import {staticFile} from 'remotion';

type P = [number, number];
const pts = (a: P[]) => a.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ');

/**
 * Moneda como cilindro 3D en proyección ortográfica.
 * eje:   dirección (grados) del diámetro que no se acorta.
 * giro:  ángulo entre la normal de la cara y la cámara (0 = de frente, 90 = de canto).
 * rueda: rotación alrededor de su propio eje.
 */
export const Moneda: React.FC<{
  x: number; y: number; r: number; eje: number; giro: number; rueda: number; grosor?: number;
}> = ({x, y, r, eje, giro, rueda, grosor = 0.2}) => {
  const rad = Math.PI / 180;
  const e = eje * rad;
  const g = giro * rad;
  const w = rueda * rad;
  const u: P = [Math.cos(e), Math.sin(e)];
  const d: P = [-Math.sin(e), Math.cos(e)];
  const c = Math.cos(g);
  const s = Math.sin(g);
  const h = (grosor * r) / 2;
  const punto = (th: number, k: number, lado: number): P => [
    x + r * k * (Math.cos(th) * u[0] + Math.sin(th) * c * d[0]) + lado * h * s * d[0],
    y + r * k * (Math.cos(th) * u[1] + Math.sin(th) * c * d[1]) + lado * h * s * d[1],
  ];
  const frente = c >= 0 ? 1 : -1;
  const aro = (k: number, lado: number) =>
    Array.from({length: 72}, (_, i) => punto((i / 72) * Math.PI * 2, k, lado));
  const N = 44;
  const linea = Math.max(1.1, r * 0.028);
  const canto = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + w;
    const b = ((i + 1) / N) * Math.PI * 2 + w;
    const m = (a + b) / 2;
    if (-Math.sin(m) * s <= -0.05) continue; // solo la mitad del canto que mira a la cámara
    const luz = 0.5 + 0.5 * Math.cos(m + e + 2.1);
    const v = Math.round(78 + 92 * luz);
    canto.push(
      <polygon key={i} points={pts([punto(a, 1, 1), punto(b, 1, 1), punto(b, 1, -1), punto(a, 1, -1)])}
        fill={`rgb(${v},${v + 5},${v + 6})`} stroke="#23262a" strokeWidth={i % 2 ? linea * 0.25 : linea * 0.6} />,
    );
  }
  // matriz textura (radio 1) -> pantalla
  const ax = r * (Math.cos(w) * u[0] + Math.sin(w) * c * d[0]);
  const ay = r * (Math.cos(w) * u[1] + Math.sin(w) * c * d[1]);
  const bx = r * (-Math.sin(w) * u[0] + Math.cos(w) * c * d[0]);
  const by = r * (-Math.sin(w) * u[1] + Math.cos(w) * c * d[1]);
  const M = `matrix(${ax} ${ay} ${bx} ${by} ${x + frente * h * s * d[0]} ${y + frente * h * s * d[1]})`;
  return (
    <g strokeLinejoin="round">
      <g fill="#14161a" stroke="#14161a" strokeWidth={linea * 2}>
        <polygon points={pts(aro(1, -1))} />
        <polygon points={pts(aro(1, 1))} />
        <polygon points={pts([punto(0, 1, 1), punto(0, 1, -1), punto(Math.PI, 1, -1), punto(Math.PI, 1, 1)])} />
      </g>
      {canto}
      <polygon points={pts(aro(1, frente))} fill="#c3cbd0" stroke="#1a1c20" strokeWidth={linea * 0.8} />
      <polygon points={pts(aro(0.89, frente))} fill="#a3a9ac" stroke="#1a1c20" strokeWidth={linea * 0.6} />
      <image href={staticFile('cara_moneda.png')} x={-1.02} y={-1.02} width={2.04} height={2.04} transform={M} />
    </g>
  );
};

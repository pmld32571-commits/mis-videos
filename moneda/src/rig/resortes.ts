import {P, dist, gira, mas, v} from './mate';
import {DURA, pose, velocidad} from './carrera';
import {enCabeza, mechones, telas} from './partes';

/**
 * Movimiento secundario: cada punta de pelo y cada borde de tela es una masa con resorte y
 * rozamiento con el aire. Se integra una sola vez desde t = -30 a paso fijo, así cualquier
 * cuadro da siempre el mismo resultado aunque Remotion los genere en desorden.
 */
const SUB = 8;
const INI = -30;
type Masa = {reposo: (t: number) => P; frec: number; amort: number; viento: number; max: number};
const poses = new Map<number, ReturnType<typeof pose>>();
const P_ = (t: number) => {
  let p = poses.get(t);
  if (!p) poses.set(t, (p = pose(t)));
  return p;
};
const masas: Masa[] = [
  ...mechones.map((m, i) => ({
    reposo: (t: number) => enCabeza(P_(t), m.punta),
    frec: 3.1 + ((i * 7) % 5) * 0.3, amort: 0.27, viento: 0.9 * m.suelto, max: 30 * m.suelto,
  })),
  ...telas.map((c) => ({reposo: (t: number) => c.reposo(P_(t)), frec: c.frec, amort: c.amort, viento: c.viento, max: 62})),
];
let memoria: P[][] | null = null;
const integra = () => {
  const dt = 1 / 30 / SUB;
  const pasos = (DURA + 2 - INI) * SUB;
  const hist: P[][] = [];
  const pos = masas.map((m) => m.reposo(INI));
  const vel = masas.map(() => v(0, 0));
  const ant = masas.map((m) => m.reposo(INI));
  for (let i = 0; i <= pasos; i++) {
    const t = INI + i / SUB;
    const rapidez = velocidad(t);
    hist.push(masas.map((m, j) => {
      const r = m.reposo(t);
      const vr = v((r.x - ant[j].x) / dt, (r.y - ant[j].y) / dt);
      ant[j] = r;
      const k = (2 * Math.PI * m.frec) ** 2;
      const c = 2 * m.amort * Math.sqrt(k);
      // racha: el aire no es constante, la tela y el pelo aletean al correr
      const racha = 1 + 0.45 * Math.sin(t * 0.95 + j * 1.7) + 0.25 * Math.sin(t * 1.7 + j);
      const w = m.viento * 5.2 * racha;
      vel[j].x += (-k * (pos[j].x - r.x) - c * (vel[j].x - vr.x) - w * vr.x) * dt;
      vel[j].y += (-k * (pos[j].y - r.y) - c * (vel[j].y - vr.y) - w * vr.y * 0.4 - rapidez * m.viento * 9 * Math.sin(t * 1.25 + j * 2.1)) * dt;
      pos[j] = mas(pos[j], vel[j], dt);
      const d = dist(pos[j], r);
      const tope = m.max * Math.tanh(d / m.max); // la punta no puede alejarse más que su largo
      return d > 0.01 ? v(((pos[j].x - r.x) * tope) / d, ((pos[j].y - r.y) * tope) / d) : v(0, 0);
    }));
  }
  return hist;
};
export const inercia = (t: number) => {
  memoria ??= integra();
  const q = (t - INI) * SUB;
  const i = Math.floor(q);
  const f = q - i;
  const a = memoria[i];
  const b = memoria[Math.min(memoria.length - 1, i + 1)];
  const off = a.map((p, j) => mas(p, mas(b[j], p, -1), f));
  const g = pose(t).giroCabeza;
  return {
    pelo: off.slice(0, mechones.length).map((p) => gira(p, -g)),
    tela: Object.fromEntries(telas.map((c, j) => [c.id, off[mechones.length + j]])) as Record<string, P>,
  };
};

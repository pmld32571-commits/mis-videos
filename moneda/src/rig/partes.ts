import {P, frente, gira, mas, mez, unidad, v} from './mate';
import {Pose} from './carrera';

// Mechones de pelo en coordenadas del dibujo; se guardan respecto al cuello de la cabeza (530, 797)
export const h = (x: number, y: number) => v(x - 530, y - 797);
export type Mechon = {a: P; b: P; punta: P; comba: number; suelto: number; capa: 'negro' | 'lejos' | 'pelo' | 'fleco'};
const m = (capa: Mechon['capa'], a: number[], punta: number[], b: number[], comba: number, suelto: number): Mechon =>
  ({capa, a: h(a[0], a[1]), punta: h(punta[0], punta[1]), b: h(b[0], b[1]), comba, suelto});
export const mechones: Mechon[] = [
  // nuca, en sombra
  m('negro', [492, 748], [452, 776], [500, 782], -7, 1), m('negro', [492, 770], [470, 792], [506, 797], -5, 0.8),
  m('negro', [494, 782], [484, 807], [512, 797], 4, 0.7), m('negro', [500, 786], [488, 826], [516, 794], 4, 0.5),
  // flequillo del lado lejano
  m('lejos', [592, 745], [627, 790], [622, 742], 5, 0.9), m('lejos', [592, 760], [615, 796], [612, 752], 4, 0.8),
  // silueta
  m('pelo', [474, 712], [432, 752], [482, 750], 9, 1), m('pelo', [474, 706], [440, 733], [480, 728], 7, 1),
  m('pelo', [486, 690], [436, 688], [468, 728], -3, 1), m('pelo', [500, 676], [458, 682], [482, 704], 10, 1),
  m('pelo', [510, 672], [484, 646], [494, 696], 5, 1), m('pelo', [530, 668], [509, 632], [506, 684], 6, 1),
  m('pelo', [556, 668], [549, 626], [528, 676], 7, 1), m('pelo', [580, 678], [588, 636], [552, 670], 8, 1),
  m('pelo', [600, 694], [617, 670], [570, 672], 9, 1), m('pelo', [620, 716], [650, 689], [600, 690], -11, 1),
  m('pelo', [624, 736], [658, 735], [614, 706], 7, 1), m('pelo', [612, 758], [653, 752], [628, 730], -10, 1),
  // flequillo delante de la cara
  m('fleco', [522, 738], [531, 771], [541, 742], 4, 0.6), m('fleco', [534, 738], [560, 773], [557, 738], 5, 0.6),
  m('fleco', [550, 732], [567, 758], [566, 726], 3, 0.5),
];

/** Marco de la camiseta: y baja del cuello a la cadera por la columna curva; x va hacia el pecho. */
export const enTorso = (p: Pose, x: number, y: number): P => {
  const L = 345;
  const t = y / L;
  const q0 = p.cuello;
  const q1 = mas(mas(p.pecho, mas(p.cuello, p.cadera), -0.5), p.pecho, 1); // la curva pasa por el pecho
  const q2 = p.cadera;
  const s = Math.min(1, Math.max(0, t));
  const a = mez(q0, q1, s);
  const b = mez(q1, q2, s);
  const c = mez(a, b, s);
  const u = unidad(a, b);
  const extra = (t - s) * L;
  return mas(mas(c, u, extra), frente(u), x);
};

// Puntos de tela con inercia propia
export type Tela = {id: string; reposo: (p: Pose) => P; frec: number; amort: number; viento: number};
const manga = (s: P, c: P, lado: number, k: number) => {
  const u = unidad(s, c);
  return mas(mas(s, u, k), frente(u), lado);
};
const pernera = (r: P, a: P, lado: number) => {
  const u = unidad(r, a);
  return mas(mas(r, u, 74), frente(u), lado);
};
export const telas: Tela[] = [
  {id: 'faldonA', reposo: (p) => enTorso(p, -122, 376), frec: 2.5, amort: 0.32, viento: 1.5},
  {id: 'faldonM', reposo: (p) => enTorso(p, -14, 384), frec: 3.1, amort: 0.36, viento: 0.6},
  {id: 'faldonD', reposo: (p) => enTorso(p, 98, 366), frec: 3.4, amort: 0.4, viento: 0.6},
  {id: 'mangaCA', reposo: (p) => manga(p.hombroC, p.codoC, -70, 138), frec: 3.6, amort: 0.36, viento: 0.9},
  {id: 'mangaCD', reposo: (p) => manga(p.hombroC, p.codoC, 58, 150), frec: 4, amort: 0.4, viento: 0.7},
  {id: 'mangaLA', reposo: (p) => manga(p.hombroL, p.codoL, -66, 138), frec: 3.6, amort: 0.36, viento: 0.9},
  {id: 'mangaLD', reposo: (p) => manga(p.hombroL, p.codoL, 56, 150), frec: 4, amort: 0.4, viento: 0.7},
  {id: 'bajoCA', reposo: (p) => pernera(p.rodC, p.tobC, -80), frec: 4.4, amort: 0.42, viento: 0.8},
  {id: 'bajoCD', reposo: (p) => pernera(p.rodC, p.tobC, 66), frec: 4.8, amort: 0.45, viento: 0.6},
  {id: 'bajoLA', reposo: (p) => pernera(p.rodL, p.tobL, -80), frec: 4.4, amort: 0.42, viento: 0.8},
  {id: 'bajoLD', reposo: (p) => pernera(p.rodL, p.tobL, 66), frec: 4.8, amort: 0.45, viento: 0.6},
];
export const enCabeza = (p: Pose, q: P) => mas(p.cabeza, gira(q, p.giroCabeza));

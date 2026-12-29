import {P, acota, claves, dir, dist, gira, ik, mas, mez, rad, suaveS, unidad, v} from './mate';

// t se mide en "cuadros de animación" de 1/30 s. Suelo: y = 0. Unidades: píxeles del dibujo de referencia.
export const DURA = 90;
const MUSLO = 236;
const PIERNA = 232;
const BRAZO = 168;
const ANTEBRAZO = 150;
const TOBILLO = v(-62, -52); // respecto a la bola del pie

// --- Pisadas: el pie queda clavado al suelo entre "cae" y "sube" ---
type Pisada = {x: number; cae: number; sube: number};
const lejano: Pisada[] = [
  {x: -40, cae: -99, sube: 21.5}, {x: 640, cae: 32, sube: 37.4}, {x: 1625, cae: 50, sube: 55},
  {x: 2700, cae: 68, sube: 73}, {x: 3780, cae: 86, sube: 91}, {x: 4860, cae: 104, sube: 109},
];
const cercano: Pisada[] = [
  {x: 72, cae: -99, sube: 14.5}, {x: 255, cae: 23, sube: 29}, {x: 1110, cae: 41, sube: 46.2},
  {x: 2160, cae: 59, sube: 64}, {x: 3240, cae: 77, sube: 82}, {x: 4320, cae: 95, sube: 100},
];
export const despegues = [...lejano, ...cercano].filter((p) => p.sube > 14 && p.sube < DURA).map((p) => ({x: p.x, t: p.sube}));
const contactos = [...lejano, ...cercano].filter((p) => p.cae > 0).map((p) => p.cae).sort((a, b) => a - b);

/** Fase de la carrera: vale i justo cuando cae el pie i-ésimo (0, 2, 4… = pie cercano). */
const fase = (t: number) => {
  let i = 0;
  while (i < contactos.length - 2 && t > contactos[i + 1]) i++;
  return i + (t - contactos[i]) / (contactos[i + 1] - contactos[i]);
};
const corre = (t: number) => suaveS((t - 19) / 8);

const caderaX = (t: number) => claves(t, [
  [-1, 0], [5, 4], [13.5, -52], [18, 6], [21.5, 92], [25.4, 250], [34.3, 640], [43.2, 1110], [52.2, 1628], [61.2, 2164],
  [70.2, 2704], [79.2, 3244], [88.2, 3784], [97.2, 4324], [106.2, 4864],
]);
const caderaY = (t: number) => {
  const inicio = claves(t, [[-1, -494], [5, -500], [13.5, -398], [18, -432], [22, -478], [30, -478]]);
  const rebote = -474 + 24 * Math.cos((fase(t) - 0.27) * 2 * Math.PI); // abajo en el apoyo, arriba en el vuelo
  return inicio + (rebote - inicio) * corre(t);
};

const pie = (ps: Pisada[], t: number, cad: (t: number) => P) => {
  const enSuelo = (p: Pisada, s: number) => {
    // rueda del talón a la punta y empuja con los dedos
    const largo = p.cae < 0 ? 7 : p.sube - p.cae;
    const fin = p.x > 0 && p.cae < 0 ? 24 : 58; // el pie que se levanta en la anticipación casi no empuja
    const g = p.cae < 0
      ? claves(s, [[p.sube - largo, 0], [p.sube - 3, 14], [p.sube, fin]], 0, fin / 4)
      : claves(s, [[p.cae, -13], [p.cae + largo * 0.3, 0], [p.cae + largo * 0.55, 8], [p.sube, 62]], 6, 22);
    const talon = g < 0 ? v(-88, 0) : v(0, 0);
    const bola = mas(v(p.x, 0), mas(talon, gira(talon, g), -1));
    return {tob: mas(bola, gira(TOBILLO, g)), g};
  };
  for (let i = 0; i < ps.length; i++) {
    if (t <= ps[i].sube) return {...enSuelo(ps[i], t), aire: false};
    if (t < ps[i + 1].cae) {
      const a = enSuelo(ps[i], ps[i].sube);
      const b = enSuelo(ps[i + 1], ps[i + 1].cae);
      const u = (t - ps[i].sube) / (ps[i + 1].cae - ps[i].sube);
      const k = acota((ps[i + 1].x - ps[i].x) / 1040, 0.42, 1); // zancadas cortas al arrancar
      const ra = mas(a.tob, cad(ps[i].sube), -1);
      const rb = mas(b.tob, cad(ps[i + 1].cae), -1);
      // velocidades de despegue y caída: el pie sale y llega moviéndose como el suelo visto desde la cadera
      const d = ps[i + 1].cae - ps[i].sube;
      const v0 = -velocidad(ps[i].sube) * d;
      const v1 = -velocidad(ps[i + 1].cae) * d * 0.8;
      if (k < 0.5) {
        // primer paso: corto y bajo, solo levanta la rodilla
        const x = claves(u, [[0, ra.x], [0.42, 96], [0.72, 112], [1, rb.x]], v0, v1);
        const y = claves(u, [[0, ra.y], [0.45, 318], [0.72, 344], [1, rb.y]], -120, 160);
        return {tob: mas(cad(t), v(x, y)), g: claves(u, [[0, a.g], [0.4, 30], [0.75, -8], [1, b.g]], 60), aire: true};
      }
      const x = claves(u, [[0, ra.x], [0.2, -240 * k], [0.45, -108 * k], [0.64, 66], [0.84, Math.min(200, rb.x + 98)], [1, rb.x]], v0, v1);
      const y = claves(u, [[0, ra.y], [0.2, 330 + 40 * (1 - k)], [0.45, 238], [0.64, 262], [0.84, 352], [1, rb.y]], -190, 260);
      const g = claves(u, [[0, a.g], [0.2, 96], [0.45, 84], [0.64, 30], [0.84, -14], [1, b.g]], 260);
      return {tob: mas(cad(t), v(x, y)), g, aire: true};
    }
  }
  throw new Error('faltan pisadas');
};

export type Pose = {
  cadera: P; cuello: P; pecho: P; torso: number; cabeza: P; giroCabeza: number;
  hombroC: P; codoC: P; munC: P; hombroL: P; codoL: P; munL: P;
  cadC: P; rodC: P; tobC: P; gC: number; cadL: P; rodL: P; tobL: P; gL: number; puno: boolean;
};

export const pose = (t: number): Pose => {
  const c = corre(t);
  const f = fase(t);
  const vaiven = Math.cos(Math.PI * (f - 0.06)); // 1 = cae el pie cercano
  const cad = (s: number) => v(caderaX(s), caderaY(s));
  const cadera = cad(t);

  // Torso: se sorprende (atrás) -> anticipación (atrás y abajo) -> sale disparado (muy inclinado) -> crucero
  const torso = claves(t, [[-1, 3], [5, -7], [13.5, -15], [19.5, 37], [30, 33], [50, 23], [90, 20]]) + c * 3 * Math.cos(2 * Math.PI * (f - 0.1));
  const curvatura = claves(t, [[-1, 4], [5, -8], [13.5, 26], [19, -12], [27, 10], [50, 14]]);
  const largo = 345 - claves(t, [[-1, 0], [5, -8], [13.5, 22], [19, -14], [28, 0]]);
  const eje = dir(torso);
  const cuello = mas(cadera, eje, -largo);
  cuello.x = cadera.x + Math.sin(rad(torso)) * largo; // inclinarse hacia delante adelanta el cuello
  const u = unidad(cuello, cadera);
  const pecho = mas(mez(cuello, cadera, 0.45), v(u.y, -u.x), -curvatura);

  const giroCabeza = claves(t, [[-1, 9], [5, -10], [13.5, 2], [19, 16], [30, 12], [50, 5], [90, 3]]) + c * 2.6 * Math.cos(2 * Math.PI * (f - 0.32));
  const cabeza = mas(cuello, gira(v(24, -46), torso * 0.55 + 2));

  // Brazos: contrarios a las piernas; el antebrazo llega un poco tarde (arrastre)
  const braceo = (signo: number, retraso: number) => Math.cos(Math.PI * (f - 0.06 - retraso)) * signo;
  const angC = claves(t, [[-1, -8], [5, 18], [13.5, 48], [22.5, -74]]) * (1 - c) + c * (-17 + 54 * braceo(-1, 0));
  const flexC = claves(t, [[-1, 22], [5, 52], [13.5, 92], [22.5, 74]]) * (1 - c) + c * (86 + 12 * braceo(-1, 0.14));
  const angL = claves(t, [[-1, 72], [5, 58], [13.5, -58], [22.5, 44]]) * (1 - c) + c * (-13 + 54 * braceo(1, 0));
  const flexL = claves(t, [[-1, 14], [5, 40], [13.5, 66], [22.5, 96]]) * (1 - c) + c * (86 + 12 * braceo(1, 0.14));
  const giroHombros = claves(t, [[-1, 0], [13.5, 20], [22.5, -20]]) * (1 - c) - c * 18 * vaiven;
  const base = mas(cuello, gira(v(-20, 58), torso));
  const hombroC = mas(base, gira(v(giroHombros, 4), torso));
  const hombroL = mas(base, gira(v(34 - giroHombros, -2), torso));
  const incl = torso * 0.45;
  const codoC = mas(hombroC, dir(angC + incl), BRAZO);
  const munC = mas(codoC, dir(angC + incl + flexC), ANTEBRAZO);
  const codoL = mas(hombroL, dir(angL + incl), BRAZO);
  const munL = mas(codoL, dir(angL + incl + flexL), ANTEBRAZO);

  // Piernas
  const giroCad = c * 14 * vaiven;
  const cadC = mas(cadera, v(-4 + giroCad, 6));
  const cadL = mas(cadera, v(12 - giroCad, 2));
  const pc = pie(cercano, t, cad);
  const pl = pie(lejano, t, cad);
  const ic = ik(cadC, pc.tob, MUSLO, PIERNA, 1);
  const il = ik(cadL, pl.tob, MUSLO, PIERNA, 1);
  return {
    cadera, cuello, pecho, torso, cabeza, giroCabeza, hombroC, codoC, munC, hombroL, codoL, munL,
    cadC, rodC: ic.medio, tobC: ic.fin, gC: pc.g, cadL, rodL: il.medio, tobL: il.fin, gL: pl.g, puno: t > 10,
  };
};

export const velocidad = (t: number) => (caderaX(t + 0.5) - caderaX(t - 0.5)); // unidades por cuadro
/** Error de alcance: si no es 0 el pie no llega a donde debería y patinaría. */
export const patinaje = (t: number) => {
  const p = pose(t);
  const cad = (s: number) => v(caderaX(s), caderaY(s));
  return [dist(p.tobC, pie(cercano, t, cad).tob), dist(p.tobL, pie(lejano, t, cad).tob)];
};
export const monedaX = (t: number) =>
  t < 0 ? 120 : claves(t, [[-1, 95], [6, 250], [14, 440], [24, 720], [40, 1420], [60, 2510], [90, 4270], [99, 4800]]);

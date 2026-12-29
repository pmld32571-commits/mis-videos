import React from 'react';
import {Pose} from './carrera';
import {P, acota, contorno, curva, dist, frente, gira, mas, mez, unidad, v} from './mate';
import {Mechon, enTorso, h, mechones} from './partes';

const C = {
  linea: '#110d10', piel: '#dd8f75', pielL: '#cb7d66', camisa: '#e6e2e2', camisaL: '#cfcaD0', dentro: '#c4bcc2',
  short: '#7b93c0', shortL: '#6a81ad', crema: '#d9cfc6', cremaL: '#c3b9b2', cuello: '#425d77', pelo: '#38372e', negro: '#0b0a0d',
  rojo: '#c13b35', azul: '#4a6888', naranja: '#cd6843', calceta: '#e9e6e8', calcetaL: '#d0ccd2', zapato: '#cbb9a9', zapatoL: '#b5a496', suela: '#ece6df',
};
const G = 5; // grosor de línea del dibujo original
type Inercia = {pelo: P[]; tela: Record<string, P>};

/** Une varias formas en una sola silueta: primero todos los contornos, luego todos los rellenos. */
const Union: React.FC<{id?: string; formas: {d: string; c: string}[]; g?: number}> = ({id, formas, g = 4}) => (
  <g id={id}>
    {formas.map((f, i) => <path key={'l' + i} d={f.d} fill={C.linea} stroke={C.linea} strokeWidth={g * 2} strokeLinejoin="round" />)}
    {formas.map((f, i) => <path key={'r' + i} d={f.d} fill={f.c} stroke={f.c} strokeWidth={0.8} />)}
  </g>
);
const Linea: React.FC<{d: string; g?: number; c?: string}> = ({d, g = 4, c = C.linea}) => (
  <path d={d} fill="none" stroke={c} strokeWidth={g} strokeLinecap="round" strokeLinejoin="round" />
);

/** Hueso con carne: extremos redondeados y vientre (músculo) a cada lado. */
const hueso = (a: P, b: P, ra: number, rb: number, delante = 0, detras = 0) => {
  const u = unidad(a, b);
  const f = frente(u);
  const L = dist(a, b);
  const q = (k: number, l: number) => mas(mas(a, u, k), f, l);
  return contorno([
    q(-ra * 0.95, 0), q(-ra * 0.6, ra * 0.8), q(0, ra), q(L * 0.36, ra * 0.68 + rb * 0.32 + delante), q(L, rb), q(L + rb * 0.6, rb * 0.8),
    q(L + rb * 0.95, 0), q(L + rb * 0.6, -rb * 0.8), q(L, -rb), q(L * 0.36, -ra * 0.68 - rb * 0.32 - detras), q(0, -ra), q(-ra * 0.6, -ra * 0.8), q(-ra * 0.95, 0),
  ]);
};
/** Coloca puntos locales (x = hacia los dedos, y = lado) en el extremo de un hueso. */
const local = (o: P, u: P, esc = 1) => (x: number, y: number): P => mas(mas(o, u, x * esc), v(-u.y, u.x), y * esc);

const mano = (p: P, u: P, puno: boolean, c: string) => {
  const q = local(p, u);
  if (puno) {
    return {
      formas: [{c, d: contorno([q(-10, -17), q(14, -26), q(40, -28), q(56, -18), q(60, 2), q(54, 22), q(34, 29), q(12, 24), q(-10, 17)])}],
      rayas: (
        <>
          <Linea g={3.6} d={curva([q(38, 28), q(33, 14), q(37, 1), q(50, -3)])} />
          <Linea g={3.2} d={curva([q(57, -10), q(46, -13), q(39, -8)])} />
          <Linea g={3.2} d={curva([q(59, 6), q(48, 5), q(41, 6)])} />
          <Linea g={3.2} d={curva([q(54, 20), q(45, 17), q(40, 17)])} />
        </>
      ),
    };
  }
  const dedo = (y0: number, x1: number, y1: number, w: number) =>
    contorno([q(28, y0 - w), q((28 + x1) / 2, (y0 + y1) / 2 - w - 1), q(x1, y1 - w * 0.6), q(x1 + 5, y1), q(x1, y1 + w * 0.6), q((28 + x1) / 2, (y0 + y1) / 2 + w - 1), q(28, y0 + w)]);
  return {
    formas: [
      {c, d: dedo(-17, 74, -31, 7)}, {c, d: dedo(-6, 84, -10, 7.5)}, {c, d: dedo(6, 82, 10, 7.5)}, {c, d: dedo(16, 70, 27, 6.5)},
      {c, d: contorno([q(4, -14), q(20, -34), q(44, -48), q(49, -43), q(36, -28), q(26, -10)])},
      {c, d: contorno([q(-10, -17), q(14, -23), q(38, -24), q(44, 0), q(38, 24), q(14, 23), q(-10, 17)])},
    ],
    rayas: null,
  };
};
const disco = (p: P, r: number) => `M${p.x - r} ${p.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const Brazo: React.FC<{n: string; codo: P; hombro: P; mun: P; puno: boolean; c: string}> = ({n, hombro, codo, mun, puno, c}) => {
  const m = mano(mun, unidad(codo, mun), puno, c);
  return (
    <g id={`brazo-antebrazo-mano-${n}`}>
      <Union formas={[
        {c, d: hueso(mez(hombro, codo, 0.42), codo, 31, 26, 2, 2)}, {c, d: disco(codo, 26.5)}, {c, d: hueso(codo, mun, 26, 18, 3, 5)}, ...m.formas,
      ]} />
      {m.rayas}
    </g>
  );
};

const manga = (s: P, codo: P, ta: P, td: P) => {
  const u = unidad(s, codo);
  const f = frente(u);
  const q = (k: number, l: number, o?: P, w = 1) => mas(mas(mas(s, u, k), f, l), o ?? v(0, 0), w);
  const A = q(138, -70, ta);
  const D = q(150, 58, td);
  const M = mas(mez(A, D, 0.5), u, 14);
  const F = mas(mez(A, D, 0.5), u, -11);
  const detras = [q(-34, -22), q(-10, -47), q(42, -62, ta, 0.12), q(94, -68, ta, 0.5), A];
  const delante = [D, q(98, 52, td, 0.5), q(44, 48, td, 0.12), q(4, 40), q(-24, 16)];
  return {A, D, M, F, detras, delante, hueco: contorno([A, F, D], [D, M, A]), tela: contorno(detras, [A, M, D], delante, [q(-24, 16), q(-34, -2), q(-34, -22)])};
};

const Pierna: React.FC<{n: string; cad: P; rod: P; tob: P; g: number; ta: P; td: P; lejos: boolean}> = ({n, cad, rod, tob, g, ta, td, lejos}) => {
  const c = lejos ? {piel: C.pielL, s: C.shortL, cr: C.cremaL, cal: C.calcetaL, z: C.zapatoL} : {piel: C.piel, s: C.short, cr: C.crema, cal: C.calceta, z: C.zapato};
  const um = unidad(cad, rod);
  const up = unidad(rod, tob);
  const flex = acota((Math.acos(acota(um.x * up.x + um.y * up.y, -1, 1)) * 180) / Math.PI / 120, 0, 1);
  const fm = frente(um);
  const fp = frente(up);
  const fr = frente(unidad(mas(rod, um, -1), mas(rod, up, 1)));
  // Short ancho: sigue muslo y rodilla; atrás se arruga al doblar
  const atras = 1 - 0.5 * flex;
  const A = mas(mas(mas(rod, up, 74 - 8 * flex), fp, -80 * atras), ta, 1 - 0.55 * flex);
  const D = mas(mas(mas(rod, up, 74), fp, 66), td);
  const M = mas(mez(A, D, 0.5), up, 13);
  const F = mas(mez(A, D, 0.5), up, -12);
  const rodD = mas(rod, fr, 56 + 6 * flex);
  const rodA = mas(rod, fr, -72 * atras);
  const cont = [
    [mas(cad, um, -48), mas(mas(cad, um, -26), fm, 50), mas(mas(cad, um, 20), fm, 74), mas(mas(cad, um, 125), fm, 68), rodD, D],
    [D, M, A],
    [A, rodA, mas(mas(cad, um, 120), fm, -80 + 8 * flex), mas(mas(cad, um, 20), fm, -86), mas(mas(cad, um, -28), fm, -54), mas(cad, um, -48)],
  ];
  const sube = (p: P, k: number) => mas(p, up, -k);
  const banda = contorno([sube(D, 22), sube(M, 22), sube(A, 22)], [A, M, D]);
  // zapato en marco del pie
  const bola = mas(tob, gira(v(62, 52), g));
  const z = (x: number, y: number) => mas(bola, gira(v(x, y), g));
  const caña = mas(tob, up, 12);
  const L = dist(rod, tob);
  const cal0 = mas(rod, up, L * 0.52);
  const franja = (k: number) => [mas(mas(cad, um, 34), fm, -34 + k), mas(mas(cad, um, 130), fm, -30 + k), mas(rod, fr, (-24 + k) * (1 - 0.2 * flex)), mas(mez(A, D, 0.36 + k / 150), up, -22)];
  const e = local(mas(mez(rodA, rodD, 0.36), up, 18 - 20 * flex), up);
  return (
    <g>
      <path d={contorno([A, F, D], [D, M, A])} fill={C.shortL} stroke={C.linea} strokeWidth={G} />
      <Union id={`pierna-${n}`} formas={[{c: c.piel, d: hueso(rod, tob, 40, 23, 2, 13)}]} />
      <Union id={`calceta-${n}`} formas={[{c: c.cal, d: hueso(cal0, caña, 32, 25, 0, 5)}]} />
      {[-12, 2, 15].map((x) => <Linea key={x} g={2} c="#a59fa8" d={curva([mas(mas(cal0, up, -20), fp, x), mas(mas(cal0, up, -2), fp, x)])} />)}
      <g id={`pie-${n}`}>
        <Union formas={[
          {c: C.suela, d: contorno([z(-97, -14), z(-96, -1), z(-86, 1), z(0, 1), z(34, 0), z(52, -8), z(54, -20)], [z(54, -20), z(0, -18), z(-97, -20)])},
          {c: c.z, d: contorno([z(-96, -14), z(-98, -40), z(-90, -72), z(-74, -78), z(-46, -72), z(-32, -76), z(-26, -66), z(-6, -46), z(24, -36), z(46, -28), z(54, -12)], [z(54, -12), z(0, -12), z(-96, -14)])},
        ]} />
        <Linea g={3} d={curva([z(24, -36), z(18, -24), z(24, -13)])} />
        <Linea g={3} d={curva([z(-95, -44), z(-78, -42), z(-68, -28), z(-66, -13)])} />
        {[0, 1, 2].map((i) => <Linea key={i} g={6.5} c={C.linea} d={curva([z(-27 + i * 12, -62 + i * 9), z(-42 + i * 11, -48 + i * 8)])} />)}
        {[0, 1, 2].map((i) => <Linea key={i} g={3.2} c="#f1ece6" d={curva([z(-27 + i * 12, -62 + i * 9), z(-42 + i * 11, -48 + i * 8)])} />)}
      </g>
      <Union g={3} id={`muslo-${n}`} formas={[{c: c.s, d: contorno(...cont)}]} />
      <clipPath id={`short-${n}`}><path d={contorno(...cont)} /></clipPath>
      <g clipPath={`url(#short-${n})`}>
      <path d={banda} fill={c.cr} />
      <Linea g={2.6} c="#4a4550" d={curva([sube(D, 22), sube(M, 22), sube(A, 22)])} />
      {!lejos && <path d={contorno(franja(0), franja(17).reverse())} fill={C.crema} stroke="#4a4550" strokeWidth={1.6} />}
      {!lejos && (
        <path stroke="#ece4da" strokeWidth={5} strokeLinejoin="round" fill={C.naranja} paintOrder="stroke"
          d={contorno([e(-26, 40), e(-30, 18), e(-22, -2), e(-28, -20), e(-16, -40), e(2, -34), e(10, -44), e(20, -28), e(14, -8), e(24, 12), e(16, 38), e(0, 32), e(-12, 44), e(-26, 40)])} />
      )}
      </g>
      <path d={contorno(...cont)} fill="none" stroke={C.linea} strokeWidth={G} strokeLinejoin="round" />
      {flex > 0.42 && <Linea g={3.4} d={curva([mas(rodA, fr, 6), mas(mas(rodA, fr, 26), um, -8), mas(mas(rodA, fr, 44 * flex + 4), um, -20)])} />}
      {flex > 0.45 && <Linea g={3.4} d={curva([mas(mas(cad, um, 30), fm, 62), mas(mas(cad, um, 46), fm, 34), mas(mas(cad, um, 50), fm, 8)])} />}
    </g>
  );
};

const mecha = (m: Mechon, o: P) => {
  const base = mez(m.a, m.b, 0.5);
  const t = mas(m.punta, o);
  const u = unidad(base, t);
  const n = v(-u.y, u.x);
  // la raíz no se mueve, el medio acompaña y la punta llega tarde
  const c = (p: P, k: number) => mas(mas(mez(p, m.punta, 0.55), o, 0.32), n, m.comba * k);
  const a = c(m.a, 1);
  const b = c(m.b, 0.75);
  const s = (p: P) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  return {d: `M${s(m.a)}Q${s(a)} ${s(t)}Q${s(b)} ${s(m.b)}`};
};

const Cabeza: React.FC<{p: Pose; pelo: P[]; gesto: {susto: number; esfuerzo: number; parpadeo: number}}> = ({p, pelo, gesto}) => {
  const de = (c: Mechon['capa']) => mechones.map((m, i) => ({m, i})).filter((x) => x.m.capa === c).map((x) => mecha(x.m, pelo[x.i]).d);
  const casco = contorno([
    h(474, 742), h(464, 722), h(468, 700), h(482, 680), h(506, 664), h(540, 657), h(574, 662), h(602, 678), h(620, 702), h(629, 730), h(626, 752), h(616, 763),
  ], [h(616, 763), h(604, 754), h(598, 736), h(599, 714)], [h(599, 714), h(580, 721), h(566, 733), h(560, 748), h(541, 750), h(526, 748), h(505, 752), h(474, 742)]);
  const {susto, esfuerzo, parpadeo} = gesto;
  const abre = (1 + 0.28 * susto - 0.16 * esfuerzo) * (1 - parpadeo);
  const ojo = (x: number, y: number) => h(x, 753 + (y - 753) * abre);
  const boca = susto > 0.3
    ? contorno([h(580, 787), h(589, 784), h(595, 789), h(592, 799), h(583, 799), h(580, 787)])
    : contorno([h(570, 787 + 2 * esfuerzo), h(580, 789), h(592, 797)], [h(592, 797), h(588, 798 + 5 * esfuerzo), h(578, 794 + 7 * esfuerzo), h(570, 787 + 2 * esfuerzo)]);
  return (
    <g id="cabeza" transform={`translate(${p.cabeza.x} ${p.cabeza.y}) rotate(${p.giroCabeza})`}>
      <g id="cabello-nuca">
        <Union g={1.5} formas={[...de('negro').map((d) => ({d, c: C.negro})), {c: C.negro, d: contorno([h(476, 736), h(540, 730), h(540, 770), h(514, 800), h(494, 792), h(484, 766), h(476, 736)])}]} />
      </g>
      <g id="cabello-lejano">
        <Union g={1.5} formas={[...de('lejos').map((d) => ({d, c: C.negro})), {c: C.negro, d: contorno([h(588, 730), h(622, 742), h(618, 768), h(606, 784), h(592, 776), h(588, 730)])}]} />
      </g>
      <path d={contorno([h(508, 748), h(560, 712), h(598, 712)], [h(598, 712), h(596, 738), h(593, 768), h(596, 777), h(604, 784)], [h(604, 784), h(598, 796), h(588, 811), h(580, 821), h(573, 823), h(562, 819), h(549, 813)], [h(549, 813), h(530, 812), h(514, 796), h(508, 748)])} fill={C.piel} />
      <Linea g={G} d={curva([h(604, 785), h(598, 796), h(588, 811), h(580, 821), h(573, 823), h(562, 819), h(549, 813), h(544, 818)])} />
      <g id="oreja">
        <path d={contorno([h(528, 746), h(512, 744), h(505, 752), h(507, 764), h(516, 772), h(528, 776)], [h(528, 776), h(534, 760), h(528, 746)])} fill={C.piel} />
        <Linea g={3.6} d={curva([h(505, 750), h(507, 764), h(516, 771), h(527, 775)])} />
        <Linea g={3} d={curva([h(520, 757), h(519, 751), h(515, 756), h(518, 762)])} />
      </g>
      <g id="cara">
        <path d={contorno([ojo(579, 735), ojo(577, 746), ojo(579, 760), ojo(581, 769)], [ojo(581, 769), ojo(585, 762), ojo(589, 753)], [ojo(589, 753), ojo(585, 743), ojo(579, 735)])} fill="#f4f1f3" />
        <ellipse cx={ojo(584.5, 754).x} cy={ojo(584.5, 754).y} rx={2.7 - susto * 0.6} ry={(6 - susto * 1.6) * Math.max(0.05, abre)} fill={C.negro} />
        <Linea g={4.2} d={curva([ojo(579, 734), ojo(585, 743), ojo(589.5, 753), ojo(586, 762), ojo(582, 769)])} />
        <Linea g={4.4} d={curva([h(574, 729 - 7 * susto + 2 * esfuerzo), h(584, 731 - 8 * susto + 6 * esfuerzo), h(593, 738 - 9 * susto + 5 * esfuerzo)])} />
        <path d={boca} fill={susto > 0.3 ? '#5a1a1c' : esfuerzo > 0.35 ? '#f4f1f3' : C.linea} stroke={C.linea} strokeWidth={3.2} strokeLinejoin="round" />
        {esfuerzo > 0.35 && <Linea g={2} d={curva([h(582, 791), h(580, 799)])} />}
      </g>
      <g id="cabello">
        <Union g={4} formas={[...de('pelo').map((d) => ({d, c: C.pelo})), ...de('fleco').map((d) => ({d, c: C.pelo})), {d: casco, c: C.pelo}]} />
        <Linea g={3} d={curva([h(562, 722), h(560, 734), h(561, 742)])} />
        <Linea g={3} d={curva([h(486, 742), h(496, 744), h(504, 737)])} />
        <Linea g={3} d={curva([h(610, 742), h(609, 754), h(612, 762)])} />
        <Linea g={2.6} c="#565445" d={curva([h(520, 676), h(536, 670), h(552, 671)])} />
        <Linea g={2.6} c="#565445" d={curva([h(560, 672), h(570, 675), h(577, 680)])} />
      </g>
    </g>
  );
};

export const Personaje: React.FC<{p: Pose; i: Inercia; gesto: {susto: number; esfuerzo: number; parpadeo: number}}> = ({p, i, gesto}) => {
  const t = i.tela;
  const T = (x: number, y: number, o?: P, w = 1) => mas(enTorso(p, x, y), o ?? v(0, 0), w);
  const {faldonA: fa, faldonM: fm, faldonD: fd} = t;
  const espalda = [T(-36, -10), T(-66, 6), T(-86, 40), T(-94, 110, fa, 0.06), T(-98, 200, fa, 0.22), T(-108, 290, fa, 0.6), T(-122, 376, fa)];
  const bajo = [T(-122, 376, fa), T(-70, 390, mez(fa, fm, 0.5)), T(-14, 384, fm), T(46, 382, mez(fm, fd, 0.5)), T(98, 366, fd)];
  const pecho = [T(98, 366, fd), T(90, 290, fd, 0.55), T(80, 200, fd, 0.2), T(74, 120), T(66, 56), T(44, 8)];
  const camisa = contorno(espalda, bajo, pecho, [T(44, 8), T(10, 10), T(-36, -10)]);
  const mc = manga(p.hombroC, p.codoC, t.mangaCA, t.mangaCD);
  const ml = manga(p.hombroL, p.codoL, t.mangaLA, t.mangaLD);
  const cc = mas(p.cuello, unidad(p.cuello, p.cadera), 14);
  const nuca = mas(p.cabeza, gira(v(-10, 0), p.giroCabeza));
  const est = (x: number, y: number) => T(x, y, fd, 0.04);
  return (
    <g id="personaje">
      <g id="brazo-lejano">
        <path d={ml.hueco} fill={C.dentro} stroke={C.linea} strokeWidth={G} />
        <Brazo n="lejano" hombro={p.hombroL} codo={p.codoL} mun={p.munL} puno={p.puno} c={C.pielL} />
        <Union id="manga-lejana" formas={[{d: ml.tela, c: C.camisaL}]} g={4} />
      </g>
      <Pierna n="lejana" cad={p.cadL} rod={p.rodL} tob={p.tobL} g={p.gL} ta={t.bajoLA} td={t.bajoLD} lejos />
      <Pierna n="cercana" cad={p.cadC} rod={p.rodC} tob={p.tobC} g={p.gC} ta={t.bajoCA} td={t.bajoCD} lejos={false} />
      <Union id="cuello" formas={[{c: C.piel, d: hueso(cc, nuca, 30, 27)}]} />
      <g id="torso">
        <path d={mc.tela} fill={C.linea} stroke={C.linea} strokeWidth={G} strokeLinejoin="round" />
        <Union formas={[{d: camisa, c: C.camisa}]} g={4} />
        <clipPath id="recorte-camisa"><path d={camisa} /></clipPath>
        <g clipPath="url(#recorte-camisa)">
          <path fill={C.rojo} d={contorno([est(2, 60), est(12, 52), est(40, 58), est(66, 62), est(84, 70), est(90, 126), est(70, 128), est(46, 122), est(32, 114), est(16, 112), est(6, 102), est(12, 92), est(2, 82), est(8, 72), est(2, 60)])} />
          <Linea g={4.5} c={C.camisa} d={curva([est(48, 64), est(50, 80), est(62, 84)])} />
          <Linea g={4} c={C.camisa} d={curva([est(52, 100), est(66, 104), est(80, 105)])} />
          <path fill={C.azul} fillRule="evenodd" d={contorno([est(8, 122), est(24, 118), est(38, 130), est(44, 150), est(38, 162), est(24, 158), est(14, 142), est(8, 122)]) + contorno([est(24, 138), est(30, 136), est(33, 144), est(27, 145), est(24, 138)])} />
          <path fill={C.azul} d={contorno([est(48, 130), est(62, 132), est(76, 134), est(74, 144), est(66, 146), est(74, 160), est(64, 166), est(54, 158), est(58, 146), est(48, 140), est(48, 130)])} />
        </g>
        <path fill={C.cuello} stroke={C.linea} strokeWidth={G} strokeLinejoin="round"
          d={contorno([T(-40, -8), T(-20, 10), T(16, 26), T(50, 24)], [T(50, 24), T(52, 10), T(42, 0)], [T(42, 0), T(10, 2), T(-14, -8), T(-30, -20)], [T(-30, -20), T(-38, -18), T(-40, -8)])} />
        <Linea d={curva([T(-52, 300, fa, 0.5), T(-8, 278, fa, 0.3), T(40, 298, fd, 0.4), T(62, 304, fd, 0.4)])} />
        <Linea g={3.4} d={curva([T(-78, 330, fa, 0.85), T(-70, 352, fa, 0.9), T(-74, 378, fa)])} />
        <Linea g={3.4} d={curva([T(66, 190, fd, 0.2), T(40, 214, fd, 0.1), T(22, 220)])} />
      </g>
      <Cabeza p={p} pelo={i.pelo} gesto={gesto} />
      <g id="brazo-cercano">
        <path d={mc.hueco} fill={C.dentro} stroke={C.linea} strokeWidth={G} />
        <Brazo n="cercano" hombro={p.hombroC} codo={p.codoC} mun={p.munC} puno={p.puno} c={C.piel} />
        <g id="manga-cercana">
          <path d={mc.tela} fill={C.camisa} />
          <Linea g={G} d={curva([...mc.detras.slice(1)]) + curva([mc.A, mc.M, mc.D], false) + curva(mc.delante.slice(0, 4), false)} />
          <Linea g={3.2} d={curva([mas(mc.detras[2], unidad(mc.A, mc.D), 34), mas(mc.detras[3], unidad(mc.A, mc.D), 30), mas(mc.A, unidad(mc.A, mc.D), 38)])} />
        </g>
      </g>
    </g>
  );
};

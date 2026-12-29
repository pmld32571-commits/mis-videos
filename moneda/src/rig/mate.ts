export type P = {x: number; y: number};
export const v = (x: number, y: number): P => ({x, y});
export const mas = (a: P, b: P, k = 1): P => ({x: a.x + b.x * k, y: a.y + b.y * k});
export const mez = (a: P, b: P, t: number): P => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
export const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
export const rad = (g: number) => (g * Math.PI) / 180;
export const gira = (p: P, g: number): P => {
  const c = Math.cos(rad(g));
  const s = Math.sin(rad(g));
  return {x: p.x * c - p.y * s, y: p.x * s + p.y * c};
};
/** Dirección de un hueso: 0° = hacia abajo, positivo = hacia delante (derecha). */
export const dir = (g: number): P => ({x: Math.sin(rad(g)), y: Math.cos(rad(g))});
export const unidad = (a: P, b: P): P => {
  const d = dist(a, b) || 1;
  return {x: (b.x - a.x) / d, y: (b.y - a.y) / d};
};
/** Lado delantero (derecha del personaje) de un hueso que apunta según u. */
export const frente = (u: P): P => ({x: u.y, y: -u.x});
export const acota = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const suaveS = (x: number) => {
  const t = acota(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** Poses clave [tiempo, valor] unidas con Hermite: aceleración y frenado continuos, sin rebasar la pose. m0 y m1 = velocidad de entrada y salida. */
export const claves = (t: number, k: [number, number][], m0 = 0, m1 = 0): number => {
  if (t <= k[0][0]) return k[0][1];
  const n = k.length - 1;
  if (t >= k[n][0]) return k[n][1];
  let i = 0;
  while (t > k[i + 1][0]) i++;
  const pend = (j: number) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const tang = (j: number) => {
    if (j === 0) return m0;
    if (j === n) return m1;
    const a = pend(j - 1);
    const b = pend(j);
    if (a * b <= 0) return 0;
    const h0 = k[j][0] - k[j - 1][0];
    const h1 = k[j + 1][0] - k[j][0];
    const w0 = 2 * h1 + h0;
    const w1 = h1 + 2 * h0;
    return (w0 + w1) / (w0 / a + w1 / b);
  };
  const h = k[i + 1][0] - k[i][0];
  const s = (t - k[i][0]) / h;
  const s2 = s * s;
  const s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * k[i][1] + (s3 - 2 * s2 + s) * h * tang(i) + (3 * s2 - 2 * s3) * k[i + 1][1] + (s3 - s2) * h * tang(i + 1);
};

/** Cinemática inversa de dos huesos. lado = 1 dobla hacia delante (rodilla), -1 hacia atrás (codo). */
export const ik = (a: P, b: P, l1: number, l2: number, lado: number): {medio: P; fin: P} => {
  const u = unidad(a, b);
  const d = acota(dist(a, b), Math.abs(l1 - l2) + 1, (l1 + l2) * 0.998);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const f = frente(u);
  return {medio: mas(mas(a, u, x), f, h * lado), fin: mas(a, u, d)};
};

const n = (x: number) => x.toFixed(1);
/** Curva suave (Catmull-Rom) por una lista de puntos. */
export const curva = (p: P[], empieza = true): string => {
  let s = empieza ? `M${n(p[0].x)} ${n(p[0].y)}` : `L${n(p[0].x)} ${n(p[0].y)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[i];
    const c = p[i + 1];
    const d = p[Math.min(p.length - 1, i + 2)];
    s += `C${n(b.x + (c.x - a.x) / 6)} ${n(b.y + (c.y - a.y) / 6)} ${n(c.x - (d.x - b.x) / 6)} ${n(c.y - (d.y - b.y) / 6)} ${n(c.x)} ${n(c.y)}`;
  }
  return s;
};
/** Contorno cerrado: tramos suaves unidos por esquinas. */
export const contorno = (...tr: P[][]) => tr.map((t, i) => curva(t, i === 0)).join('') + 'Z';

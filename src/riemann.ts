// Ejemplo del video: f(x) = x² + 1 en [0, 3], cuya área exacta es 12.
export const A = 0;
export const B = 3;
export const AREA_EXACTA = 12;
export const f = (x: number) => x * x + 1;

/** Alturas de n rectángulos, tomando el extremo izquierdo de cada subintervalo. */
export const alturas = (n: number) =>
  Array.from({length: n}, (_, i) => f(A + (i * (B - A)) / n));

export const suma = (hs: number[]) =>
  (hs.reduce((s, h) => s + h, 0) * (B - A)) / hs.length;

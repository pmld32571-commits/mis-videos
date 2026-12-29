# mis-videos

Videos educativos hechos con [Remotion](https://www.remotion.dev/).

## Suma de Riemann

Video vertical (1080×1920, 30 fps, 30 s, sin audio): [`out/suma-de-riemann.mp4`](out/suma-de-riemann.mp4)

Aproxima el área bajo `f(x) = x² + 1` en `[0, 3]` con rectángulos por la izquierda,
desde 3 (suma = 8) hasta 96 (suma ≈ 11,86), y llega al área exacta: 12.

## Uso

```bash
npm install
npm run studio   # vista previa
npm run render   # genera el MP4 en out/
```

- `src/SumaDeRiemann.tsx`: escenas, textos y animación.
- `src/riemann.ts`: función y cálculo de las sumas.

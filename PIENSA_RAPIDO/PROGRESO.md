# Progreso de PIENSA RÁPIDO

Estado: Episodio 01 completo y previsualizable.

- [x] Fase 1. Investigación y selección de skills — `docs/INVESTIGACION.md`
- [x] Fase 2. Diseño, guion y storyboard — `src/episodios/ep01/guion.json`, `episodios/ep01/Guion_tecnico.md`
- [x] Fase 3. Personajes 3D — `src/personajes/personaje.ts`, `rostro.ts`, `elenco.ts`
- [x] Fase 4. Articulaciones y movimientos — `src/personajes/esqueleto.ts`, `movimientos.ts`, `expresiones.ts`
- [x] Fase 5. Escenario — `src/escenarios/torre.ts`, `desierto.ts`
- [x] Fase 6. Cámaras — `src/camara/camara.ts`
- [x] Fase 7. Escenas — `src/episodios/ep01/escenas.ts`
- [x] Fase 8. Física, luz y efectos — `src/fisica`, `src/luz`, `src/efectos`
- [x] Fase 9. Narración, sonido y subtítulos — `tools/narracion.py`, `tools/sonido.py`, `scripts/mezcla.mjs`, `src/subtitulos`
- [x] Fase 10. Integración — `src/episodios/ep01/episodio.ts`, `src/export/Composicion.tsx`
- [x] Fase 11. Pruebas y correcciones
- [x] Fase 12. Entrega — `README.md`, `episodios/ep01/Piensa_Rapido_ep01.html`, archivos `.bat`

## Verificado

- Comprobación de tipos y compilación de Vite.
- Previsualización autónoma: reproducción, pausa, reinicio, saltos de ±2 s, barra de tiempo, volumen, subtítulos, pantalla completa, escenas y calidad, sin errores en consola. El audio avanza junto con la imagen.
- Previsualización servida con `npm run preview`.
- Fotogramas de Remotion en calidad baja y alta, y un tramo MP4 de 1080 × 1920 con audio.
- Reajuste de la línea de tiempo al cambiar la duración de una frase e importación de una grabación.
- Coincidencia entre el último y el primer fotograma.

## Pendiente y mejoras posibles

- Exportar el MP4 completo con `renderizar.bat`. Solo se exportó un tramo de prueba.
- Probar los archivos `.bat` en un equipo Windows.
- Sustituir la voz sintética por una narración grabada si se desea más expresividad.
- En el plano de la sombra única, la estructura deja de proyectar sombra para que la diferencia se lea con claridad.

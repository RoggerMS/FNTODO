# PIENSA RÁPIDO

[Repositorio de historias](https://github.com/RoggerMS/FNTODO) · [Episodio 01](episodios/ep01/) · [Elenco de la serie](src/personajes/)

Serie de animación 3D generada por código para YouTube Shorts, TikTok y Reels.
Incluye el motor reutilizable y el **Episodio 01 — ¿Sobrevivirías a 600 metros de altura?** (57,4 s, 1080 × 1920).

## Ver la animación al instante

Descarga el [HTML del episodio 01](episodios/ep01/Piensa_Rapido_ep01.html?raw=true) y ábrelo con Chrome o Edge. Contiene toda la animación y el audio en un solo archivo y no necesita instalación.

Controles: reproducir, pausar, reiniciar, avanzar y retroceder, barra de tiempo, volumen, subtítulos, pantalla completa, selección de escenas y calidad. Si la reproducción va lenta, elige **Calidad baja**.

## Ejecutar el proyecto en Windows

1. Extrae el ZIP en una carpeta cualquiera.
2. Instala [Node.js](https://nodejs.org) 22 LTS.
3. Ejecuta `instalar.bat`.
4. Ejecuta `iniciar.bat` para abrir la vista previa editable.
5. Ejecuta `renderizar.bat` para exportar el MP4 en `out\ep01.mp4`.

Para comprobar solo el rescate, abre una consola en esta carpeta y ejecuta `renderizar.bat --desde 12.5 --hasta 19.5 --salida out/accidente.mp4`. Así conservas el MP4 completo.

La vista editable y la exportación leen las escenas de `src/episodios/ep01/escenas.ts`. Después de editar, ejecuta `npm run html` para actualizar también la copia autónoma `episodios/ep01/Piensa_Rapido_ep01.html`.

Python y FFmpeg solo son necesarios si quieres regenerar la voz, importar grabaciones propias o rehacer los sonidos.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run preview` | Abre la previsualización interactiva y recarga al editar el código |
| `npm run html` | Regenera `episodios/ep01/Piensa_Rapido_ep01.html` |
| `npm run render` | Exporta el MP4 en calidad alta a 30 FPS |
| `npm run render -- --fps 60` | Exporta a 60 FPS |
| `npm run render -- --calidad media --desde 10 --hasta 15` | Exporta solo un tramo |
| `npm run stills -- 0 12.5 40` | Exporta fotogramas sueltos en `out/stills` |
| `npm run narracion` | Regenera la voz con Edge-TTS |
| `npm run importar-voz` | Sustituye la voz por tus grabaciones |
| `npm run sonido` | Regenera los efectos y la música |
| `npm run mezcla` | Rehace la mezcla final de audio |
| `npm run guion` | Regenera el guion técnico con los tiempos actuales |
| `npm run build` | Compila la vista previa en `dist` |
| `npm run zip` | Crea `out/PIENSA_RAPIDO.zip` |

Si la exportación falla por WebGL, prueba `--gl swangle` o `--gl angle`, o indica un navegador con `--navegador "C:\ruta\chrome.exe"`. `--hilos 1` reduce el consumo de memoria.

## Sustituir la narración

Guarda en `grabaciones/` un archivo por frase con su identificador (`s1a.wav`, `s1b.mp3`, `s5b.m4a`…; la lista está en `src/episodios/ep01/guion.json`) y ejecuta `npm run importar-voz`.
Las frases que no grabes conservan la voz anterior. Cada escena se estira o se comprime entre frases para ajustarse a la nueva duración, y la animación, los subtítulos y los efectos siguen ese ajuste. En grabaciones importadas, los tiempos de cada palabra se estiman a partir de su longitud. Revisa que el total siga por debajo de 59 segundos.

## Organización

| Carpeta | Contenido |
| --- | --- |
| [episodios/ep01](episodios/ep01/) | HTML autónomo y guion técnico del episodio 01 |
| [public/ep01](public/ep01/) | Voces y mezcla del episodio 01 |
| `src/motor` | Mundo 3D, lienzo de Remotion, línea de tiempo, geometría, texturas y utilidades |
| [src/personajes](src/personajes/) | Esqueleto e IK, personaje, rostro, expresiones, movimientos y elenco |
| `src/escenarios` | Torre y desierto |
| `src/objetos` | Teléfono, botella, cámara de acción, pañuelo y pulsera |
| `src/camara` | Planos, travelling, órbita, dolly zoom y sacudidas |
| `src/luz` | Ambientes de luz y cielo |
| `src/fisica` | Caídas balísticas, viento y cables precalculados |
| `src/efectos` | Posprocesado y partículas |
| `src/subtitulos` | Fragmentación y estilo de subtítulos |
| `src/sonido` | Planificación de la mezcla |
| `src/ui` | Rótulos y previsualización |
| `src/export` | Composición de Remotion |
| `src/episodios` | Configuración de cada episodio |
| `scripts`, `tools` | Exportación, mezcla, narración y empaquetado |

## Crear otro episodio

1. Copia `src/episodios/ep01` a `src/episodios/ep02`.
2. Escribe el nuevo texto en `guion.json` y define escenas y frases en `config.ts`.
3. Crea el escenario en `src/escenarios` y móntalo en `mundo.ts`.
4. Coreografía las escenas en `escenas.ts` usando los mismos personajes, movimientos, cámaras, luces y efectos.
5. Ajusta `tiempo.ts` para que la mezcla apunte a `ep02`, y actualiza `sonido.ts`, `capa.tsx` y `guion-tecnico.json`.
6. Registra el episodio en `src/episodios/indice.ts`.
7. Genera su audio con `python tools/narracion.py --ep ep02` y `node scripts/mezcla.mjs ep02`, y copia las duraciones de `voz.json` a `REF_VOZ`.
8. Abre la vista previa con `?ep=ep02` y exporta con `npm run render -- --ep ep02`.
9. Ejecuta `npm run html -- ep02` y `npm run guion -- ep02` para generar los dos archivos de `episodios/ep02/`. Cada HTML incluye solo el audio de su episodio.

## Documentación

- [Guion técnico del episodio 01](episodios/ep01/Guion_tecnico.md)
- [Investigación y herramientas](docs/INVESTIGACION.md)
- [Progreso](PROGRESO.md)

## Licencias

- Personajes, escenarios, texturas, efectos y música se generan por código en este proyecto.
- Fuente Anton: SIL Open Font License 1.1 (`recursos/fuentes/OFL.txt`).
- Remotion es gratuito para personas y empresas de hasta 3 empleados; organizaciones mayores necesitan su licencia.
- GSAP se usa bajo su licencia estándar gratuita.
- Las voces provienen del servicio Edge-TTS de Microsoft. Para publicar con monetización, conviene confirmar las condiciones de uso de esas voces o sustituirlas por una narración propia.

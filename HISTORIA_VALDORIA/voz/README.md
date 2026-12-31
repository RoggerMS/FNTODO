# Voces de Valdoria

Sistema compartido para los capítulos. Sustituye la síntesis local del navegador por tomas neurales en español, iguales en cualquier equipo.

## Qué produce

- Un MP3 por intervención, recortado, normalizado y, si hace falta, acelerado hasta un 32 % para caber en su hueco.
- Un `voces.json` con duración real, personaje y si la reproducción debe esperar al final de la toma.
- El HTML del capítulo empaqueta esas tomas. La película sigue abriéndose sin conexión.

Los pensamientos usan el timbre del viajero, más bajo. El cristal repite su voz con eco. La silla usa la voz de Lira, más grave y lenta.

## Capítulo nuevo

1. Exporta las intervenciones a JSON: `[inicio, fin, texto, personaje]`.
2. Genera las tomas:

```bash
python3 HISTORIA_VALDORIA/voz/generar.py --lines lineas.json --out capitulo/FN/assets/voces
```

3. Copia el reproductor `speech.js` del capítulo 1. Lee el catálogo empaquetado, reproduce la toma en el reloj del montaje y abre la boca según la amplitud real del audio.
4. Compila el HTML. `build.py` incrusta los MP3; no hace falta red al mirar la película.

Para el capítulo 1, desde `FN/`:

```bash
python3 scripts/voces.py
python3 scripts/build.py
```

`cast.json` asigna una voz neural a cada personaje. Si un capítulo añade un papel, regístralo ahí o en el alias correspondiente.

Los capítulos 2 y 3 todavía no tienen montaje. Cuando existan sus pistas de diálogo, este mismo generador deja las voces listas.

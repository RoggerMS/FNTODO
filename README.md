# FNTODO · Historias y animación

Cada historia tiene su propio reparto, su guion y sus recursos. Entra en el proyecto que quieras modificar.

| Proyecto | Ver o leer | Dónde editar |
|---|---|---|
| [Valdoria](HISTORIA_VALDORIA/) · Fantasía 3D con personajes redondeados | [Descargar capítulo 1, escenas 01–30](HISTORIA_VALDORIA/capitulos/01_El_enemigo/Valdoria_Capitulo_01.html?raw=true) · [Guion de los tres capítulos](HISTORIA_VALDORIA/produccion/README.md) | [Fuentes del montaje](HISTORIA_VALDORIA/capitulos/01_El_enemigo/FN/) · [Personajes](HISTORIA_VALDORIA/personajes/) |
| [Campo de Gravedad](CAMPO_DE_GRAVEDAD/) · Thriller de la Torre Cénit | [Guion en revisión](CAMPO_DE_GRAVEDAD/GUION.md) | [Leo, Irene y el resto del reparto](CAMPO_DE_GRAVEDAD/GUION.md#personajes) · [Escenario](CAMPO_DE_GRAVEDAD/GUION.md#escenario) |
| [Piensa Rápido](PIENSA_RAPIDO/) · Serie de cortos verticales | [Descargar episodio 01](PIENSA_RAPIDO/episodios/ep01/Piensa_Rapido_ep01.html?raw=true) · [Guion técnico](PIENSA_RAPIDO/episodios/ep01/Guion_tecnico.md) | [Fuentes del episodio](PIENSA_RAPIDO/src/episodios/ep01/) · [Personajes de la serie](PIENSA_RAPIDO/src/personajes/) |

Descarga el HTML y ábrelo en Chrome o Edge con aceleración gráfica. Las dos animaciones funcionan sin conexión. Las voces de Valdoria dependen de las voces locales en español.

## Al preparar otra entrega

- **Valdoria.** Coloca el HTML y los guiones de cada capítulo en su carpeta de [capítulos](HISTORIA_VALDORIA/capitulos/). Las pautas compartidas están en [Continuidad](HISTORIA_VALDORIA/produccion/Continuidad.md).
- **Campo de Gravedad.** Mantén en su carpeta todo el material de la Torre Cénit, incluidos los futuros modelos de proporciones humanas.
- **Piensa Rápido.** Usa el mismo identificador en `src/episodios/`, `public/` y `episodios/`. Sigue los [pasos para crear otro episodio](PIENSA_RAPIDO/README.md#crear-otro-episodio).

Modifica los originales de cada historia. Los generadores sustituyen los HTML, los ZIP y los guiones automáticos al compilar.

## Comprobar la organización

Después de añadir los archivos a Git, ejecuta `python3 scripts/verificar_estructura.py` desde la raíz. El [verificador](scripts/verificar_estructura.py) comprueba los enlaces locales de los documentos y el orden de las escenas en los guiones que llevan un intervalo en el nombre.

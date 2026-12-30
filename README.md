# TourCumbal

Cumbal, Nariño, en 3D y en el navegador. Camina el pueblo, navega la laguna, sube al volcán y báñate en los termales.

**[Entrar a TourCumbal](https://jorgealpala.github.io/tourcumbal/)**

![Templo San Pedro Apóstol y parque principal](portada.jpg)

## Qué se puede visitar

| Sitio | Reto |
| --- | --- |
| Templo San Pedro Apóstol | Entrar y acercarse al altar |
| Parque principal | Pedir una aguapanela |
| Cabildo del Gran Cumbal | Saludar a la autoridad |
| Alcaldía Municipal | Entrar al patio |
| Piedra de Bolívar | Leer la placa |
| IPS Indígena | Entrar hasta el porche |
| Hospital Cumbal | Rodear la manzana hasta urgencias |
| Polideportivo | Pararse en el círculo central de la cancha |
| I. E. Divino Niño Jesús | Llegar hasta la entrada |
| Colegio José Antonio Llorente | Llegar hasta la entrada |
| Piedra de los Machines | Observar el Sol de los Pastos |
| Laguna de Cumbal | Navegar en lancha |
| Volcán Cumbal | Acercarse a las fumarolas |
| Páramo de frailejones | Tomar una foto |
| Termales de Chiles | Bañarse en la piscina |
| Volcán Chiles | Llegar a la cruz de la cumbre |

Se recorre a pie, en campero, en chiva, en lancha o volando como cóndor. Hay ciclo de día y noche, niebla y lluvia.

## Controles

| Acción | Tecla |
| --- | --- |
| Moverse o conducir | W A S D |
| Correr | Mayús |
| Saltar, frenar o subir en vuelo | Espacio |
| Hablar, usar, subir o bajar | E |
| Volar como cóndor | V |
| Bajar en vuelo | Ctrl o Q |
| Mapa y viajes | G |
| Pasaporte | Tab |
| Cámara | C (la rueda la acerca o aleja) |
| Foto | P |
| Pausa, hora, clima y gráficos | Esc |

La guía completa para jugar está en [como-jugar.html](como-jugar.html).

En el celular aparecen los controles en pantalla. `?lugar=laguna` abre directo en un sitio.

## Correrlo en el computador

No hay nada que compilar:

```bash
python -m http.server 8123
```

Abre http://localhost:8123 en un navegador con WebGL 2.

Pruebas (Node 20 o superior): `node --test pruebas/*.test.mjs`

## Cómo está hecho

| Carpeta | Contenido |
| --- | --- |
| `js/` | El juego: módulos nativos sobre Three.js r178 |
| `datos/` | Relieve, vías y texturas del suelo, generados |
| `herramientas/` | `generar_datos.py` y sus fuentes. Necesita Python con NumPy y Pillow |
| `pruebas/` | Pruebas automáticas |
| `docs/` | [Análisis de bogo.town](docs/ANALISIS_BOGOTOWN.md), el proyecto que inspiró este |

| Tema | Archivo |
| --- | --- |
| Arranque, bucle y retos | `juego.js` |
| Relieve, vías, agua y choques | `mundo.js` |
| Terreno por niveles de detalle | `terreno.js` |
| Casas | `casas.js` (reparto) y `pueblo.js` (mallas) |
| Sitios turísticos | `lugares.js` (fichas), `sitios.js` (los reúne) y un módulo por sitio: `parque.js`, `templo.js`, `alcaldia.js`, `cabildo.js`, `piedra.js`, `ips.js`, `hospital.js`, `polideportivo.js`, `divino.js`, `llorente.js`, `machines.js`, `laguna.js`, `termales.js` y `montanas.js` |
| Movimiento y cámara | `jugador.js` |
| Cielo, clima y vapor | `cielo.js` |

Coordenadas en metros con origen en el parque principal: x crece al este y z al sur. El mundo mide 24 × 24 km a escala 1:1.

## Qué es real y qué es recreación

- **Real:** el relieve, las vías y sus nombres, el contorno de la laguna, y la ubicación y huella del templo, el parque, la alcaldía, el cabildo, el hospital y el polideportivo.
- **Modelado con referencias:** cada sitio turístico se ubicó con OpenStreetMap e imagen aérea y se modeló a mano mirando fotografías públicas. Las alturas y los detalles son estimaciones a ojo, no un levantamiento.
- **Corregido frente a OpenStreetMap:** la orilla y la vía del embarcadero de la laguna, y la ubicación de los termales de Chiles y de la Piedra de los Machines.
- **De otra fecha:** la Piedra de Bolívar se muestra como en 2014, con el busto que fue derribado en mayo de 2021; no hay imágenes recientes que confirmen cómo está hoy. El patio de la alcaldía se representa como en 2018, lo último documentado. La IPS Indígena combina vistas de 2014, 2018 y 2024. El hospital, el polideportivo, la alcaldía y los dos colegios siguen vistas de abril de 2024; la Carrera 9 del Divino Niño Jesús combina 2014 y 2024, y los patios de los colegios solo se vieron en imagen aérea.
- **Inventado:** las casas del resto del pueblo, los puestos de comida y las personas.
- **Aproximado:** el relieve satelital suaviza las cimas, por eso marcan entre 20 y 45 metros menos que su altitud oficial.

No es una guía de montaña. Los volcanes Cumbal y Chiles son activos: antes de subir consulta al [Servicio Geológico Colombiano](https://www.sgc.gov.co) y ve con guía local.

## Fuentes y licencias

El código es [MIT](LICENSE). Los datos y librerías conservan su licencia:

| Fuente | Uso | Licencia |
| --- | --- | --- |
| © [Colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) | Vías, laguna, ríos, lugares y edificios con nombre. `datos/mundo.json` y `herramientas/fuente/osm_*.json` | ODbL 1.0 |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (SRTM, NASA y USGS) | Relieve | [Atribuciones](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| [Three.js](https://threejs.org) | Motor 3D | MIT |
| [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) | Tipografía | OFL 1.1 |

De la imagen aérea (Esri World Imagery) se midieron la orilla y el acceso de la laguna y la posición de algunos sitios. La Piedra de los Machines, la Piedra de Bolívar y la IPS Indígena se ubicaron con Google Street View y Google Maps, y con vistas de calle se midieron también las fachadas de la alcaldía, el hospital, el polideportivo y los dos colegios. Las fotografías sirvieron de referencia. No hay copias de esas imágenes en este repositorio.

Datos históricos y culturales: [Cumbal](https://es.wikipedia.org/wiki/Cumbal_(Nari%C3%B1o)) y [Laguna de Cumbal](https://es.wikipedia.org/wiki/Laguna_de_Cumbal) en Wikipedia, y el [proyecto Piedra de los Machines](http://www.rupestreweb.info/machines.html) en Rupestreweb.

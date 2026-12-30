# Análisis de bogo.town

Revisado el 30 de diciembre de 2026 (versión V8.0.103) en el sitio en vivo y en su repositorio público, [juliannunezbarrero/bogotown](https://github.com/juliannunezbarrero/bogotown) (código MIT).

## Infraestructura

Todo corre en Cloudflare, repartido en tres servicios independientes:

| Servicio | Dominio | Qué hace |
| --- | --- | --- |
| `bogotown` | bogo.town | Sirve la carpeta `dist/` como archivos estáticos. Cada merge a `main` se publica solo; no hay compilación. |
| `bogotown-salas` | salas.bogo.town | Multijugador por WebSocket. Cada sala es un Durable Object de hasta 50 jugadores. |
| `bogotown-datos` | datos.bogo.town | Recibe métricas de uso y las guarda en una base D1, con límite de 60 envíos por minuto. |

El juego funciona sin los dos últimos: si se caen, se pierde el modo en línea, no el recorrido.

**Salas.** No reenvían cada posición a cada jugador, que con 50 personas serían unos 24.500 mensajes por segundo. Agrupan los movimientos y mandan un paquete cada 95 ms como máximo. No guardan nada en disco y frenan a quien envía demasiado.

**Métricas.** Guardan una fila por partida, sin dirección IP ni agente de usuario completo.

## El juego

- **Motor:** Three.js r178 y JavaScript a mano, sin framework ni empaquetador.
- **Módulos:** cientos de archivos `.js` nativos. Un `importmap` agrega a cada uno la huella de su contenido (`?m=…`), así el navegador sólo vuelve a bajar lo que cambió.
- **Mundo:** celdas de 256 m que se cargan según la posición, con tres niveles de detalle.
- **Rendimiento:** `planificador.js` mide el refresco de la pantalla y reparte el trabajo pendiente en lo que sobra de cada cuadro. `nivelGrafico.js` concentra todas las distancias de dibujo.
- **Datos:** OpenStreetMap, Catastro, IDECA, TransMilenio, Jardín Botánico y SRTM, procesados con scripts de Python y Node en `source/`.
- **Pruebas:** batería en Node y control de velocidad en GitHub Actions para cada pull request.

| Medida | Valor |
| --- | --- |
| Área modelada | unos 371 km² |
| Archivos del repositorio | unos 32.000 |
| Datos de ciudad (`dist/ciudad`) | 195 MB |
| Edificios (`dist/edificios`) | 118 MB |
| Primera carga medida | 250 peticiones, 4,6 MB |

## Qué tomó TourCumbal y qué cambió

| Tema | Bogotown | TourCumbal |
| --- | --- | --- |
| Publicación | Cloudflare | GitHub Pages |
| Compilación | Ninguna | Ninguna |
| Mundo | Celdas descargadas por partes | Un solo archivo de relieve (1 MB) y uno de vías (0,4 MB): el casco, la laguna y los dos volcanes caben en un solo mapa |
| Terreno | Celdas con tres niveles | Árbol de cuadros con diez niveles, porque aquí manda la montaña |
| Edificios | Catastro real | Casas recreadas sobre calles reales: OSM sólo tiene unas decenas de edificios en Cumbal |
| Juego | Mundo abierto con misiones, armas y policía | Recorrido turístico con pasaporte y retos, sin violencia |
| En línea y métricas | Sí | No: GitHub Pages sólo sirve archivos. Se pueden sumar después como servicio aparte |

No se copió código, modelos ni texturas de Bogotown.

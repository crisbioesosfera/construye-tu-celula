# CellUp: construye tu célula

Juego web para 1º ESO: montar una célula poniendo y quitando orgánulos. Especificación completa en
[especificaciones.md](especificaciones.md). **Estado: fases 1 y 2 (célula animal, vegetal y bacteria).**

## Comandos

```bash
npm run dev        # abrir el juego en local (http://localhost:5173)
npm test           # pruebas del motor con los datos reales
npm run comprobar  # revisar tipos de TypeScript
npm run build      # versión para publicar, en dist/ (página estática)
```

## Dónde está cada cosa

| Carpeta | Qué hay |
| --- | --- |
| `public/data/organelos.json` | Todos los orgánulos: textos, requisitos, barras, efectos, posiciones |
| `public/data/celulas.json` | Tipos de célula: nombre, intro, forma rígida (la da la pared) y qué la mantiene hinchada |
| `public/data/errores.json` | Mensaje de rechazo de cada orgánulo en cada célula equivocada |
| `public/data/juego.json` | Barras, umbrales del indicador, textos generales del juego |
| `public/data/misiones.json` | Banco de misiones (entorno, objetivo, pistas, lo que se aprende), puntuación y qué puede faltar en la célula averiada |
| `public/data/vistas.json` | Vistas ciudad y fábrica: qué es cada orgánulo en cada una (nombre, dibujo, color, texto) y ajustes del minijuego de parejas |
| `src/motor/` | Las reglas (sin biología, solo leen los datos) y sus pruebas |
| `src/componentes/` | La célula en SVG, la bandeja, las barras y los dibujos |
| `src/hooks/` | Arrastrar/tocar y el reloj de animación |
| `src/estilo/tema.css` | Colores, letra y tamaños |

## Cómo se amplía el contenido

Para cambiar un texto, un requisito o cuánto sube una barra se edita el JSON. No hace falta tocar el código.
Si el JSON tiene un error, el juego lo explica en pantalla al abrirse. `npm test` también lo detecta.

Campos de cada orgánulo que no aparecían en el ejemplo de la especificación:

- `articulo`: para construir frases como «Primero necesitas **el** citoplasma».
- `explicacion`: texto de la ficha del botón «i» (2-4 frases). El botón se activa o desactiva con
  `botonInfo` en `juego.json`; si está activado, todos los orgánulos necesitan explicación.
- `alPoner` / `alPonerOtra`: mensaje al poner la primera unidad o una más.
- `porQueAntes`: razón que se añade cuando este orgánulo es el requisito que falta.
- `funcionaCon` + `siFalta`: el orgánulo necesita otro para seguir funcionando y se para unos segundos
  después de quitarlo (así funciona el «sin núcleo todo se va parando»).
  Las unidades paradas parpadean en gris y, pasados `paradas.segundosHastaDeshacerse` (en `juego.json`),
  se deshacen y desaparecen. En la célula averiada no, porque lo parado es la pista.
- `capa` (`exterior`, `contorno`, `fondo` o `pieza`), `dibujo`, `color`, `tamano`, `posiciones`: cómo y dónde se dibuja.
- `particulas` (`nutrientes`, `proteinas`, `transporte`, `envio`, `energia` o `glucosa`): animación que produce
  cuando está activo. `transporte` (retículo) lleva las proteínas a `rutaHacia` y, si ese orgánulo no
  está, se quedan atascadas y se amontonan en filas a lo largo de la pieza (en la fábrica, sobre la cinta: cuanto más larga, más caben); `envio` (Golgi) manda vesículas a la membrana.
- `puertas` (`cuantas`, `dibujo`, `nombre`, `color`): puertas fijas en el borde, los transportadores de
  membrana. Si las hay, los nutrientes solo entran por ellas y las moléculas pequeñas (oxígeno, dióxido
  de carbono) cruzan por cualquier sitio. En `vistas.json` cada vista dice cómo son (aduanas, barreras).
- `alMaximo`: mensaje si se intenta poner una más cuando ya está el máximo y la célula va bien
  («No hace falta añadir más lisosomas…»). Si lo que sube aún está bajo, el juego dice que pruebe
  con otro orgánulo. `nombrePlural` sirve para esos mensajes cuando el nombre va en singular.
  En `vistas.json` cada equivalente puede tener también su `alMaximo` y su `nombrePlural`.
- `rutaHacia`: adónde viajan sus proteínas (los ribosomas → retículo; el retículo → Golgi).
- `alQuitar.efecto: "celulaRota"`: la célula se rompe y la partida vuelve a empezar.
- `alQuitar.mensajeSi`: mensaje especial si al quitarlo hay cierto orgánulo puesto (la «trampa»
  de quitar mitocondrias porque ya hay cloroplastos).
- `alQuitar.reserva`: segundos que tarda en gastarse lo que aportaba cada unidad quitada.
- `funcionaCon: [{ "unoDe": ["nucleo", "adnLibre"], "aguante": 4 }]`: necesita alguno de esos.
- `porCelula`: cambios para una célula concreta (barras, máximo, tamaño, posiciones, mensajes).
  Por ejemplo, en la vegetal hay 3 mitocondrias como máximo porque la vacuola ocupa mucho sitio.
- `porNivel`: cambios a partir de un nivel, por célula: `"porNivel": {"2": {"animal": {"barras": {...}}}}`.
  En el nivel 2 cada ribosoma suma menos Producción, para que haga falta el retículo y el Golgi.

Las barras que se ven dependen de la célula: solo salen las que algún orgánulo de esa célula
puede subir (por eso «Limpieza» sale en la vegetal y en la animal no, hasta el nivel 2).

El efecto «sin mitocondrias todo va lento y apagado» no es un caso especial. La velocidad y el color de
la célula siguen la barra indicada en `juego.json` → `ritmo` (ahora, Energía).

Para añadir un orgánulo con un **dibujo nuevo**, el dibujo se crea en `src/componentes/dibujos/index.tsx`
y su nombre se añade a `dibujos/nombres.ts`.

## Misiones y célula averiada

Cada misión de `misiones.json` dice con qué célula se juega (`celula`), cómo empieza
(`inicio.base`: `vacia` o `modelo`, con `cambios` como `{ "mitocondrias": 1 }` o un
intruso como `{ "pared": 1 }`), lo que aporta el entorno a las barras (`aportes`) y un
`objetivo` con condiciones de este catálogo:

| Condición | Se cumple si… |
| --- | --- |
| `tiene` | el orgánulo está y funciona (`minimo` unidades, 1 si no se dice) |
| `noTiene` | el orgánulo no está puesto |
| `barraMinima` | la barra llega al `valor` |
| `estadoMinimo` | el indicador está al menos en `debil` o en `bien` |

Cada condición lleva su `siFalla`, que es lo que se lee al pulsar «Comprobar» sin
cumplirla. Las pistas son tres: `vaga`, `ciudad` y `ilumina` (el orgánulo que brilla en
la bandeja). `npm test` comprueba que cada misión empieza sin cumplir y que tiene
solución: al añadir una misión, añade su solución en `src/motor/misiones.test.ts`.

En `averiada`, `candidatos` son los orgánulos que pueden faltar y `dosDesdeRacha` la
racha a partir de la cual a veces faltan dos.

## Vistas ciudad y fábrica

En `vistas.json`, `vistas` es la lista de vistas (la primera es la célula de verdad) y
`equivalencias[orgánulo][vista]` dice cómo se llama y se dibuja cada orgánulo en esa vista.
El borde (membrana, pared) usa `linea` (`almenas`, `postes`, `ladrillos`…) y el relleno
(citoplasma) usa `patron` (`calles`, `baldosas`). Con `porCelula` se cambia algo en un tipo
de célula (la bacteria es un «Pueblo» y un «Taller»).

Para añadir una vista nueva: un dibujo por orgánulo en `src/componentes/dibujos/`, sus
medidas en `nombres.ts` y sus equivalencias en `vistas.json`. `npm test` comprueba que
los dibujos nuevos caben en la célula sin solaparse (se dibujan sin girar).

En el modo libre, con la ciudad o la fábrica completa y «viva y en forma», aparece el
botón para revelar que en realidad es una célula.

## Consejos de «Añade más…»

En el modo libre, si una barra está baja y se arregla poniendo más de un orgánulo que ya está en
la célula, sale un aviso («La célula aún no está en forma: todavía hay bastante basura. Añade más
lisosomas»). Lo que se dice de cada barra está en `juego.json` → `barras[].siBaja`. Nunca nombra
un orgánulo que no se haya puesto (eso sería dar la respuesta), y espera unos segundos tras cada
cambio para no tapar el mensaje anterior. En la bandeja no hay contadores: solo ✓ si ya hay alguno.

## Niveles

Con `"nivelesAbiertos": true` en `juego.json` (como está ahora) todos los niveles se eligen desde
el principio en «Nivel de orgánulos», sin candado ni tarjeta de desbloqueo. Con `false`, el nivel 2
se desbloquea al completar la célula del nivel 1, como se explica abajo.


Cada orgánulo dice en qué `nivel` aparece en la bandeja. El nivel 2 se desbloquea en el modo
libre al completar la célula animal o la vegetal del nivel 1 y dejarla «viva y en forma».
Además, mientras la célula del nivel esté completa y «viva y en forma», aparece un panel
«Pasar al nivel 2»: se sube con la misma célula y los orgánulos nuevos salen marcados como «Nuevo»
en la bandeja hasta que se ponen. El nivel también se elige en la pantalla «¿A qué quieres jugar?». Para clase, abrir el juego con
`?nivel=2` al final de la dirección lo abre ya en el nivel 2.

En las misiones y la célula averiada salen también las cosas del nivel elegido.
Las manchas de residuos siguen la barra indicada en `juego.json` → `suciedad` (Limpieza):
aparecen poco a poco cuando baja de «débil» y se van cuando sube.

## Copia en GitHub Pages

Además de Cloudflare, cada cambio subido a `main` se publica en GitHub Pages
(`.github/workflows/github-pages.yml`): https://crisbioesosfera.github.io/construye-tu-celula/
Sirve de reserva cuando Cloudflare está bloqueado en España (bloqueos de LaLiga en días de partido).
Para que funcione, en GitHub: Settings → Pages → Source: «GitHub Actions»
(con el repositorio público, o con una cuenta de pago si es privado).

## Avisos con sonido

Los mensajes de aviso (algo va mal) y de peligro (algo se deshace, la célula se rompe, una barra
casi vacía) llevan ⚠️ y suenan: dos pitidos suaves o tres que bajan. Los pitidos se generan en el
navegador (`src/hooks/sonidos.ts`), sin archivos. El botón 🔊/🔇 junto a «Empezar de nuevo» los
quita, y se recuerda.

## Tramos entre piezas (vías, cinta)

En `vistas.json`, una equivalencia puede llevar `"conexion": "vias"` o `"cinta"`: en esa vista se dibuja
un tramo desde cada unidad hasta la más cercana de su `rutaHacia` (las vías del retículo llegan al
centro de reparto; la cinta, a la zona de empaquetado), y lo que viaja va en fila por él.
En la vista célula no hay tramo: allí viajan las vesículas. Los tramos están en `dibujos/conexiones.tsx`.

## Elegir la célula

En el modo libre, después de elegir el modo sale «¿Con qué célula quieres jugar?». Dentro del juego
solo quedan el nivel de orgánulos y la vista; para cambiar de célula, «Cambiar de juego».

## Retículo alrededor del núcleo

En la vista célula, un orgánulo con `"envuelve": {"organulo": "nucleo", "dibujo": "reticuloNucleo"}` se
dibuja alrededor de ese orgánulo (si está puesto), con la abertura girada hacia su `rutaHacia` (el Golgi
más cercano): las proteínas dan la vuelta por los sacos y salen por ahí. En ciudad y fábrica sigue en su
propio sitio (`posiciones`). Las medidas del anillo están en `dibujos/nombres.ts` → `ANILLO`, y la prueba
de posiciones lo trata como un círculo alrededor del núcleo.
- El retículo liso también «envuelve» el núcleo (dibujo `reticuloLisoAnillo`): son tubos sin
  ribosomas por fuera del rugoso, en el lado contrario a su abertura (`orientarHacia: "golgi"`).
  Su arco está en `ANILLO_LISO` (nombres.ts) y la prueba de posiciones lo comprueba como una fila
  de círculos. En la ciudad y la fábrica sigue en su sitio de siempre.

## Nivel 3 (orgánulos expertos)
- Retículo liso, peroxisomas, centrosoma (solo animal), citoesqueleto y flagelo (animal y bacteria).
  Barra nueva «Desintoxicación» (retículo liso + peroxisomas). En el nivel 3 la integridad se
  reparte entre membrana, pared y citoesqueleto (`porNivel` de membrana y pared).
- `juego.escalaPiezas` (`{"3": 0.86}`): a partir de ese nivel las piezas se dibujan más pequeñas
  para que quepan las nuevas; las de antes conservan su sitio. `posiciones.test.ts` comprueba cada nivel.
- Capa `fondo` con `patron` propio (`fibras`; en ciudad/fábrica `vigas`): los patrones de
  `SOLO_TRAZO` se dibujan encima del citoplasma sin taparlo.
- Capa nueva `apendice` (el flagelo): sale del borde en el ángulo `angulo` (grados), por fuera de
  la pared si la hay. Su dibujo va tumbado, enganchado por la izquierda.

## Construcción guiada
- `public/data/guiada.json`: para cada célula, la lista de `pasos` (`nivel`, `organulo`, `cuantos`,
  `pide`, `bien`) y el mensaje `final`. El motor (`src/motor/guiada.ts`) solo sigue la lista.
- Solo se puede poner lo que pide el paso (brilla en la bandeja); no se quitan piezas; al cambiar
  de `nivel` entre pasos, la célula sube de nivel con lo que tiene. Se puede cambiar de vista: en
  ciudad o fábrica, el panel muestra la equivalencia («Mitocondrias = Centrales eléctricas").
- Se guarda por qué paso va cada célula (`progreso.guiada`) y al volver se retoma ahí.
- `guiada.test.ts` comprueba que cada guía se puede completar y que cada nivel acaba con la célula «bien».

## Destello de energía
- Cuando sube la barra de ritmo (`juego.ritmo.barra`, la energía), los orgánulos que suman a esa
  barra (las mitocondrias) emiten un halo de luz amarilla y toda la célula se ilumina un momento
  (`.celula.destello`); mientras funcionan, se quedan «encendidas» con un resplandor que late (`.encendido`). El halo de luz (`.halo-energia`, `.onda-energia`) va
  dibujado fuera del filtro de color para que brille aunque la célula siga apagada.
- Sin energía la célula se ve algo apagada (menos saturada y un poco más oscura) y recupera el
  color poco a poco (filtro `saturate` + `brightness` en `Celula.tsx`).

## Sonidos
- Todos se generan en el navegador (`src/hooks/sonidos.ts`, Web Audio), sin archivos. Se silencian con 🔊.
- `poner`: «plin» al poner una pieza (cambia un pelín de tono cada vez); `quitar`: «blip» al quitar
  una de varias; `logro`: arpegio al terminar un paso de la guía; `error`: «bop-bop» grave
  cuando la célula tiembla por un fallo; `aviso` y `peligro`: con los mensajes.

## Partículas de exocitosis y lípidos
- `envio` (Golgi): la vesícula viaja a la membrana, se aplana dentro de ella, la membrana se abre y
  las proteínas salen fuera (esa parte se dibuja sin el recorte del interior).
- `lipidos` (retículo liso): gotitas amarillas que viajan al punto más cercano de la membrana y se unen a ella.

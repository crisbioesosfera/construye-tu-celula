# Construye tu célula — Especificación del simulador

Dec 8, 2026 · @cristina

## Resumen

**Construye tu célula** es un juego web para 1º ESO en el que el alumnado monta una célula poniendo y quitando orgánulos. Cada orgánulo que se pone cambia algo visible en la célula, y cada uno que se quita la estropea de una forma concreta. Cuando la célula modelo está completa, se puede transformar en una célula especializada: muscular, neurona, vegetal, glóbulo rojo, bacteria...

- **Objetivo didáctico**: reconocer los orgánulos, saber para qué sirve cada uno y distinguir entre célula procariota y eucariota y entre célula animal y vegetal. Ver que la forma y los orgánulos de una célula dependen de su función.
- **Público**: 1º ESO. Todo el contenido vive en archivos de configuración, así que se puede ampliar a 2º, 3º y 4º ESO sin reprogramar el juego.
- **Principio de diseño**: se aprende por causa y efecto. El alumno actúa, la célula reacciona y solo después aparece una explicación de una o dos frases. Nada de pantallas de teoría antes de jugar.
- **Duración**: partidas cortas, de 5 a 15 minutos, que se pueden repetir porque las misiones cambian.
- **Plataforma**: navegador web, pensado para ordenador, tablet y pizarra digital.

## Mecánica principal: poner, quitar y ver qué pasa

En el centro de la pantalla hay una célula grande y a un lado una bandeja con los orgánulos. El alumno arrastra un orgánulo a la célula. Si se puede colocar, la célula reacciona con una animación, cambian sus barras de estado y aparece un mensaje corto. Si lo quita, ocurre lo contrario y la célula se estropea de forma visible.

### Reglas de colocación

1. Al empezar solo está disponible la membrana. El resto de orgánulos aparece con candado.
2. Cada orgánulo tiene requisitos, es decir, otros orgánulos que deben estar ya puestos. Si falta alguno, al tocarlo se explica cuál (por ejemplo: «Primero necesitas el citoplasma: los orgánulos tienen que flotar en algo»).
3. Si se quita un orgánulo del que dependen otros, se produce un efecto en cadena: los dependientes se apagan (se ven grises y parpadean), pero no desaparecen. Vuelven a funcionar en cuanto se repone el que faltaba.
4. Algunos orgánulos solo sirven para ciertos tipos de célula. Si se coloca uno en la célula equivocada, la célula lo rechaza con una explicación (por ejemplo, un cloroplasto en una célula animal).
5. De algunos orgánulos se pueden poner varias unidades: mitocondrias, ribosomas, cloroplastos y lisosomas. Cuantas más unidades, más sube su barra, hasta un máximo.

### Barras de estado de la célula

| Barra | Qué representa | La suben |
| --- | --- | --- |
| Integridad | La célula se mantiene entera y controla qué entra y qué sale | Membrana, pared celular |
| Control | La célula tiene instrucciones para funcionar | Núcleo (o ADN libre en la bacteria) |
| Energía | Combustible para que todo funcione | Mitocondrias |
| Alimento | Materia prima para obtener energía | Cloroplastos (vegetal) o entrada de nutrientes por la membrana (animal) |
| Producción | Proteínas fabricadas y enviadas | Ribosomas, retículo, Golgi |
| Limpieza | Residuos eliminados | Lisosomas (animal), vacuola (vegetal) |

Un indicador general resume el estado de la célula en tres niveles: «viva y en forma», «débil» y «en peligro».

### La célula está viva: qué pasa al quitar cada pieza

- **Sin membrana**: todo se desparrama con una animación de «la célula se rompe» y hay que volver a empezar. Es el error más espectacular y el más recordado.
- **Sin núcleo**: no hay candado, pero los orgánulos funcionan unos segundos y se van parando porque ya nadie da instrucciones. La barra de Control cae.
- **Sin mitocondrias**: la célula se mueve despacio y los colores se apagan.
- **Sin ribosomas**: dejan de aparecer las bolitas de proteína.
- **Sin aparato de Golgi**: las proteínas se fabrican, pero se quedan atascadas dentro y se amontonan.
- **Sin lisosomas**: aparecen manchas de basura que se van acumulando.
- **Sin vacuola (vegetal)**: la célula se arruga, como una planta mustia.
- **Sin cloroplastos (vegetal)**: la barra de Alimento baja poco a poco y la célula pierde el color verde.

El movimiento de partículas es lo que hace que la célula parezca viva: las proteínas salen de los ribosomas, recorren el retículo, entran en el Golgi y salen en vesículas por la membrana.

### Árbol de desbloqueos

&#91;embedded content: árbol de desbloqueos · 12 orgánulos, 2 niveles\]

Las flechas indican qué orgánulo hay que poner antes. El retículo es el único que necesita dos orgánulos previos, y la cadena del nivel 2 reproduce el recorrido real de una proteína.

## Catálogo de orgánulos

Los textos de «Para qué sirve» son los que ve el alumno al colocar cada orgánulo, así que están escritos para 1º ESO. El nivel 1 aparece desde la primera partida y el nivel 2 se desbloquea al completar la célula básica.

| Orgánulo | Para qué sirve | Requisitos | Células | Nivel |
| --- | --- | --- | --- | --- |
| Membrana | Envuelve la célula y decide qué entra y qué sale | Ninguno | Todas | 1 |
| Citoplasma | Líquido del interior donde flotan los orgánulos | Membrana | Todas | 1 |
| Ribosomas | Fabrican proteínas siguiendo las instrucciones del ADN | Citoplasma | Todas | 1 |
| ADN libre | Las instrucciones de la célula, sueltas en el citoplasma | Citoplasma | Solo bacteria | 1 |
| Núcleo | Guarda el ADN y dirige la célula | Citoplasma | Animal y vegetal | 1 |
| Mitocondrias | Sacan energía del alimento (respiración celular) | Citoplasma | Animal y vegetal | 1 |
| Cloroplastos | Fabrican alimento con la luz del sol (fotosíntesis) | Citoplasma | Solo vegetal | 1 |
| Vacuola grande | Almacena agua y sustancias y mantiene la célula hinchada | Citoplasma | Vegetal (la animal tiene vacuolas pequeñas) | 1 |
| Pared celular | Capa rígida por fuera de la membrana que protege y da forma | Membrana | Vegetal y bacteria | 1 |
| Retículo endoplasmático | Red de canales que transporta las proteínas | Núcleo y ribosomas | Animal y vegetal | 2 |
| Aparato de Golgi | Empaqueta las proteínas y las envía a su destino | Retículo | Animal y vegetal | 2 |
| Lisosomas | Digieren los residuos y las piezas viejas | Aparato de Golgi | Animal | 2 |

### Errores que la célula rechaza (con su explicación)

- Cloroplasto en célula animal: «Las células animales no hacen la fotosíntesis. Su alimento llega desde fuera».
- Núcleo en una bacteria: «Las bacterias no tienen núcleo: su ADN flota libre en el citoplasma».
- Pared celular en célula animal: «Las células animales no tienen pared: por eso pueden cambiar de forma».
- Mitocondrias o Golgi en una bacteria: «Las bacterias son células sencillas, sin orgánulos con membrana».
- Trampa de ida y vuelta: si en una célula vegetal se quitan las mitocondrias «porque ya tiene cloroplastos», la barra de Energía cae y aparece: «Las plantas también necesitan mitocondrias. Los cloroplastos fabrican el alimento y las mitocondrias sacan la energía de él».

## Tipos de célula y transformación

El alumno siempre empieza con una célula modelo (animal o vegetal). Cuando está completa y funciona, se abre el **Laboratorio de especialización**: se elige un destino y hay que ajustar la célula, añadiendo o quitando orgánulos, para que pueda hacer su trabajo. La célula cambia de forma con una animación y después pasa una prueba de funcionamiento. Si la receta no es correcta, la prueba falla y se explica por qué.

La idea que se aprende es que la forma y los orgánulos de una célula dependen de su función.

### Células de partida

- **Célula animal modelo**: membrana, citoplasma, núcleo, ribosomas, mitocondrias y, en nivel 2, retículo, Golgi y lisosomas. Tiene forma redondeada y flexible.
- **Célula vegetal modelo**: lo mismo, salvo los lisosomas, y además pared celular, cloroplastos y vacuola grande. Tiene forma poligonal y rígida.
- **Bacteria**: es una misión corta y aparte. Se construye desde cero con membrana, pared, citoplasma, ribosomas y ADN libre. Enseña por contraste que no tiene núcleo.

### Destinos de especialización

| Célula | Su trabajo | Receta: qué hay que cambiar | Cambio de forma | Prueba final | Nivel |
| --- | --- | --- | --- | --- | --- |
| Muscular | Contraerse para mover el cuerpo | Muchas más mitocondrias | Se alarga como una fibra | La fibra se contrae y levanta una pesa | 1 |
| Neurona | Enviar mensajes eléctricos | Conservar el núcleo y añadir mitocondrias | Le salen ramas (dendritas) y una cola larga (axón) | Un mensaje viaja de una neurona a otra | 1 |
| Glóbulo rojo | Llevar oxígeno por la sangre | Quitar el núcleo y las mitocondrias: deja sitio a la hemoglobina, que lleva el oxígeno, y la célula no gasta el oxígeno que transporta | Disco aplastado por el centro | Pasa por un capilar estrecho cargado de oxígeno | 1 |
| Espermatozoide | Nadar hasta el óvulo | Añadir un flagelo (pieza especial) y muchas mitocondrias | Cabeza pequeña y cola | Carrera de natación | 1 |
| Célula de hoja | Hacer la fotosíntesis | Muchos cloroplastos | Alargada y apretada junto a otras | La hoja al sol produce alimento | 1 |
| Célula de raíz | Absorber agua del suelo | Quitar los cloroplastos: bajo tierra no hay luz | Con un pelo largo hacia fuera | Absorbe agua de la tierra | 1 |
| Célula del páncreas | Fabricar y exportar sustancias (enzimas, insulina) | Mucho retículo y mucho Golgi | Llena de vesículas | Envía paquetes fuera sin atascos | 2 |
| Glóbulo blanco | Comerse a los microbios | Muchos lisosomas | Irregular, con «brazos» | Atrapa y digiere bacterias | 2 |

El glóbulo rojo y la célula de raíz son los destinos más potentes para aprender. En ellos la solución es **quitar** orgánulos, y eso rompe la idea de que «más piezas siempre es mejor».

Para 3º y 4º ESO se pueden afinar las recetas sin tocar el código. Por ejemplo, la fibra muscular tiene muchos núcleos y el glóbulo rojo pierde el núcleo al madurar.

## Modos de juego y misiones

| Modo | Cómo funciona | Para qué sirve en clase |
| --- | --- | --- |
| Construcción libre | Se ponen y quitan orgánulos sin objetivo, solo para ver qué pasa | Primer contacto y exploración |
| Misiones | Una tarjeta plantea una situación y hay que dejar la célula preparada | El modo principal, repetible |
| Célula averiada | El juego quita uno o dos orgánulos en secreto. El alumno mira los síntomas (barras, animaciones) y adivina cuál falta | Repaso rápido al inicio de la clase |
| Contrarreloj | Construir una célula concreta sin errores antes de que acabe el tiempo | Fijar la memoria; ranking opcional |
| Parejas | Unir cada orgánulo con su edificio de la ciudad o su máquina de la fábrica | Repaso de funciones |
| Laboratorio de especialización | Transformar la célula modelo en muscular, neurona, glóbulo rojo... | Cierre de la unidad |

### Ejemplos de misiones

Cada misión tiene un entorno, un objetivo comprobable y una pista que se puede pedir. Se eligen al azar de un banco, así que dos partidas nunca son iguales.

- **Al sol en una hoja**: «Tu célula tiene que fabricar su propio alimento». Solución: cloroplastos y, además, mitocondrias.
- **Atleta**: «El dueño de esta célula va a correr una maratón». Solución: subir las mitocondrias por encima de un umbral.
- **Mensajera**: «Tu célula debe enviar una proteína a otra célula» (nivel 2). Solución: la cadena completa de ribosomas, retículo, Golgi y membrana.
- **Basurero**: «Tu célula se está llenando de residuos» (nivel 2). Solución: lisosomas.
- **Sequía**: «La planta lleva días sin regar». Solución: vacuola grande, para que la célula no se arrugue.
- **Bajo tierra**: «Tu célula vegetal vive en la raíz». Solución: no poner cloroplastos (es una trampa).
- **Microbio**: «Construye la célula más sencilla que pueda vivir». Solución: la bacteria, sin núcleo.
- **Inspección sorpresa**: aparece una célula ya montada con un error (por ejemplo, una animal con pared celular) y hay que encontrarlo.

### Modo profesora

- Un botón para proyectar en la pizarra digital con la letra grande y sin rankings.
- Elegir qué orgánulos, misiones y destinos están activos en la sesión, para ir desbloqueando contenido según avanza la unidad.

## Modos de vista: célula, ciudad y fábrica

Un interruptor en la esquina cambia la vista. El juego, las reglas y las barras son los mismos, pero cada orgánulo se dibuja como un edificio de una ciudad o como una máquina de una fábrica. Al pasar el ratón o tocar cualquier pieza se ve su equivalente en las otras dos vistas.

| Orgánulo | Ciudad | Fábrica |
| --- | --- | --- |
| Membrana | Muralla con puertas y control de entrada | Valla con control de accesos |
| Citoplasma | Calles y plazas | Nave de trabajo |
| Núcleo | Ayuntamiento con los planos de la ciudad | Despacho de dirección |
| ADN | Los planos | Los manuales de instrucciones |
| Ribosomas | Talleres de obreros | Máquinas de montaje |
| Retículo endoplasmático | Red de carreteras | Cinta transportadora |
| Aparato de Golgi | Oficina de correos | Zona de empaquetado y envíos |
| Lisosomas | Camiones de basura y punto limpio | Equipo de reciclaje |
| Mitocondrias | Central eléctrica | Generador |
| Cloroplastos | Placas solares | Paneles solares |
| Vacuola | Depósito de agua | Almacén |
| Pared celular | Muralla de piedra exterior | Muro reforzado |
| Flagelo (espermatozoide) | Motor de barco | Motor de una furgoneta de reparto |

La bacteria tiene su propia versión: un pueblo pequeño sin ayuntamiento, donde los planos están tirados en la plaza. En la fábrica, es un taller pequeño sin despacho, con los manuales encima de la mesa.

### Formas de usar las vistas

- **Construir la ciudad y revelar la célula**: en la primera sesión se monta la ciudad sin saber biología y, al terminar, la ciudad se transforma en la célula real con una animación.
- **Pista visual**: si un alumno se atasca en una misión, cambia a la vista ciudad y deduce lo que falta («mi ciudad no tiene electricidad»).
- **Parejas**: el minijuego de unir cada orgánulo con su edificio o máquina.

Para 3º y 4º ESO, se puede añadir una pantalla de «los límites de la analogía». Por ejemplo, la membrana no es rígida como una muralla y el núcleo no es un despacho: el ADN no «piensa».

## Feedback, insignias y progresión

### Cómo responde el juego

- **Acierto**: animación de la célula, sonido corto y un mensaje de una o dos frases sobre lo que acaba de pasar («Ya tienes mitocondrias: tu célula tiene energía para moverse»).
- **Error**: la célula rechaza la pieza con una sacudida y explica por qué. Equivocarse nunca quita puntos en el modo libre. En las misiones, solo resta un poco de la puntuación.
- **Pistas**: en tres pasos. Primero, una pista vaga («Falta energía»); después, la vista ciudad («la ciudad no tiene electricidad»); por último, el orgánulo se ilumina en la bandeja.
- **Glosario vivo**: cada orgánulo descubierto se añade a un álbum con su dibujo, su función y sus dos analogías.

### Insignias

- Arquitecta celular: completar la célula animal y la vegetal.
- Cero errores: completar una misión sin ningún rechazo.
- Detective: resolver cinco células averiadas seguidas.
- Menos es más: completar el glóbulo rojo o la célula de raíz.
- Cazadora de microbios: construir la bacteria.
- Coleccionista: tener todos los orgánulos en el álbum.
- Especialista: completar todos los destinos del laboratorio.

### Progresión

1. **Nivel 1**: membrana, citoplasma, núcleo, ribosomas, mitocondrias, cloroplastos, vacuola y pared. Célula animal, vegetal y bacteria.
2. **Nivel 2**: se desbloquean el retículo, el Golgi y los lisosomas, sus misiones y los destinos del páncreas y del glóbulo blanco.
3. **Laboratorio de especialización**: se abre al completar una célula modelo. Los destinos de nivel 2 aparecen cuando se ha completado ese nivel.

El progreso se guarda en el navegador de cada alumno. Opcionalmente, se puede exportar un código o un archivo con las insignias para que la profesora lo registre.

## Arquitectura técnica

La regla principal es que el motor del juego no sepa nada de biología. Todo el contenido (orgánulos, requisitos, textos, misiones, destinos y analogías) vive en archivos JSON. Así, para adaptar el juego a otro curso solo hay que editar o añadir datos.

### Tecnología propuesta

- React con Vite y la célula dibujada en SVG. Las animaciones se hacen con CSS o con una librería ligera de animación.
- Sin servidor: el progreso se guarda en el `localStorage` del navegador. Se puede publicar como página estática.
- Pensado para pantalla táctil: arrastrar y soltar, y también tocar el orgánulo y luego tocar la célula.

### Archivos de datos

| Archivo | Qué contiene |
| --- | --- |
| `organelos.json` | Cada orgánulo: id, nombre, texto, requisitos, células permitidas, nivel, máximo de unidades, barras que modifica y efecto al quitarlo |
| `celulas.json` | Células de partida: animal, vegetal, bacteria |
| `especializaciones.json` | Destinos del laboratorio: receta, forma, prueba final y nivel |
| `misiones.json` | Banco de misiones: entorno, objetivo comprobable, pistas y solución |
| `vistas.json` | Equivalencias en ciudad y fábrica de cada orgánulo |
| `errores.json` | Mensajes de rechazo para cada combinación de orgánulo y célula incorrecta |
| `cursos/1eso.json` | Qué orgánulos, misiones y destinos están activos en cada curso |

### Ejemplo de un orgánulo

```json
{
  "id": "golgi",
  "nombre": "Aparato de Golgi",
  "texto": "Empaqueta las proteínas y las envía a su destino.",
  "requisitos": ["reticulo"],
  "celulas": ["animal", "vegetal"],
  "nivel": 2,
  "maxUnidades": 2,
  "barras": { "produccion": 25 },
  "alQuitar": {
    "efecto": "proteinasAtascadas",
    "mensaje": "Las proteínas se fabrican, pero no pueden salir de la célula."
  },
  "vistas": { "ciudad": "Oficina de correos", "fabrica": "Zona de empaquetado" }
}
```

### Ejemplo de una especialización

```json
{
  "id": "globuloRojo",
  "nombre": "Glóbulo rojo",
  "parteDe": "animal",
  "trabajo": "Llevar oxígeno por la sangre.",
  "receta": { "nucleo": 0, "mitocondrias": 0 },
  "forma": "discoBiconcavo",
  "prueba": "capilar",
  "nivel": 1
}
```

### Estilo visual

- Ilustración plana, colores vivos y contornos gruesos, legible en una pizarra digital.
- Cada orgánulo tiene un color y una forma propios. Nunca se distinguen solo por el color, para que el juego sea accesible al alumnado con daltonismo.
- Botones grandes, poco texto en pantalla y todos los textos en español, tomados de los archivos JSON.

## Plan de desarrollo y prompt para Claude Code

Conviene pedirlo por fases y probar cada una en clase antes de seguir. La fase 1 ya se puede usar sola.

- [ ] **Fase 1. Motor y célula animal**: bandeja, arrastrar y soltar, candados por requisitos, barras de estado, efectos al poner y quitar, y la membrana obligatoria. Todo leyendo de `organelos.json`.
- [ ] **Fase 2. Célula vegetal y bacteria**: pared, cloroplastos, vacuola y ADN libre, con los mensajes de rechazo de `errores.json`.
- [ ] **Fase 3. Misiones y célula averiada**: banco de misiones aleatorias, pistas en tres pasos y modo diagnóstico.
- [ ] **Fase 4. Vistas ciudad y fábrica**: interruptor de vista, la revelación final de la ciudad y el minijuego de parejas.
- [ ] **Fase 5. Nivel 2**: retículo, Golgi y lisosomas, con el flujo animado de proteínas.
- [ ] **Fase 6. Laboratorio de especialización**: recetas, animación de cambio de forma y pruebas finales.
- [ ] **Fase 7. Extras**: insignias, álbum, contrarreloj, modo profesora y archivo `cursos/` para otros niveles.

### Prompt inicial (fase 1)

```text
Voy a construir un juego web educativo para 1º ESO llamado "Construye tu célula".
Te adjunto el documento de especificación completo. Lee entero el documento,
pero ahora implementa SOLO la fase 1.

Requisitos de la fase 1:
- React + Vite, célula dibujada en SVG, sin servidor, progreso en localStorage.
- El motor no contiene contenido biológico: todo se lee de /data/organelos.json.
  Crea ese archivo con los orgánulos de nivel 1 de la célula animal
  (membrana, citoplasma, núcleo, ribosomas, mitocondrias), usando el formato
  del documento.
- Al empezar solo se puede colocar la membrana; el resto muestra un candado
  y, al tocarlo, explica qué requisito falta.
- Arrastrar y soltar, y también tocar el orgánulo y luego la célula (pantallas táctiles).
- Barras de estado (Integridad, Control, Energía, Alimento, Producción)
  e indicador general (viva y en forma / débil / en peligro).
- Al quitar un orgánulo, se apagan los que dependen de él y se ve su efecto:
  sin membrana la célula se rompe; sin núcleo los orgánulos se van parando;
  sin mitocondrias todo va lento y apagado.
- Mensaje corto (1-2 frases) cada vez que se pone o se quita algo.
- Estilo: plano, colorido, botones grandes, todo en español, legible en pizarra digital.
  Cada orgánulo se distingue por su forma y no solo por su color.

Antes de programar, propónme la estructura de carpetas y de componentes,
y espera a que la apruebe.
```

Para las fases siguientes basta con escribir: «Implementa la fase N del documento, sin romper lo anterior. Añade los datos nuevos a los JSON».

### Preguntas abiertas

- ¿Se conecta con LevelUp Class, por ejemplo para que las insignias den puntos, o es una aplicación independiente?
- ¿El alumnado juega solo, en parejas o en gran grupo con la pizarra? Eso decide si hace falta un ranking.

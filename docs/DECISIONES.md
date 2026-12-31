# Decisiones del sitio (www.bitacoria.com)

Registro corto de decisiones de producto sobre la landing. Cada entrada dice qué se decidió,
qué pasó antes y qué regla queda. Se lee antes de tocar cualquier elemento visible del sitio.

## 2026-12-30 — Un solo botón en la portada y la página `/empezar`, con el video (JC, sin revisión de Luis)

**Estado.** JC lo tuvo en local y pidió publicarlo ese mismo día ("sube a prod"). Como cambia los botones de
la portada, la regla 1 del 12-09 pide que Luis lo vea antes en el Preview; esta vez no lo vio. Salió de la
rama `wip/jc-embudo-vsl-2026-12-30`, sobre `3f13131`, junto con el cambio del registro de la app (allá,
`docs/decisions/2026-12-30-final-del-registro.md`).

**Decisión (JC).** "Quiero que en la landing page ya no esté de primeras crear la cuenta, deja solo 1 que
diga «empezar ahora», luego dirígelos al VSL y a un lado, a la izquierda del video, el botón «quiero
BitacorIA para mí / mi equipo»; ese botón debe ser el principal, y medio escondidos los botones ahora sí
de entrar con Google o entrar con correo." Y también: "ya no habrá botón de «solicitar demo», quitaríamos
esa parte de la landing".

**Qué cambia.**
- **Portada:** un solo botón, "Empezar ahora", hacia `/empezar`, y debajo "Gratis para probar con una
  obra. No pedimos tarjeta." El carrusel, los titulares y sus animaciones de entrada siguen igual; el
  botón entra con CSS y no con framer-motion, para que se vea aunque el JavaScript tarde o no llegue. El
  de Nosotros tampoco lo espera.
- **`/empezar` (nueva):** el video de Juan Carlos y, a su izquierda, el botón "Quiero BitacorIA para mí /
  mi equipo", que abre el registro de la app con el plan gratis. Debajo, en letra chica, "Entrar con
  Google" y "Entrar con correo" para quien ya tiene cuenta, y "Agenda una llamada", que abre WhatsApp: el
  video la ofrece al final a quien todavía no se decide. En el teléfono el botón va justo debajo del video.
  Sin menú ni pie, como `/registro`.
- **El botón principal:** al pasar el cursor se abre una onda de puntos desde donde entra y se cierra
  hacia donde sale. También la hace una vez cuando el video dice que le des clic y otra al terminar. Con
  "reducir movimiento" solo cambia de color.
- **El video:** corre solo y mudo, sin nada encima de la imagen; el primer clic lo pone desde el principio
  y con voz. Los controles van debajo. No se repite. No lleva pista de subtítulos: lo que dice ya va
  escrito en grande dentro del video, así que también se sigue sin sonido.
- **Nosotros:** "Solicitar demo" pasa a "Empezar ahora". **Planes:** "Empezar Gratis" y "o empieza gratis"
  van a `/empezar`. El enlace viejo `/?registro=1` también.
- **`/registro` se queda, pero ya no habla de una demo:** es la hoja de contacto ("Cuéntanos de tu empresa",
  botón "Enviar mis datos", mensaje "Hola, quiero información de BitacorIA."). Por ahí se pide Plus y
  llegan el "Contactar" de Ultra y "¿Construyes en otro país?".

**Portada alineada (JC, mismo día: "el hero lo siento ahora descuadrado").** Al quedar un solo botón, los
tres bloques ya no cuadraban entre sí. Ahora el texto, el botón y la nota forman una columna del ancho de
"INTELIGENTE." y van centrados a la altura de la tarjeta del demo; la orilla derecha de la tarjeta cae a
plomo con la del logo, también en pantallas de más de 1600 px. En el teléfono el titular llena el ancho y el
botón se ve sin deslizar desde 360×640. El logo pasa a la izquierda y el menú a la derecha en teléfono y
tableta (antes, los dos a la derecha). La regla vive en `.hero-grid` (`globals.css`), que sí cambia.

**Quien ya tiene su cuenta abierta entra directo (JC, mismo día).** "Una ruta muchísimo más corta para los que
ya tienen cuenta pagando […] que entre solo dando en empezar y ya esté dentro de la app". Los cuatro botones
que van a `/empezar` (portada, Nosotros y los dos gratis de Planes) usan `EnlaceEmpezar`: si el navegador trae
el aviso `bitacoria_cuenta` que deja la app, van a `/dashboard`; si no, a `/empezar`. En la portada la nota
cambia a "Ya tienes cuenta: entras directo a tus obras."
- La página **solo mira si el aviso está**; no lo lee, no lo guarda y no abre sesión: la app decide. Es la
  misma cookie que ya describe el Aviso de Privacidad, así que ese texto no cambia.
- El HTML sale siempre con `/empezar`, para todos igual; el cambio ocurre en el navegador al cargar.
- Límite: el aviso dura 7 días desde el último uso y se borra al cerrar sesión. En un equipo nuevo se entra
  una vez con Google o correo desde `/empezar`.
- **Depende de la app:** hasta el 30-12-2026 el aviso se quedaba en `app.bitacoria.com` y la página no lo veía,
  porque `NEXT_PUBLIC_COOKIE_DOMAIN` nunca se puso en Vercel. Desde ese día la app lleva `.bitacoria.com` en su
  código. Quien ya tenía la sesión abierta tiene el atajo después de abrir la app una vez con la versión nueva.

**Qué había antes.** En la portada: "Continuar con Google", "Continuar con correo", la línea legal y
"¿Quieres que te lo mostremos en vivo? Solicita una demo". Los dos caminos gratis de Planes abrían el
registro de la app sin pasar por ninguna otra página. `/registro` decía "Solicita tu demo", con el botón
"Solicitar demo" y "Demo en vivo sobre tu obra. Veinte minutos…".

**Qué reglas de Luis toca.**
- **12-09, sin inicio de sesión:** `/empezar` sí tiene "Entrar con correo", hacia `/auth`. Es la única
  excepción; la barra sigue sin enlazar a la app.
- **13-11, botones sin sombra, sin brillo y sin flecha:** la excepción es solo el botón principal de
  `/empezar`. Los demás siguen la regla.
- **03-12, Google directo a la lista de cuentas:** el enlace sigue siendo directo, pero se muda de la
  portada a `/empezar` y dice "Entrar con Google". Va con `mode=login` y sin plan: si Google no abre, la
  app ofrece iniciar sesión y no las preguntas del registro. La app lo entiende desde su cambio del mismo
  día; la versión anterior lo ignora, así que da igual cuál se publique primero.
- **04-12, "Solicita una demo" más grande en la portada:** se quita.

**Qué no cambia.** Los botones de pago de Planes, con su plan y su ciclo; lo que se manda al servidor
(rutas, campos y la acción de la verificación); y los Términos y el Aviso, que todavía nombran la demo.

**Regla que queda.**
1. La portada lleva un solo botón, y va a `/empezar`.
2. El inicio de sesión (`loginUrl` y `googleLoginUrl`) solo se enlaza desde `/empezar`.
3. El video y su portada llevan versión en el nombre (`vsl-bitacoria-vN.mp4`,
   `vsl-bitacoria-poster-vN.jpg`). Al cambiar el video se vuelve a medir `SEGUNDO_BOTON` en `Empezar.tsx`.
   Un video sin letras en la imagen necesita su pista de subtítulos.
4. Ni la portada, ni Nosotros ni `/registro` ofrecen una demo.

Lo vigilan `src/components/ui/__tests__/empezar.test.ts`, `sinInicioDeSesion.test.ts` y `planes.test.ts`.

**Falta.** Verlo en teléfono de verdad (iPhone con Safari y Android con Chrome): se probó con un navegador
que los imita.

**Vuelta atrás.** "Promote to Production" del deploy de `3f13131` en Vercel, o `git revert` del commit, sin
forzar. La app puede quedarse como está: su registro funciona igual con la portada de antes.

## 2026-12-27 — El demo de Smart Concepts de la portada es el del análisis de precio unitario (JC, sin revisión de Luis)

**Decisión (JC).** "Sustitúyelo ya por el que está en la landing page en el hero". Se publica sin
esperar a Luis, como el 23-12.

**Qué cambia.**
- El tercer demo del carrusel, Smart Concepts, estrena video y portada. El orden, los nombres, los
  colores y los controles siguen igual.

**El video.** `demo-concepts-v4.mp4`: 66.1 segundos, 1080p a 60 cuadros, 17.4 MB (SSIM 0.995 contra el
original). El anterior duraba 41.6 segundos y pesaba 16 MB. No se descarga al entrar a la página, sino
cuando Smart Log entra solo o cuando alguien toca su punto. Enseña los planos que se arrastran, el
catálogo con precios, cómo se edita un concepto, su análisis de precio unitario y los PDF. La obra, las
cantidades y los precios son de un ejemplo; las pantallas están redibujadas a partir de capturas de la
app.

**Ese mismo día, en las páginas de los módulos (JC).** "Ahora añade el video de smart bim en su
apartado de la landing y el de smart concepts también".
- `/smart-bim` estrena demo: el de la portada, debajo del encabezado y antes del mapa. Era la única de
  las cuatro páginas de módulo con demo en la portada que no lo tenía.
- `/smart-concepts` cambia al video nuevo. Se quitan `demo-concepts-v3.mp4` y
  `demo-concepts-poster.jpg`, que ya nadie usa.
- Corren solos, en mudo y sin controles, como los otros dos. El video se descarga cuando la persona
  llega a él.
- Debajo de esos dos va una línea chica: "El análisis de precio con IA y el PDF vienen en los planes de
  pago." Los videos enseñan las dos cosas y cierran con "Pruébala gratis".
- En `/smart-concepts`, la nota del ejemplo del muro ya no dice que el desglose completo solo sale en
  "los básicos de vivienda": desde el 23 de diciembre cada concepto abre su análisis, en los planes de
  pago.

Con esto, los cuatro módulos enseñan el mismo video en la portada y en su página. Lo vigila
`src/components/ui/__tests__/demosDeModulo.test.ts`, para que al cambiar uno no se quede el otro atrás.
Si algún día se quieren videos distintos, se cambia esa prueba.

**Dos cosas del video de Smart Concepts que la app no tenía así. JC las pidió ese mismo día:**
- Subir planos seguía apagado al publicar esto. Se enciende del plan Pro en adelante; el video dice
  «planes de pago» y esa frase se cambia en su siguiente versión.
- El botón «APU» de cada concepto: en la app era una «i» y se cambia por «APU».

Vuelta atrás: "Promote to Production" en Vercel del deploy de 3c362e4 (solo las páginas de los módulos) o
del de 1d307d2 (también la portada), o `git revert` del commit, sin forzar.

## 2026-12-23 — El carrusel de la portada abre con Smart BIM Sync (JC, sin revisión de Luis)

**Decisión (JC).** "Súbelo a la landing page con los otros 3 que están, déjalo de inicio con el
botoncito color morado que están abajo de los videos. Ya publícalo directo, tienes permiso". Se
publica sin esperar a Luis, como el 25-09, el 27-10, el 30-11, el 01-12 y los textos legales de hoy.

**Qué cambia.**
- El carrusel pasa de tres a cuatro demos. El primero es Smart BIM Sync, un minuto que enseña los
  tres módulos juntos. Le siguen Smart Log, Smart Concepts y Smart Calendar, sin cambios.
- Su punto es morado, `#A855F7`: el mismo de la isla y de `/smart-bim`.
- Los demos que pide la isla se recorren un lugar (`mostrarDemo` en `src/lib/eventos.ts`): 0 es Smart
  BIM Sync, 1 Smart Log, 2 Smart Concepts y 3 Smart Calendar. Hoy nadie llama a esa función.
- Las páginas de módulos y sus videos no cambian.

**El video.** `demo-bim-v2.mp4`: 63.5 segundos, 1080p a 60 cuadros, 16.5 MB (SSIM 0.994 contra el
original). Dura el doble que el de Smart Log y pesa el doble, pero el navegador lo baja por partes: en
los primeros 12 segundos de una visita en computadora, 7.3 MB contra los 8.2 MB de antes. La obra, las
cantidades y los precios son de una obra de ejemplo; las pantallas están redibujadas a partir de
capturas de la app. La v1 estuvo en vivo unos minutos: la ventana de exportar traía «Señalar lo que
escribió la IA», un ajuste que la app ya no ofrece desde el 10-12; la v2 trae «Quitar marca de agua»,
como la app.

**De paso.** Con internet lento, si un demo terminaba y alguien elegía otro antes de que cargara el
siguiente, el carrusel le quitaba el elegido y quedaban dos corriendo. Venía de antes; ya no pasa.

**Regla.** Cada demo de la lista `DEMOS` necesita su ref en `videoRefs`, en el mismo orden: si falta
uno, ese demo no entra solo y tocar su punto traba el carrusel. El orden, el morado, qué se descarga
al entrar y que los archivos existan los vigila
`src/components/ui/__tests__/heroDemoShowcase.test.ts`.

Vuelta atrás: "Promote to Production" del deploy de d4a9505 en Vercel, o `git revert` del commit, sin
forzar.

## 2026-12-01 — El menú del celular lleva todo lo del menú de computadora (JC, urgente, sin revisión de Luis)

**Decisión (JC).** "En el celular el menú desplegable no salen todas las opciones… que active los
otros menús porque no encontré cómo verlos y que los suba a prod ya. Es urgente porque la mayoría usa
el celular para ver". Se publica sin esperar a Luis, como el 25-09, el 27-10 y el 30-11.

**Qué pasaba.** La hamburguesa abría su propia lista de cuatro enlaces: Quiénes Somos, Cómo Funciona,
Planes de Pago y Contacto. Las cinco páginas de módulos, "El problema" y "Dónde trabajamos" solo
estaban en el menú del logo, que es de ratón y en el celular no se abre. Además, el panel era
semitransparente y del alto de sus renglones, así que detrás se veía la página.

**Qué cambia.**
- Los enlaces viven en un solo lugar, `src/lib/menu.ts`. Los leen el menú del logo (computadora) y
  el de la hamburguesa (celular y tableta). Son tres secciones:
  - Producto: las cinco páginas de módulos.
  - Descubre: Cómo funciona, El problema, Dónde trabajamos y Planes y precios.
  - Compañía: Quiénes somos y Contacto.
- El menú del celular es un panel de pantalla completa y opaco, con el negro `#060302` del hero.
  Tiene su propio scroll: el último renglón no queda tapado y la página de atrás no se mueve.
- Se cierra con su X, con Escape o al elegir un enlace. El foco entra al panel y, al cerrar, vuelve
  a la hamburguesa.
- Los nombres son los del menú de computadora: "Planes de Pago" pasa a "Planes y precios".

**Regla.** El menú del celular y el de computadora salen de la misma lista; no se vuelve a escribir
una lista aparte. Lo vigila `src/components/ui/__tests__/menuMovil.test.ts`.

**Queda para después.** Una tableta acostada de 1024 px o más sin ratón (un iPad horizontal) no ve
la hamburguesa, y el menú del logo no se abre sin ratón.

Vuelta atrás: "Promote to Production" del deploy de 48c0ed9 en Vercel, o `git revert` del commit, sin
forzar.

## 2026-11-30 — JC publica sin la revisión de Luis: páginas de módulos, franja de logros y "Cómo funciona"

**Decisión (JC).** "Sube todos estos cambios ya a prod para que salga en bitacoria.com". Se le
preguntó si primero iba el Preview para Luis y eligió publicar ya, sin esperar su OK, como el 25-09 y
el 27-10. Entran las tres entradas de abajo y las páginas de módulos rehechas.

**Las páginas de módulos (plan `LANDING_MODULOS_2026-11-29\PLAN.md`, fuera del repo).**
- Smart Concepts, Smart Log, Smart Calendar, Smart BIM y Smart Island explican cómo funciona cada
  módulo.
- Usan réplicas de la app en tema claro (lo eligió JC el 29-11) y el Gantt de Smart Calendar en claro,
  con el original contra el real, flechas, barras de partida y tareas completadas.
- Los textos están en `src/lib/comoFunciona/`. Se comprobaron contra el código de producción de la app
  y del servidor.
- Las frases sin respaldo las vigilan `comoFunciona*.test.ts`.

**Para Luis, cuando lo revise:**
- el endpoint de los totales de la franja;
- dos cosas que vienen de antes, en `LANDING_MODULOS_2026-11-29\COMO_FUNCIONA_RESULTADO_2026-11-30.md`;
- las decisiones de las páginas de módulos que siguen abiertas en el plan.

Vuelta atrás: "Promote to Production" del deploy anterior en Vercel (29073fc).

## 2026-11-30 — "Cómo funciona", "El problema" y el mundo, en una sola página (JC, sin revisión de Luis)

**Decisión (JC).** "Actualiza toda la sección de Cómo funciona, El problema y Alcance global, y esto
sí lo dejes solo en un scroll que no sean diferentes páginas"; con la animación de los archivos que
caen y el mundo "un poquito más tech, como una nube de puntos", respetando el lenguaje visual.

**Qué cambia a la vista.**

- **La página nueva `/como-funciona`** se lee de arriba abajo:
  1. el problema (los archivos que caen);
  2. los pasos, de la cuenta a la bitácora, cada uno con el color y el enlace de su módulo;
  3. dónde trabajamos (el globo de puntos con México en bronce);
  4. un cierre hacia los planes.

  Los textos están en `src/lib/comoFunciona/general.ts`, comprobados contra la app como los de las
  páginas de módulos.
- **Fondo (JC, mismo día: "solo cambia el color de fondo, que se vea como el del hero"):** la página
  va sobre el negro cálido del hero de la portada (`#060302`, token `FONDO_HERO` en
  `como-funciona/piezas/tokens.ts`), no sobre el `#0c0604` de las demás páginas sueltas. Todo el
  texto pasa 4.5 a 1 sobre ese fondo: el más bajo es el morado de Smart BIM, con 5.2 a 1. Lo vigila
  `comoFuncionaGeneral.test.ts`.
- **Menú del logo, columna "Descubre":** "Cómo funciona", "El problema" y "Dónde trabajamos" llevan a
  su parte de la página. La barra del celular hace lo mismo con "Cómo Funciona". **Se quitó la ventana
  emergente** de "Cómo funciona", que tenía "La IA audita la información", una frase sin respaldo.
- **Las páginas viejas:** `/el-problema` y `/alcance-global` redirigen con 308 a
  `/como-funciona#el-problema` y `/como-funciona#donde-trabajamos`. El sitemap lleva la página nueva
  en su lugar.
- **"Alcance global" ahora se llama "Dónde trabajamos".** El nombre viejo está en las promesas sin
  respaldo de la rama de Luis, porque hoy solo trabajamos en México. Por la misma regla se fueron:
  - el letrero de normativas que se sincronizan;
  - "el mapa sigue creciendo";
  - "de cada región".

  El texto dice lo que la app sí hace: el catálogo que arma la IA sale en pesos y con precios
  ajustados al estado, y cada catálogo aprobado trae su pestaña de normativa (en los planes de pago,
  también en el PDF).
- **Los pasos dicen lo comprobado** en la verificación de las páginas de módulos:
  - **Smart Log:** la nota va con tus palabras. Lo que la IA ve en las fotos solo sale en los planes
    de pago, y nada entra sin el «Sí, anótalo».
  - **Smart BIM:** el avance se confirma en el chat, y lo ejecutado del presupuesto solo se mueve si
    la actividad viene del catálogo.
- **Las animaciones:**
  - Los archivos que caen ocupan una pantalla en vez de dos. Llevan los colores de los módulos que
    ponen orden: verde Smart Concepts, azul Smart Calendar y café Smart Log.
  - El motor avanza en pasos fijos, deja dormir lo que cayó y se apaga solo. Antes React volvía a
    pintar los íconos en cada cuadro y nunca se detenía.
  - El piso y las paredes son gruesos: al girar el celular o cambiar el tamaño de la ventana, los
    íconos se acomodan dentro.
  - El título y el texto del problema salen en el HTML. Solo la capa de íconos se carga aparte, y si
    falla, la página sigue entera.
  - El globo usa puntos ya calculados (`public/globo-puntos.json`, generado por
    `scripts/globo-puntos.mjs`, sin la Antártida y con los contornos que cruzan los 180° bien
    tomados). Gira una vez hasta dejar a México de frente. Después el lienzo no se vuelve a dibujar,
    y un anillo de CSS late tres veces sobre México y se queda quieto (sin bucles infinitos).
  - Las dos animaciones se pausan fuera de pantalla y con la pestaña oculta. Con "reducir movimiento"
    salen quietas.
  - Medido el 30-11 contra el build de producción:
    - **CLS 0** en todos los casos.
    - **Celular con la CPU 4 veces más lenta:** la caída ocupa 26% del hilo durante unos 5 s y luego
      0%; el giro del globo, 17% durante 3 s y luego 0.6%.
    - **Sin tareas largas** de la página.
    - **JS:** la carga inicial de la página es de 166 kB, menos que la portada.

**Regla que queda.**

1. Estas tres partes viven en `/como-funciona`; no vuelven a ser páginas sueltas ni ventana emergente.
2. Su texto pasa por las frases prohibidas (`comoFunciona.test.ts` y `planes.test.ts`).
   `comoFuncionaGeneral.test.ts` vigila el orden, las anclas, las redirecciones, el menú y que nada
   enlace a las páginas viejas.

**Publicado el 30-11 por decisión de JC** (ver arriba). Las capturas a 375 y 1440 están en
`LANDING_MODULOS_2026-11-29\como-funciona-capturas\`, fuera del repo, y `src/app/muestras-temas/` se
borró antes del commit.

## 2026-11-30 — Franja de logros en la portada (JC, sin revisión de Luis; espera el dato del servidor)

**Decisión (JC).** Entre el hero y los planes, "un contador de cuántos usuarios ya somos y cuántas
obras hay registradas", discreto y con el lenguaje del sitio. La cifra se queda fija y cambia como
reloj (el dígito nuevo baja desde arriba) solo cuando alguien se registra.

**Cómo funciona.**

- La portada trae la cifra en el HTML, con caché de 5 minutos, como las reseñas.
- Con la franja a la vista, el navegador pregunta cada 20 segundos a `/api/totales`. Esa ruta lee del
  servidor `GET /api/v1/public/totales`, con la variable `TOTALES_API_URL`, y guarda la respuesta 20
  segundos.
- La cifra nunca baja por una respuesta vieja.
- Sin variable, sin endpoint o con menos de 50 usuarios, la franja no existe en el HTML.
- Los números de ejemplo (`TOTALES_DEMO`) solo corren en `next dev`. Nada simula registros: es regla
  de Luis.

**Publicada el 30-11 pero sin verse:** sin `TOTALES_API_URL` en Vercel la franja no existe en el
HTML. Para que salga hacen falta:
- el endpoint de Luis, que cuente solo cuentas reales;
- la variable en Vercel;
- las decisiones de JC: el mínimo, qué cuenta como usuario y los textos.

El detalle está en `LANDING_MODULOS_2026-11-29\FRANJA_DE_LOGROS_2026-11-30.md`, fuera del repo.

## 2026-11-13 — La solicitud de demo se guarda en el servidor (tanda 4; preparada, sin publicar)

**Decisión (plan `registro_filtro_2026-11-13`, §9).** Cuando el servidor de BitacorIA reciba solicitudes
(pilot-v55), `/registro` le manda la hoja desde el navegador a
`{NEXT_PUBLIC_API_BASE_URL}/api/v1/public/demo-requests`, con la verificación de Cloudflare (acción
`demo`). Rama `wip/demo-al-servidor-2026-11-13`, hecha sobre la tanda 0. **No se sube** hasta que el
servidor esté publicado, estén las dos variables en Vercel (OK de Luis) y Luis vea la captura.

**Contrato.** El de la página, la app y el servidor es uno solo:
`src/lib/__tests__/fixtures/contrato_cuestionario.json`, copia tal cual del plan. Las pruebas recorren
todos sus casos (WhatsApp de México y de otro país, nombre) y comprueban que el cuerpo de ejemplo sale de
la misma función que arma el envío (`src/lib/demoContrato.ts`).

**Qué cambia a la vista (`src/app/registro/Formulario.tsx`):**

- **Siete datos** (antes seis): se suma **WhatsApp**, obligatorio. Con país México pide 10 dígitos; con
  otro país, el número con lada (`+57 300…`). Con otro país no se aceptan 10 dígitos sueltos: un número
  de Estados Unidos o de Colombia también tiene 10 y quedaría guardado como si fuera de México.
- "¿A qué te dedicas?" usa las opciones del cuestionario de la app ("Residente o superintendente de
  obra", "Constructora o contratista", …), con la pista "Elige la que más se parezca". "¿Qué tan listo
  estás?" conserva sus textos largos; lo que viaja es la clave (`listo`, `muy_probable`, …).
- Nombre con la regla del contrato (nombre y apellido). Un dato mal escrito se avisa junto a su campo, en
  ámbar, nunca en rojo.
- Recuadro de verificación de Cloudflare antes del botón, solo cuando hay servidor.
- Después del botón:
  - **El servidor la guardó (2xx):** "Solicitud recibida": "Gracias, {nombre}. Te escribimos por
    WhatsApp al {número} para agendar tu demo." Debajo, opcional, el botón verde "Escríbenos por
    WhatsApp". Se escribe en el navegador una marca **nueva** (`bitacoria_demo_recibida`, solo la fecha),
    nunca la vieja.
  - **El servidor rechaza un dato:** el aviso junto a ese campo; la hoja sigue escrita.
  - **La verificación venció:** se pide otra y se reintenta una sola vez.
  - **Falta una variable o el recuadro no carga** (se sabe antes de enviar): como en la tanda 0, WhatsApp
    dentro del mismo clic y "Falta un paso".
  - **Cualquier otra respuesta, sin red o más de 15 s:** no se abre nada solo (tras la espera el
    navegador lo bloquearía). "No pudimos guardar tu solicitud. Envíanosla por WhatsApp: el mensaje ya va
    escrito con tus datos", con el botón verde, el correo y el número.
- El mensaje de WhatsApp (y el correo) suma el renglón "WhatsApp: +52 55 1234 5678".
- "Qué pasa después", renglón 2: con servidor, "Te escribimos por WhatsApp. Al número que nos dejes;
  contesta alguien del equipo."; sin servidor, el de la tanda 0.

**Regla que queda.**

1. **"Solicitud recibida" solo con la respuesta 2xx del servidor.** Las pruebas lo vigilan.
2. **El salto automático a WhatsApp solo va dentro del clic**, nunca después de esperar al servidor.
3. **Variables:** `NEXT_PUBLIC_API_BASE_URL` y `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (públicas; documentadas
   en `.env.example`). Sin ellas la página se ve y trabaja como en la tanda 0.
4. Pruebas: `demoContrato.test.ts` (todos los casos del contrato), `demoServidor.test.ts` (respuestas,
   15 s, reintento único), `solicitudDemo.test.ts` (textos por caso) y `registro.test.ts` (destino,
   claves, que no se abra nada tras esperar).

**Pendiente antes del "sube":** servidor pilot-v55 publicado; las dos variables en Vercel (Production)
con OK de Luis; prueba de punta a punta en local (página, servidor :8000 y la llave de prueba de
Cloudflare) en 375 y 1440; captura a Luis; el Aviso de Privacidad nuevo (va en la rama legal) suma el
WhatsApp en la sección de la demo. Vuelta atrás: "Promote to Production" del deploy anterior; con el
servidor de vuelta en pilot-v54, la página cae sola a "No pudimos guardar" con el botón de WhatsApp.

## 2026-11-13 — "Solicitar demo" abre WhatsApp directo y el botón de WhatsApp pasa a verde (Luis)

**Decisión (Luis).** Mientras el servidor no reciba las solicitudes de demo, `/registro` no manda los
datos a ninguna base: arma el mensaje y abre WhatsApp en el mismo clic. Es la tanda 0 del plan
`registro_filtro_2026-11-13`; guardar en el servidor llega en la tanda 4. El botón de WhatsApp toma la
forma de "Solicitar demo" en el verde de WhatsApp (opción B, elegida por Luis sobre la muestra).

**Qué pasaba.** El formulario mandaba los datos a la base vieja del sitio, que ya no existe. A todos
les salía "Sin conexión. Verifica tu señal…" en rojo y ninguna solicitud quedó guardada; solo llegaron
las de quien escribió por WhatsApp desde el bloque de emergencia.

**Qué cambia a la vista (`src/app/registro/Formulario.tsx`):**

- Al pulsar "Solicitar demo" (o "Comenzar con Plus") se abre WhatsApp con los datos ya escritos. Si el
  navegador no deja abrir otra pestaña, se va a WhatsApp en la misma.
- Después, la pantalla dice **"Falta un paso, {nombre}"**, sin palomita: "Tu solicitud todavía no nos
  llega: envía el mensaje que ya está escrito y agendamos tu demo." (con Plus: "…y te damos de alta en
  Plus."). Botón verde "Continuar en WhatsApp"; debajo, "¿Sin WhatsApp en este equipo? Envíanos el
  mismo mensaje por correo" (el correo de contacto del pie, con el mismo texto), el número de WhatsApp
  a la vista y "Otras opciones" (redes). Si no hay número configurado, el correo es el botón principal.
- Ya no aparecen "Solicitud recibida", "Quedaste en la lista…", "Te escribimos muy pronto…", "Ya estás
  en la lista", el error rojo ni el bloque "No te quedes fuera…".
- Quien tenía la marca vieja de "ya registrado" en su navegador ya no ve "Ya estás en la lista": esas
  solicitudes se perdieron. Ve la hoja de siempre con su nombre y correo ya escritos.
- Columna izquierda: el renglón 2 pasa a "Nos escribes por WhatsApp. El mensaje ya lleva tus datos;
  contesta alguien del equipo." La entrada de Plus: "Seis datos. Con ellos armamos el mensaje para
  darte de alta por WhatsApp."
- **Botón de WhatsApp:** misma forma que "Solicitar demo" (48 px, esquinas `rounded-xl`, letra de 15 px,
  mismo anillo de foco), fondo `#25D366`, letra `#1a120c` (9.3 a 1) y, al pasar el cursor, `#3be07a`.
  Icono de 16 px y el texto. Se fueron la pastilla, la letra Teko, el degradado, las sombras, el brillo,
  la burbuja y la flecha. Las clases viven en `src/app/registro/botones.ts`.

**Regla que queda.**

1. **La pantalla no dice que algo llegó si no llegó.** Mientras nada se guarde, nada de "recibida",
   "estás en la lista" ni "te escribimos"; tampoco se escriben la marca `bitacoria_registered` ni la
   cuenta local. Cuando la tanda 4 guarde de verdad, el éxito usa una marca con otro nombre.
2. **El salto a WhatsApp va dentro del mismo clic**, sin nada asíncrono antes (ni `await` ni `fetch`):
   tras una espera el navegador bloquea la ventana. `window.open(url, "_blank")` sin `noopener` (con él
   siempre devuelve vacío) y, si no abrió, `window.location.assign(url)`.
3. **`globals.css` no se toca:** el brillo viejo (`.btn-premium-shine`) lo sigue usando `/esia`.
4. Pruebas: `src/lib/__tests__/registro.test.ts` vigila que `Formulario.tsx` no apunte a ningún
   `supabase.co`, que el envío no tenga `await` ni `fetch`, las claves del mensaje, los textos que ya no
   van y las clases del botón; `solicitudDemo.test.ts` prueba los textos por caso, el correo y la regla
   de abrir en pestaña nueva o en la misma.

**Rama legal (`wip/www-salida-2026-10-28`).** Cambia textos que este parche borra (el mensaje de los
15 segundos, los del éxito y los de "ya estás en la lista"). Al juntarla, en esas líneas gana `main`.

**Antes del "sube"** (regla 1 del 12-09): captura del botón verde ya puesto en la página para Luis, en
375 y 1440 de ancho, y el clic probado en teléfono (iPhone con Safari y Android con Chrome). Lo que solo
se puede probar ya publicado (abrir www desde un enlace dentro de Instagram y de Facebook; computadora
sin WhatsApp) se prueba justo después; si falla, "Promote to Production" del deploy anterior (`6b68851`).

## 2026-10-27 — Hero sin campo de correo, planes con el estilo del hero y videos nuevos (JC, sin revisión de Luis)

**Decisión (JC).** JC publicó a `main` (producción) sin el ok de Luis sobre el Preview, por decisión
suya, como el 25-09. La regla 1 del 12-09 queda cumplida por JC y no por Luis. Luis puede revisarlo
y pedir cambios o revertirlo.

**Qué cambia a la vista:**

- **Hero.** Se quita el campo de correo con su leyenda "Te lo volveremos a pedir…". Esto revierte
  la decisión de Luis del 09-09, que lo había dejado. Ahora el bloque es:
  - "Continuar con Google", con contorno, como antes.
  - Un divisor con "o".
  - "Continuar con correo", el único botón relleno.
  - El aviso de privacidad.
  - Debajo, "¿Llevas varias obras o un equipo? **Solicita una demo**" → `/registro`. Es la segunda
    puerta, la de ventas. Mientras el backend de leads no esté en producción, `/registro` no guarda.
    *(Corregido el 2026-11-13: aquí decía además "y ofrece WhatsApp", y no era así. El formulario
    seguía mandando los datos a la base vieja del sitio, que ya no existe, y a todos les salía "Sin
    conexión" en letra roja; WhatsApp solo aparecía debajo, como salida de emergencia. Ver la entrada
    del 2026-11-13.)*

  Los dos botones abren el alta en la app (Draft), sin pasar el correo.
- **Sin el indicador "↓ scroll".** Planes usa el mismo negro del hero (`#060302`), sin la línea de
  arriba ni el halo dorado.
- **Tarjetas de planes:**
  - Vidrio tenue con borde fino.
  - Un solo botón relleno (crema), en Site Manager; los demás con contorno.
  - Precio más limpio: el anterior tachado en gris, no en rojo.
  - Lo que incluye en filas a la izquierda; lo no incluido, atenuado y dicho.
  - "Recomendado" en la letra normal.
  - El selector Mensual/Anual con esquinas cuadradas y la opción activa en crema.

  Datos, precios y enlaces no cambian.
- **Videos de los demos** (hero y páginas de módulo): los nuevos de Smart Log, Smart Concepts y Smart
  Calendar, a 1080p y con portadas nuevas. El carrusel abre con Smart Log y ya no acelera a 1.2x en
  mudo.
- **Logo de `/registro`** en blanco, con el filtro del logo de la portada.

**Para revertir:** en Vercel, "Promote to Production" del deploy anterior (`8e5f1b2`), o `git revert`
de este commit en `main`, sin force.

**Cambio (2026-10-29, JC): los videos se veían a tirones.** Hay dos causas y dos arreglos:

- **Cuadros por segundo.** Smart Log y Smart Concepts se habían publicado a 30, aunque los
  originales son de 60. Ahora van a 60. Smart Calendar sigue en 30 porque así viene el original.
- **Fondo del hero.** Le peleaba la tarjeta gráfica al video:
  - Se quitaron el `filter: blur(90px)` de los blobs y el `backdrop-filter` de la lámina. Eran dos
    desenfoques de pantalla completa recalculados en cada cuadro.
  - La luz del cursor ya no corre en bucle si nada se mueve.

  A la vista el fondo casi no cambia.

**Medido en el navegador:** el video de Smart Log pasó de 28–30 a 60 cuadros por segundo, sin
cuadros perdidos.

**Ese mismo día:**

- **Nombres con versión.** Los videos llevan versión en el nombre (`demo-*-v3.mp4`). Vercel los sirve
  con `max-age` de 4 horas: con el mismo nombre, quien ya había entrado seguía viendo los de 30
  cuadros. **Regla:** cada vez que cambie un video, se le sube la versión.
- **Más calidad.** CRF 21 en vez de 25. El SSIM contra el original sube de 0.9946 a 0.9969. Pesan
  8.2 MB (Smart Log), 16 MB (Smart Concepts) y 9.3 MB (Smart Calendar).

## 2026-09-12 — La barra es solo el logo: ni "Iniciar sesión" ni "Empezar gratis"

**Decisión (Luis).** El sitio vende y enlaza; no autentica ni ofrece entrada a la app a quien ya
tiene cuenta. La barra superior es el logo y su menú, nada más. El embudo hacia la app vive donde
el visitante ya está leyendo: el hero ("Continuar con Google" y el correo abren el alta) y el botón
de cada plan. Quien ya tiene cuenta entra por `app.bitacoria.com`.

**Qué había y cómo llegó ahí.**

- Hasta el 5 de septiembre la barra tenía un único "Acceder" que abría la encuesta de `/registro`.
- El 9 de septiembre (`37ca4e9`, trabajo del embudo www → app) ese "Acceder" se reemplazó por dos
  botones, **Iniciar sesión** (→ `/auth`) y **Empezar gratis** (→ `/auth?mode=register&plan=draft`),
  en cuatro sitios del mismo componente: barra *pill* del hero, barra delgada al hacer scroll, menú
  hamburguesa y panel del logo (`GlobalNavbar.tsx`, `LogoMenu.tsx`).
- Llegó a `main` el 10 de septiembre con el PR #1 ("Enlaces a la app y pie de precios"), y de ahí a
  producción por Vercel.
- El 12 de septiembre Luis los vio en producción, arriba a la derecha del hero, y los quitó los
  dos: primero "Iniciar sesión" y, al ver el Preview, también "Empezar gratis".

**Cuál fue el error.** No fue de código: el enlace funcionaba. Fue de proceso. Un cambio de
*qué ofrece la landing* — un punto de entrada nuevo, visible en el hero — se coló dentro de un PR
cuyo título hablaba de enlaces y precios, y se mergeó sin que Luis viera el resultado en pantalla.
La landing es la cara comercial y su diseño es de Luis; agregar controles ahí es una decisión de
producto, no un detalle de implementación. Además, un "login" en la landing contradice la premisa
del hero ("Continuar con Google" abre el *alta* en la app; el sitio nunca autentica) y confunde a
quién va dirigida la página: prospectos, no usuarios.

**Regla que queda.**

1. En el www, un PR que agregue, quite o mueva **cualquier control visible** (botón, enlace,
   formulario, menú) lo describe en el título y **espera el ok de Luis sobre el Preview de Vercel**
   antes del merge. Copy y precios ya tenían esa regla; ahora también la tiene la UI.
2. La landing **no enlaza a `/auth` sin `mode=register`**, y **la barra (`GlobalNavbar`,
   `LogoMenu`) no enlaza a la app en absoluto**. `loginUrl()` sigue existiendo en
   `src/lib/appUrl.ts` por si algún día cambia la decisión, pero ningún componente lo usa. El test
   `src/components/ui/__tests__/sinInicioDeSesion.test.ts` revienta si alguien vuelve a importarlo,
   escribe "Iniciar sesión" en un componente, o mete `appUrl`/`app.bitacoria.com` en la barra.
   (2026-12-30, JC: única excepción, "Entrar con correo" en `/empezar`; ver esa entrada.)
3. Antes de un despliegue, se mira la página **como la ve un cliente**, en producción, no solo el
   CI. El CI verde de este repo no cubre lo que se ve.

## 2026-09-25 — Reseñas reales en la portada

**Decisión (JC; espera el ok de Luis en el Preview).** La portada muestra, debajo de los planes
(orden hero → planes → reseñas, pedido de JC), una cinta horizontal ("cinta de obra", `ResenasSection`) con reseñas reales de usuarios de
la app: foto de Google o iniciales, nombre abreviado ("Ricardo M."), rol y tipo de obra, estrellas,
el texto tal cual, la respuesta del equipo cuando la hay y el conteo honesto ("4.7 · 12 reseñas").
La reseña **se pide dentro de la app**, después de la prueba gratis; el sitio solo la muestra.
Contrato del backend: `_kit_socio/docs/PARA_LUIS_RESENAS_CONTRATO_2026-09-25.md`.

**Por qué así.** Un bloque de testimonios inventados es lo primero que un residente huele; una
cinta con puras cinco estrellas, lo segundo. Por eso las reseñas salen del backend con cuenta de
Google verificada, se publican también las de 1 a 3 estrellas (con respuesta del equipo; la
moderación solo retira spam, abuso o datos personales) y la sección no aparece hasta tener cinco.

**Regla que queda.**

1. **La sección no enlaza a la app** ni tiene botón de "Deja tu reseña": el sitio no autentica
   (regla del 12 de septiembre) y solo puede opinar quien ya tiene cuenta. La única referencia es
   la nota al pie ("Las reseñas se escriben desde la app, con cuenta de Google verificada").
2. **Con menos de 5 reseñas publicadas la sección no existe en el HTML** (`obtenerResenas()`
   devuelve `null`). Lo mismo si falta `RESENAS_API_URL`, si el backend no responde en 4 s o si la
   respuesta no cumple el contrato. Mejor nada que tres reseñas.
3. **Los datos se leen en el servidor.** `src/app/page.tsx` es componente de servidor: lee la API
   con caché de una hora (`RESENAS_API_URL`, variable de servidor en Vercel) y pasa el resultado a
   `LandingHome`. El navegador nunca habla con la API; la foto solo se acepta si es `https` de
   `*.googleusercontent.com`, y el nombre se vuelve a abreviar aquí por si llegara uno completo.
4. **Es un control visible nuevo**: por la regla 1 del 12 de septiembre, el PR lo describe en el
   título y **espera el ok de Luis sobre el Preview de Vercel** antes del merge. Hasta que el
   backend exponga `GET /api/v1/public/reviews`, la variable no se pone y la portada se ve igual
   que hoy. Para verla en local: `RESENAS_DEMO=true` (datos de ejemplo, nunca en producción).

**Tests.** `src/lib/__tests__/resenas.test.ts` (validación, umbral de 5, red caída, nombre y fecha)
y `src/components/ui/__tests__/resenasSection.test.ts` (render con 5 y no con 4, sin enlaces a la
app, respuesta del equipo, foto o iniciales, flechas y arrastre). Los tests de la cinta reutilizan
el DOM falso de `heroDemoShowcase.entorno.ts`, que pertenece al commit del video móvil: **el commit
de reseñas se sube después (o junto) al del video**; si sube solo, vitest no encuentra el helper y
el CI queda en rojo aunque el código esté bien.

**Publicación (2026-09-25).** JC publicó a `main` (producción) el video del hero en móvil y esta
sección **sin la revisión de Luis sobre el Preview**, por decisión suya: Luis estaba ocupado en otras
tareas. El punto 4 queda así cumplido por JC y no por Luis; Luis puede revisarlo después y pedir
cambios o revertirlo. Lo que cambia a la vista hoy: el video del hero en móvil (16:9, sin botones
encima, reproductor nativo al tocar) y la opacidad del sobretítulo de Planes. La sección de reseñas
no aparece en producción hasta que exista `RESENAS_API_URL` y haya 5 reseñas publicadas.
Para revertir: en Vercel, "Promote to Production" del deploy anterior (`e5d5277`), o `git revert`
de estos commits en `main`, sin force.

**Cambio (2026-10-02, JC).** JC decidió desplegar ya las reseñas y cambia tres reglas de arriba:

- **Publicación automática.** Cada reseña se publica sola al enviarse desde la app, sin moderación
  previa; el backend la devuelve con estado "publicada" al crearla o actualizarla. El super admin
  puede ocultarla después (spam, abuso o datos personales). La nota al pie de la sección sigue
  siendo cierta: se publican todas salvo spam o abuso, solo que el retiro ahora es posterior.
- **La caja aparece desde la primera reseña publicada** (`MINIMO_RESENAS = 1`; antes 5). Esto
  reemplaza el punto 2 ("Mejor nada que tres reseñas"), el "hasta tener cinco" de "Por qué así",
  el umbral de 5 de "Tests" y la condición de 5 publicadas del párrafo de publicación. La sección deja de existir solo con 0 reseñas publicadas o sin backend
  (sin `RESENAS_API_URL`, sin respuesta en 4 s o con una respuesta que no cumple el contrato).
  Con una sola reseña el conteo dice "1 reseña", en singular.
- **Revalidación de 5 minutos** (antes una hora, punto 3): una reseña nueva, o una que el super
  admin ocultó, se refleja en la portada en unos minutos.

Tests ajustados: con 1 publicada la sección se pinta, con 0 no; `revalidate` 300; los datos de
ejemplo cumplen el mínimo.

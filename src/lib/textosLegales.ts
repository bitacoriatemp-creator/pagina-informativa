import {
    CORREO_LEGAL,
    FECHA_CUENTAS_ANTERIORES,
    FECHA_LEGAL,
    FECHA_TEXTOS_COMPLETOS,
    PRECIO_LICENCIA,
    QUIEN_OPERA,
    WHATSAPP_LEGAL,
    conIva,
    type QuienOpera,
} from "./legales";
import { PLAN_PRICING, type PlanDelSitio } from "./planes";

/* ══════════════════════════════════════════════════════════════
   Términos y Condiciones y Aviso de Privacidad (versión 2026-12-26)
   ──────────────────────────────────────────────────────────────
   Pedido de JC del 2026-12-23: textos más completos, con el permiso para
   contactar a quien se registra por correo y WhatsApp. Parten del borrador de
   Luis de octubre (wip/legales-2026-10-12), corregido contra lo que hacen hoy
   el servidor (pilot-v103), la app (d730696) y esta página.

   2026-12-26 (JC): el contacto es por correo, WhatsApp o llamada, y dice que
   es para darte seguimiento y hacer un diagnóstico de tu obra. La casilla
   “Prefiero no recibir mensajes comerciales” se quitó del registro de la app;
   a quien la marcó se le respeta (sección 5.4 del Aviso).

   Reglas para editarlos:
   - Solo lo que BitacorIA hace hoy. Si cambia el producto, cambia el texto.
   - Trato de tú (decisión de Luis del 2026-10-11).
   - Un texto nuevo lleva versión nueva en src/lib/legales.ts y en el servidor.
   - Los precios salen de src/lib/planes.ts: no se escriben a mano.

   Formato: cada bloque es un párrafo (texto) o una lista (arreglo de textos).
   Lo que va entre ** ** se pinta en negritas. Nada más.
   ══════════════════════════════════════════════════════════════ */

export type BloqueLegal = string | readonly string[];

export interface SeccionLegal {
    titulo: string;
    cuerpo: readonly BloqueLegal[];
}

export interface TextoLegal {
    /** Lo más importante, en pocas líneas. Va antes de las secciones. */
    resumen: readonly string[];
    secciones: readonly SeccionLegal[];
}

/* ────────────── Quién opera BitacorIA (ver legales.ts) ────────────── */

const LEY_DATOS =
    "la Ley Federal de Protección de Datos Personales en Posesión de los Particulares y su Reglamento (“la Ley”)";

export function parrafosResponsable(quien: QuienOpera | null): string[] {
    if (quien) {
        const rfc = quien.rfc ? `, con RFC ${quien.rfc}` : "";
        return [
            `${quien.nombre}${rfc} y domicilio en ${quien.domicilio}, opera la plataforma BitacorIA (app.bitacoria.com) y el sitio www.bitacoria.com (“BitacorIA” o “nosotros”), y es responsable del uso y la protección de tus datos personales, conforme a ${LEY_DATOS}.`,
        ];
    }
    return [
        `BitacorIA es el nombre comercial con el que operamos la plataforma (app.bitacoria.com) y el sitio www.bitacoria.com. Quien opera BitacorIA (“BitacorIA” o “nosotros”) es responsable del uso y la protección de tus datos personales, conforme a ${LEY_DATOS}.`,
        "Si necesitas el nombre completo o la razón social y el domicilio de quien opera BitacorIA, por ejemplo para un contrato, una factura o una notificación, pídelos en los medios de contacto de esta sección y te los damos.",
    ];
}

export function parrafoOperador(quien: QuienOpera | null): string {
    const contacto = `Nos encuentras en ${CORREO_LEGAL} y, por WhatsApp o teléfono, en el ${WHATSAPP_LEGAL}.`;
    if (quien) {
        const rfc = quien.rfc ? `, con RFC ${quien.rfc}` : "";
        return `1.1 BitacorIA es una plataforma en línea para llevar obras de construcción. La opera ${quien.nombre}${rfc} y domicilio en ${quien.domicilio} (“BitacorIA” o “nosotros”). ${contacto}`;
    }
    return `1.1 BitacorIA es el nombre comercial de una plataforma en línea para llevar obras de construcción (“BitacorIA” o “nosotros”). ${contacto} Si necesitas el nombre completo o la razón social y el domicilio de quien la opera, por ejemplo para contratar, facturar o hacer una reclamación, pídelos por esos medios y te los damos antes de que pagues.`;
}

/* ───────────────────────── Precios de la tabla ───────────────────────── */

function plan(clave: PlanDelSitio) {
    const encontrado = PLAN_PRICING.find((p) => p.planKey === clave);
    if (!encontrado) throw new Error(`Falta el plan ${clave} en planes.ts`);
    return encontrado;
}

function precios(clave: PlanDelSitio): string {
    const p = plan(clave);
    return (
        `**$${p.priceMonthly} al mes más IVA (${conIva(p.priceMonthly)} con IVA)**, ` +
        `o $${p.priceAnnual} al mes más IVA pagando un año por adelantado ` +
        `($${p.annualTotal} más IVA, ${conIva(p.annualTotal)} en total)`
    );
}

const MENSUAL_PLUS = conIva(plan("plus").priceMonthly);
const MENSUAL_PRO = conIva(plan("resident").priceMonthly);
const MENSUAL_MAX = conIva(plan("manager").priceMonthly);

/* ═══════════════════════════ TÉRMINOS ═══════════════════════════ */

export const TERMINOS: TextoLegal = {
    resumen: [
        "BitacorIA te ayuda a llevar tu obra: catálogo, calendario y bitácora. La inteligencia artificial propone y tú decides, así que revisa lo que te propone antes de usarlo (cláusula 11).",
        "Tu información es de tu empresa y no la vendemos (cláusula 9).",
        "Si pagas Plus, Pro o Max mensual en línea, **el cargo se repite cada mes hasta que canceles**. Puedes cancelar cuando quieras y sin penalización (cláusula 7).",
        "Si tu plan vence, tienes 30 días de solo lectura para descargar tus PDF, y nada se borra solo (cláusula 8).",
        "Los reportes y la firma de BitacorIA no sustituyen la bitácora oficial ni a los profesionales responsables de tu obra (cláusula 12).",
        "Te contactamos por correo, WhatsApp o llamada para darte seguimiento. Puedes pedirnos que dejemos de hacerlo sin perder tu cuenta (cláusula 15).",
    ],
    secciones: [
        {
            titulo: "1. Quiénes somos y cómo aceptas",
            cuerpo: [
                parrafoOperador(QUIEN_OPERA),
                "1.2 Estos Términos son el contrato entre BitacorIA y quien crea una cuenta, la usa o contrata un Plan (“tú”). Si lo haces para una empresa, declaras que puedes contratar a su nombre: el contrato y los pagos son de la empresa. Si entras por una invitación, te tocan las reglas de uso y de cuidado de la información, no los pagos. En los dos casos, cada persona responde por cómo usa su acceso.",
                "1.3 Los aceptas, junto con el Aviso de Privacidad, al crear tu cuenta con tu correo, con Google o por una invitación; al marcar la casilla de aceptación, cuando te la mostramos; y, si contratas Plus en www.bitacoria.com, al enviar tu solicitud y al pagarlo. Si nuestro equipo te abre la cuenta, antes te mandamos estos textos para que nos confirmes que los aceptas. Aceptar por medios electrónicos te obliga igual que firmar en papel. Si creaste tu cuenta desde noviembre de 2026, guardamos cuándo y por dónde aceptaste. Conservamos cada versión de estos textos con su fecha: si quieres una copia de la que aceptaste, pídela y te la mandamos por correo.",
                "1.4 Para usar BitacorIA debes tener al menos 18 años. Si no estás de acuerdo con estos Términos, no crees una cuenta.",
                `1.5 Si ya tenías cuenta antes del ${FECHA_TEXTOS_COMPLETOS}, te avisamos por correo o en la app. Esta versión te aplica 30 días después de ese aviso y nunca antes del ${FECHA_CUENTAS_ANTERIORES}, salvo que la aceptes antes. Lo que te perjudique no aplica al Periodo que ya pagaste (cláusula 22.2), y lo que limita nuestra responsabilidad solo te aplica si lo aceptas (cláusula 22.3). Si no estás de acuerdo, puedes cancelar como dice la cláusula 22.2. Mientras tanto sigue vigente la versión anterior.`,
            ],
        },
        {
            titulo: "2. Palabras que usamos",
            cuerpo: [
                [
                    "**Empresa:** la cuenta de tu organización en BitacorIA, aunque sea de una sola persona.",
                    "**Administrador:** quien puede manejar la cuenta de la empresa, su equipo y su plan.",
                    "**Usuario:** cada persona con acceso.",
                    "**Obra:** cada proyecto que das de alta.",
                    "**Tu contenido:** todo lo que tú o tu equipo capturan o suben: datos de la obra, catálogos, precios, cronogramas, notas, fotos, documentos, firmas y mensajes.",
                    "**Plan:** el nivel de servicio contratado (Anexo A).",
                    "**Periodo:** el tiempo que cubre cada pago: un mes, un año o los 12 meses de la licencia.",
                ],
            ],
        },
        {
            titulo: "3. El servicio",
            cuerpo: [
                "3.1 BitacorIA te ayuda a llevar obras de construcción con tres módulos y un asistente con inteligencia artificial: Smart Concepts (catálogo de conceptos y precios), Smart Calendar (cronograma) y Smart Log (bitácora diaria y reportes).",
                "3.2 Smart BIM Sync conecta tu catálogo, tu cronograma y tu bitácora: cuando confirmas un avance, se actualiza lo ejecutado. No lee ni genera modelos 3D, y cambiar el catálogo no reprograma tu obra.",
                "3.3 El servicio está hecho para obras en México y trabaja con su normativa (cláusula 12.2).",
                "3.4 Las funciones y los límites de cada Plan son los de la tabla vigente cuando contratas (Anexo A). Podemos mejorar y cambiar la plataforma, pero durante un Periodo que ya pagaste no quitamos ni reducimos lo esencial de tu Plan, salvo por una causa legal o de seguridad. Si eso pasa, te avisamos y puedes cancelar con la devolución proporcional de lo que no usaste.",
                "3.5 Necesitas internet y un navegador actualizado. Algunas funciones piden permiso para usar la cámara, el micrófono o la ubicación de tu dispositivo; si no lo das, esa función no estará disponible y lo demás sigue igual.",
                "3.6 Los archivos que subes tienen límites de formato y tamaño, que la app te muestra al subirlos. En el plan gratis también limitamos cuántos puedes subir al día.",
            ],
        },
        {
            titulo: "4. Tu cuenta y tu equipo",
            cuerpo: [
                "4.1 Los datos de tu cuenta deben ser verdaderos y estar al día. Cuida tu contraseña y no la compartas. Eres responsable de lo que se haga con tu cuenta, salvo que el acceso se deba a una falla nuestra o ya nos hubieras avisado.",
                "4.2 El administrador de la empresa decide quién entra y con qué rol (administrador o miembro), y responde por las personas que invita. **Todas las personas de tu empresa ven todas sus obras:** todavía no hay acceso por obra, así que invita solo a quien deba verlas todas.",
                "4.3 Solo un administrador puede dar de alta, editar o eliminar obras, aprobar el catálogo, administrar al equipo y pedir o pagar un Plan. Las invitaciones pendientes cuentan dentro del límite de usuarios de tu Plan.",
                "4.4 Si das de baja a alguien, pierde el acceso. Lo que registró se queda en la obra.",
                "4.5 Cada persona usa su propio usuario.",
                "4.6 Para proteger la plataforma limitamos cuántas cuentas gratis nuevas se abren al día, podemos pedirte una verificación contra programas automáticos y limitamos los intentos de acceso.",
                "4.7 Si crees que alguien usa tu cuenta sin permiso, avísanos de inmediato.",
                "4.8 Si dentro de tu empresa hay un desacuerdo sobre quién administra la cuenta, nos guiamos por quien la contrató y por los documentos que acrediten quién representa a la empresa.",
            ],
        },
        {
            titulo: "5. Plan gratis (Draft)",
            cuerpo: [
                "5.1 Draft es gratis y es para probar BitacorIA. Incluye 1 obra, 1 usuario y una prueba con inteligencia artificial que **no se renueva**:",
                [
                    "10 consultas al asistente en total para tu empresa (un mensaje con hasta 2 fotos cuenta como una consulta);",
                    "1 catálogo de prueba: uno generado con IA, de hasta 30 conceptos, o uno completo, importado de tu archivo;",
                    "1 cronograma de prueba;",
                    "el análisis con IA de las fotos de una hoja del día, una sola vez;",
                    "hasta 2 fotos por hoja del día en la bitácora.",
                ],
                "Además, una vez al día tu empresa puede mandar al asistente una foto con su nota sin gastar consulta, aunque ya no le queden: es la foto diaria. Se renueva a las 00:00 (hora del centro de México).",
                "No incluye descarga de PDF, dictado por voz ni envío de documentos al asistente.",
                "5.2 Confirmar o cancelar lo que propone el asistente y registrar el avance del día no gastan consultas.",
                "5.3 La prueba con IA tiene su propio tope diario y puede pausarse por el resto del día cuando el uso de IA del conjunto de las cuentas gratis llega a cierto nivel. Mientras está en pausa tampoco puedes usar la foto diaria. Lo demás sigue funcionando y tus consultas no se pierden.",
                "5.4 Si nuestro equipo te abrió una cuenta de prueba con fecha de fin, al terminar puedes seguir viendo y descargando tu información, pero ya no capturar, hasta que contrates un Plan.",
                "5.5 Podemos cambiar los límites de Draft; si lo hacemos, actualizamos la cláusula 5.1. Si pagas Plus, esos cambios no te quitan nada durante el Periodo que ya pagaste (cláusula 3.4). También podemos suspender cuentas gratis que se usen para abusar del servicio (cláusula 17). Draft se ofrece “tal como está”, sin compromiso de disponibilidad. Nada de esto afecta tus derechos sobre tus datos ni los que te da la ley.",
            ],
        },
        {
            titulo: "6. Planes de pago y cobro",
            cuerpo: [
                "6.1 Quien pide o paga un Plan declara que puede contratar a nombre de la empresa. Dentro de la app solo puede hacerlo un administrador.",
                "6.2 Cómo se contrata cada uno:",
                [
                    "**Pro y Max mensual:** en la app, en Suscripción, y se pagan ahí mismo con el enlace de Mercado Pago.",
                    "**Pro y Max anual, Ultra y la licencia de proyecto:** se piden en la app y te mandamos a tu correo (y a tu WhatsApp, si nos lo das) el enlace de pago o los datos para una transferencia.",
                    "**Plus:** se pide en la app, en Suscripción, o en www.bitacoria.com/registro. El mensual se puede pagar ahí mismo con Mercado Pago; el anual se acuerda con nuestro equipo. Si lo pides en la página, te escribimos para dejar lista tu cuenta.",
                ],
                "6.3 Activamos tu Plan el mismo día en que confirmamos tu pago. Si en Plus tardamos más en dejarlo listo, esos días no cuentan en tu Periodo; y si no podemos darte algo de lo que incluye, te lo decimos y puedes cancelar con la devolución completa.",
                "6.4 Los precios están en pesos mexicanos. En el Anexo A ves cada precio sin IVA y el total con IVA, y antes de pagar siempre ves el total. No cobramos comisiones aparte de ese total. Si tu banco te cobra algo por su cuenta, eso lo define tu banco.",
                "6.5 Siempre te damos un comprobante de tu pago. Si necesitas factura (CFDI), pídela al pagar y mándanos tus datos fiscales.",
                "6.6 No te pedimos ni guardamos los datos de tu tarjeta: el pago lo procesa Mercado Pago o tu banco, con sus propias condiciones.",
                "6.7 Si cambia el precio de un Plan, no afecta el Periodo que ya pagaste. Si tienes un cargo mensual, te avisamos con al menos 30 días de anticipación y te pedimos aceptar el precio nuevo. Si no lo aceptas, no te lo cobramos: detenemos el cargo y tu Plan termina al final del Periodo que ya pagaste.",
                "6.8 Las promociones, descuentos y cortesías valen por el tiempo y con las condiciones que se anuncien.",
            ],
        },
        {
            titulo: "7. Vigencia, cargos mensuales, cancelación y devoluciones",
            cuerpo: [
                "7.1 El Plan mensual dura un mes desde que se activa. El anual dura doce meses y se paga por adelantado, al precio de pago anual del Anexo A. La licencia de proyecto dura doce meses y cubre una obra.",
                `7.2 **Pago mensual en línea: el cargo se repite.** Si pagas Plus, Pro o Max mensual con el enlace de Mercado Pago, contratas una suscripción: Mercado Pago cobra a tu tarjeta, cada mes, el total de tu Plan con IVA hasta que canceles. El primer cargo se hace al pagar y después se repite cada mes; la fecha de cada cargo te la decimos en el aviso de la cláusula 7.4. Si cambias de Plan o pasas a pago anual, detenemos el cargo mensual anterior. Los totales vigentes son ${MENSUAL_PLUS} al mes en Plus, ${MENSUAL_PRO} en Pro y ${MENSUAL_MAX} en Max.`,
                "7.3 **Lo que no se renueva solo:** los planes anuales, Ultra, la licencia de proyecto y lo que pagues por transferencia. Para seguir, pides el siguiente Periodo y lo pagas.",
                "7.4 **Te avisamos antes.** Si tienes un cargo mensual, te avisamos por correo al menos 5 días naturales antes de cada cargo: cuánto es, qué día se hace y cómo cancelar sin penalización. Es solo un recordatorio: no tienes que pedir ni pagar tu Plan otra vez, aunque el correo o la app te ofrezcan renovar. En los demás planes te avisamos unos 7 días antes de que termine tu Periodo.",
                "7.5 **Cómo cancelar.** Cuando quieras y sin penalización. Un administrador de la empresa lo pide desde Ayuda en la app, desde el correo de la cuenta o por WhatsApp. La cancelación cuenta desde que la pides: detenemos los cargos siguientes y te lo confirmamos por correo. Conservas tu Plan hasta el final del Periodo que ya pagaste, salvo que te devolvamos lo que no usaste: en ese caso, termina cuando hacemos la devolución (cláusula 8.3).",
                "7.6 **Devoluciones:**",
                [
                    "Plan mensual: no hay devolución del mes en curso. Si se te cobra un mes después de que pediste cancelar, te devolvemos ese cargo completo en un máximo de 5 días hábiles.",
                    "Plan anual: puedes cancelar cuando quieras y te devolvemos en proporción los meses completos que no hayas usado.",
                    "Licencia de proyecto: devolución completa dentro de los 10 días hábiles siguientes a tu pago si todavía no la usas en una obra; después, sin devolución.",
                    "Si te cobramos de más, te devolvemos la diferencia, y si pagas dos veces por error, el segundo pago completo, en un máximo de 5 días hábiles.",
                    "Las demás devoluciones se hacen en un máximo de 10 días hábiles. Siempre usamos el mismo medio con el que pagaste, salvo que aceptes otro.",
                    "Lo que dicen estos puntos del plan mensual, del anual y de la licencia es para cuando cancelas porque quieres. Si cancelas por algo de las cláusulas 3.4, 6.3, 7.7, 21, 22 o 23, o si cerramos tu cuenta (cláusula 17), vale la devolución que dice esa cláusula.",
                ],
                "7.7 Lo anterior no limita lo que te da la ley. Si el servicio de tu Plan no se presta o es deficiente por causa nuestra, te corresponde la devolución o la bonificación que marca la Ley Federal de Protección al Consumidor. Si la ley te da un plazo para arrepentirte de la compra, lo respetamos.",
                "7.8 La activación de cada Periodo la hace nuestro equipo. Si ya se hizo el cargo y tu cuenta aparece vencida, escríbenos: lo corregimos y no pierdes días pagados. Si no reconoces un cargo, avísanos para aclararlo; también puedes reclamarlo con tu banco.",
            ],
        },
        {
            titulo: "8. Si tu plan vence, cancelas o quieres borrar todo",
            cuerpo: [
                "8.1 Durante los **30 días** siguientes al fin de tu Periodo, tu empresa queda en **solo lectura**: tú y tu equipo pueden ver sus obras y descargar en PDF la bitácora, el cronograma y lo que ya estaba guardado, pero no capturar, usar la IA, generar reportes nuevos con IA, crear obras, invitar ni borrar. Aplica a los planes y a la licencia. Te avisamos en la app y por correo, y puedes renovar en cualquier momento.",
                "8.2 Pasados los 30 días, tu cuenta pasa al plan gratis. No se borra nada. Si tienes más de una obra, solo la de movimiento más reciente queda abierta para capturar y las demás quedan para consulta. Aplican los límites del plan gratis: sin PDF, sin obras nuevas, sin invitar y con lo que quede de la prueba con IA. Las personas que ya estaban en tu equipo siguen entrando y pueden capturar en la obra abierta. Al contratar de nuevo, recuperas todo.",
                "8.3 **Cuándo no hay 30 días.** Si cancelas y te devolvemos lo que no usaste, o si un pago que ya habíamos confirmado se cancela o lo regresa tu banco, tu cuenta pasa al plan gratis al momento. Antes de hacer la devolución te lo recordamos, para que descargues tus PDF. Devolverte un cargo hecho por error, o cobrado después de que cancelaste, no afecta tu Plan ni esos 30 días. Si no pasa el cargo del mes que sigue, por ejemplo porque venció tu tarjeta, tu Plan termina al final del Periodo que ya pagaste y sí tienes los 30 días de la cláusula 8.1.",
                "8.4 **Nada se borra solo.** Tu información sigue guardada después de vencer o cancelar, salvo que nos pidas borrarla. Si eliminas una obra en la app, deja de aparecer para tu equipo, pero su información sigue guardada hasta que nos pidas el borrado definitivo.",
                "8.5 **Borrado a petición.** Quien contrató el Plan o un administrador de tu empresa puede pedirnos que borremos la información de la empresa, desde Ayuda en la app, desde el correo de la cuenta o por WhatsApp (en ese caso te pedimos confirmarlo desde ese correo). Te lo confirmamos por correo y lo hacemos en un máximo de 5 días hábiles. Te decimos qué se borró, qué conservamos (los datos de facturación que pide la ley, los correos sobre tus pagos y sobre tu solicitud, y el registro de quién hizo cada cambio y de uso de la IA, como explica la sección 8 del Aviso de Privacidad) y cuándo vencen las copias de respaldo que todavía la contengan. Los datos de las personas de tu empresa se borran o se vuelven anónimos. Si tienes un cargo mensual, lo detenemos al recibir tu solicitud. El borrado no se puede deshacer: descarga antes tus PDF, mientras tengas un Plan de pago o estés en los 30 días de solo lectura.",
                "8.6 Hoy puedes descargar tu información en PDF con un Plan de pago o durante los 30 días de solo lectura, y algunos reportes en Word, CSV o Excel. No ofrecemos la exportación completa de la base de datos.",
            ],
        },
        {
            titulo: "9. Tu información es tuya; la plataforma es nuestra",
            cuerpo: [
                "9.1 Tu contenido es de tu empresa.",
                "9.2 Nos das permiso de guardarlo, respaldarlo, procesarlo (también con inteligencia artificial, cláusula 11) y mostrarlo a las personas de tu empresa, solo mientras esté guardado con nosotros y para prestarte el servicio, darte soporte, cuidar la seguridad y revisar fallas. También podemos revisarlo para mejorar cómo funciona la plataforma, salvo que nos digas que no (sección 4.2 del Aviso de Privacidad). Los datos de otras personas que aparezcan ahí no los usamos para nada más.",
                "9.3 No vendemos tu contenido ni lo usamos para entrenar modelos de inteligencia artificial propios.",
                "9.4 Podemos usar cifras generales que no identifican a ninguna persona, empresa ni obra, como cuántas obras hay registradas.",
                "9.5 La plataforma, su código, sus catálogos de referencia, sus marcas y sus diseños son de BitacorIA. Te damos permiso de usarla mientras tu cuenta esté activa. Ese permiso es limitado, no es exclusivo y no se puede pasar a otra persona.",
                "9.6 Los PDF y reportes que generas son tuyos: úsalos y compártelos como quieras.",
                "9.7 Si subes el logo de tu empresa, confirmas que tienes derecho a usarlo. No usamos tu nombre ni tu logo para anunciarnos sin tu permiso.",
                "9.8 Si nos mandas sugerencias, podemos usarlas sin pagarte por ellas.",
            ],
        },
        {
            titulo: "10. Datos de otras personas en tu contenido",
            cuerpo: [
                "10.1 Si tu contenido incluye datos de otras personas, como trabajadores en fotos, notas o incidencias, tu empresa decide qué se captura y es responsable de tener derecho a hacerlo y de informarles.",
                "10.2 Nosotros tratamos esos datos por cuenta de tu empresa (como encargados, según la ley de datos personales). Eso quiere decir que:",
                [
                    "los usamos solo para lo que autoriza la cláusula 9.2 y según lo que tú haces en la plataforma;",
                    "los mantenemos confidenciales y aplicamos medidas de seguridad;",
                    "no los pasamos a nadie más, salvo a nuestros proveedores, cuando tú lo pidas o cuando lo exija una autoridad;",
                    "te ayudamos a contestar si una de esas personas ejerce sus derechos;",
                    "y los borramos cuando nos lo pides al terminar (cláusula 8.5).",
                ],
                "10.3 Autorizas que nos apoyemos en los proveedores que nombran las secciones 6 y 7 del Aviso de Privacidad. Si cambian, lo publicamos ahí.",
                "10.4 No registres datos de salud ni otros datos sensibles, salvo que sean necesarios para la bitácora y tengas el permiso que pide la ley. No subas fotos en las que se reconozca a menores de edad.",
            ],
        },
        {
            titulo: "11. Inteligencia artificial",
            cuerpo: [
                "11.1 Varias funciones usan inteligencia artificial de Google (Vertex AI).",
                "11.2 **El asistente propone y tú decides.** No anota nada en tu obra (bitácora, incidencias, materiales, catálogo o cronograma) sin que lo confirmes. Lo que capturas tú directamente en las pantallas se guarda al guardarlo, y los PDF que pides se generan al pedirlos.",
                "11.3 **La IA puede equivocarse.** Los conceptos, cantidades, precios, duraciones, cronogramas, lecturas de fotos y documentos, transcripciones, citas de normativa y respuestas del asistente son propuestas y referencias. Revísalas con tu criterio técnico antes de presupuestar, contratar, firmar, cobrar o construir.",
                "11.4 **Límites de uso.** En Pro, Max, Ultra y la licencia, la IA incluida tiene un tope por semana para toda tu empresa, que se renueva el lunes a las 00:00, y topes de seguridad por día (de consumo y de número de usos), que se renuevan a las 00:00 (hora del centro de México). Plus tiene tope por día. Draft tiene la prueba de la cláusula 5. En los planes que se manejan en la app, Suscripción te muestra en porcentaje cuánto llevas y, si un tope te detiene, la app te lo dice. Un trabajo largo, como armar un catálogo o leer un PDF, no empieza si no alcanza lo que queda.",
                "11.5 Al llegar al tope, las funciones de IA se pausan hasta que se renueve. Ver, capturar en las pantallas y descargar tus PDF sigue funcionando.",
                "11.6 Para proteger el servicio, la plataforma tiene además un tope general por día. Si se alcanza, o si falla el sistema que lo mide, la IA se pausa para todos hasta el día siguiente o hasta que se restablezca. Si eso te impide usar lo que incluye tu Plan de pago, aplica la cláusula 7.7.",
            ],
        },
        {
            titulo: "12. Lo que BitacorIA no es",
            cuerpo: [
                "12.1 BitacorIA no sustituye al Director Responsable de Obra, a los corresponsables, a los peritos, a los proyectistas ni a la autoridad. Las decisiones técnicas, la responsiva y las firmas oficiales son tuyas y de esos profesionales.",
                "12.2 La información sobre normativa se basa en el Reglamento de Construcciones para el Distrito Federal y sus Normas Técnicas Complementarias (Ciudad de México), en las Normas Oficiales Mexicanas federales y, cuando los tenemos, en reglamentos locales. La de tu estado o municipio puede ser distinta: verificarla y aplicarla te toca a ti.",
                "12.3 Los registros y PDF de BitacorIA te apoyan en el control de tu obra. **No sustituyen la bitácora oficial** que te exijan la ley, la autoridad o tu contrato.",
                "12.4 La firma que dibujas en un reporte es una imagen dentro del PDF. No usa certificado del SAT ni lleva sello de tiempo ni constancia de conservación. Si la ley o tu contrato piden otro tipo de firma, usa esa.",
                "12.5 Los precios, cantidades y duraciones son estimaciones con base en lo que nos das y en referencias de mercado. No son una cotización ni una garantía de costo o de plazo.",
                "12.6 En la app, una hoja del día ya guardada no se edita. Si algo está mal, agrega una nota que lo corrija; así se conserva la historia de la obra.",
            ],
        },
        {
            titulo: "13. Disponibilidad y respaldos",
            cuerpo: [
                "13.1 Hacemos lo razonable para que el servicio esté disponible, pero no garantizamos un porcentaje de disponibilidad: puede haber mantenimientos o fallas. Si el servicio de tu Plan de pago no se presta por causa nuestra, aplica la cláusula 7.7.",
                "13.2 Respaldamos la base de datos (catálogos, cronogramas, notas y presupuestos) todos los días. Cada copia se borra a los 14 días y queda hasta 7 días más en la papelera del proveedor.",
                "13.3 Las fotos y los archivos se guardan aparte y pueden tener copias menos frecuentes. Conserva tus originales y descarga tus PDF de vez en cuando.",
            ],
        },
        {
            titulo: "14. Soporte",
            cuerpo: [
                "14.1 En todos los planes puedes pedir ayuda dentro de la app, por correo y por WhatsApp.",
                "14.2 Contestamos lo antes posible en días y horas hábiles, pero no garantizamos un tiempo de respuesta.",
                "14.3 En Max y Ultra el soporte es directo con el equipo fundador.",
                "14.4 Para ayudarte podemos necesitar ver tu cuenta. Nunca te pedimos tu contraseña.",
            ],
        },
        {
            titulo: "15. Cómo nos comunicamos contigo",
            cuerpo: [
                "15.1 **Mensajes de tu cuenta.** Te escribimos al correo de tu cuenta y, si nos lo diste, a tu WhatsApp, para lo necesario del servicio: acceso, seguridad, invitaciones, pagos, vencimientos, soporte y cambios a estos Términos. Mantén tus datos al día para que te lleguen.",
                "15.2 **Seguimiento y mensajes comerciales.** Al registrarte aceptas también que BitacorIA te contacte por correo, WhatsApp o llamada para darte seguimiento, hacer un diagnóstico de tu obra, contarte novedades y ofrecerte sus planes. No es condición para usar el servicio: puedes decir que no cuando quieras, gratis y sin perder tu cuenta. Contesta BAJA al mensaje, dilo en la llamada o sigue lo que dice la sección 5 del Aviso de Privacidad. BAJA solo detiene el seguimiento y los mensajes comerciales: no cancela tu Plan ni tus cargos (cláusula 7.5) ni cierra tu cuenta (cláusula 17.4).",
                `15.3 Tú nos escribes a ${CORREO_LEGAL}, por WhatsApp al ${WHATSAPP_LEGAL} o desde Ayuda en la app.`,
            ],
        },
        {
            titulo: "16. Uso aceptable",
            cuerpo: [
                "No puedes:",
                [
                    "usar la plataforma para algo ilegal, para engañar a otras personas o para falsear registros de una obra;",
                    "intentar entrar a la información de otras empresas, o saltarte los límites o la seguridad del servicio;",
                    "compartir un mismo usuario entre varias personas para evitar el límite de tu Plan;",
                    "abrir varias cuentas gratis para repetir la prueba, ni crear cuentas en masa;",
                    "automatizar el uso de la IA o extraer datos con programas automáticos;",
                    "copiar, descompilar, revender o rentar la plataforma, o usarla para hacer un producto que compita con ella;",
                    "subir programas maliciosos, contenido que viole derechos de otras personas o información que no tienes derecho a usar.",
                ],
            ],
        },
        {
            titulo: "17. Suspensión y cierre de cuentas",
            cuerpo: [
                "17.1 Solo podemos suspender o cerrar una cuenta si incumple estos Términos, si pone en riesgo la seguridad de la plataforma o de otras personas, o si lo ordena una autoridad. La falta de pago se maneja como dice la cláusula 8.",
                "17.2 Te avisamos por correo con el motivo y te damos 5 días hábiles para corregir o aclarar, salvo que haya un riesgo de seguridad, un daño a otras personas o una orden de autoridad.",
                "17.3 Si cerramos la cuenta, puedes pedirnos dentro de los 30 días siguientes tus PDF, salvo que la ley lo impida. Si el cierre no fue por tu culpa, te devolvemos lo que pagaste y no usaste. Si fue porque incumpliste estos Términos, te devolvemos lo mismo que si hubieras cancelado por tu cuenta (cláusula 7.6) y respondes por los daños que hayas causado (cláusula 20).",
                "17.4 Un administrador puede cerrar la cuenta de la empresa cuando quiera: lo pide desde Ayuda o desde el correo de la cuenta, y al recibirlo detenemos también los cargos siguientes. Cerrar la cuenta no borra tu información: si quieres que la borremos, dínoslo (cláusula 8.5). Si entraste por una invitación y solo quieres salir, pídeselo a tu administrador o escríbenos.",
                "17.5 Si algún día dejamos de ofrecer BitacorIA, te avisamos con al menos 30 días de anticipación para que descargues tu información, y te devolvemos lo que pagaste y no usaste.",
            ],
        },
        {
            titulo: "18. Confidencialidad",
            cuerpo: [
                "18.1 Tratamos tu contenido como confidencial. Solo lo ven las personas de tu empresa, nuestros proveedores en lo que haga falta para el servicio y el personal autorizado de BitacorIA que explica la sección 7 del Aviso de Privacidad.",
                "18.2 Si te compartimos algo que no es público, como un precio especial o una función en prueba, no lo difundas sin preguntarnos.",
                "18.3 Esto no aplica a lo que ya es público ni a lo que haya que entregar por orden de autoridad.",
            ],
        },
        {
            titulo: "19. Hasta dónde respondemos",
            cuerpo: [
                "19.1 Respondemos por cumplir estos Términos y la ley.",
                "19.2 Si contratas para una empresa y la Ley Federal de Protección al Consumidor no te aplica, nuestra responsabilidad total se limita a lo que pagaste en los 12 meses anteriores al hecho que la originó, y no respondemos por ganancias perdidas ni por daños indirectos.",
                "19.3 No respondemos por decisiones técnicas o económicas tomadas con propuestas de la IA sin revisarlas, por información equivocada que capture tu equipo, ni por fallas de tu internet, de tu dispositivo o de servicios que contratas por tu cuenta.",
                "19.4 Estos límites no aplican cuando actuemos con mala intención (dolo), cuando incumplamos la protección de tus datos personales ni en lo que la ley no permita limitar.",
            ],
        },
        {
            titulo: "20. De qué respondes tú",
            cuerpo: [
                "Respondes por los daños que causes si subes contenido que no tenías derecho a usar, si usas la cuenta contra la ley o si incumples la cláusula 16. No respondes por fallas nuestras.",
            ],
        },
        {
            titulo: "21. Causas fuera de control",
            cuerpo: [
                "Ni tú ni nosotros respondemos por no cumplir a tiempo cuando la causa es de fuerza mayor o caso fortuito, como un desastre natural, una falla general de internet o de energía, o un acto de autoridad. Quien esté en esa situación avisa a la otra parte y retoma lo pendiente en cuanto pueda. Si por eso no puedes usar lo que ya pagaste durante más de 15 días seguidos, puedes cancelar con la devolución de lo que no usaste.",
            ],
        },
        {
            titulo: "22. Cambios a estos Términos",
            cuerpo: [
                "22.1 Podemos cambiar estos Términos. Publicamos cada versión en www.bitacoria.com con su fecha y, si el cambio te afecta, te avisamos por correo o dentro de la app con al menos 30 días de anticipación.",
                "22.2 Los cambios que te perjudiquen no aplican al Periodo que ya pagaste: valen a partir del siguiente. Si no estás de acuerdo, puedes cancelar antes de que apliquen, con la devolución de lo que pagaste y no usaste.",
                "22.3 Si el cambio es de precio, de funciones esenciales, de responsabilidad o de un uso nuevo de tus datos que necesite tu permiso, te pedimos aceptarlo.",
            ],
        },
        {
            titulo: "23. Si alguien toma tu lugar o el nuestro",
            cuerpo: [
                "23.1 Para pasar tu cuenta a otra persona o empresa, avísanos antes para acreditar el cambio.",
                "23.2 Si la operación de BitacorIA pasa a otra persona o empresa, el contrato sigue con estas mismas condiciones y te avisamos antes quién es. Si no estás de acuerdo, puedes cancelar con la devolución de lo que pagaste y no usaste.",
            ],
        },
        {
            titulo: "24. Reglas generales",
            cuerpo: [
                "24.1 Estos Términos, el Aviso de Privacidad y el Plan que contrataste son todo el acuerdo entre tú y BitacorIA. Si firmamos contigo un contrato por separado, manda ese contrato en lo que sea distinto.",
                "24.2 Si una autoridad declara inválida una parte, lo demás sigue vigente.",
                "24.3 Que no exijamos algo en un momento no significa que renunciemos a exigirlo después; lo mismo vale para ti.",
                "24.4 Usar BitacorIA no crea una sociedad ni una relación de trabajo entre tú y nosotros.",
                "24.5 Los títulos y el resumen del principio son para leer más fácil; lo que obliga es el texto de las cláusulas.",
            ],
        },
        {
            titulo: "25. Aclaraciones, ley y tribunales",
            cuerpo: [
                `25.1 Si algo no quedó bien, escríbenos primero a ${CORREO_LEGAL} o por WhatsApp al ${WHATSAPP_LEGAL}: queremos resolverlo contigo. Esto no te quita ningún derecho.`,
                "25.2 Se aplican las leyes federales de México.",
                "25.3 Si eres consumidor, puedes acudir a la Procuraduría Federal del Consumidor (Profeco) y a los tribunales que te correspondan por ley. Si contratas para una empresa y la ley del consumidor no te aplica, los desacuerdos se resuelven en los tribunales de México que la ley señale como competentes.",
            ],
        },
        {
            titulo: `Anexo A. Planes y precios (tabla vigente al ${FECHA_LEGAL})`,
            cuerpo: [
                [
                    "**Draft:** $0. 1 obra y 1 usuario. Prueba con IA (cláusula 5). Sin PDF ni dictado por voz.",
                    `**Plus:** ${precios("plus")}. 1 obra y 1 usuario. Bitácora con descarga en PDF con la marca de BitacorIA. Catálogo y cronograma con los límites del plan gratis: 1 catálogo y 1 cronograma en total, que no se renuevan cada mes (cláusula 5.1). Asistente con tope de uso por día. Se pide en la app o en www.bitacoria.com/registro.`,
                    `**Pro:** ${precios("resident")}. 5 obras y 1 usuario. Catálogos de hasta 1,500 conceptos. PDF con la marca de BitacorIA, dictado por voz y tope semanal de IA.`,
                    `**Max:** ${precios("manager")}. 10 obras y 4 usuarios, contándote a ti. Catálogos de hasta 3,500 conceptos. PDF con el logo de tu empresa, dictado por voz, un tope semanal de IA más amplio y soporte directo con el equipo fundador.`,
                    `**Ultra:** ${precios("executive")}. Obras y usuarios sin límite. Catálogos de hasta 10,000 conceptos. PDF con el logo de tu empresa, dictado por voz, consulta del registro completo de cambios, el tope semanal de IA más alto y soporte directo con el equipo fundador.`,
                    `**Licencia única de proyecto:** **$${PRECIO_LICENCIA} más IVA (${conIva(PRECIO_LICENCIA)} con IVA)**, pago único, 12 meses, 1 obra. Comprada sola, trae los alcances de Max con el tope semanal de IA de Pro; si ya tienes un Plan, le suma una obra.`,
                ],
                "Precios en pesos mexicanos. El IVA es de 16 %.",
            ],
        },
    ],
};

/* ════════════════════════════ AVISO ════════════════════════════ */

export const AVISO: TextoLegal = {
    resumen: [
        "Usamos tus datos para crear tu cuenta, darte el servicio y atenderte.",
        "Con tu permiso, BitacorIA también te escribe por **correo** y **WhatsApp** para darte seguimiento, contarte novedades y ofrecerte sus planes. Puedes decir que no cuando quieras, gratis y sin perder tu cuenta (sección 5).",
        "Lo que capturas de tus obras es de tu empresa. No vendemos ni rentamos tus datos (sección 7).",
        "La inteligencia artificial de la app es de Google Cloud, y no entrenamos modelos propios con tu información (sección 6).",
        "Puedes pedirnos ver, corregir o borrar tus datos, u oponerte a que los usemos para algo (sección 10).",
    ],
    secciones: [
        {
            titulo: "1. Quién es responsable de tus datos",
            cuerpo: [
                ...parrafosResponsable(QUIEN_OPERA),
                `**Contacto para temas de privacidad:** correo ${CORREO_LEGAL} o WhatsApp ${WHATSAPP_LEGAL}. Ahí te atiende el equipo de BitacorIA encargado de datos personales, y ahí puedes ejercer todos los derechos de este aviso.`,
            ],
        },
        {
            titulo: "2. A quién aplica",
            cuerpo: [
                "Este aviso aplica a quien:",
                [
                    "crea una cuenta en BitacorIA, intenta crearla o entra por una invitación;",
                    "usa la app, en una empresa o por su cuenta;",
                    "pide una demo, un plan o soporte;",
                    "visita www.bitacoria.com, deja ahí su correo o publica una reseña;",
                    "nos escribe por correo, WhatsApp o redes sociales.",
                ],
                "Si una empresa que usa BitacorIA capturó datos tuyos en una obra, esa empresa decide qué se captura y nosotros los tratamos por su cuenta (sección 3.6). Puedes pedirle a ella tus datos, o escribirnos y le pasamos tu solicitud.",
            ],
        },
        {
            titulo: "3. Qué datos tratamos",
            cuerpo: [
                "**3.1 Al crear tu cuenta.** Te pedimos nombre completo, correo, contraseña (si no entras con Google), a qué te dedicas, cuántas obras llevas, tu WhatsApp con el país del número y cómo te enteraste de BitacorIA. También podemos preguntarte qué es lo que más te cuesta de la gestión de tus obras, quién es responsable de esa gestión, quién decide la compra y cuándo piensas empezar. El nombre de tu empresa o despacho es opcional. Guardamos además el plan que elegiste.",
                "La contraseña se guarda de forma que nadie puede leerla. Si entras con Google, recibimos tu nombre, tu correo y tu foto de perfil; nunca tu contraseña de Google. Si ese día ya no hay lugar para más cuentas gratis y nos pides que te avisemos, nuestro equipo guarda tu correo y tu nombre para escribirte cuando haya. Si entraste con Google y ya aceptaste este aviso, los guardamos junto con lo que hayas contestado, sin que tengas que pedirlo.",
                "**3.2 Tu aceptación.** Cuándo y por dónde aceptaste los Términos y este aviso (correo, Google o invitación), y si nos pediste no recibir mensajes comerciales.",
                "**3.3 Al usar la plataforma.** Fecha y hora de entrada, el registro de las acciones que haces (que puede incluir tu dirección IP) y cuánto usas la inteligencia artificial. Tu dirección IP y tu tipo de navegador también pasan por los registros técnicos del servidor, que se borran en un máximo de 30 días, y usamos tu dirección IP para limitar intentos de acceso.",
                "**3.4 De tu equipo y tu empresa.** El correo y el rol de las personas que invitas, el nombre de tu empresa, su logo y los colores que elijas para los PDF. Antes de invitar a alguien, compártele este aviso; también se lo mostramos al aceptar la invitación.",
                "**3.5 De tus obras.** Lo que tú y tu equipo capturan: datos de la obra (nombre, ciudad, estado, superficie y fechas), catálogos, precios, cronogramas, notas e incidencias de la bitácora, cuántas personas trabajaron, fotos, documentos, mensajes al asistente y lo que el asistente guarda de ellos para recordar el contexto de tu obra. En particular:",
                [
                    "**Ubicación de la obra:** solo si presionas “Activar geolocalización” en los datos de la obra; en algunos navegadores no está disponible. Guardamos la ubicación de tu dispositivo en ese momento, con unos 10 metros de precisión, así que actívala estando en la obra. La usamos para ajustar precios por zona y, cuando la función está disponible, para avisarte en el cronograma si viene mal clima en tu zona y para agregar el clima a tus reportes. Para llenar la ciudad y el estado, tu navegador manda tu ubicación exacta a OpenStreetMap, que también recibe tu dirección IP. Para quitarla después de guardar la obra, escríbenos.",
                    "**Fotos:** antes de enviar una foto, tu dispositivo le quita la ubicación (GPS) y los demás datos ocultos. Las que agregas directo a la bitácora las vuelve a limpiar nuestro servidor. Antes de limpiarla, la app lee en tu dispositivo el día en que se tomó, de la propia foto o del nombre del archivo, para proponerte la fecha de la nota. Guardamos ese día y de dónde salió. No leemos ni guardamos la ubicación de la foto. Las fotos subidas antes del 25 de septiembre de 2026 pueden conservar datos ocultos; si quieres que los quitemos, escríbenos.",
                    "**Documentos:** guardamos el archivo como lo subes, con los datos internos que traiga, como el nombre de su autor, y el texto que haga falta para la función que usas. La inteligencia artificial lo lee para contestarte. Si importas un catálogo o un cronograma, guardamos sus conceptos y actividades en tu obra.",
                    "**Voz:** si dictas (en los planes que lo incluyen), mandamos el audio a Google Vertex AI para convertirlo en texto. Tu navegador también puede hacerlo con su propio servicio (Google en Chrome, Apple en Safari) y con sus condiciones; al empezar, los dos pueden recibir unos segundos de audio. No guardamos el audio, solo el texto.",
                    "**Firma:** si dibujas tu firma, la guardamos en tu perfil para que la uses de nuevo. Puedes cambiarla o borrarla; lo que ya firmaste la conserva. También guardamos quién firmó cada día, cuándo y un código que permite comprobar que el contenido no cambió, además del nombre y el cargo de las demás personas que firman.",
                    "**Asistencia:** la lista de trabajadores que anotas se queda en tu dispositivo. Al guardar la hoja del día pasan a la bitácora, y a su PDF, cuántas personas vinieron, los nombres de quienes faltaron y lo que escribas en las notas.",
                    "**Lo que propone el asistente:** qué propuso, si lo aceptaste o lo cancelaste y qué se hizo, para poder explicar cada cambio y corregir fallas.",
                ],
                "**3.6 Datos de otras personas en tus obras.** Tus fotos, notas e incidencias pueden mostrar o mencionar a trabajadores, subcontratistas u otras personas. Tu empresa decide qué captura y es responsable de informarles; nosotros tratamos esos datos solo por su cuenta y para lo que ella autoriza en los Términos (cláusulas 9.2 y 10).",
                "**3.7 Pagos y facturas.** El plan que pides, el periodo, tu correo, tu WhatsApp si nos lo das, la nota que nos dejes y la referencia del pago. No te pedimos ni guardamos los datos de tu tarjeta: los capturas en Mercado Pago. Si pagas por transferencia, vemos lo que aparece en tu comprobante. Si pides factura, los datos fiscales que hacen falta: RFC, nombre o razón social, régimen fiscal, código postal fiscal y uso del CFDI. Los datos de tu pago y de tu factura los usamos solo para cobrarte y facturarte, no para publicidad. Tu correo y tu WhatsApp los usamos también como dice la sección 5.",
                "**3.8 Soporte.** El asunto y el texto de tu mensaje, tu nombre, tu correo, tu empresa, tu plan y la obra de la que hablas. Si reportas un problema desde la app se agregan la pantalla donde estabas, tu tipo de navegador, la versión de la app y la fecha.",
                "**3.9 Reseñas.** Texto, calificación, tu rol, el tipo de obra y, si los das, la ciudad y el módulo que más usas. La reseña se publica en www.bitacoria.com en cuanto la envías. Si dejas marcada la opción “Mostrar mi nombre y mi foto de Google”, se ven tu nombre corto y tu foto; si la desmarcas, sale como anónima. Podemos ocultarla o responderla. Para retirarla, escríbenos.",
                "**3.10 En www.bitacoria.com:**",
                [
                    "Si pides una demo: nombre, correo, WhatsApp, país, a qué te dedicas, cuántas obras llevas (opcional), qué tan listo estás para contratar y, si venías de un plan, cuál.",
                    "Si dejas tu correo para recibir novedades: tu correo.",
                    "En la página de registro consultamos tu país aproximado en el servicio ipapi.co, que recibe tu dirección IP, para preseleccionarlo. Nosotros no guardamos esa dirección.",
                    "Las fotos de perfil de las reseñas se cargan desde los servidores de Google, que reciben la dirección IP de quien visita la página.",
                ],
                "**3.11 Cuando nos escribes.** Tu número, tu correo o tu usuario, y lo que nos cuentes por WhatsApp, correo o redes sociales.",
                "**3.12 Datos sensibles y biométricos.** No te pedimos datos sensibles, como los de salud, origen étnico, creencias religiosas, opiniones políticas o preferencia sexual. No reconocemos rostros ni voces ni usamos datos biométricos. Si alguien de tu equipo describe en la bitácora la salud de una persona, como una lesión en un accidente, ese dato es sensible: captura solo lo necesario y con el permiso que pide la Ley. Lo tratamos solo por cuenta de tu empresa.",
                "**3.13 Menores de edad.** BitacorIA es solo para mayores de 18 años. Si nos enteramos de que una cuenta es de un menor, la cerramos y borramos sus datos. No subas fotos en las que se reconozca a menores.",
            ],
        },
        {
            titulo: "4. Para qué usamos tus datos",
            cuerpo: [
                "**4.1 Para darte el servicio.** Estos usos son necesarios y la Ley no pide tu permiso para ellos:",
                [
                    "Crear y administrar tu cuenta y la de tu empresa, y darte acceso a tus obras y a tu equipo.",
                    "Prestar las funciones de la plataforma: catálogo, cronograma, bitácora, asistente, reportes y PDF.",
                    "Procesar con inteligencia artificial lo que nos pides (sección 6).",
                    "Guardar el historial de tus obras y el registro de quién hizo cada cambio.",
                    "Proteger la plataforma: límites de intentos, topes de uso de IA, verificación contra programas automáticos y prevención de abusos.",
                    "Cobrar, activar y renovar planes, avisarte de vencimientos y darte comprobantes y facturas.",
                    "Mandarte los mensajes de tu cuenta: bienvenida, contraseña, seguridad, invitaciones, plan, pagos, vencimientos y cambios a estos textos.",
                    "Contestarte y dar seguimiento a lo que nos pediste: soporte, un plan, una demo o un lugar para tu cuenta gratis.",
                    "Revisar fallas y corregirlas.",
                    "Hacer respaldos y recuperar la información ante una falla.",
                    "Cumplir obligaciones legales, atender a las autoridades y defendernos en una reclamación.",
                ],
                "**4.2 Usos adicionales (mercadotecnia, publicidad y prospección comercial).** No son necesarios para darte el servicio y puedes rechazarlos:",
                [
                    "Contactarte por correo, WhatsApp o llamada para darte seguimiento comercial, hacer un diagnóstico de tu obra, contarte novedades y promociones y ofrecerte nuestros planes (sección 5).",
                    "Usar tus respuestas del registro o de la demo para saber qué necesitas y ofrecerte lo que te sirva.",
                    "Invitarte a contestar encuestas o a dejar una reseña.",
                    "Ver cómo usas la plataforma, incluidos tus mensajes al asistente, para mejorarla.",
                    "Publicar tu reseña en www.bitacoria.com, solo si la envías.",
                ],
                "Si dices que no a estos usos, tu cuenta y tus obras siguen igual. Cómo hacerlo está en la sección 5.4.",
                "**4.3** Si algún día queremos usar tus datos para algo distinto, te lo decimos y te pedimos permiso antes.",
            ],
        },
        {
            titulo: "5. Cómo te contactamos: correo, WhatsApp y llamadas",
            cuerpo: [
                "**5.1 Lo que aceptas.** Al registrarte y aceptar este aviso, aceptas que BitacorIA te contacte **por correo, por WhatsApp o por llamada**, a los datos que nos diste, para:",
                [
                    "darte seguimiento: darte la bienvenida, hacer contigo un diagnóstico de tu obra para ver cómo te sirve BitacorIA, ayudarte a arrancar y resolver tus dudas;",
                    "contarte novedades y promociones de BitacorIA;",
                    "y ofrecerte los planes que te puedan servir.",
                ],
                "Si pides una demo, al enviar el formulario aceptas lo mismo, y te contactamos por esos medios para prepararla.",
                "**5.2 Quién te contacta.** El equipo de BitacorIA. No damos, vendemos ni prestamos tu correo ni tu número para que otras empresas te ofrezcan sus productos. Los mensajes viajan por servicios de correo (Resend y Google) y por WhatsApp (Meta), con sus propias condiciones.",
                "**5.3 Llamadas.** Podemos llamarte al número que nos diste para el diagnóstico, para dar seguimiento a tu cuenta o para atender lo que nos pediste. Si prefieres que no te llamemos, dínoslo en la misma llamada o por escrito.",
                "**5.4 Cómo decir que no.** Puedes negarte desde el principio o cambiar de opinión cuando quieras, gratis y sin perder tu cuenta:",
                [
                    "contesta **BAJA** al correo o al WhatsApp que te mandamos;",
                    `escríbenos a ${CORREO_LEGAL} con el asunto “No acepto finalidades adicionales”;`,
                    "o dínoslo en la llamada.",
                ],
                "Si al registrarte marcaste “Prefiero no recibir mensajes comerciales”, lo respetamos: no tienes que pedirlo otra vez.",
                "Puedes decir que no a todo o solo a un medio. Te anotamos sin costo en nuestra lista de no contacto, te lo confirmamos y dejamos de contactarte con fines comerciales en un máximo de 5 días hábiles. Si también nos pides que no usemos tus mensajes al asistente para mejorar la plataforma, dejamos de hacerlo en el mismo plazo. Contestar BAJA no cancela tu plan ni tus cargos: para eso, sigue la cláusula 7.5 de los Términos.",
                "**5.5 Lo que sí seguirás recibiendo.** Los mensajes necesarios de tu cuenta: acceso, contraseña, seguridad, invitaciones, pagos, vencimientos, cambios a estos textos y respuestas a lo que nos pidas.",
                "**5.6 Cuidado con los mensajes falsos.** Nunca te pedimos por correo, WhatsApp o teléfono tu contraseña, un código de verificación ni los datos de tu tarjeta. Si alguien lo hace en nuestro nombre, no contestes y avísanos.",
                "**5.7 Registro de la Profeco.** También puedes inscribirte en el Registro Público para Evitar Publicidad (REPEP) de la Procuraduría Federal del Consumidor. El permiso que nos diste directamente a nosotros sigue vigente hasta que lo retires como dice el punto 5.4.",
                `**5.8 Si te registraste o pediste una demo antes del ${FECHA_TEXTOS_COMPLETOS}.** Antes de mandarte cualquier mensaje comercial te enviamos este aviso, sin publicidad, para que decidas. Si en los 5 días hábiles siguientes nos dices que no, no te mandamos ninguno. Después puedes cambiar de opinión cuando quieras (sección 5.4).`,
            ],
        },
        {
            titulo: "6. Inteligencia artificial",
            cuerpo: [
                [
                    "Varias funciones se procesan con Google Vertex AI (Google Cloud), que trabaja por nuestra cuenta: el asistente, la lectura de fotos y documentos, la generación de catálogos y cronogramas, las fiestas de la zona que te sugiere el calendario, el reporte con IA, la transcripción de voz y la búsqueda de normativa.",
                    "Las condiciones de Google Cloud establecen que Google no usa los datos de sus clientes para entrenar ni ajustar modelos de inteligencia artificial sin su permiso.",
                    "BitacorIA no entrena modelos de inteligencia artificial propios con tu información.",
                    "Google puede procesar la información en distintos países donde tiene infraestructura.",
                    "Fuera del dictado de tu navegador (sección 3.5), la app no usa otro proveedor de inteligencia artificial.",
                    "Para revisar fallas, probar los respaldos y mejorar la plataforma, nuestro equipo también se apoya en Claude, de Anthropic (Estados Unidos). Los mensajes que revisa van sin el nombre de tu cuenta y con los correos y los teléfonos tapados; pueden quedar a la vista otros datos que hayas escrito, como el nombre de una persona.",
                    "Si cambiamos de proveedor de inteligencia artificial, actualizamos este aviso antes.",
                    "La IA propone y tú decides: el asistente no anota nada en tu obra sin que lo confirmes, y no usamos la IA para tomar decisiones sobre tu persona.",
                ],
            ],
        },
        {
            titulo: "7. Con quién compartimos tus datos",
            cuerpo: [
                "**7.1 Proveedores que trabajan por nuestra cuenta (encargados).** Solo pueden usar tus datos para darnos su servicio. La Ley lo llama remisión y no pide tu permiso para ella. Algunos están fuera de México:",
                [
                    "**Supabase:** base de datos y archivos de la app, incluidas las respuestas del registro y las solicitudes de demo (Estados Unidos).",
                    "**Google Cloud:** servidor, respaldos, inteligencia artificial e inicio de sesión con Google (Estados Unidos y otros países donde Google tiene infraestructura).",
                    "**Vercel:** alojamiento de la app y del sitio.",
                    "**Cloudflare:** entrega y protege www.bitacoria.com, por lo que recibe la dirección IP de quien lo visita, y comprueba que no eres un programa automático al registrarte con correo o pedir una demo.",
                    "**Resend:** envío de los correos de tu cuenta y de los avisos que recibe nuestro equipo cuando creas una cuenta, vence tu plan o pides una demo, un plan, soporte o un lugar para tu cuenta gratis, con los datos que nos diste.",
                    "**Sentry:** registro de errores técnicos del servidor. No le mandamos el contenido de lo que pides y tapamos correos y RFC; aun así, el mensaje de un error podría incluir algún dato suelto.",
                ],
                "**7.2 Servicios de otras empresas que reciben un dato suelto,** sin tu nombre ni tu correo. No trabajan por nuestra cuenta y cada uno tiene su propio aviso de privacidad:",
                [
                    "**OpenStreetMap:** tu ubicación en ese momento y tu dirección IP, para escribir la ciudad y el estado, solo si activas la geolocalización.",
                    "**WeatherAPI.com:** la ubicación de la obra y la fecha, para agregar el clima a tu reporte, solo si guardaste la ubicación y la función está disponible.",
                    "**ipapi.co:** tu dirección IP, para saber tu país en la página de registro del sitio.",
                    "**Google:** la dirección IP de quien visita www.bitacoria.com, al cargar las fotos de perfil de las reseñas.",
                ],
                "**7.3 Terceros (transferencias).** Compartimos lo necesario con:",
                [
                    "**Mercado Pago,** para cobrarte. Tú capturas ahí los datos de tu pago.",
                    "**Meta (WhatsApp),** cuando hablamos por ese medio: recibe tu número y los mensajes.",
                    "**Google (Gmail),** donde está el buzón de nuestro equipo: recibe los datos de las cuentas nuevas (con tus respuestas del registro y tu WhatsApp), las solicitudes de demo, de plan, de soporte y de aviso cuando haya lugar, y los avisos de planes vencidos o por pasar al plan gratis.",
                    "**Anthropic (Claude),** la inteligencia artificial en la que se apoya nuestro equipo: recibe los mensajes que revisamos con ella, como explica la sección 6 (Estados Unidos).",
                    "**El SAT y el proveedor que certifica las facturas,** si pides una.",
                    "**Las autoridades,** solo cuando la ley lo exige o lo ordenan.",
                ],
                "Cada uno tiene su propio aviso de privacidad. Estas transferencias no necesitan un consentimiento aparte porque son para lo que contrataste, pediste o aceptaste, o porque la ley las exige. Fuera de lo que dice este aviso no hacemos otras; si algún día hiciera falta una que lo necesite, te lo pedimos antes.",
                "**7.4 Dentro de tu empresa.** Lo que capturas en una obra lo pueden ver todas las personas de tu empresa que tienen cuenta en BitacorIA. El administrador decide quién entra y puede dar de baja a quien ya no deba entrar.",
                "**7.5 Nuestro equipo.** Personal autorizado de BitacorIA puede consultar los datos de tu cuenta, tus respuestas del registro, tus mensajes al asistente y sus archivos adjuntos para darte soporte, revisar fallas, prevenir abusos y, si no nos dijiste que no (sección 4.2), mejorar el servicio. Son pocas personas, deben guardar confidencialidad, y abrir tus conversaciones o archivos desde nuestra página interna de uso deja registro.",
                "**7.6 Si cambia quien opera BitacorIA.** Si la operación pasa a otra persona o empresa, tus datos pasan a ella para los mismos usos, y te avisamos antes con un aviso nuevo que diga quién es.",
                "**7.7 No vendemos ni rentamos tus datos.**",
            ],
        },
        {
            titulo: "8. Cuánto tiempo los guardamos",
            cuerpo: [
                [
                    "**Cuenta, empresa y obras:** mientras exista tu cuenta. Nada se borra solo: al vencer, cancelar o cerrar tu cuenta sigue lo que dicen los Términos (cláusulas 8 y 17.4), y se borra si lo pides.",
                    "**Obras que eliminas en la app:** dejan de aparecer, pero su información sigue guardada hasta que nos pidas el borrado definitivo desde Ayuda o por correo.",
                    "**Respuestas del registro y WhatsApp:** mientras exista tu cuenta o hasta que nos pidas borrarlos; entonces también los quitamos del buzón de nuestro equipo.",
                    "**Registro de quién hizo cada cambio y de uso de la IA:** lo conservamos aunque pidas borrar tu cuenta, porque es la constancia de lo que pasó en una obra, y puede incluir nombres, correos o partes de lo que capturaste. En ese caso queda bloqueado: solo lo usamos para responder a una reclamación o a una autoridad, durante el tiempo en que la ley permita exigir responsabilidades, y al contestar tu solicitud te decimos hasta qué fecha. Después lo borramos o le quitamos lo que te identifica.",
                    "**Pagos y facturas:** el plazo que piden las leyes fiscales y mercantiles.",
                    "**Respaldos:** la copia diaria de la base de datos se borra a los 14 días y queda hasta 7 días más en la papelera del proveedor. Las copias diarias del disco del servidor se borran en unos 11 días como máximo, contando la papelera. Las copias de fotos y archivos, cuando las hay, duran lo mismo que las de la base de datos.",
                    "**Registros técnicos del servidor:** 30 días como máximo.",
                    "**Solicitudes de demo:** mientras les damos seguimiento. Las borramos cuando nos lo pidas o cuando ya no hagan falta.",
                    "**Correo para novedades:** hasta que te des de baja.",
                    "**Lista de no contacto:** tu correo o tu número, el tiempo necesario para respetar tu decisión.",
                    "**Constancia de tu aceptación:** mientras exista tu cuenta y el tiempo en que haga falta demostrarla.",
                    "**Reseñas:** hasta que nos pidas retirarlas o las retiremos.",
                ],
            ],
        },
        {
            titulo: "9. Cómo protegemos tus datos",
            cuerpo: [
                [
                    "La información viaja cifrada (HTTPS), y Supabase y Google Cloud la guardan cifrada.",
                    "Las contraseñas se guardan de forma que nadie puede leerlas.",
                    "Separamos la información de cada empresa, y cada persona entra con su propia cuenta y su rol.",
                    "Limitamos los intentos de acceso y verificamos que las cuentas nuevas no las abra un programa automático.",
                    "Registramos quién hace cada cambio.",
                    "Respaldamos la base de datos todos los días.",
                    "Limitamos qué personas de nuestro equipo pueden consultar tu información.",
                ],
                "Ningún sistema es infalible. Si ocurre una vulneración de seguridad que afecte de forma importante tus derechos, te avisamos de inmediato, en cuanto la confirmemos: qué pasó, qué datos están afectados, qué puedes hacer para protegerte, qué corregimos y dónde pedir más información.",
            ],
        },
        {
            titulo: "10. Tus derechos sobre tus datos (ARCO)",
            cuerpo: [
                "**10.1 Qué puedes pedir:**",
                [
                    "**Acceso:** saber qué datos tuyos tenemos, para qué los usamos y con quién los compartimos.",
                    "**Rectificación:** corregirlos si están mal o incompletos.",
                    "**Cancelación:** borrarlos. Puedes pedirlo en cualquier momento; si tenemos que conservar algo, lo bloqueamos y te decimos hasta cuándo (sección 8).",
                    "**Oposición:** que no los usemos para algo en particular.",
                ],
                `**10.2 Cómo pedirlo.** Escríbenos a ${CORREO_LEGAL}, por WhatsApp al ${WHATSAPP_LEGAL} o desde Ayuda en la app, con tu nombre, qué pides y sobre qué datos. Si nos escribes por WhatsApp o desde otro correo, te pedimos confirmarlo desde el correo de tu cuenta. Si es una rectificación, incluye el dato correcto y el documento que lo respalde. Si ya no tienes ese correo o pides algo en nombre de otra persona, te pedimos una identificación o el documento que acredite la representación; solo lo usamos para verificar quién eres.`,
                "**10.3 Cuánto tarda.** Si un administrador pide borrar la información de su empresa, lo hacemos en un máximo de 5 días hábiles (Términos, cláusula 8.5). En lo demás te respondemos en un máximo de 20 días hábiles desde que recibimos tu solicitud y, si procede, la hacemos efectiva en los 15 días hábiles siguientes. Cada plazo se puede ampliar una sola vez, por un periodo igual, si hay una razón y te la explicamos. Si a tu solicitud le falta algo, te lo pedimos en los primeros 5 días hábiles y tienes 10 para completarla.",
                "**10.4 Es gratis.** Te contestamos por el mismo medio y te entregamos tus datos en un archivo electrónico.",
                "**10.5 Publicidad.** Si usamos tus datos para mandarte publicidad, puedes preguntarnos gratis qué información tuya tenemos y con quién la compartimos. Te contestamos en un máximo de 30 días.",
                "**10.6 Si tus datos están en las obras de una empresa.** Esa información es de la empresa y la tratamos por su cuenta: coordinamos tu solicitud con su administrador.",
                "**10.7** La Ley permite no borrar ciertos datos, como los que debemos conservar por obligación legal. Si pasa, te decimos cuáles y por qué.",
            ],
        },
        {
            titulo: "11. Cómo retirar tu permiso",
            cuerpo: [
                "Puedes retirar el permiso que nos diste cuando quieras, gratis y sin efectos hacia atrás. Pídelo por correo, por WhatsApp o desde Ayuda en la app, y di qué permiso retiras. Si es para mensajes comerciales, dejamos de mandarlos en un máximo de 5 días hábiles; en lo demás te contestamos en los plazos de la sección 10.3.",
                "Si retiras el permiso para algo sin lo que no podemos darte el servicio, es posible que tengamos que cerrar tu cuenta. Te lo decimos antes de hacerlo.",
            ],
        },
        {
            titulo: "12. Cómo limitar el uso de tus datos",
            cuerpo: [
                [
                    "Pídenos que te anotemos en la lista de no contacto (sección 5.4).",
                    "Inscríbete en el REPEP de la Profeco (sección 5.7).",
                    "Publica tu reseña como anónima o pídenos que la retiremos.",
                    "No actives la geolocalización de la obra.",
                    "No uses el dictado por voz.",
                    `Escríbenos a ${CORREO_LEGAL} si quieres limitar otro uso.`,
                ],
            ],
        },
        {
            titulo: "13. Cookies y almacenamiento en tu navegador",
            cuerpo: [
                "Usamos solo lo necesario para que la app y el sitio funcionen:",
                [
                    "**App, sesión:** una cookie (bitacoria_refresh) que te mantiene dentro. El código de la página no puede leerla. Dura 7 días y se renueva cada vez que usas la app.",
                    "**App, tu cuenta:** una cookie (bitacoria_cuenta) con tu nombre, tus iniciales y la dirección de tu foto, disponible en la app y en www.bitacoria.com. Dura 7 días y se borra al cerrar sesión. No lleva tu correo.",
                    "**App, en tu dispositivo:** tus preferencias (tema, recorridos y avisos que ya viste), los nombres de las hojas de tu catálogo y la lista de trabajadores que anotes. Se quedan ahí aunque cierres sesión, hasta que los borres en la app o en los datos de tu navegador. Mientras la pestaña está abierta hay una copia temporal de parte de tus obras y mensajes, la portada que elijas para una obra y, si te estás registrando, el borrador de tus respuestas.",
                    "**Sitio:** el tema que elegiste y, si pediste una demo, la fecha en que la recibimos; mientras dura la visita, tu país aproximado. Si visitaste el sitio hace tiempo, tu navegador puede conservar tu nombre y tu correo de entonces.",
                    "**Cloudflare:** al registrarte con correo o pedir una demo puede usar cookies o señales de tu navegador para comprobar que no eres un programa automático.",
                ],
                "No usamos cookies publicitarias ni herramientas de analítica de terceros. Puedes borrar o bloquear las cookies en la configuración de tu navegador; si bloqueas la de sesión, no podrás usar la app.",
            ],
        },
        {
            titulo: "14. Cambios a este aviso",
            cuerpo: [
                "Publicamos cualquier cambio en www.bitacoria.com con su fecha y su versión. Si el cambio es importante, también te avisamos por correo o dentro de la app antes de que aplique.",
                "Te presentamos un aviso nuevo, y te pedimos tu permiso cuando la Ley lo exija, si cambia quién es responsable de tus datos, si queremos usarlos para algo nuevo que necesite tu permiso o si vamos a compartirlos de una forma que lo necesite.",
                `Si ya tenías cuenta antes del ${FECHA_TEXTOS_COMPLETOS}, esta versión te aplica desde la misma fecha que los Términos (cláusula 1.5), salvo lo que dice la sección 5.8.`,
            ],
        },
        {
            titulo: "15. Cómo aceptas este aviso",
            cuerpo: [
                "Lo aceptas al crear tu cuenta con tu correo, con Google o por una invitación; al marcar la casilla de aceptación, cuando te la mostramos; y, si pides una demo o un plan en www.bitacoria.com, al enviar el formulario. Si nuestro equipo te abre la cuenta, antes te mandamos este aviso para que nos confirmes que lo aceptas. Si creaste tu cuenta desde noviembre de 2026, guardamos cuándo y por dónde aceptaste; de lo que se pide en el sitio guardamos la fecha de la solicitud. Conservamos cada versión de este aviso con su fecha: si quieres una copia de la que aceptaste, pídela y te la mandamos por correo.",
                "Para lo necesario del servicio (sección 4.1) la Ley no pide tu permiso. Para los usos adicionales (sección 4.2) nos basamos en el que nos das al aceptar, que puedes retirar cuando quieras.",
            ],
        },
        {
            titulo: "16. Autoridad",
            cuerpo: [
                "Si consideras que no atendimos bien tu solicitud, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno, la autoridad federal en protección de datos personales, dentro de los 15 días hábiles siguientes a nuestra respuesta. Si no te contestamos a tiempo, puedes acudir desde el día en que venció nuestro plazo.",
            ],
        },
    ],
};

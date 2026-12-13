import Link from "next/link";
import { SUPPORT_EMAIL, isPublished, legalDocument } from "@/components/legal/documents";
import { LegalContact, LegalSection } from "@/components/legal/legal-prose";

/**
 * El cuerpo de los términos y condiciones, sin encabezado ni chrome.
 *
 * Las secciones de cobro siguen lo que hace el código, y si eso cambia este
 * texto cambia con ello:
 *
 * - Premium se compra sólo en las tiendas (RevenueCat); Pro sólo con Mercado
 *   Pago desde el panel, con baja en `features/membership` (renovación hasta el
 *   fin del período).
 * - Arrepentimiento: `/arrepentimiento`, público y sin sesión (Res. SCI 424/2020).
 * - Comisión a entrenadores: 0 % (`mercadopago.application-fee-percent`); las
 *   condiciones viven en los Términos para entrenadores.
 * - Recompensas de repes: un premio fijo (`EconomyConfigLoader.requireFixedWheelPrize`).
 * - Aviso de renovación anual: `MembershipLifecycleService.notifyUpcomingRenewals`.
 *
 * Los corchetes son datos del responsable que todavía no existen.
 */
export function TermsOfService() {
  return (
    <>
      <LegalSection title="Qué es Mi Entreno">
        <p>
          Mi Entreno es una plataforma que conecta a entrenadores con sus
          alumnos y permite gestionar entrenamientos, rutinas, seguimiento y
          otras funcionalidades relacionadas con la actividad física.
        </p>

        <p>
          Mi Entreno también cuenta con un sistema de desafíos con recompensa por
          constancia: se proponen objetivos de entrenamiento y, al completarlos
          dentro del período de vigencia, el alumno obtiene la recompensa
          asociada a ese desafío.
        </p>

        <p>
          Este panel web puede ser utilizado por entrenadores. Los alumnos utilizan principalmente la aplicación móvil,
          aunque algunas funcionalidades pueden estar disponibles también desde
          otros canales.
        </p>
      </LegalSection>

      <LegalSection title="Quién presta el servicio">
        <p>
          Mi Entreno es operado por <strong>[NOMBRE O RAZÓN SOCIAL]</strong>, CUIT{" "}
          <strong>[CUIT]</strong>, con domicilio en <strong>[DOMICILIO LEGAL]</strong>, República
          Argentina. Podés escribirnos a{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-foreground underline underline-offset-4">
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
        <p>
          Si sos entrenador, además rigen los{" "}
          <Link href="/documentos/entrenadores" className="font-medium text-foreground underline underline-offset-4">
            Términos para entrenadores
          </Link>
          {isPublished(legalDocument("comercios")) ? (
            <>
              ; si sos un comercio que ofrece recompensas, los{" "}
              <Link href="/documentos/comercios" className="font-medium text-foreground underline underline-offset-4">
                Términos para comercios
              </Link>
            </>
          ) : null}
          .
        </p>
      </LegalSection>

      <LegalSection title="Aceptación de estos términos">
        <p>
          Al registrarte, acceder o utilizar Mi Entreno aceptás estos Términos y
          Condiciones y nuestra Política de Privacidad.
        </p>

        <p>
          Si no estás de acuerdo con alguno de estos términos, no deberías
          utilizar la plataforma.
        </p>
      </LegalSection>

      <LegalSection title="Tu cuenta">
        <ul>
          <li>
            Tenés que ser mayor de edad y proporcionar información verdadera,
            completa y actualizada al registrarte.
          </li>

          <li>
            Sos responsable de mantener segura tu cuenta y tus credenciales de
            acceso. No compartas tu contraseña y avisanos si creés que alguien
            más accedió a tu cuenta.
          </li>

          <li>
            Una cuenta es personal y no puede transferirse, venderse ni
            utilizarse para hacerse pasar por otra persona.
          </li>

          <li>
            Los entrenadores son responsables de que la información profesional
            que proporcionen sea correcta y esté actualizada, incluidos los
            datos bancarios que carguen para recibir pagos.
          </li>

          <li>
            Podés solicitar la eliminación de tu cuenta desde los mecanismos
            disponibles en Mi Entreno.
          </li>

          <li>
            Podemos suspender o cancelar una cuenta cuando exista un
            incumplimiento de estos términos, fraude, uso indebido de la
            plataforma o una conducta que pueda afectar la seguridad de Mi
            Entreno o de otros usuarios.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Alumnos y entrenadores">
        <p>
          Mi Entreno facilita la relación entre alumnos y entrenadores mediante
          herramientas para crear, asignar y consultar rutinas, registrar
          entrenamientos, realizar seguimiento y comunicarse.
        </p>

        <p>
          La relación profesional entre un entrenador y su alumno es
          responsabilidad de las partes involucradas. Mi Entreno proporciona la
          infraestructura tecnológica, pero no reemplaza al entrenador ni asume
          su función profesional.
        </p>

        <p>
          Los entrenadores son responsables del contenido y las indicaciones que
          proporcionen a sus alumnos y deben contar con las habilitaciones o
          certificaciones que correspondan para ejercer su actividad.
        </p>
      </LegalSection>

      <LegalSection title="Rutinas, entrenamiento y salud">
        <p>
          Las rutinas, ejercicios, recomendaciones de entrenamiento y cualquier
          contenido relacionado con actividad física tienen finalidad deportiva
          y no constituyen diagnóstico, tratamiento ni indicación médica.
        </p>

        <p>
          Mi Entreno no sustituye la consulta con un médico u otro profesional
          de la salud. Antes de comenzar una actividad física, especialmente si
          tenés una lesión, enfermedad, limitación física o cualquier otra
          condición que pueda afectar tu capacidad para entrenar, deberías
          consultar con un profesional de la salud.
        </p>

        <p>
          Cada usuario es responsable de realizar los ejercicios de acuerdo con
          sus propias capacidades y de detener la actividad si experimenta
          dolor, mareos, dificultad para respirar u otros síntomas.
        </p>

        <p>
          Mi Entreno no garantiza resultados físicos, deportivos, de pérdida de
          peso, aumento de masa muscular ni ningún otro resultado específico
          derivado del uso de la plataforma.
        </p>
      </LegalSection>

      <LegalSection title="Lo que publicás">
        <p>
          Los planes, ejercicios, rutinas, textos, fotos y demás
          contenidos que cargues en Mi Entreno siguen siendo tuyos o de
          quien tenga legítimamente sus derechos.
        </p>

        <p>
          Al publicar contenido nos das una autorización limitada, no exclusiva
          y necesaria para almacenarlo, procesarlo y mostrarlo dentro de Mi
          Entreno con el objetivo de prestar el servicio correspondiente.
        </p>

        <p>
          Los entrenadores podrán mostrar sus rutinas y contenidos a los alumnos
          a los que correspondan.
        </p>

        <p>
          Respondés por tener los derechos, permisos y autorizaciones necesarios
          sobre el contenido que subís y por que dicho contenido sea legal y
          apropiado.
        </p>

        <p>
          Podemos retirar contenido que infrinja estos términos, la legislación
          aplicable o los derechos de terceros.
        </p>
      </LegalSection>

      <LegalSection title="Pagos y suscripciones">
        <p>
          Mi Entreno ofrece dos planes pagos: <strong>Premium</strong>, para
          alumnos, que se compra dentro de la app con App Store o Google Play, y{" "}
          <strong>Pro</strong>, para entrenadores, que se paga con Mercado Pago
          desde el panel web. Antes de contratar te mostramos el precio final en
          pesos, con impuestos incluidos, la periodicidad del cobro y qué incluye
          el plan.
        </p>

        <p>
          Los cobros los procesan Apple, Google o Mercado Pago, y la operación
          también está sujeta a los términos de ese proveedor.
        </p>

        <p>
          Mi Entreno no recibe ni almacena los datos completos de las tarjetas
          utilizadas para realizar los pagos cuando estos son procesados
          directamente por el proveedor de pagos.
        </p>

        <p>
          Los entrenadores también pueden ofrecer a sus alumnos el pago por
          transferencia bancaria. Para recibir pagos por transferencia, el
          entrenador debe completar sus datos bancarios en Mi Entreno, y es el
          único responsable de que esos datos sean correctos y estén
          actualizados.
        </p>

        <p>
          Las transferencias se realizan directamente entre el alumno y la
          cuenta bancaria del entrenador: Mi Entreno no interviene en la
          operación, no recibe ni retiene los fondos y no verifica la
          titularidad de la cuenta informada. En consecuencia, Mi Entreno no es
          responsable por transferencias realizadas a datos bancarios erróneos o
          desactualizados, ni por transferencias demoradas, rechazadas, no
          acreditadas o mal informadas, ni por los reclamos o devoluciones que
          surjan de ellas, que deben resolverse entre el alumno y el entrenador.
          La confirmación de un pago por transferencia dentro de la plataforma
          la realiza el entrenador.
        </p>

        <p>
          Una operación puede quedar pendiente, ser aprobada, rechazada,
          cancelada o reembolsada. La activación de un servicio puede depender
          de la confirmación efectiva del pago.
        </p>

        <p>
          Mi Entreno no cobra comisión sobre lo que un alumno le paga a su
          entrenador. Si en el futuro la cobrara, se informará en los Términos
          para entrenadores con anticipación.
        </p>
      </LegalSection>

      <LegalSection title="Renovación automática y baja">
        <p>
          Premium y Pro se renuevan solos al final de cada período (mensual o
          anual, según el que elegiste) y se cobra el precio vigente de tu plan.
          El precio queda fijo mientras sigas suscripto; si cambiara, te
          avisamos antes de la renovación y podés darlo de baja sin costo. Si
          tu plan es anual, además te avisamos unos días antes de cada
          renovación.
        </p>
        <p>
          Podés dar de baja tu plan cuando quieras, por el mismo medio por el que
          lo contrataste y sin cargos: Pro desde el panel web, en Plan, y
          Premium desde la gestión de suscripciones de App Store o Google Play.
          Al darlo de baja no se te vuelve a cobrar y conservás el plan hasta el
          final del período ya pagado.
        </p>
      </LegalSection>

      <LegalSection title="Arrepentimiento y reembolsos">
        <p>
          Tenés derecho a revocar la contratación dentro de los 10 días corridos
          desde que la hiciste, sin dar motivos y sin costo (Ley 24.240, art. 34,
          y Código Civil y Comercial, art. 1110). Podés hacerlo desde el{" "}
          <Link href="/arrepentimiento" className="font-medium text-foreground underline underline-offset-4">
            botón de arrepentimiento
          </Link>
          , sin iniciar sesión, y dentro de las 24 horas te enviamos por email un
          código que identifica tu pedido.
        </p>
        <p>
          Si revocás una contratación de Pro, te devolvemos el total pagado por
          el mismo medio de pago. Las compras de Premium las cobra y reembolsa
          Apple o Google: si revocás, te indicamos cómo pedir el reembolso en la
          tienda, y si la tienda lo rechaza, escribinos y lo resolvemos.
        </p>
        <p>
          Fuera de ese plazo, dar de baja un plan no genera reembolso del período
          en curso, que podés seguir usando hasta que termine, sin perjuicio de
          los derechos que te reconozca la ley.
        </p>
      </LegalSection>

      <LegalSection title="Desafíos y recompensas">
        <p>
          Mi Entreno cuenta con un sistema de desafíos mediante el cual se
          proponen objetivos de entrenamiento con una recompensa para quienes
          los completan.
        </p>

        <p>
          Cada desafío indica las condiciones que hay que cumplir, el período
          durante el cual puede aceptarse y completarse, la recompensa asociada y
          la cantidad de unidades disponibles. Esas condiciones son las que rigen
          para quien lo acepta, incluso si el desafío se modifica o se da de
          baja después.
        </p>

        <p>
          Aceptar un desafío no garantiza obtener la recompensa: es necesario
          cumplir las condiciones dentro del período de vigencia. Mi Entreno
          puede establecer un límite máximo de desafíos que un usuario puede
          aceptar por mes calendario, informado dentro de la aplicación.
        </p>

        <p>
          Las recompensas no son dinero, no constituyen moneda de curso legal, no
          generan intereses, no pueden cambiarse por efectivo y no pueden
          venderse, transferirse ni intercambiarse entre cuentas, salvo que Mi
          Entreno habilite expresamente una funcionalidad para hacerlo.
        </p>

        <p>
          Cada recompensa tiene una fecha de vencimiento propia, que puede ser
          posterior a la del desafío. Una vez desbloqueada, debe canjearse antes
          de esa fecha; vencida, la recompensa deja de estar disponible.
        </p>

        <p>
          Cuando una recompensa sea ofrecida por un tercero, su disponibilidad,
          características, entrega, garantía y servicio posventa son
          responsabilidad de quien la ofrece. El canje se realiza siguiendo las
          instrucciones que la aplicación indica para cada desafío. Al canjear,
          compartimos tu nombre de pila y tu email con quien ofrece la recompensa
          para que se contacte con vos, como explica la{" "}
          <Link href="/documentos/privacidad" className="font-medium text-foreground underline underline-offset-4">
            política de privacidad
          </Link>
          .
        </p>

        <p>
          Podemos corregir o anular desafíos y recompensas otorgados por error,
          duplicaciones, problemas técnicos, fraude o manipulación del sistema.
        </p>
      </LegalSection>

      <LegalSection title="Repes y recompensas por entrenar">
        <p>
          Las repes se ganan entrenando y con las recompensas que se habilitan
          por constancia o, si querés, mirando un video. Cada recompensa suma
          siempre la misma cantidad de repes, que la app indica antes de
          abrirla: no hay sorteos ni premios al azar.
        </p>
        <p>
          Las repes sirven sólo para desbloquear desafíos, no se compran, no
          tienen valor en dinero y no se transfieren. Premium quita los topes de
          lo que se acumula y puede ampliar el cupo de desafíos por mes, pero no
          da repes ni premios distintos de los que puede conseguir cualquier
          usuario. Participar en desafíos no requiere ninguna compra.
        </p>
      </LegalSection>

      <LegalSection title="Uso indebido del sistema de desafíos">
        <p>
          No está permitido manipular el sistema de desafíos ni utilizar
          mecanismos destinados a obtener recompensas de manera fraudulenta o no
          autorizada.
        </p>

        <ul>
          <li>
            Simular entrenamientos o actividades que no fueron realizadas.
          </li>
          <li>
            Alterar información enviada a Mi Entreno para completar un desafío.
          </li>
          <li>
            Crear múltiples cuentas con el objetivo de obtener beneficios
            indebidos.
          </li>
          <li>
            Utilizar bots, scripts, automatizaciones o herramientas similares
            para generar actividad artificial.
          </li>
          <li>
            Explotar errores o vulnerabilidades de la plataforma para obtener
            recompensas.
          </li>
          <li>
            Intentar registrar como completado un desafío sin haber cumplido sus
            condiciones.
          </li>
        </ul>

        <p>
          Si detectamos actividad fraudulenta o irregular, podemos investigar el
          caso y anular las recompensas obtenidas de manera indebida, además de
          suspender o cancelar la cuenta cuando corresponda.
        </p>
      </LegalSection>

      <LegalSection title="Qué no se puede hacer">
        <ul>
          <li>
            Suplantar a otra persona o atribuirte certificaciones o
            habilitaciones que no tenés.
          </li>

          <li>Crear cuentas falsas o utilizar cuentas de otras personas.</li>

          <li>
            Subir contenido ilegal, ofensivo, discriminatorio o de terceros sin
            contar con los permisos necesarios.
          </li>

          <li>
            Intentar acceder a datos, cuentas o funcionalidades a las que no
            tenés autorización.
          </li>

          <li>
            Intentar vulnerar, modificar, sobrecargar o interferir con el
            funcionamiento de Mi Entreno.
          </li>

          <li>
            Introducir virus, malware u otro código destinado a perjudicar la
            plataforma o a sus usuarios.
          </li>

          <li>
            Utilizar la plataforma para actividades fraudulentas o ilegales.
          </li>

          <li>
            Utilizar Mi Entreno para vender o promocionar productos o servicios
            ajenos a su finalidad sin autorización.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Propiedad intelectual">
        <p>
          Mi Entreno, incluyendo su software, código, diseño, interfaz,
          logotipo, nombre, gráficos y demás elementos propios, pertenece a{" "}
          <strong>[TITULAR]</strong> y está protegido por las normas de
          propiedad intelectual y de marcas.
        </p>

        <p>
          El uso de la plataforma no te otorga ningún derecho de propiedad sobre
          Mi Entreno ni autorización para copiar, modificar, distribuir,
          realizar ingeniería inversa o explotar comercialmente sus componentes
          sin autorización.
        </p>
      </LegalSection>

      <LegalSection title="Privacidad y datos personales">
        <p>
          El tratamiento de los datos personales se encuentra regulado por
          nuestra Política de Privacidad, que forma parte de estos términos.
        </p>

        <p>
          Dependiendo de las funcionalidades utilizadas, Mi Entreno puede
          procesar información como datos de cuenta, información de perfil,
          fotografías, datos relacionados con entrenamientos, progreso,
          interacciones dentro de la plataforma e información técnica necesaria
          para prestar el servicio.
        </p>

        <p>
          Algunos datos pueden ser procesados por proveedores tecnológicos que
          colaboran con Mi Entreno, de acuerdo con sus respectivas funciones y
          con lo establecido en nuestra Política de Privacidad.
        </p>
      </LegalSection>

      <LegalSection title="Servicios de terceros">
        <p>
          Mi Entreno puede utilizar servicios proporcionados por terceros para
          determinadas funciones, incluyendo pagos, almacenamiento, envío de
          correos electrónicos, autenticación, infraestructura, notificaciones y
          almacenamiento de imágenes.
        </p>

        <p>
          El funcionamiento de determinados servicios externos puede estar
          sujeto a los términos, condiciones y políticas de privacidad de sus
          respectivos proveedores.
        </p>
      </LegalSection>

      <LegalSection title="Publicidad">
        <p>
          La app puede ofrecerte ver videos publicitarios de terceros, servidos
          por Google AdMob, a cambio de una recompensa de repes. Mirarlos es
          opcional y nunca se muestran sin que lo pidas. Qué datos usa la
          publicidad y cómo negarte está en la{" "}
          <Link href="/documentos/privacidad" className="font-medium text-foreground underline underline-offset-4">
            política de privacidad
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="Disponibilidad del servicio">
        <p>
          Trabajamos para que Mi Entreno esté disponible de forma estable y
          segura, pero no podemos garantizar que el servicio esté disponible de
          manera ininterrumpida.
        </p>

        <p>
          Puede haber interrupciones por mantenimiento, actualizaciones,
          problemas de infraestructura, conectividad, servicios de terceros,
          incidentes de seguridad, fuerza mayor u otras circunstancias fuera de
          nuestro control razonable.
        </p>

        <p>
          Podemos modificar, actualizar, agregar o discontinuar funcionalidades
          de Mi Entreno. Cuando un cambio resulte significativo y corresponda
          informar previamente, procuraremos comunicarlo con anticipación.
        </p>
      </LegalSection>

      <LegalSection title="Seguridad">
        <p>
          Implementamos medidas razonables para proteger la plataforma y la
          información de nuestros usuarios. Sin embargo, ningún sistema
          conectado a Internet puede garantizar seguridad absoluta.
        </p>

        <p>
          No intentes vulnerar los mecanismos de seguridad ni acceder a
          información que no te corresponda. Si detectás un problema de
          seguridad, podés informarlo mediante nuestros canales de contacto.
        </p>
      </LegalSection>

      <LegalSection title="Suspensión y cancelación">
        <p>
          Podés dejar de utilizar Mi Entreno y solicitar la eliminación de tu
          cuenta cuando quieras mediante los mecanismos disponibles.
        </p>

        <p>
          Podemos suspender o cancelar una cuenta cuando exista un
          incumplimiento de estos términos, fraude, manipulación del sistema de
          recompensas, uso ilegal, riesgo para otros usuarios o para la
          seguridad de la plataforma, o cuando sea necesario para cumplir una
          obligación legal.
        </p>

        <p>
          La eliminación de una cuenta puede implicar la pérdida de información
          asociada a ella, incluyendo historial de entrenamientos, progreso,
          desafíos en curso y recompensas pendientes de canje, sin perjuicio de las
          obligaciones legales de conservación de información que pudieran
          resultar aplicables.
        </p>
      </LegalSection>

      <LegalSection title="Limitación de responsabilidad">
        <p>
          Mi Entreno proporciona una plataforma tecnológica y no garantiza
          resultados específicos derivados de su utilización.
        </p>

        <p>
          En particular, no garantizamos resultados determinados relacionados
          con rendimiento deportivo, pérdida de peso, aumento de masa muscular,
          condición física u otros objetivos personales.
        </p>

        <p>
          Tampoco somos responsables por las decisiones profesionales adoptadas
          por un entrenador respecto de sus alumnos, por la ejecución que un
          usuario realice de una rutina o ejercicio, ni por los pagos que un
          alumno y su entrenador acuerden y realicen directamente entre sí,
          como las transferencias bancarias, en la medida permitida por la
          legislación aplicable.
        </p>

        <p>
          Nada de estos términos limita derechos o responsabilidades que no
          puedan excluirse o limitarse legalmente.
        </p>
      </LegalSection>

      <LegalSection title="Cambios en estos términos">
        <p>
          Podemos modificar estos Términos cuando sea necesario debido a cambios
          en la plataforma, nuevas funcionalidades, modificaciones legales,
          cambios tecnológicos, comerciales o de seguridad.
        </p>

        <p>
          Si el cambio es relevante, te avisamos por email o en la app con al
          menos 10 días de anticipación. Si no estás de acuerdo, podés dar de
          baja tu plan sin costo y eliminar tu cuenta antes de que rija; seguir
          usando Mi Entreno después de esa fecha implica aceptarlo.
        </p>

        <p>
          La fecha de última actualización aparecerá indicada en la parte
          superior de estos términos.
        </p>
      </LegalSection>

      <LegalSection title="Legislación aplicable">
        <p>
          Estos Términos se rigen por las leyes de la República Argentina, sin
          perjuicio de los derechos que correspondan a los consumidores conforme
          a las normas de orden público aplicables.
        </p>

        <p>
          Ninguna disposición de estos Términos pretende limitar derechos que la
          legislación aplicable reconozca como irrenunciables.
        </p>
      </LegalSection>

      <LegalSection title="Contacto">
        <p>
          Si tenés dudas sobre estos Términos, el funcionamiento de Mi Entreno o
          cualquier cuestión relacionada con tu cuenta, podés comunicarte con
          nosotros a través de los canales de contacto disponibles en la
          plataforma.
        </p>
      </LegalSection>

      <LegalContact />
    </>
  );
}

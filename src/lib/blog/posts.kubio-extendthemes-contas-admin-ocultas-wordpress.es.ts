import type { BlogPost } from "./posts";

/**
 * Kubio y plugins ExtendThemes: feeds de notificaciones comprometidos crean
 * cuentas de administrador ocultas en sitios WordPress (ES). Contenido
 * elaborado a partir del informe de Wordfence Threat Response y de la
 * publicacion del Cyber Security News, verificados el 8 de diciembre de 2026.
 * Portada: public/assets/blog/kubio-extendthemes-contas-admin-ocultas-wordpress-thumb.webp
 */
export const kubioExtendthemesContasAdminPostEs: BlogPost = {
  slug: "kubio-extendthemes-contas-admin-ocultas-wordpress",
  title:
    "Kubio y ExtendThemes: feeds de notificaciones comprometidos crean cuentas de administrador ocultas en sitios WordPress",
  category: "Inteligencia de Amenazas",
  excerpt:
    "El 6 de diciembre de 2026, investigadores confirmaron un compromiso en un sitio con Kubio AI Page Builder 2.9.5. La falla no estaba en el código del plugin: el feed remoto de notificaciones fue manipulado para ejecutar JavaScript en el panel de WordPress y, desde la sesión de un administrador, crear cuentas administrativas no autorizadas, una de ellas oculta de los listados.",
  date: "8 de diciembre de 2026",
  dateISO: "2026-12-08",
  readTime: "9 min de lectura",
  image:
    "/assets/blog/kubio-extendthemes-contas-admin-ocultas-wordpress-thumb.webp",
  author: "Equipo CyDef",
  tags: [
    "WordPress",
    "Kubio",
    "ExtendThemes",
    "Cross-site Scripting",
    "Cuentas Administrativas",
    "Plugins",
    "Cadena de Suministro",
    "Inteligencia de Amenazas",
  ],
  toc: true,
  sections: [
    {
      blocks: [
        {
          type: "p",
          text: "El 6 de diciembre de 2026, Wordfence Threat Response confirmó el primer compromiso conocido en un sitio que ejecutaba **Kubio AI Page Builder 2.9.5**. La actividad no modificó el código del plugin publicado en el directorio de WordPress.org. Lo que fue manipulado fue el **feed remoto de notificaciones** que el plugin consulta para mostrar avisos promocionales dentro del panel.",
        },
        {
          type: "p",
          text: "Kubio obtenía esos avisos del servidor del proveedor y los mostraba en el panel sin tratar el contenido de forma segura. Por eso, un JavaScript incluido en la notificación se ejecutaba en el navegador de un usuario autenticado, un caso de **cross-site scripting**. El script heredaba los permisos de quien abrió el panel.",
        },
        {
          type: "p",
          text: "Cuando quien abría el panel era un administrador, la notificación maliciosa usaba la sesión existente para crear cuentas administrativas no autorizadas y subir un plugin falso. El plugin falso, llamado **WP Object Cache Extension**, no necesitaba ser activado. Plantaba una segunda cuenta administrativa, con un nombre parecido al de un servicio, y un plugin **must-use**, cargado automáticamente por WordPress, ocultaba esa cuenta de los listados y cambiaba el recuento mostrado en el panel.",
        },
        {
          type: "p",
          text: "El mismo día, WordPress.org cerró ocho plugins de ExtendThemes afectados y listó **Kubio 2.9.5.1** con corrección para las notificaciones remotas. En la divulgación, el cierre todavía impedía la descarga desde el directorio y las correcciones de los demás plugins no habían sido confirmadas.",
        },
        {
          type: "callout",
          callout: {
            kind: "ponto",
            title: "Evaluación CyDef",
            body: "Lo que hace didáctico este caso es la frontera de confianza. Ningún archivo del sitio fue sustituido al inicio: el código que ejecutó la acción llegó por una función normal del plugin, la visualización de un aviso del proveedor. Por eso, comparar los archivos instalados con la versión oficial del directorio no encuentra la entrega inicial. En los registros del servidor, las acciones aparecen como peticiones hechas por el navegador y la dirección IP del propio administrador, porque fue su sesión la que ejecutó el script. Para quien administra WordPress, la conclusión práctica es que el feed remoto de notificaciones, la actualización automática y el contenido promocional son superficie de ataque, no solo comodidad.",
          },
        },
        {
          type: "note",
          text: "Autor: Equipo CyDef. Informe de Wordfence Threat Response y publicación del Cyber Security News verificados el 8 de diciembre de 2026.",
        },
      ],
    },
    {
      heading: "Resumen ejecutivo",
      blocks: [
        {
          type: "p",
          text: "Lo que se sabe hasta el 8 de diciembre de 2026, con base en el informe de Wordfence y en la publicación analizada:",
        },
        {
          type: "list",
          items: [
            "**Primer compromiso confirmado:** 6 de diciembre de 2026, en un sitio con Kubio 2.9.5.",
            "**Vector:** notificaciones promocionales remotas mostradas en el panel sin tratamiento seguro del contenido, lo que permite cross-site scripting.",
            "**Ejecución:** el JavaScript se ejecutaba en el navegador de un usuario autenticado, con los permisos de ese usuario.",
            "**Acción con sesión de administrador:** creación de cuentas administrativas no autorizadas y subida de un plugin falso.",
            "**Ocultación:** plugin falso WP Object Cache Extension 1.1.3, normalmente inactivo, y un plugin must-use que ocultaba una cuenta administrativa y alteraba el recuento de usuarios.",
            "**Corrección:** Kubio 2.9.5.1, listado con corrección para notificaciones remotas. Las correcciones de los demás plugins ExtendThemes afectados no estaban confirmadas en la divulgación.",
            "**Alcance:** Kubio tiene más de 80.000 instalaciones activas. Ese número indica el alcance del plugin, no la cantidad de sitios comprometidos.",
            "**Límite de la investigación:** no se estableció cómo fueron controlados los feeds ni cuánto tiempo estuvieron disponibles las notificaciones maliciosas.",
          ],
        },
      ],
    },
    {
      heading: "Qué ocurrió",
      blocks: [
        {
          type: "p",
          text: "Wordfence identificó el malware tras una denuncia de **Théophile Bellintani**. La investigación encontró notificaciones maliciosas en **dos feeds operados por el proveedor**, pero observó la ejecución del payload solo a través de Kubio. Los demás plugins afectados recibieron el mismo contenido, con comportamiento distinto según la versión y la caché local.",
        },
        {
          type: "p",
          text: "En el entorno del investigador, cuatro cuentas administrativas visibles aparecieron en unos 30 segundos después de abrir el panel. Además, una quinta cuenta, con un nombre parecido al de un servicio y fecha de registro anterior a las demás, fue creada y mantenida fuera de los listados del panel.",
        },
        {
          type: "table",
          table: {
            headers: ["Fecha", "Evento"],
            rows: [
              [
                "Antes del 6 de diciembre de 2026",
                "Las notificaciones maliciosas quedan disponibles en los feeds de dos dominios del proveedor. El período exacto no fue determinado.",
              ],
              [
                "6 de diciembre de 2026",
                "Primer compromiso confirmado, en un sitio con Kubio 2.9.5. WordPress.org cierra ocho plugins ExtendThemes y lista Kubio 2.9.5.1 con corrección para notificaciones remotas.",
              ],
              [
                "En la divulgación",
                "El directorio todavía bloquea la descarga de los plugins cerrados. Correcciones de los demás plugins afectados no confirmadas.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "La publicación no describe una vulnerabilidad en el tema del sitio ni en el núcleo de WordPress. Lo que existía era una falla en el tratamiento del contenido de las notificaciones remotas dentro de los plugins, sumada al hecho de que la notificación se muestra dentro de una sesión ya autenticada.",
        },
      ],
    },
    {
      heading: "Cómo funciona el ataque",
      blocks: [
        {
          type: "p",
          text: "La cadena tiene cuatro etapas y no depende de que el administrador haga clic en un enlace externo, abra un adjunto o apruebe algún aviso. Basta abrir el panel.",
        },
        {
          type: "table",
          table: {
            headers: ["Etapa", "Técnica", "Detalle"],
            rows: [
              [
                "Compromiso de contenido",
                "Manipulación de feed remoto",
                "Notificaciones maliciosas identificadas en dos feeds del proveedor.",
              ],
              [
                "Ejecución",
                "Cross-site scripting",
                "El JavaScript incluido en la notificación se ejecutaba cuando la mostraba en el panel un usuario autenticado.",
              ],
              [
                "Abuso de sesión",
                "Uso de los privilegios del usuario",
                "Con una sesión administrativa, el script creaba cuentas administrativas y subía un plugin falso.",
              ],
              [
                "Ocultación",
                "Plugin must-use",
                "Un plugin cargado automáticamente ocultaba una cuenta administrativa y alteraba el recuento mostrado en el panel.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "El punto crítico es la etapa 2. La notificación no pide permiso para ejecutar código: el plugin la renderiza en el panel y el navegador trata lo que vino con ella como parte de la página. A partir de ahí, cualquier acción que el navegador pueda hacer con la sesión abierta queda al alcance del script, incluida la creación de usuarios y la instalación de plugins.",
        },
        {
          type: "p",
          text: "La etapa 4 explica por qué una revisión visual del panel no basta. Un plugin must-use vive en `wp-content/mu-plugins/` y se carga sin necesidad de activación. Puede filtrar la lista de usuarios y el total mostrado, manteniendo la cuenta fuera del alcance de quien solo abre la pantalla de usuarios.",
        },
      ],
    },
    {
      heading: "Plugins afectados",
      blocks: [
        {
          type: "p",
          text: "Ocho plugins de ExtendThemes fueron afectados. La situación de la corrección no es la misma en todos, y Kubio es el único con versión corregida confirmada en la divulgación.",
        },
        {
          type: "table",
          table: {
            headers: ["Plugin", "Versiones afectadas", "Situación en la divulgación"],
            rows: [
              [
                "Kubio AI Page Builder",
                "Hasta 2.9.5",
                "2.9.5.1 listado con corrección para notificaciones remotas.",
              ],
              [
                "Colibri Page Builder",
                "Hasta 1.0.392",
                "Corrección no confirmada.",
              ],
              [
                "Mesmerize Companion",
                "Hasta 1.6.179",
                "Corrección no confirmada.",
              ],
              [
                "One Page Express Companion",
                "Hasta 1.6.55",
                "Corrección no confirmada.",
              ],
              [
                "Materialis Companion",
                "Hasta 1.3.61",
                "Corrección no confirmada.",
              ],
              [
                "SiteLeads",
                "Hasta 1.3.0",
                "Corrección no confirmada.",
              ],
              [
                "iConvert Email Marketer",
                "Hasta 1.2.1",
                "Corrección no confirmada.",
              ],
              [
                "iConvert Promoter",
                "Hasta 1.3.0",
                "Corrección no confirmada.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "En las pruebas de la investigación, los cuatro plugins heredados (Colibri, Mesmerize, One Page Express y Materialis) guardaron la notificación maliciosa en caché, pero no la mostraron porque ya había expirado. Los feeds de SiteLeads e iConvert estaban limpios cuando fueron verificados. Eso reduce la posibilidad de ejecución en esos plugins, no la necesidad de revisar lo que está instalado en el sitio.",
        },
      ],
    },
    {
      heading: "Indicadores de compromiso",
      blocks: [
        {
          type: "p",
          text: "Los indicadores siguientes provienen del informe de Wordfence, con dominios desactivados en el formato `[.]` para evitar la resolución accidental.",
        },
        {
          type: "table",
          table: {
            headers: ["Tipo", "Valor", "Descripción"],
            rows: [
              [
                "Loader y servidor de comando",
                "kiingxross[.]com/c-assets/loader.js; kiingxross[.]com/07ca0686dde1/wp-cron-health.php",
                "Rutas asociadas al loader y al servidor de comando.",
              ],
              [
                "Feeds manipulados",
                "kubiobuilder[.]com/wp-json/wp/v2/notification; extendthemes[.]com/wp-json/extendthemes/v1/notifications",
                "Endpoints de notificaciones identificados en la investigación.",
              ],
              [
                "MD5 del ZIP del plugin falso",
                "6835de73b11a807f08d06f4b014b0602",
                "Hash del paquete falso.",
              ],
              [
                "MD5 de archivos",
                "cache-rebuild.php: 8c3b89469d9d631db265e6a347c9ffa5; wp-object-cache-ext.php: 355ca72748e466bbd467081c37502e14",
                "Hashes asociados a archivos maliciosos.",
              ],
              [
                "Directorio del plugin falso",
                "wp-content/plugins/wp-object-cache-ext/",
                "Versión 1.1.3, atribuida a CachePress Team, generalmente inactiva.",
              ],
              [
                "Plugin must-use",
                "wp-content/mu-plugins/<nombre>-<6 hex>.php",
                "Ejemplos: class-wp-query-filter y wp-session-handler. La fecha del archivo coincide con la del wp-config.php.",
              ],
              [
                "Opciones y cachés de base de datos",
                "wp_<6 hex>_hd; _transient_kubio_remote_notifications con onerror o kiingxross; _transient_<template>_notifications con kiingxross",
                "Valores y cachés asociados a la actividad.",
              ],
              [
                "Cuenta administrativa oculta",
                "Nombre parecido a un servicio (handler, support o backup); correo con dos dígitos adicionales en wordpress.org, example.com, wp-mail.org o site-admin.net",
                "Registro anterior al de todos los demás usuarios. Revisar directamente en wp_users y wp_usermeta.",
              ],
              [
                "Cuentas administrativas visibles",
                "Seis a nueve letras minúsculas; primer nombre igual al nombre de usuario; correo con dos dígitos adicionales en Gmail, Outlook, Yahoo o iCloud",
                "Patrón observado en las cuentas creadas por el script.",
              ],
              [
                "Registros del servidor",
                "404 en /wp-admin/x, seguido de peticiones a user-new.php, plugin-install.php?tab=upload, update.php?action=upload-plugin y cache-rebuild.php",
                "Secuencia asociada a la actividad, siempre con la sesión del administrador.",
              ],
            ],
          },
        },
      ],
    },
    {
      heading: "Qué revisar en un sitio WordPress",
      blocks: [
        {
          type: "p",
          text: "La revisión debe ir más allá del panel. Una cuenta oculta por un plugin must-use no aparece en la pantalla de usuarios, y el plugin falso no necesita estar activo para funcionar.",
        },
        {
          type: "list",
          items: [
            "**Base de datos:** consultar `wp_users` y `wp_usermeta` directamente y comparar la fecha de registro de cada cuenta con privilegios de administrador.",
            "**Plugins:** listar `wp-content/plugins/` y buscar directorios que no constan en el inventario aprobado, con atención al `wp-object-cache-ext`.",
            "**Must-use:** listar `wp-content/mu-plugins/` y comparar las fechas de los archivos con el `wp-config.php`.",
            "**Tabla de opciones:** buscar en `wp_options` las claves `wp_<6 hex>_hd` y los transients de notificación que contengan `onerror` o `kiingxross`.",
            "**Registros de acceso:** buscar 404 en `/wp-admin/x` seguidos de peticiones a `user-new.php`, `plugin-install.php?tab=upload` y `update.php?action=upload-plugin`.",
            "**Sesiones:** revisar sesiones administrativas activas y el historial de cambios en cuentas de usuario.",
            "**Versiones:** confirmar la versión instalada de cada plugin ExtendThemes, no solo el aviso de actualización disponible.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "El orden importa",
            body: "Antes de eliminar cualquier archivo o cuenta desconocida, preservar registros, configuraciones y scripts referenciados. La eliminación borra la evidencia que explica cómo se creó la cuenta y qué más fue alterado en el sitio.",
          },
        },
      ],
    },
    {
      heading: "Mitigación",
      blocks: [
        {
          type: "list",
          items: [
            "**Actualizar** Kubio a 2.9.5.1 cuando esté disponible para instalación y confirmar la versión en ejecución.",
            "**Bloquear** los feeds de notificaciones afectados y limpiar las cachés correspondientes mientras no haya corrección verificada para los otros plugins.",
            "**Desactivar temporalmente** el plugin afectado si el bloqueo de los feeds no es confiable.",
            "**Revisar** los demás plugins ExtendThemes instalados, con versión y situación de corrección de cada uno.",
            "**Mantener inventario** de plugins y temas, comparando lo que está en el disco con lo que fue aprobado.",
            "**Monitorear** el panel, las sesiones administrativas y los cambios en cuentas de usuario.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "regra",
            title: "Si no hay corrección para el plugin en uso",
            body: "Bloquear los endpoints de notificación en el servidor o en el proxy y limpiar las cachés de notificación. Cuando ese bloqueo no pueda garantizarse, desactivar el plugin hasta que exista una versión corregida. La decisión es entre mantener una funcionalidad y mantener la sesión administrativa fuera del alcance de contenido remoto no confiable.",
          },
        },
      ],
    },
    {
      heading: "Si hay compromiso",
      blocks: [
        {
          type: "list",
          items: [
            "Preservar registros, configuraciones y scripts referenciados antes de eliminar cambios desconocidos.",
            "Restablecer las contraseñas de todas las cuentas administrativas.",
            "Invalidar las sesiones activas.",
            "Regenerar las claves de seguridad y salts de WordPress en el `wp-config.php`.",
            "Revisar la base de datos en busca de cuentas creadas por el script, incluidas las ocultas.",
            "Verificar qué instalaron el plugin falso y el must-use, y no solo eliminarlos.",
          ],
        },
      ],
    },
    {
      heading: "Lo que aún no sabemos / límites de este artículo",
      blocks: [
        {
          type: "p",
          text: "Este artículo fue elaborado a partir del informe de Wordfence Threat Response y de la publicación del Cyber Security News, con verificación el 8 de diciembre de 2026. No hay telemetría propia de CyDef sobre esta actividad ni ningún compromiso observado internamente.",
        },
        {
          type: "list",
          items: [
            "No se estableció cómo los atacantes obtuvieron control de los dos feeds del proveedor.",
            "No se determinó cuánto tiempo estuvieron disponibles las notificaciones maliciosas.",
            "La publicación consultada no cita identificador CVE para la falla de tratamiento de las notificaciones remotas.",
            "No hay atribución de autoría.",
            "El número de más de 80.000 instalaciones activas indica el alcance del plugin, no la cantidad de sitios comprometidos.",
            "La situación de las correcciones de los plugins ExtendThemes además de Kubio no estaba confirmada en la divulgación.",
          ],
        },
        {
          type: "p",
          text: "Este texto se actualizará cuando haya información nueva verificable, en especial la confirmación de corrección para los demás plugins afectados.",
        },
      ],
    },
    {
      heading: "Próximos pasos",
      blocks: [
        {
          type: "list",
          items: [
            "Levantar todos los sitios que usan Kubio u otro plugin de ExtendThemes, con versión instalada.",
            "Actualizar Kubio a 2.9.5.1 y verificar la versión en ejecución.",
            "Revisar `wp_users`, `wp_usermeta` y `wp-content/mu-plugins/` directamente en el servidor.",
            "Buscar los indicadores de esta actividad en los registros de acceso y en `wp_options`.",
            "Definir el bloqueo de los feeds de notificación como control temporal hasta la corrección de los demás plugins.",
          ],
        },
      ],
    },
  ],
  sources: [
    {
      label: "Wordfence: ExtendThemes supply chain compromise",
      url: "https://www.wordfence.com/blog/2026/12/extendthemes-supply-chain-compromise/",
    },
    {
      label:
        "Cyber Security News: Hackers Exploit WordPress Plugin Vulnerability to Create Hidden Admin Accounts on Websites",
      url: "https://cybersecuritynews.com/wordpress-plugin-vulnerability-6/",
    },
  ],
  changelog: [
    "2026-12-08: primera versión, basada en el informe de Wordfence Threat Response y en la publicación del Cyber Security News, verificados en esta fecha.",
  ],
};

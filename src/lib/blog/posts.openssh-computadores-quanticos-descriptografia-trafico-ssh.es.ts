import type { BlogPost } from "./posts";

/**
 * OpenSSH: advierte que hackers podrían descifrar el tráfico SSH actual usando
 * futuros ordenadores cuánticos (ES).
 * Base: notas de la versión OpenSSH 10.1 y cobertura de Cyber Security News.
 * Portada: public/assets/blog/openssh-computadores-quanticos-descriptografia-trafico-ssh-thumb.webp
 */
export const opensshComputadoresQuanticosPostEs: BlogPost = {
  slug: "openssh-computadores-quanticos-descriptografia-trafico-ssh",
  title:
    "OpenSSH advierte que hackers podrían descifrar el tráfico SSH actual usando futuros ordenadores cuánticos",
  category: "Inteligencia de Amenazas",
  excerpt:
    "A partir de OpenSSH 10.1, publicado en octubre de 2025, el cliente muestra un aviso por defecto siempre que una conexión negocia un método de intercambio de claves que no fue diseñado para resistir ataques cuánticos. El aviso no indica que la conexión fue interceptada ni que los ordenadores cuánticos actuales puedan descifrarla: señala el riesgo de 'guardar ahora, descifrar después', en caso de que un futuro ordenador cuántico recupere el secreto compartido a partir de una grabación del tráfico.",
  date: "7 de diciembre de 2026",
  dateISO: "2026-12-07",
  readTime: "6 min de lectura",
  image: "/assets/blog/openssh-computadores-quanticos-descriptografia-trafico-ssh-thumb.webp",
  author: "Equipo CyDef",
  tags: [
    "OpenSSH",
    "SSH",
    "Computación Cuántica",
    "Criptografía Pos-Cuántica",
    "Intercambio de Claves",
    "Inteligencia de Amenazas",
  ],
  toc: true,
  sections: [
    {
      blocks: [
        {
          type: "p",
          text: "La versión **OpenSSH 10.1**, publicada el 6 de octubre de 2025, hizo que el cliente mostrara un aviso por defecto siempre que una conexión usa un método de intercambio de claves que no fue diseñado para resistir ataques cuánticos. El aviso no indica que la conexión fue interceptada ni que los ordenadores cuánticos actuales puedan descifrarla: señala que el método negociado puede no proteger la sesión en el futuro.",
        },
        {
          type: "p",
          text: "El riesgo descrito es **guardar ahora, descifrar después** (store now, decrypt later): un atacante graba el tráfico SSH hoy y espera un ordenador cuántico capaz de romper el método clásico de intercambio de claves usado en ese momento, para luego recuperar el secreto compartido y leer la sesión grabada, incluidos comandos, salida de terminal y archivos transferidos.",
        },
        {
          type: "callout",
          callout: {
            kind: "ponto",
            title: "Evaluación CyDef",
            body: "No es una explotación activa ni una falla de software: es un aviso de riesgo futuro. OpenSSH 10.1 no introdujo nuevos métodos resistentes a cuántica, solo hizo más difícil no notar cuando una conexión retrocede a un método clásico. El impacto práctico depende de un escenario aún no confirmado (un ordenador cuántico capaz de romper la criptografía clásica usada en el intercambio de claves), pero el costo de mitigar es bajo y el dato protegido puede necesitar permanecer confidencial durante décadas, lo que justifica tratar el aviso como una señal de configuración a corregir, no como ruido a ignorar.",
          },
        },
        {
          type: "note",
          text: "Autor: Equipo CyDef. Notas de la versión OpenSSH 10.1 y cobertura de Cyber Security News consultadas el 7 de diciembre de 2026.",
        },
      ],
    },
    {
      heading: "Resumen ejecutivo",
      blocks: [
        {
          type: "p",
          text: "Lo que se sabe sobre el aviso, con base en las fuentes consultadas:",
        },
        {
          type: "list",
          items: [
            "**Qué es:** un aviso mostrado por el cliente OpenSSH cuando la conexión negocia un método de intercambio de claves no resistente a ataques cuánticos.",
            "**Desde cuándo:** OpenSSH 10.1, publicado el 6 de octubre de 2025, con el aviso activo por defecto.",
            "**Lo que el aviso no significa:** interceptación de la conexión ni capacidad actual de descifrado por ordenadores cuánticos.",
            "**Lo que el aviso señala:** el método negociado puede no proteger la sesión en el futuro, si un ordenador cuántico rompe el método clásico en uso.",
            "**Riesgo asociado:** guardar ahora, descifrar después, sobre sesiones SSH grabadas.",
            "**Referencias:** notas de la versión OpenSSH 10.1 y cobertura de Cyber Security News.",
          ],
        },
        {
          type: "table",
          table: {
            headers: ["Ítem", "Situación"],
            rows: [
              ["Tipo de problema", "Riesgo futuro de criptografía, no explotación activa"],
              ["Componente", "Intercambio de claves (key exchange) de SSH"],
              ["Versión que introdujo el aviso", "OpenSSH 10.1 (octubre de 2025)"],
              ["Método híbrido preferente", "mlkem768x25519-sha256 (OpenSSH 10.0)"],
              ["Control de configuración", "WarnWeakCrypto no-pq-kex (oculta el aviso, no cambia el cifrado)"],
              ["Corrección", "Adoptar intercambio de claves híbrido en clientes y servidores"],
            ],
          },
        },
      ],
    },
    {
      heading: "El aviso en detalle",
      blocks: [
        {
          type: "p",
          text: "El intercambio de claves es el primer paso para establecer una sesión SSH cifrada: cliente y servidor definen un secreto compartido sin transmitirlo por la red y, a partir de él, derivan las claves que protegen la sesión. Si un futuro ordenador cuántico logra recuperar ese secreto a partir de una grabación de la conexión, la sesión grabada puede leerse en retrospectiva.",
        },
        {
          type: "p",
          text: "El aviso de OpenSSH 10.1 aparece cuando cliente y servidor negocian un método clásico que no fue diseñado para resistir ataques cuánticos. Está relacionado con el uso de métodos clásicos de intercambio de claves, no con la interceptación de la conexión. OpenSSH 10.1 no introdujo nuevos métodos resistentes a cuántica; el método híbrido mlkem768x25519-sha256 ya se había vuelto el preferente en OpenSSH 10.0.",
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "El aviso puede pasar desapercibido",
            body: "Como el inicio de sesión sigue funcionando, el aviso es fácil de descartar, sobre todo en conexiones que funcionan desde hace años. El punto de atención no es el mensaje en sí, sino la configuración que revela: un intercambio de claves que puede no resistir un escenario de descifrado futuro.",
          },
        },
      ],
    },
    {
      heading: "Productos y versiones afectadas",
      blocks: [
        {
          type: "p",
          text: "El impacto no está atado a una falla de una versión específica, sino a la combinación de cliente, servidor y método negociado:",
        },
        {
          type: "list",
          items: [
            "**OpenSSH (servidores):** los servidores que no ofrecen métodos híbridos de intercambio de claves pueden negociar métodos clásicos con los clientes.",
            "**Conexiones SSH:** las que negocian métodos de intercambio de claves no resistentes a ataques cuánticos.",
          ],
        },
        {
          type: "p",
          text: "Fuentes adicionales confirman que el problema afecta a las conexiones SSH que retroceden a métodos clásicos, en lugar de usar los métodos híbridos disponibles en versiones más recientes de OpenSSH.",
        },
      ],
    },
    {
      heading: "Impacto potencial",
      blocks: [
        {
          type: "p",
          text: "El aviso describe riesgos que se materializarían solo en un escenario futuro de computación cuántica capaz de romper la criptografía clásica del intercambio de claves:",
        },
        {
          type: "list",
          items: [
            "**Descifrado futuro:** las sesiones SSH grabadas hoy pueden descifrarse después, si el método clásico usado es roto por ordenadores cuánticos.",
            "**Exposición de contenido:** comandos, salida de terminal y archivos transferidos en sesiones grabadas pueden leerse en retrospectiva.",
            "**Falsa sensación de seguridad:** como la conexión sigue funcionando, el aviso puede ignorarse.",
            "**Largo plazo:** afecta sobre todo a conexiones que transportan datos que deben permanecer confidenciales durante muchos años.",
          ],
        },
        {
          type: "p",
          text: "Hasta la fecha de verificación, no hay una fecha confirmada para un ordenador cuántico capaz de romper estos métodos. La pregunta útil para los equipos de seguridad no es cuándo ocurrirá, sino cuánto tiempo debe permanecer confidencial la información enviada por SSH.",
        },
      ],
    },
    {
      heading: "Contexto de los métodos híbridos",
      blocks: [
        {
          type: "list",
          items: [
            "**OpenSSH 9.0 (abril de 2022):** hizo del método híbrido sntrup761x25519-sha512 el predeterminado.",
            "**OpenSSH 9.9:** añadió mlkem768x25519-sha256.",
            "**OpenSSH 10.0 (abril de 2025):** pasó a preferir mlkem768x25519-sha256.",
            "**OpenSSH 10.1 (octubre de 2025):** no introdujo intercambio de claves resistente a cuántica, solo hizo más difícil no notar el retroceso a un método más antiguo.",
          ],
        },
        {
          type: "p",
          text: "La configuración WarnWeakCrypto no-pq-kex oculta el aviso para un host específico, pero no cambia el cifrado de la conexión: ocultar el mensaje no protege las sesiones contra el descifrado futuro.",
        },
      ],
    },
    {
      heading: "Recomendaciones de mitigación",
      blocks: [
        {
          type: "p",
          text: "La corrección está en la configuración, no en un parche de emergencia. Acciones recomendadas, en orden de prioridad:",
        },
        {
          type: "list",
          items: [
            "**Verificar los métodos ofrecidos:** comprobar si los servidores SSH en uso ofrecen los métodos híbridos sntrup761x25519-sha512 o mlkem768x25519-sha256.",
            "**Revisar KexAlgorithms:** auditar la configuración en clientes y servidores, buscando listas que excluyan los métodos híbridos o prefieran un método clásico.",
            "**Confirmar el método negociado:** usar ssh -v para verificar qué algoritmo de intercambio de claves se negoció de hecho en la conexión.",
            "**Actualizar servidores:** actualizar los servidores que no ofrecen métodos híbridos o consultar al proveedor sobre una actualización.",
            "**Priorizar datos de larga confidencialidad:** atender primero las conexiones que transportan datos que deben permanecer confidenciales durante muchos años.",
            "**Mantener compatibilidad:** mantener las configuraciones de intercambio de claves compatibles con los métodos híbridos disponibles.",
            "**Limitar excepciones:** restringir la configuración WarnWeakCrypto no-pq-kex a hosts heredados que no puedan actualizarse.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "Cuando la actualización no puede aplicarse de inmediato",
            body: "Mantén cualquier excepción para WarnWeakCrypto no-pq-kex limitada al host heredado correspondiente. Ocultar el aviso no cambia el cifrado de la conexión ni protege la sesión contra el descifrado futuro: es solo una supresión de mensaje, que debe tratarse como medida temporal y documentada.",
          },
        },
      ],
    },
    {
      heading: "Lo que aún no se sabe y límites del artículo",
      blocks: [
        {
          type: "p",
          text: "No hay una fecha confirmada para un ordenador cuántico capaz de romper los métodos clásicos de intercambio de claves en uso hoy. El riesgo descrito es prospectivo: depende de avances en computación cuántica aún no verificados, y importa principalmente para datos que deben permanecer confidenciales durante largos períodos.",
        },
        {
          type: "p",
          text: "Este artículo se limita a lo que afirman las notas de la versión OpenSSH 10.1 y la cobertura de Cyber Security News. No sustituye la lectura de las notas oficiales para quien necesite evaluar exposición específica. CyDef actualizará el análisis si se publica nueva información verificable.",
        },
      ],
    },
  ],
  sources: [
    {
      label: "Cyber Security News: OpenSSH Warns Hackers Could Decrypt Today's SSH Traffic Using Future Quantum Computers",
      url: "https://cybersecuritynews.com/openssh-post-quantum-cryptography/",
    },
    {
      label: "OpenSSH: notas de la versión OpenSSH 10.1",
      url: "https://www.openssh.org/txt/release-10.1",
    },
  ],
  changelog: [
    "2026-12-07: primera versión publicada, basada en las notas de la versión OpenSSH 10.1 y la cobertura de Cyber Security News.",
  ],
};

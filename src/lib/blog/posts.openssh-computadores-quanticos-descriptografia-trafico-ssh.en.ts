import type { BlogPost } from "./posts";

/**
 * OpenSSH: warns hackers could decrypt today's SSH traffic using future
 * quantum computers (EN).
 * Base: OpenSSH 10.1 release notes and Cyber Security News coverage.
 * Cover: public/assets/blog/openssh-computadores-quanticos-descriptografia-trafico-ssh-thumb.webp
 */
export const opensshComputadoresQuanticosPostEn: BlogPost = {
  slug: "openssh-computadores-quanticos-descriptografia-trafico-ssh",
  title:
    "OpenSSH warns hackers could decrypt today's SSH traffic using future quantum computers",
  category: "Threat Intelligence",
  excerpt:
    "Starting with OpenSSH 10.1, released in October 2025, the client displays a warning by default whenever a connection negotiates a key exchange method that was not designed to resist quantum attacks. The warning does not mean the connection was intercepted or that current quantum computers can decrypt it: it signals the risk of 'store now, decrypt later', should a future quantum computer recover the shared secret from a recording of the traffic.",
  date: "December 7, 2026",
  dateISO: "2026-12-07",
  readTime: "6 min read",
  image: "/assets/blog/openssh-computadores-quanticos-descriptografia-trafico-ssh-thumb.webp",
  author: "CyDef Team",
  tags: [
    "OpenSSH",
    "SSH",
    "Quantum Computing",
    "Post-Quantum Cryptography",
    "Key Exchange",
    "Threat Intelligence",
  ],
  toc: true,
  sections: [
    {
      blocks: [
        {
          type: "p",
          text: "**OpenSSH 10.1**, released on October 6, 2025, made the client display a warning by default whenever a connection uses a key exchange method that was not designed to resist quantum attacks. The warning does not indicate that the connection was intercepted or that current quantum computers can decrypt it: it signals that the negotiated method may not protect the session in the future.",
        },
        {
          type: "p",
          text: "The risk described is **store now, decrypt later**: an attacker records SSH traffic today and waits for a quantum computer capable of breaking the classical key exchange method used at that moment, then recovers the shared secret and reads the recorded session, including commands, terminal output, and transferred files.",
        },
        {
          type: "callout",
          callout: {
            kind: "ponto",
            title: "CyDef assessment",
            body: "This is not an active exploit or a software flaw: it is a forward-looking risk warning. OpenSSH 10.1 did not introduce new quantum-resistant methods; it only made it harder to miss when a connection falls back to a classical method. The practical impact depends on a scenario that is not yet confirmed (a quantum computer capable of breaking the classical cryptography used in key exchange), but the cost of mitigation is low and the protected data may need to remain confidential for decades, which justifies treating the warning as a configuration signal to fix, not noise to dismiss.",
          },
        },
        {
          type: "note",
          text: "Author: CyDef Team. OpenSSH 10.1 release notes and Cyber Security News coverage consulted on December 7, 2026.",
        },
      ],
    },
    {
      heading: "Executive summary",
      blocks: [
        {
          type: "p",
          text: "What is known about the warning, based on the sources consulted:",
        },
        {
          type: "list",
          items: [
            "**What it is:** a warning shown by the OpenSSH client when the connection negotiates a key exchange method that is not resistant to quantum attacks.",
            "**Since when:** OpenSSH 10.1, released October 6, 2025, with the warning enabled by default.",
            "**What the warning does not mean:** interception of the connection or current decryption capability by quantum computers.",
            "**What the warning signals:** the negotiated method may not protect the session in the future, if a quantum computer breaks the classical method in use.",
            "**Associated risk:** store now, decrypt later, over recorded SSH sessions.",
            "**References:** OpenSSH 10.1 release notes and Cyber Security News coverage.",
          ],
        },
        {
          type: "table",
          table: {
            headers: ["Item", "Status"],
            rows: [
              ["Problem type", "Future cryptography risk, not an active exploit"],
              ["Component", "SSH key exchange"],
              ["Version that introduced the warning", "OpenSSH 10.1 (October 2025)"],
              ["Preferred hybrid method", "mlkem768x25519-sha256 (OpenSSH 10.0)"],
              ["Configuration control", "WarnWeakCrypto no-pq-kex (hides the warning, does not change encryption)"],
              ["Fix", "Adopt hybrid key exchange on clients and servers"],
            ],
          },
        },
      ],
    },
    {
      heading: "The warning in detail",
      blocks: [
        {
          type: "p",
          text: "Key exchange is the first step in establishing an encrypted SSH session: client and server agree on a shared secret without sending it over the network and derive the keys that protect the session from it. If a future quantum computer can recover that secret from a recording of the connection, the recorded session can be read in retrospect.",
        },
        {
          type: "p",
          text: "The OpenSSH 10.1 warning appears when client and server negotiate a classical method that was not designed to resist quantum attacks. It is related to the use of classical key exchange methods, not to interception of the connection. OpenSSH 10.1 did not introduce new quantum-resistant methods; the hybrid method mlkem768x25519-sha256 had already become the preferred one in OpenSSH 10.0.",
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "The warning can go unnoticed",
            body: "Because the login still succeeds, the warning is easy to dismiss, especially on connections that have worked for years. The point of attention is not the message itself, but the configuration it reveals: a key exchange that may not withstand a future-decryption scenario.",
          },
        },
      ],
    },
    {
      heading: "Affected products and versions",
      blocks: [
        {
          type: "p",
          text: "The impact is not tied to a flaw in a specific version, but to the combination of client, server, and negotiated method:",
        },
        {
          type: "list",
          items: [
            "**OpenSSH (servers):** servers that do not offer hybrid key exchange methods can negotiate classical methods with clients.",
            "**SSH connections:** those that negotiate key exchange methods that are not resistant to quantum attacks.",
          ],
        },
        {
          type: "p",
          text: "Additional sources confirm that the issue affects SSH connections that fall back to classical methods instead of using the hybrid methods available in newer OpenSSH versions.",
        },
      ],
    },
    {
      heading: "Potential impact",
      blocks: [
        {
          type: "p",
          text: "The warning describes risks that would materialize only in a future scenario of quantum computing capable of breaking the classical cryptography of key exchange:",
        },
        {
          type: "list",
          items: [
            "**Future decryption:** SSH sessions recorded today can be decrypted later, if the classical method used is broken by quantum computers.",
            "**Content exposure:** commands, terminal output, and files transferred in recorded sessions can be read in retrospect.",
            "**False sense of security:** because the connection keeps working, the warning can be ignored.",
            "**Long term:** especially affects connections carrying data that must remain confidential for many years.",
          ],
        },
        {
          type: "p",
          text: "As of the verification date, there is no confirmed date for a quantum computer capable of breaking these methods. The useful question for security teams is not when that happens, but how long the information sent over SSH needs to remain confidential.",
        },
      ],
    },
    {
      heading: "Context on hybrid methods",
      blocks: [
        {
          type: "list",
          items: [
            "**OpenSSH 9.0 (April 2022):** made the hybrid method sntrup761x25519-sha512 the default.",
            "**OpenSSH 9.9:** added mlkem768x25519-sha256.",
            "**OpenSSH 10.0 (April 2025):** began preferring mlkem768x25519-sha256.",
            "**OpenSSH 10.1 (October 2025):** did not introduce quantum-resistant key exchange, only made it harder to miss the fallback to an older method.",
          ],
        },
        {
          type: "p",
          text: "The WarnWeakCrypto no-pq-kex setting hides the warning for a specific host, but does not change the connection's encryption: hiding the message does not protect sessions against future decryption.",
        },
      ],
    },
    {
      heading: "Mitigation recommendations",
      blocks: [
        {
          type: "p",
          text: "The fix is in the configuration, not in an emergency patch. Recommended actions, in order of priority:",
        },
        {
          type: "list",
          items: [
            "**Verify the methods offered:** check whether the SSH servers in use offer the hybrid methods sntrup761x25519-sha512 or mlkem768x25519-sha256.",
            "**Review KexAlgorithms:** audit the configuration on clients and servers, looking for lists that exclude hybrid methods or prefer a classical method.",
            "**Confirm the negotiated method:** use ssh -v to verify which key exchange algorithm was actually negotiated on the connection.",
            "**Update servers:** update servers that do not offer hybrid methods or check with the vendor for an update.",
            "**Prioritize long-confidentiality data:** address first the connections carrying data that must remain confidential for many years.",
            "**Keep compatibility:** keep key exchange configurations compatible with the available hybrid methods.",
            "**Limit exceptions:** restrict the WarnWeakCrypto no-pq-kex setting to legacy hosts that cannot be updated.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "When the update cannot be applied immediately",
            body: "Keep any exception for WarnWeakCrypto no-pq-kex limited to the corresponding legacy host. Hiding the warning does not change the connection's encryption nor protect the session against future decryption: it is only a message suppression, to be treated as a temporary, documented measure.",
          },
        },
      ],
    },
    {
      heading: "What remains unknown and article limits",
      blocks: [
        {
          type: "p",
          text: "There is no confirmed date for a quantum computer capable of breaking the classical key exchange methods in use today. The risk described is prospective: it depends on advances in quantum computing that are not yet verified, and it matters mainly for data that must remain confidential over long periods.",
        },
        {
          type: "p",
          text: "This article is limited to what the OpenSSH 10.1 release notes and Cyber Security News coverage state. It does not replace reading the official notes for anyone who needs to assess specific exposure. CyDef will update the analysis if new verifiable information is published.",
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
      label: "OpenSSH: OpenSSH 10.1 release notes",
      url: "https://www.openssh.org/txt/release-10.1",
    },
  ],
  changelog: [
    "2026-12-07: first published version, based on the OpenSSH 10.1 release notes and Cyber Security News coverage.",
  ],
};

import type { BlogPost } from "./posts";

/**
 * Kubio and ExtendThemes plugins: compromised notification feeds create
 * hidden administrator accounts on WordPress sites (EN). Content prepared from
 * the Wordfence Threat Response report and the Cyber Security News article,
 * verified on December 8, 2026.
 * Cover: public/assets/blog/kubio-extendthemes-contas-admin-ocultas-wordpress-thumb.webp
 */
export const kubioExtendthemesContasAdminPostEn: BlogPost = {
  slug: "kubio-extendthemes-contas-admin-ocultas-wordpress",
  title:
    "Kubio and ExtendThemes: compromised notification feeds create hidden administrator accounts on WordPress sites",
  category: "Threat Intelligence",
  excerpt:
    "On December 6, 2026, researchers confirmed a compromise on a site running Kubio AI Page Builder 2.9.5. The flaw was not in the plugin code: the remote notification feed was tampered with to run JavaScript in the WordPress dashboard and, from an administrator session, create unauthorized administrator accounts, one of them hidden from listings.",
  date: "December 8, 2026",
  dateISO: "2026-12-08",
  readTime: "9 min read",
  image:
    "/assets/blog/kubio-extendthemes-contas-admin-ocultas-wordpress-thumb.webp",
  author: "CyDef Team",
  tags: [
    "WordPress",
    "Kubio",
    "ExtendThemes",
    "Cross-site Scripting",
    "Administrator Accounts",
    "Plugins",
    "Supply Chain",
    "Threat Intelligence",
  ],
  toc: true,
  sections: [
    {
      blocks: [
        {
          type: "p",
          text: "On December 6, 2026, Wordfence Threat Response confirmed the first known compromise on a site running **Kubio AI Page Builder 2.9.5**. The activity did not change the plugin code published in the WordPress.org directory. What was tampered with was the **remote notification feed** the plugin queries to display promotional notices inside the dashboard.",
        },
        {
          type: "p",
          text: "Kubio fetched those notices from the vendor server and displayed them in the dashboard without safely handling the content. As a result, JavaScript embedded in the notice ran in a logged-in user's browser, a case of **cross-site scripting**. The script inherited the permissions of whoever opened the dashboard.",
        },
        {
          type: "p",
          text: "When that person was an administrator, the malicious notice used the existing session to create unauthorized administrator accounts and upload a fake plugin. The fake plugin, called **WP Object Cache Extension**, did not need to be activated. It planted a second administrator account with a service-like name, and a **must-use** plugin, loaded automatically by WordPress, hid that account from listings and changed the count displayed in the dashboard.",
        },
        {
          type: "p",
          text: "The same day, WordPress.org closed eight affected ExtendThemes plugins and listed **Kubio 2.9.5.1** with a fix for remote notifications. At disclosure, the closure still prevented downloads from the directory and fixes for the other affected plugins had not been confirmed.",
        },
        {
          type: "callout",
          callout: {
            kind: "ponto",
            title: "CyDef assessment",
            body: "What makes this case instructive is the trust boundary. No site file was replaced at the start: the code that performed the action arrived through a normal plugin feature, the display of a vendor notice. That is why comparing installed files with the official directory version does not find the initial delivery. In server logs, the actions look like requests made by the administrator's own browser and IP address, because it was their session that ran the script. For anyone running WordPress, the practical conclusion is that remote notification feeds, automatic updates and promotional content are attack surface, not just convenience.",
          },
        },
        {
          type: "note",
          text: "Author: CyDef Team. Wordfence Threat Response report and Cyber Security News article verified on December 8, 2026.",
        },
      ],
    },
    {
      heading: "Executive summary",
      blocks: [
        {
          type: "p",
          text: "What is known as of December 8, 2026, based on the Wordfence report and the article analyzed:",
        },
        {
          type: "list",
          items: [
            "**First confirmed compromise:** December 6, 2026, on a site running Kubio 2.9.5.",
            "**Vector:** remote promotional notices displayed in the dashboard without safe handling of the content, which allows cross-site scripting.",
            "**Execution:** the JavaScript ran in a logged-in user's browser, with that user's permissions.",
            "**Action with an administrator session:** creation of unauthorized administrator accounts and upload of a fake plugin.",
            "**Hiding:** fake plugin WP Object Cache Extension 1.1.3, usually inactive, plus a must-use plugin that concealed one administrator account and altered the user count.",
            "**Fix:** Kubio 2.9.5.1, listed with a fix for remote notifications. Fixes for the other affected ExtendThemes plugins had not been confirmed at disclosure.",
            "**Reach:** Kubio has more than 80,000 active installations. That number reflects the plugin's reach, not the number of compromised sites.",
            "**Investigation limit:** it was not established how the feeds were controlled or how long the malicious notices remained available.",
          ],
        },
      ],
    },
    {
      heading: "What happened",
      blocks: [
        {
          type: "p",
          text: "Wordfence identified the malware after a report from **Théophile Bellintani**. The investigation found malicious notices on **two vendor-operated feeds**, but observed the payload execute only through Kubio. The other affected plugins received the same content, with different behavior depending on version and local cache.",
        },
        {
          type: "p",
          text: "In the researcher's environment, four visible administrator accounts appeared within about 30 seconds after the dashboard was opened. In addition, a fifth account, with a service-like name and a registration date earlier than all the others, was created and kept out of the dashboard listings.",
        },
        {
          type: "table",
          table: {
            headers: ["Date", "Event"],
            rows: [
              [
                "Before December 6, 2026",
                "Malicious notices become available on the feeds of two vendor domains. The exact period was not determined.",
              ],
              [
                "December 6, 2026",
                "First confirmed compromise, on a site running Kubio 2.9.5. WordPress.org closes eight ExtendThemes plugins and lists Kubio 2.9.5.1 with a fix for remote notifications.",
              ],
              [
                "At disclosure",
                "The directory still blocks downloads of the closed plugins. Fixes for the other affected plugins not confirmed.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "The article does not describe a vulnerability in the site theme or in the WordPress core. What existed was a flaw in handling the content of remote notices inside the plugins, combined with the fact that the notice is displayed inside an already authenticated session.",
        },
      ],
    },
    {
      heading: "How the attack works",
      blocks: [
        {
          type: "p",
          text: "The chain has four stages and does not require the administrator to click an external link, open an attachment or approve a prompt. Opening the dashboard is enough.",
        },
        {
          type: "table",
          table: {
            headers: ["Stage", "Technique", "Detail"],
            rows: [
              [
                "Content compromise",
                "Remote feed tampering",
                "Malicious notices identified on two vendor feeds.",
              ],
              [
                "Execution",
                "Cross-site scripting",
                "JavaScript embedded in the notice ran when it was displayed in the dashboard by an authenticated user.",
              ],
              [
                "Session abuse",
                "Use of the user's privileges",
                "With an administrator session, the script created administrator accounts and uploaded a fake plugin.",
              ],
              [
                "Hiding",
                "Must-use plugin",
                "An automatically loaded plugin concealed one administrator account and altered the count shown in the dashboard.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "The critical step is stage 2. The notice does not ask permission to run code: the plugin renders it in the dashboard and the browser treats what came with it as part of the page. From there, anything the browser can do with the open session is within reach of the script, including creating users and installing plugins.",
        },
        {
          type: "p",
          text: "Stage 4 explains why a visual check of the dashboard is not enough. A must-use plugin lives in `wp-content/mu-plugins/` and is loaded without activation. It can filter the user list and the displayed total, keeping the account out of reach of anyone who simply opens the users screen.",
        },
      ],
    },
    {
      heading: "Affected plugins",
      blocks: [
        {
          type: "p",
          text: "Eight ExtendThemes plugins were affected. The fix status is not the same across all of them, and Kubio is the only one with a confirmed fixed version at disclosure.",
        },
        {
          type: "table",
          table: {
            headers: ["Plugin", "Affected versions", "Status at disclosure"],
            rows: [
              [
                "Kubio AI Page Builder",
                "Through 2.9.5",
                "2.9.5.1 listed with a fix for remote notifications.",
              ],
              [
                "Colibri Page Builder",
                "Through 1.0.392",
                "Fix not confirmed.",
              ],
              [
                "Mesmerize Companion",
                "Through 1.6.179",
                "Fix not confirmed.",
              ],
              [
                "One Page Express Companion",
                "Through 1.6.55",
                "Fix not confirmed.",
              ],
              [
                "Materialis Companion",
                "Through 1.3.61",
                "Fix not confirmed.",
              ],
              [
                "SiteLeads",
                "Through 1.3.0",
                "Fix not confirmed.",
              ],
              [
                "iConvert Email Marketer",
                "Through 1.2.1",
                "Fix not confirmed.",
              ],
              [
                "iConvert Promoter",
                "Through 1.3.0",
                "Fix not confirmed.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "In the investigation's tests, the four legacy plugins (Colibri, Mesmerize, One Page Express and Materialis) cached the malicious notice but did not display it because it had already expired. The SiteLeads and iConvert feeds were clean when checked. That lowers the chance of execution on those plugins, not the need to check what is installed on the site.",
        },
      ],
    },
    {
      heading: "Indicators of compromise",
      blocks: [
        {
          type: "p",
          text: "The indicators below come from the Wordfence report, with domains defanged as `[.]` to prevent accidental resolution.",
        },
        {
          type: "table",
          table: {
            headers: ["Type", "Value", "Description"],
            rows: [
              [
                "Loader and command server",
                "kiingxross[.]com/c-assets/loader.js; kiingxross[.]com/07ca0686dde1/wp-cron-health.php",
                "Paths associated with the loader and the command server.",
              ],
              [
                "Tampered feeds",
                "kubiobuilder[.]com/wp-json/wp/v2/notification; extendthemes[.]com/wp-json/extendthemes/v1/notifications",
                "Notification endpoints identified in the investigation.",
              ],
              [
                "Fake plugin ZIP MD5",
                "6835de73b11a807f08d06f4b014b0602",
                "Hash of the fake package.",
              ],
              [
                "File MD5",
                "cache-rebuild.php: 8c3b89469d9d631db265e6a347c9ffa5; wp-object-cache-ext.php: 355ca72748e466bbd467081c37502e14",
                "Hashes associated with malicious files.",
              ],
              [
                "Fake plugin directory",
                "wp-content/plugins/wp-object-cache-ext/",
                "Version 1.1.3, credited to CachePress Team, usually inactive.",
              ],
              [
                "Must-use plugin",
                "wp-content/mu-plugins/<name>-<6 hex>.php",
                "Examples: class-wp-query-filter and wp-session-handler. File timestamp matches wp-config.php.",
              ],
              [
                "Database options and caches",
                "wp_<6 hex>_hd; _transient_kubio_remote_notifications containing onerror or kiingxross; _transient_<template>_notifications containing kiingxross",
                "Values and caches associated with the activity.",
              ],
              [
                "Hidden administrator",
                "Service-like name (handler, support or backup); email adds two digits at wordpress.org, example.com, wp-mail.org or site-admin.net",
                "Registration predates all other users. Check directly in wp_users and wp_usermeta.",
              ],
              [
                "Visible administrator accounts",
                "Six to nine lowercase letters; first name matches the username; email adds two digits at Gmail, Outlook, Yahoo or iCloud",
                "Pattern observed in the accounts created by the script.",
              ],
              [
                "Server logs",
                "404 for /wp-admin/x, followed by requests to user-new.php, plugin-install.php?tab=upload, update.php?action=upload-plugin and cache-rebuild.php",
                "Sequence associated with the activity, always with the administrator session.",
              ],
            ],
          },
        },
      ],
    },
    {
      heading: "What to check on a WordPress site",
      blocks: [
        {
          type: "p",
          text: "The check has to go beyond the dashboard. An account hidden by a must-use plugin does not appear on the users screen, and the fake plugin does not need to be active to work.",
        },
        {
          type: "list",
          items: [
            "**Database:** query `wp_users` and `wp_usermeta` directly and compare the registration date of every administrator account.",
            "**Plugins:** list `wp-content/plugins/` and look for directories missing from the approved inventory, paying attention to `wp-object-cache-ext`.",
            "**Must-use:** list `wp-content/mu-plugins/` and compare file timestamps with `wp-config.php`.",
            "**Options table:** search `wp_options` for keys matching `wp_<6 hex>_hd` and notification transients containing `onerror` or `kiingxross`.",
            "**Access logs:** look for 404 on `/wp-admin/x` followed by requests to `user-new.php`, `plugin-install.php?tab=upload` and `update.php?action=upload-plugin`.",
            "**Sessions:** review active administrator sessions and the history of changes to user accounts.",
            "**Versions:** confirm the installed version of each ExtendThemes plugin, not just the update notice in the dashboard.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "Order matters",
            body: "Before removing any unknown file or account, preserve logs, configuration and referenced scripts. Removal destroys the evidence that explains how the account was created and what else was changed on the site.",
          },
        },
      ],
    },
    {
      heading: "Mitigation",
      blocks: [
        {
          type: "list",
          items: [
            "**Update** Kubio to 2.9.5.1 when it is available for installation and confirm the running version.",
            "**Block** the affected notification feeds and clear the related caches while no verified fix exists for the other plugins.",
            "**Temporarily deactivate** the affected plugin if blocking the feeds cannot be made reliable.",
            "**Check** the other installed ExtendThemes plugins, with version and fix status for each.",
            "**Keep an inventory** of plugins and themes, comparing what is on disk with what was approved.",
            "**Monitor** the dashboard, administrator sessions and changes to user accounts.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "regra",
            title: "When there is no fix for the plugin in use",
            body: "Block the notification endpoints at the server or proxy and clear the notification caches. When that block cannot be guaranteed, deactivate the plugin until a fixed version exists. The decision is between keeping a feature and keeping the administrator session out of reach of untrusted remote content.",
          },
        },
      ],
    },
    {
      heading: "If there is a compromise",
      blocks: [
        {
          type: "list",
          items: [
            "Preserve logs, configuration and referenced scripts before removing unknown changes.",
            "Reset the passwords of every administrator account.",
            "Invalidate active sessions.",
            "Regenerate the WordPress security keys and salts in `wp-config.php`.",
            "Review the database for accounts created by the script, including hidden ones.",
            "Check what the fake plugin and the must-use plugin installed, instead of only deleting them.",
          ],
        },
      ],
    },
    {
      heading: "What we do not know yet / limits of this article",
      blocks: [
        {
          type: "p",
          text: "This article was prepared from the Wordfence Threat Response report and the Cyber Security News article, verified on December 8, 2026. There is no CyDef telemetry about this activity and no compromise observed internally.",
        },
        {
          type: "list",
          items: [
            "It was not established how the attackers gained control of the two vendor feeds.",
            "It was not determined how long the malicious notices remained available.",
            "The article consulted does not cite a CVE identifier for the handling flaw in remote notifications.",
            "There is no attribution of authorship.",
            "The figure of more than 80,000 active installations reflects the plugin's reach, not the number of compromised sites.",
            "The fix status for ExtendThemes plugins other than Kubio was not confirmed at disclosure.",
          ],
        },
        {
          type: "p",
          text: "This text will be updated when new verifiable information appears, especially confirmation of fixes for the other affected plugins.",
        },
      ],
    },
    {
      heading: "Next steps",
      blocks: [
        {
          type: "list",
          items: [
            "List every site using Kubio or another ExtendThemes plugin, with the installed version.",
            "Update Kubio to 2.9.5.1 and verify the running version.",
            "Check `wp_users`, `wp_usermeta` and `wp-content/mu-plugins/` directly on the server.",
            "Search access logs and `wp_options` for the indicators of this activity.",
            "Treat blocking the notification feeds as a temporary control until the other plugins are fixed.",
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
    "2026-12-08: first version, based on the Wordfence Threat Response report and the Cyber Security News article, verified on this date.",
  ],
};

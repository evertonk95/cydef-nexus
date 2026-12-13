import type { BlogPost } from "./posts";

/**
 * Kubio e plugins ExtendThemes: feeds de notificacao comprometidos criam
 * contas de administrador ocultas em sites WordPress (PT). Conteudo elaborado
 * a partir do relatorio da Wordfence Threat Response e da publicacao do Cyber
 * Security News, verificados em 8 de dezembro de 2026.
 * Capa: public/assets/blog/kubio-extendthemes-contas-admin-ocultas-wordpress-thumb.webp
 */
export const kubioExtendthemesContasAdminPost: BlogPost = {
  slug: "kubio-extendthemes-contas-admin-ocultas-wordpress",
  title:
    "Kubio e ExtendThemes: feeds de notificação comprometidos criam contas de administrador ocultas em sites WordPress",
  category: "Inteligência de Ameaças",
  excerpt:
    "Em 6 de dezembro de 2026, pesquisadores confirmaram um comprometimento em um site com o Kubio AI Page Builder 2.9.5. A falha não estava no código do plugin: o feed remoto de notificações foi adulterado para executar JavaScript no painel do WordPress e, a partir da sessão de um administrador, criar contas administrativas não autorizadas, uma delas oculta das listagens.",
  date: "8 de Dezembro, 2026",
  dateISO: "2026-12-08",
  readTime: "9 min",
  image:
    "/assets/blog/kubio-extendthemes-contas-admin-ocultas-wordpress-thumb.webp",
  author: "Equipe CyDef",
  tags: [
    "WordPress",
    "Kubio",
    "ExtendThemes",
    "Cross-site Scripting",
    "Contas Administrativas",
    "Plugins",
    "Cadeia de Suprimentos",
    "Inteligência de Ameaças",
  ],
  toc: true,
  sections: [
    {
      blocks: [
        {
          type: "p",
          text: "Em 6 de dezembro de 2026, a Wordfence Threat Response confirmou o primeiro comprometimento conhecido em um site que executava o **Kubio AI Page Builder 2.9.5**. A atividade não alterou o código do plugin publicado no diretório do WordPress.org. O que foi adulterado foi o **feed remoto de notificações** que o plugin consulta para exibir avisos promocionais dentro do painel.",
        },
        {
          type: "p",
          text: "O Kubio buscava essas notificações no servidor do fornecedor e as exibia no painel sem tratar o conteúdo de forma segura. Com isso, um JavaScript embutido na notificação era executado no navegador de um usuário autenticado, um caso de **cross-site scripting**. O script herdava as permissões de quem abriu o painel.",
        },
        {
          type: "p",
          text: "Quando quem abria o painel era um administrador, a notificação maliciosa usava a sessão existente para criar contas administrativas não autorizadas e enviar um plugin falso. O plugin falso, chamado **WP Object Cache Extension**, não precisava ser ativado. Ele plantava uma segunda conta administrativa, com nome parecido com o de um serviço, e um plugin do tipo **must-use**, carregado automaticamente pelo WordPress, escondia essa conta das listagens e alterava a contagem exibida no painel.",
        },
        {
          type: "p",
          text: "No mesmo dia, o WordPress.org fechou oito plugins da ExtendThemes afetados e listou o **Kubio 2.9.5.1** com correção para as notificações remotas. Na divulgação, o fechamento ainda impedia o download pelo diretório e as correções dos demais plugins não haviam sido confirmadas.",
        },
        {
          type: "callout",
          callout: {
            kind: "ponto",
            title: "Avaliação CyDef",
            body: "O detalhe que torna este caso didático é a fronteira de confiança. Nenhum arquivo do site foi trocado no início: o código que executou a ação chegou por uma função normal do plugin, a exibição de um aviso do fornecedor. Por isso, comparar os arquivos instalados com a versão oficial do diretório não encontra a entrega inicial. Nos registros do servidor, as ações aparecem como requisições feitas pelo navegador e pelo endereço IP do próprio administrador, porque foi a sessão dele que executou o script. Para quem administra WordPress, a conclusão prática é que feed remoto de notificação, atualização automática e conteúdo promocional são superfície de ataque, não apenas conveniência.",
          },
        },
        {
          type: "note",
          text: "Autor: Equipe CyDef. Relatório da Wordfence Threat Response e publicação do Cyber Security News verificados em 8 de dezembro de 2026.",
        },
      ],
    },
    {
      heading: "Resumo executivo",
      blocks: [
        {
          type: "p",
          text: "O que se sabe até 8 de dezembro de 2026, com base no relatório da Wordfence e na publicação analisada:",
        },
        {
          type: "list",
          items: [
            "**Primeiro comprometimento confirmado:** 6 de dezembro de 2026, em um site com Kubio 2.9.5.",
            "**Vetor:** notificações promocionais remotas exibidas no painel sem tratamento seguro do conteúdo, o que permite cross-site scripting.",
            "**Execução:** o JavaScript rodava no navegador de um usuário autenticado, com as permissões desse usuário.",
            "**Ação com sessão de administrador:** criação de contas administrativas não autorizadas e envio de um plugin falso.",
            "**Ocultação:** plugin falso WP Object Cache Extension 1.1.3, normalmente inativo, e um plugin must-use que escondia uma conta administrativa e alterava a contagem de usuários.",
            "**Correção:** Kubio 2.9.5.1, listado com correção para notificações remotas. Correções dos demais plugins ExtendThemes afetados não haviam sido confirmadas na divulgação.",
            "**Alcance:** o Kubio tem mais de 80.000 instalações ativas. Esse número indica alcance do plugin, não quantidade de sites comprometidos.",
            "**Limite da investigação:** não foi estabelecido como os feeds foram controlados nem por quanto tempo as notificações maliciosas permaneceram disponíveis.",
          ],
        },
      ],
    },
    {
      heading: "O que aconteceu",
      blocks: [
        {
          type: "p",
          text: "A Wordfence identificou o malware após uma denúncia de **Théophile Bellintani**. A investigação encontrou notificações maliciosas em **dois feeds operados pelo fornecedor**, mas observou a execução do payload apenas pelo Kubio. Os demais plugins afetados receberam o mesmo conteúdo, com comportamento diferente conforme a versão e o cache local.",
        },
        {
          type: "p",
          text: "No ambiente do pesquisador, quatro contas administrativas visíveis apareceram em cerca de 30 segundos depois que o painel foi aberto. Além delas, uma quinta conta, com nome semelhante ao de um serviço e data de registro anterior às demais, foi criada e mantida fora das listagens do painel.",
        },
        {
          type: "table",
          table: {
            headers: ["Data", "Evento"],
            rows: [
              [
                "Antes de 6 de dezembro de 2026",
                "Notificações maliciosas ficam disponíveis nos feeds de dois domínios do fornecedor. O período exato não foi determinado.",
              ],
              [
                "6 de dezembro de 2026",
                "Primeiro comprometimento confirmado, em site com Kubio 2.9.5. WordPress.org fecha oito plugins ExtendThemes e lista o Kubio 2.9.5.1 com correção para notificações remotas.",
              ],
              [
                "Na divulgação",
                "Diretório ainda bloqueia o download dos plugins fechados. Correções para os demais plugins afetados não confirmadas.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "A publicação não descreve uma vulnerabilidade no tema do site nem no núcleo do WordPress. O que existia era uma falha no tratamento do conteúdo das notificações remotas dentro dos plugins, somada ao fato de a notificação ser exibida dentro de uma sessão já autenticada.",
        },
      ],
    },
    {
      heading: "Como o ataque funciona",
      blocks: [
        {
          type: "p",
          text: "A cadeia tem quatro etapas e não depende de o administrador clicar em link externo, abrir anexo ou aprovar algum prompt. Basta abrir o painel.",
        },
        {
          type: "table",
          table: {
            headers: ["Etapa", "Técnica", "Detalhe"],
            rows: [
              [
                "Comprometimento de conteúdo",
                "Adulteração de feed remoto",
                "Notificações maliciosas identificadas em dois feeds do fornecedor.",
              ],
              [
                "Execução",
                "Cross-site scripting",
                "JavaScript embutido na notificação era executado quando ela era exibida no painel por um usuário autenticado.",
              ],
              [
                "Abuso de sessão",
                "Uso dos privilégios do usuário",
                "Com uma sessão administrativa, o script criava contas administrativas e enviava um plugin falso.",
              ],
              [
                "Ocultação",
                "Plugin must-use",
                "Plugin carregado automaticamente escondia uma conta administrativa e alterava a contagem exibida no painel.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "O ponto crítico é a etapa 2. A notificação não pede permissão para executar código: o plugin a renderiza no painel e o navegador trata o que veio junto como parte da página. A partir daí, qualquer ação que o navegador possa fazer com a sessão aberta fica ao alcance do script, inclusive criar usuários e instalar plugins.",
        },
        {
          type: "p",
          text: "A etapa 4 explica por que a verificação visual do painel não basta. Um plugin must-use fica em `wp-content/mu-plugins/` e é carregado sem precisar de ativação. Ele pode filtrar a lista de usuários e o total exibido, mantendo a conta fora do alcance de quem apenas abre a tela de usuários.",
        },
      ],
    },
    {
      heading: "Plugins afetados",
      blocks: [
        {
          type: "p",
          text: "Oito plugins da ExtendThemes foram afetados. A situação da correção não é a mesma em todos, e o Kubio é o único com versão corrigida confirmada na divulgação.",
        },
        {
          type: "table",
          table: {
            headers: ["Plugin", "Versões afetadas", "Situação na divulgação"],
            rows: [
              [
                "Kubio AI Page Builder",
                "Até 2.9.5",
                "2.9.5.1 listado com correção para notificações remotas.",
              ],
              [
                "Colibri Page Builder",
                "Até 1.0.392",
                "Correção não confirmada.",
              ],
              [
                "Mesmerize Companion",
                "Até 1.6.179",
                "Correção não confirmada.",
              ],
              [
                "One Page Express Companion",
                "Até 1.6.55",
                "Correção não confirmada.",
              ],
              [
                "Materialis Companion",
                "Até 1.3.61",
                "Correção não confirmada.",
              ],
              [
                "SiteLeads",
                "Até 1.3.0",
                "Correção não confirmada.",
              ],
              [
                "iConvert Email Marketer",
                "Até 1.2.1",
                "Correção não confirmada.",
              ],
              [
                "iConvert Promoter",
                "Até 1.3.0",
                "Correção não confirmada.",
              ],
            ],
          },
        },
        {
          type: "p",
          text: "Nos testes da investigação, os quatro plugins legados (Colibri, Mesmerize, One Page Express e Materialis) armazenaram a notificação maliciosa em cache, mas não a exibiram porque ela já havia expirado. Os feeds de SiteLeads e iConvert estavam limpos quando foram verificados. Isso reduz a chance de execução nesses plugins, não a necessidade de conferir o que está instalado no site.",
        },
      ],
    },
    {
      heading: "Indicadores de comprometimento",
      blocks: [
        {
          type: "p",
          text: "Os indicadores abaixo vêm do relatório da Wordfence, com domínios desativados no formato `[.]` para evitar resolução acidental.",
        },
        {
          type: "table",
          table: {
            headers: ["Tipo", "Valor", "Descrição"],
            rows: [
              [
                "Loader e servidor de comando",
                "kiingxross[.]com/c-assets/loader.js; kiingxross[.]com/07ca0686dde1/wp-cron-health.php",
                "Caminhos associados ao loader e ao servidor de comando.",
              ],
              [
                "Feeds adulterados",
                "kubiobuilder[.]com/wp-json/wp/v2/notification; extendthemes[.]com/wp-json/extendthemes/v1/notifications",
                "Endpoints de notificações identificados na investigação.",
              ],
              [
                "MD5 do ZIP do plugin falso",
                "6835de73b11a807f08d06f4b014b0602",
                "Hash do pacote falso.",
              ],
              [
                "MD5 de arquivos",
                "cache-rebuild.php: 8c3b89469d9d631db265e6a347c9ffa5; wp-object-cache-ext.php: 355ca72748e466bbd467081c37502e14",
                "Hashes associados a arquivos maliciosos.",
              ],
              [
                "Diretório do plugin falso",
                "wp-content/plugins/wp-object-cache-ext/",
                "Versão 1.1.3, atribuída a CachePress Team, geralmente inativa.",
              ],
              [
                "Plugin must-use",
                "wp-content/mu-plugins/<nome>-<6 hex>.php",
                "Exemplos: class-wp-query-filter e wp-session-handler. Data do arquivo coincide com a do wp-config.php.",
              ],
              [
                "Opções e caches de banco",
                "wp_<6 hex>_hd; _transient_kubio_remote_notifications com onerror ou kiingxross; _transient_<template>_notifications com kiingxross",
                "Valores e caches associados à atividade.",
              ],
              [
                "Conta administrativa oculta",
                "Nome parecido com serviço (handler, support ou backup); e-mail com dois dígitos a mais em wordpress.org, example.com, wp-mail.org ou site-admin.net",
                "Data de registro anterior à de todos os outros usuários. Conferir direto em wp_users e wp_usermeta.",
              ],
              [
                "Contas administrativas visíveis",
                "Seis a nove letras minúsculas; primeiro nome igual ao nome de usuário; e-mail com dois dígitos a mais em Gmail, Outlook, Yahoo ou iCloud",
                "Padrão observado nas contas criadas pelo script.",
              ],
              [
                "Registros do servidor",
                "404 em /wp-admin/x, seguido de requisições a user-new.php, plugin-install.php?tab=upload, update.php?action=upload-plugin e cache-rebuild.php",
                "Sequência associada à atividade, sempre com a sessão do administrador.",
              ],
            ],
          },
        },
      ],
    },
    {
      heading: "O que verificar em um site WordPress",
      blocks: [
        {
          type: "p",
          text: "A verificação precisa ir além do painel. Uma conta oculta por plugin must-use não aparece na tela de usuários, e o plugin falso não precisa estar ativo para fazer efeito.",
        },
        {
          type: "list",
          items: [
            "**Banco de dados:** consultar `wp_users` e `wp_usermeta` diretamente e conferir a data de registro de cada conta com privilégio de administrador.",
            "**Plugins:** listar `wp-content/plugins/` e procurar diretórios que não constam no inventário aprovado, com atenção ao `wp-object-cache-ext`.",
            "**Must-use:** listar `wp-content/mu-plugins/` e comparar os arquivos com a data do `wp-config.php`.",
            "**Banco de opções:** procurar em `wp_options` as chaves `wp_<6 hex>_hd` e os transients de notificação que contenham `onerror` ou `kiingxross`.",
            "**Logs de acesso:** procurar 404 em `/wp-admin/x` seguidos de requisições a `user-new.php`, `plugin-install.php?tab=upload` e `update.php?action=upload-plugin`.",
            "**Sessões:** revisar sessões administrativas ativas e o histórico de alterações em contas de usuário.",
            "**Versões:** confirmar a versão instalada de cada plugin ExtendThemes, não apenas a mensagem de atualização disponível.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "Ordem importa",
            body: "Antes de remover qualquer arquivo ou conta desconhecida, preserve registros, configurações e scripts referenciados. A remoção apaga a evidência que explica como a conta foi criada e o que mais foi alterado no site.",
          },
        },
      ],
    },
    {
      heading: "Mitigação",
      blocks: [
        {
          type: "list",
          items: [
            "**Atualizar** o Kubio para 2.9.5.1 quando estiver disponível para instalação e confirmar a versão em execução.",
            "**Bloquear** os feeds de notificações afetados e limpar os caches correspondentes enquanto não houver correção verificada para os outros plugins.",
            "**Desativar temporariamente** o plugin afetado se o bloqueio dos feeds não for confiável.",
            "**Conferir** os demais plugins ExtendThemes instalados, com versão e situação de correção de cada um.",
            "**Manter inventário** de plugins e temas, comparando o que está no disco com o que foi aprovado.",
            "**Monitorar** o painel, as sessões administrativas e as alterações em contas de usuário.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "regra",
            title: "Se não houver correção para o plugin em uso",
            body: "Bloquear os endpoints de notificação no servidor ou no proxy e limpar os caches de notificação. Quando esse bloqueio não puder ser garantido, desativar o plugin até existir versão corrigida. A decisão é entre manter uma funcionalidade e manter a sessão administrativa fora do alcance de conteúdo remoto não confiável.",
          },
        },
      ],
    },
    {
      heading: "Se houver comprometimento",
      blocks: [
        {
          type: "list",
          items: [
            "Preservar logs, configurações e scripts referenciados antes de remover alterações desconhecidas.",
            "Redefinir as senhas de todas as contas administrativas.",
            "Invalidar as sessões ativas.",
            "Regenerar as chaves de segurança e salts do WordPress no `wp-config.php`.",
            "Revisar o banco de dados em busca de contas criadas pelo script, incluindo as ocultas.",
            "Conferir o que o plugin falso e o must-use instalaram, e não apenas apagá-los.",
          ],
        },
      ],
    },
    {
      heading: "O que ainda não sabemos / limites deste artigo",
      blocks: [
        {
          type: "p",
          text: "Este artigo foi elaborado a partir do relatório da Wordfence Threat Response e da publicação do Cyber Security News, com verificação em 8 de dezembro de 2026. Não há telemetria própria da CyDef sobre esta atividade e nenhum comprometimento observado internamente.",
        },
        {
          type: "list",
          items: [
            "Não foi estabelecido como os atacantes obtiveram controle dos dois feeds do fornecedor.",
            "Não foi determinado por quanto tempo as notificações maliciosas ficaram disponíveis.",
            "A publicação consultada não cita identificador CVE para a falha de tratamento das notificações remotas.",
            "Não há atribuição de autoria.",
            "O número de mais de 80.000 instalações ativas indica alcance do plugin, não quantidade de sites comprometidos.",
            "A situação das correções dos plugins ExtendThemes além do Kubio não estava confirmada na divulgação.",
          ],
        },
        {
          type: "p",
          text: "Este texto será atualizado quando houver informação nova verificável, em especial a confirmação de correção para os demais plugins afetados.",
        },
      ],
    },
    {
      heading: "Próximos passos",
      blocks: [
        {
          type: "list",
          items: [
            "Levantar todos os sites que usam Kubio ou outro plugin da ExtendThemes, com versão instalada.",
            "Atualizar o Kubio para 2.9.5.1 e verificar a versão em execução.",
            "Verificar `wp_users`, `wp_usermeta` e `wp-content/mu-plugins/` diretamente no servidor.",
            "Procurar os indicadores desta atividade nos logs de acesso e em `wp_options`.",
            "Definir o bloqueio dos feeds de notificação como controle temporário até a correção dos demais plugins.",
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
    "2026-12-08: primeira versão, baseada no relatório da Wordfence Threat Response e na publicação do Cyber Security News, verificados nesta data.",
  ],
};

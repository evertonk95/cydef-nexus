import type { BlogPost } from "./posts";

/**
 * OpenSSH: alerta de que hackers podem descriptografar o tráfego SSH atual com
 * futuros computadores quânticos (PT).
 * Base: release notes do OpenSSH 10.1 e reportagem do Cyber Security News.
 * Capa: public/assets/blog/openssh-computadores-quanticos-descriptografia-trafico-ssh-thumb.webp
 */
export const opensshComputadoresQuanticosPost: BlogPost = {
  slug: "openssh-computadores-quanticos-descriptografia-trafico-ssh",
  title:
    "OpenSSH alerta que hackers podem descriptografar o tráfego SSH atual usando futuros computadores quânticos",
  category: "Inteligência de Ameaças",
  excerpt:
    "A partir do OpenSSH 10.1, lançado em outubro de 2025, o cliente passou a exibir um aviso por padrão sempre que uma conexão negocia um método de troca de chaves que não foi projetado para resistir a ataques quânticos. O aviso não indica que a conexão foi interceptada nem que computadores quânticos atuais conseguem descriptografá-la: ele sinaliza o risco de 'guardar agora, descriptografar depois', caso um computador quântico futuro consiga recuperar o segredo compartilhado a partir de uma gravação do tráfego.",
  date: "7 de Dezembro, 2026",
  dateISO: "2026-12-07",
  readTime: "6 min",
  image: "/assets/blog/openssh-computadores-quanticos-descriptografia-trafico-ssh-thumb.webp",
  author: "Equipe CyDef",
  tags: [
    "OpenSSH",
    "SSH",
    "Computação Quântica",
    "Criptografia Pós-Quântica",
    "Troca de Chaves",
    "Inteligência de Ameaças",
  ],
  toc: true,
  sections: [
    {
      blocks: [
        {
          type: "p",
          text: "A versão **OpenSSH 10.1**, emitida em 6 de outubro de 2025, fez o cliente exibir um aviso por padrão sempre que uma conexão usa um método de troca de chaves que não foi projetado para resistir a ataques quânticos. O aviso não indica que a conexão foi interceptada nem que computadores quânticos atuais conseguem descriptografá-la: ele sinaliza que o método negociado pode não proteger a sessão no futuro.",
        },
        {
          type: "p",
          text: "O risco descrito é o de **guardar agora, descriptografar depois** (store now, decrypt later): um atacante grava o tráfego SSH hoje e aguarda um computador quântico capaz de quebrar o método clássico de troca de chaves usado naquele momento, para então recuperar o segredo compartilhado e ler a sessão gravada, incluindo comandos, saída de terminal e arquivos transferidos.",
        },
        {
          type: "callout",
          callout: {
            kind: "ponto",
            title: "Avaliação CyDef",
            body: "Não é uma exploração ativa nem uma falha de software: é um aviso de risco futuro. O OpenSSH 10.1 não introduziu novos métodos resistentes a quântica, apenas tornou mais difícil não perceber quando uma conexão recua para um método clássico. O impacto prático depende de um cenário ainda não confirmado (computador quântico capaz de quebrar a criptografia clássica usada na troca de chaves), mas o custo de mitigar é baixo e o dado protegido pode precisar permanecer confidencial por décadas, o que justifica tratar o aviso como um sinal de configuração a corrigir, não como ruído a ignorar.",
          },
        },
        {
          type: "note",
          text: "Autor: Equipe CyDef. Release notes do OpenSSH 10.1 e reportagem do Cyber Security News consultados em 7 de Dezembro de 2026.",
        },
      ],
    },
    {
      heading: "Resumo executivo",
      blocks: [
        {
          type: "p",
          text: "O que se sabe sobre o aviso, com base nas fontes consultadas:",
        },
        {
          type: "list",
          items: [
            "**O que é:** um aviso exibido pelo cliente OpenSSH quando a conexão negocia um método de troca de chaves não resistente a ataques quânticos.",
            "**A partir de quando:** OpenSSH 10.1, emitido em 6 de outubro de 2025, com o aviso ativo por padrão.",
            "**O que o aviso não significa:** interceptação da conexão nem capacidade atual de descriptografia por computadores quânticos.",
            "**O que o aviso sinaliza:** o método negociado pode não proteger a sessão no futuro, se um computador quântico quebrar o método clássico usado.",
            "**Risco associado:** 'guardar agora, descriptografar depois' sobre sessões SSH gravadas.",
            "**Referências:** release notes do OpenSSH 10.1 e reportagem do Cyber Security News.",
          ],
        },
        {
          type: "table",
          table: {
            headers: ["Item", "Situação"],
            rows: [
              ["Tipo de problema", "Risco futuro de criptografia, não exploração ativa"],
              ["Componente", "Troca de chaves (key exchange) do SSH"],
              ["Versão que introduziu o aviso", "OpenSSH 10.1 (outubro de 2025)"],
              ["Método híbrido preferencial", "mlkem768x25519-sha256 (OpenSSH 10.0)"],
              ["Controle de configuração", "WarnWeakCrypto no-pq-kex (oculta o aviso, não muda a criptografia)"],
              ["Correção", "Adotar troca de chaves híbrida nos clientes e servidores"],
            ],
          },
        },
      ],
    },
    {
      heading: "O aviso em detalhe",
      blocks: [
        {
          type: "p",
          text: "A troca de chaves é o primeiro passo para estabelecer uma sessão SSH criptografada: cliente e servidor definem um segredo compartilhado sem transmiti-lo pela rede e, a partir dele, derivam as chaves que protegem a sessão. Se um computador quântico futuro conseguir recuperar esse segredo a partir de uma gravação da conexão, a sessão gravada pode ser lida em retrospecto.",
        },
        {
          type: "p",
          text: "O aviso do OpenSSH 10.1 aparece quando cliente e servidor negociam um método clássico, que não foi projetado para resistir a ataques quânticos. Ele está relacionado ao uso de métodos clássicos de troca de chaves, não à interceptação da conexão. O OpenSSH 10.1 não introduziu novos métodos resistentes a quântica; o método híbrido mlkem768x25519-sha256 já havia se tornado o preferencial no OpenSSH 10.0.",
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "O aviso pode passar despercebido",
            body: "Como o login continua funcionando normalmente, o aviso é fácil de dispensar, sobretudo em conexões que funcionam há anos. O ponto de atenção não é a mensagem em si, mas a configuração que ela revela: uma troca de chaves que pode não resistir a um cenário de descriptografia futura.",
          },
        },
      ],
    },
    {
      heading: "Produtos e versões afetadas",
      blocks: [
        {
          type: "p",
          text: "O impacto não está em uma falha de uma versão específica, e sim na combinação entre cliente, servidor e método negociado:",
        },
        {
          type: "list",
          items: [
            "**OpenSSH (servidores):** servidores que não oferecem métodos híbridos de troca de chaves podem negociar métodos clássicos com os clientes.",
            "**Conexões SSH:** aquelas que negociam métodos de troca de chaves não resistentes a ataques quânticos.",
          ],
        },
        {
          type: "p",
          text: "Fontes adicionais confirmam que o problema impacta conexões SSH que recuam para métodos clássicos, em vez de usar os métodos híbridos disponíveis em versões mais recentes do OpenSSH.",
        },
      ],
    },
    {
      heading: "Impacto potencial",
      blocks: [
        {
          type: "p",
          text: "O aviso descreve riscos que se materializariam apenas em um cenário futuro de computação quântica capaz de quebrar a criptografia clássica da troca de chaves:",
        },
        {
          type: "list",
          items: [
            "**Descriptografia futura:** sessões SSH gravadas hoje podem ser descriptografadas depois, se o método clássico usado for quebrado por computadores quânticos.",
            "**Exposição de conteúdo:** comandos, saída de terminal e arquivos transferidos em sessões gravadas podem ser lidos em retrospecto.",
            "**Falsa sensação de segurança:** como a conexão continua funcionando, o aviso pode ser ignorado.",
            "**Longo prazo:** afeta sobretudo conexões que transportam dados que precisam permanecer confidenciais por muitos anos.",
          ],
        },
        {
          type: "p",
          text: "Não há, até a data de verificação, data confirmada para um computador quântico capaz de quebrar esses métodos. A pergunta útil para as equipes de segurança não é quando isso acontece, mas por quanto tempo a informação transmitida por SSH precisa permanecer confidencial.",
        },
      ],
    },
    {
      heading: "Contexto dos métodos híbridos",
      blocks: [
        {
          type: "list",
          items: [
            "**OpenSSH 9.0 (abril de 2022):** tornou o método híbrido sntrup761x25519-sha512 o padrão.",
            "**OpenSSH 9.9:** adicionou mlkem768x25519-sha256.",
            "**OpenSSH 10.0 (abril de 2025):** passou a preferir mlkem768x25519-sha256.",
            "**OpenSSH 10.1 (outubro de 2025):** não introduziu troca de chaves resistente a quântica, apenas tornou mais difícil não perceber o recuo para um método mais antigo.",
          ],
        },
        {
          type: "p",
          text: "A configuração WarnWeakCrypto no-pq-kex oculta o aviso para um host específico, mas não altera a criptografia da conexão: ocultar a mensagem não protege sessões contra descriptografia futura.",
        },
      ],
    },
    {
      heading: "Recomendações de mitigação",
      blocks: [
        {
          type: "p",
          text: "A correção está na configuração, não em um patch de emergência. As ações recomendadas, em ordem de prioridade:",
        },
        {
          type: "list",
          items: [
            "**Verificar os métodos oferecidos:** conferir se os servidores SSH usados oferecem os métodos híbridos sntrup761x25519-sha512 ou mlkem768x25519-sha256.",
            "**Revisar KexAlgorithms:** auditar a configuração nos clientes e servidores, procurando por listas que excluam os métodos híbridos ou que prefiram um método clássico.",
            "**Confirmar o método negociado:** usar ssh -v para verificar qual algoritmo de troca de chaves foi de fato negociado na conexão.",
            "**Atualizar servidores:** atualizar servidores que não oferecem métodos híbridos ou consultar o fornecedor sobre uma atualização.",
            "**Priorizar dados de longa confidencialidade:** tratar primeiro as conexões que transportam dados que precisam permanecer confidenciais por muitos anos.",
            "**Manter compatibilidade:** manter as configurações de troca de chaves compatíveis com os métodos híbridos disponíveis.",
            "**Limitar exceções:** restringir a configuração WarnWeakCrypto no-pq-kex a hosts legados que não possam ser atualizados.",
          ],
        },
        {
          type: "callout",
          callout: {
            kind: "aviso",
            title: "Quando a atualização não pode ser aplicada imediatamente",
            body: "Mantenha qualquer exceção para WarnWeakCrypto no-pq-kex limitada ao host legado correspondente. Ocultar o aviso não altera a criptografia da conexão nem protege a sessão contra descriptografia futura: é apenas uma supressão de mensagem, que deve ser tratada como medida temporária e documentada.",
          },
        },
      ],
    },
    {
      heading: "O que ainda não se sabe e limites do artigo",
      blocks: [
        {
          type: "p",
          text: "Não há data confirmada para a existência de um computador quântico capaz de quebrar os métodos clássicos de troca de chaves em uso hoje. O risco descrito é prospectivo: depende de avanço ainda não verificado em computação quântica e vale, principalmente, para dados que precisam permanecer confidenciais por longos períodos.",
        },
        {
          type: "p",
          text: "Este artigo se limita ao que as release notes do OpenSSH 10.1 e a reportagem do Cyber Security News afirmam. Não substitui a leitura das notas oficiais por quem precisa avaliar exposição específica. A CyDef atualizará a análise caso novas informações verificáveis sejam publicadas.",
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
      label: "OpenSSH: release notes do OpenSSH 10.1",
      url: "https://www.openssh.org/txt/release-10.1",
    },
  ],
  changelog: [
    "2026-12-07: primeira versão publicada, baseada nas release notes do OpenSSH 10.1 e na reportagem do Cyber Security News.",
  ],
};

import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderizar, sbFalso } from "@/test/utilidades";
import { violacoesGraves } from "@/test/axe";
import { blocosMarkdown, nomeDeArquivo, type EstadoDocs, type ImagemDoc, type IndiceDocs, type PreviaDocs, type SecaoDocs } from "@/lib/inora-docs";
import InoraDocs from "./InoraDocs";

const PNG = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR4nGM4kSJHEmIY1TCqYfhqAAAatkoQQKS4EAAAAABJRU5ErkJggg==";

const estadoOk: EstadoDocs = {
  acesso: true,
  empresa: "Banco Exemplo",
  termo_aceito: true,
  termo: { versao: "v2026.1", texto: "Termo." },
  bloqueado_ate: null,
  versao: { versao: "1.0", titulo: "CyDef Inora 1.0" },
};

const indice: IndiceDocs = {
  versao: "1.0",
  secoes: [
    { guia: "produto", slug: "visao-geral", titulo: "Visão geral" },
    { guia: "produto", slug: "alertas", titulo: "Alertas e triagem" },
  ],
};

const secao: SecaoDocs = {
  versao: "1.0",
  guia: "produto",
  slug: "alertas",
  titulo: "Alertas e triagem",
  corpo: "A fila de alertas:\n![Fila de alertas com três itens](img:fila-alertas)\n\nDepois da triagem.",
  anterior: "visao-geral",
  proxima: null,
  marca: { nome: "Ana Souza", email: "ana@banco.com", empresa: "Banco Exemplo", em: "2026-12-13T15:00:00Z" },
};

const imagem: ImagemDoc = { nome: "fila-alertas", mime: "image/png", largura: 16, altura: 16, legenda: "", dados: PNG };

describe("markdown: imagem da documentação", () => {
  it("vira bloco de imagem só no formato img: numa linha própria", () => {
    const b = blocosMarkdown("Antes\n![Tela inicial](img:tela-inicial)\nDepois\n\n![externa](https://exemplo.com/x.png)");
    expect(b).toEqual([
      { tipo: "paragrafo", trechos: [{ tipo: "texto", valor: "Antes" }] },
      { tipo: "imagem", nome: "tela-inicial", legenda: "Tela inicial" },
      { tipo: "paragrafo", trechos: [{ tipo: "texto", valor: "Depois" }] },
      { tipo: "paragrafo", trechos: [{ tipo: "texto", valor: "![externa](https://exemplo.com/x.png)" }] },
    ]);
  });

  it("gera o nome da imagem a partir do arquivo", () => {
    expect(nomeDeArquivo("Tela Inicial (Dashboard).PNG")).toBe("tela-inicial-dashboard");
    expect(nomeDeArquivo("instalação_passo 3.webp")).toBe("instalacao-passo-3");
  });
});

describe("imagem na documentação do Inora", () => {
  it("pede a imagem pela seção e mostra o quadro com a legenda, e passa no axe", async () => {
    const pedidos: unknown[] = [];
    const { container } = renderizar(<InoraDocs />, {
      rota: "/inora/docs/alertas",
      caminho: "/inora/docs/:slug",
      sb: sbFalso({
        rpcs: {
          academy_inora_docs_estado: estadoOk,
          academy_inora_docs_indice: indice,
          academy_inora_docs_secao: secao,
          academy_inora_docs_imagem: (a: Record<string, unknown>) => {
            pedidos.push(a);
            return { data: imagem };
          },
        } as never,
      }),
    });
    const quadro = await screen.findByRole("img", { name: "Fila de alertas com três itens" });
    expect(quadro.tagName).toBe("CANVAS");
    expect(quadro).toHaveAttribute("draggable", "false");
    expect(screen.getByText("Fila de alertas com três itens", { selector: "figcaption" })).toBeInTheDocument();
    await waitFor(() => expect(pedidos).toEqual([{ p_slug: "alertas", p_nome: "fila-alertas" }]));
    expect(container.querySelector("img")).toBeNull();
    expect(await violacoesGraves(container)).toEqual([]);
  });

  it("quando a imagem não vem, avisa sem quebrar a seção", async () => {
    renderizar(<InoraDocs />, {
      rota: "/inora/docs/alertas",
      caminho: "/inora/docs/:slug",
      sb: sbFalso({
        rpcs: {
          academy_inora_docs_estado: estadoOk,
          academy_inora_docs_indice: indice,
          academy_inora_docs_secao: secao,
          academy_inora_docs_imagem: () => ({ error: { message: "imagem_inexistente" } }),
        } as never,
      }),
    });
    expect(await screen.findByText(/Não foi possível carregar a imagem/)).toBeInTheDocument();
    expect(screen.getByText("Depois da triagem.")).toBeInTheDocument();
  });
});

describe("prévia do admin", () => {
  const previa: PreviaDocs = {
    versao: "1.0",
    titulo: "CyDef Inora 1.0",
    publicada: false,
    secoes: indice.secoes,
    secao: { ...secao, marca: { ...secao.marca, empresa: "CyDef (prévia)" } },
  };

  it("lê a versão não publicada, mantém a prévia nos links e busca a imagem pela versão", async () => {
    const pedidos: unknown[] = [];
    renderizar(<InoraDocs />, {
      rota: "/inora/docs/alertas?previa=1.0",
      caminho: "/inora/docs/:slug",
      sb: sbFalso({
        rpcs: {
          academy_adm_inora_docs_previa: (a: Record<string, unknown>) => {
            expect(a).toEqual({ p_versao: "1.0", p_slug: "alertas" });
            return { data: previa };
          },
          academy_adm_inora_docs_imagem: (a: Record<string, unknown>) => {
            pedidos.push(a);
            return { data: imagem };
          },
        } as never,
      }),
    });
    expect(await screen.findByRole("heading", { level: 1, name: "Prévia: CyDef Inora 1.0" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Os clientes ainda não veem essa versão.");
    const nav = screen.getByRole("navigation", { name: "Índice da documentação" });
    expect(within(nav).getByRole("link", { name: "Visão geral" })).toHaveAttribute("href", "/inora/docs/visao-geral?previa=1.0");
    await waitFor(() => expect(pedidos).toEqual([{ p_versao: "1.0", p_nome: "fila-alertas" }]));
  });

  it("para quem não é admin, a prévia é página não encontrada", async () => {
    renderizar(<InoraDocs />, {
      rota: "/inora/docs?previa=1.0",
      caminho: "/inora/docs",
      sb: sbFalso({ rpcs: { academy_adm_inora_docs_previa: () => ({ error: { message: "sem_permissao" } }) } as never }),
    });
    expect(await screen.findByRole("heading", { name: "Página não encontrada" })).toBeInTheDocument();
  });
});

describe("imagens no admin", () => {
  it("lista as imagens da versão, leva à prévia e pede confirmação para remover", async () => {
    const { Route, Routes } = await import("react-router");
    const { default: AreaInstrutor } = await import("./instrutor/Area");
    const { default: InoraDocsInstrutor } = await import("./instrutor/InoraDocs");
    const painel = {
      versoes: [{ versao: "1.0", titulo: "CyDef Inora 1.0", atual: false, publicada: false, secoes: 36 }],
      empresas: [],
      liberacoes: [],
      bloqueios: [],
      acessos: [],
    };
    const lista = [
      { nome: "fila-alertas", mime: "image/png", largura: 1280, altura: 720, tamanho: 120_000, legenda: "Fila de alertas", atualizado_em: "2026-12-13T15:00:00Z", secoes: ["alertas"] },
    ];
    const removidas: unknown[] = [];
    const { container } = renderizar(
      <Routes>
        <Route element={<AreaInstrutor />}>
          <Route path="inora-docs" element={<InoraDocsInstrutor />} />
        </Route>
      </Routes>,
      {
        rota: "/instrutor/inora-docs",
        caminho: "/instrutor/*",
        sb: sbFalso({
          rpcs: {
            academy_adm_eu: { papel: "admin", cursos: [] },
            academy_adm_inora_docs: painel,
            academy_adm_inora_docs_imagens: (a: Record<string, unknown>) => {
              expect(a).toEqual({ p_versao: "1.0" });
              return { data: lista };
            },
            academy_adm_inora_docs_imagem_remover: (a: Record<string, unknown>) => {
              removidas.push(a);
              return { data: [] };
            },
          } as never,
        }),
      },
    );
    const imagens = await screen.findByRole("list", { name: "Imagens da versão" });
    expect(imagens).toHaveTextContent("fila-alertas");
    expect(imagens).toHaveTextContent("1280×720, 117 KB, em alertas");
    expect(screen.getByRole("link", { name: "Pré-visualizar" })).toHaveAttribute("href", "/inora/docs?previa=1.0");

    await userEvent.click(within(imagens).getByRole("button", { name: "Remover" }));
    expect(removidas).toEqual([]);
    await userEvent.click(within(imagens).getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(removidas).toEqual([{ p_versao: "1.0", p_nome: "fila-alertas" }]));
    expect(await violacoesGraves(container)).toEqual([]);
  });

  it("recusa arquivo que não é PNG, JPEG ou WebP antes de enviar", async () => {
    const { Route, Routes } = await import("react-router");
    const { default: AreaInstrutor } = await import("./instrutor/Area");
    const { default: InoraDocsInstrutor } = await import("./instrutor/InoraDocs");
    const salvos: unknown[] = [];
    renderizar(
      <Routes>
        <Route element={<AreaInstrutor />}>
          <Route path="inora-docs" element={<InoraDocsInstrutor />} />
        </Route>
      </Routes>,
      {
        rota: "/instrutor/inora-docs",
        caminho: "/instrutor/*",
        sb: sbFalso({
          rpcs: {
            academy_adm_eu: { papel: "admin", cursos: [] },
            academy_adm_inora_docs: { versoes: [{ versao: "1.0", titulo: "CyDef Inora 1.0", atual: false, publicada: false, secoes: 1 }], empresas: [], liberacoes: [], bloqueios: [], acessos: [] },
            academy_adm_inora_docs_imagens: [],
            academy_adm_inora_docs_imagem_salvar: (a: Record<string, unknown>) => {
              salvos.push(a);
              return { data: [] };
            },
          } as never,
        }),
      },
    );
    const arquivo = await screen.findByLabelText("Arquivo");
    await userEvent.upload(arquivo, new File(["<svg/>"], "desenho.svg", { type: "image/svg+xml" }), { applyAccept: false });
    expect(await screen.findByRole("alert")).toHaveTextContent("Use uma imagem PNG, JPEG ou WebP.");
    await userEvent.click(screen.getByRole("button", { name: "Enviar imagem" }));
    expect(salvos).toEqual([]);
  });
});

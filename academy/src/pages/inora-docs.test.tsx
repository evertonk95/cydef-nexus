import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderizar, sbFalso } from "@/test/utilidades";
import { violacoesGraves } from "@/test/axe";
import { blocosMarkdown, trechosDe, type EstadoDocs, type IndiceDocs, type SecaoDocs } from "@/lib/inora-docs";
import InoraDocs from "./InoraDocs";

const estadoOk: EstadoDocs = {
  acesso: true,
  empresa: "Banco Exemplo",
  termo_aceito: true,
  termo: { versao: "v2026.1", texto: "Texto do termo de confidencialidade." },
  bloqueado_ate: null,
  versao: { versao: "1.0", titulo: "CyDef Inora 1.0" },
};

const indice: IndiceDocs = {
  versao: "1.0",
  secoes: [
    { guia: "produto", slug: "visao-geral", titulo: "Visão geral" },
    { guia: "produto", slug: "alertas", titulo: "Alertas e triagem" },
    { guia: "instalacao", slug: "requisitos", titulo: "Requisitos" },
  ],
};

const secao: SecaoDocs = {
  versao: "1.0",
  guia: "produto",
  slug: "alertas",
  titulo: "Alertas e triagem",
  corpo: "## Deduplicação\n\nO mesmo alerta vira **uma ocorrência** com `contador`.\n\n| Campo | Uso |\n|---|---|\n| severidade | fila |\n\n- item um\n- item dois",
  anterior: "visao-geral",
  proxima: "requisitos",
  marca: { nome: "Ana Souza", email: "ana@banco.com", empresa: "Banco Exemplo", em: "2026-12-13T15:00:00Z" },
};

function abrir(rpcs: Record<string, unknown>, rota = "/inora/docs/alertas") {
  return renderizar(<InoraDocs />, { rota, caminho: "/inora/docs/:slug", sb: sbFalso({ rpcs: rpcs as never }) });
}

describe("documentação do Inora no portal", () => {
  it("quem não tem contrato vê a página de não encontrada", async () => {
    abrir({ academy_inora_docs_estado: { acesso: false } });
    expect(await screen.findByRole("heading", { name: "Página não encontrada" })).toBeInTheDocument();
  });

  it("pede o termo de confidencialidade antes de mostrar qualquer seção", async () => {
    let aceito = false;
    abrir({
      academy_inora_docs_estado: () => ({ data: { ...estadoOk, termo_aceito: aceito } }),
      academy_inora_docs_aceitar_termo: (a: Record<string, unknown>) => {
        expect(a).toEqual({ p_versao: "v2026.1" });
        aceito = true;
        return { data: { ...estadoOk } };
      },
      academy_inora_docs_indice: indice,
      academy_inora_docs_secao: secao,
    });
    expect(await screen.findByRole("heading", { name: "Termo de confidencialidade" })).toBeInTheDocument();
    expect(screen.getByText(/Banco Exemplo/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Li e aceito" }));
    expect(await screen.findByRole("heading", { level: 2, name: "Alertas e triagem" })).toBeInTheDocument();
  });

  it("mostra a seção com índice, tabela e marca d'água, e passa no axe", async () => {
    const { container } = abrir({ academy_inora_docs_estado: estadoOk, academy_inora_docs_indice: indice, academy_inora_docs_secao: secao });
    expect(await screen.findByRole("heading", { level: 2, name: "Alertas e triagem" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Índice da documentação" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Alertas e triagem" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("table")).toHaveTextContent("severidade");
    expect(screen.getByRole("link", { name: /Próxima seção/ })).toHaveAttribute("href", "/inora/docs/requisitos");
    expect(container.textContent).toContain("ana@banco.com");
    expect(container.textContent).toContain("Banco Exemplo");
    expect(await violacoesGraves(container)).toEqual([]);
  });

  it("bloqueia copiar, menu de contexto e Ctrl+P, e marca o body para a impressão sair em branco", async () => {
    const { container, unmount } = abrir({ academy_inora_docs_estado: estadoOk, academy_inora_docs_indice: indice, academy_inora_docs_secao: secao });
    await screen.findByRole("heading", { level: 2, name: "Alertas e triagem" });
    const area = container.querySelector("[data-protegido]")!;
    expect(fireEvent.copy(area)).toBe(false);
    expect(fireEvent.contextMenu(area)).toBe(false);
    expect(fireEvent.keyDown(window, { key: "p", ctrlKey: true })).toBe(false);
    expect(document.body.classList.contains("docs-protegido")).toBe(true);
    unmount();
    expect(document.body.classList.contains("docs-protegido")).toBe(false);
  });

  it("desfoca o texto quando a janela perde o foco", async () => {
    abrir({ academy_inora_docs_estado: estadoOk, academy_inora_docs_indice: indice, academy_inora_docs_secao: secao });
    await screen.findByRole("heading", { level: 2, name: "Alertas e triagem" });
    fireEvent.blur(window);
    expect(await screen.findByText("Volte para esta janela para continuar lendo.")).toBeInTheDocument();
    fireEvent.focus(window);
    await waitFor(() => expect(screen.queryByText("Volte para esta janela para continuar lendo.")).toBeNull());
  });

  it("quando o limite de leitura estoura, mostra a pausa e não o conteúdo", async () => {
    abrir({
      academy_inora_docs_estado: estadoOk,
      academy_inora_docs_indice: indice,
      academy_inora_docs_secao: { bloqueado_ate: "2026-12-13T15:30:00Z" },
    });
    expect(await screen.findByRole("heading", { name: "Leitura pausada" })).toBeInTheDocument();
    expect(screen.queryByText(/Deduplicação/)).toBeNull();
  });
});

describe("markdown da documentação", () => {
  it("lê títulos, parágrafos, listas, tabela, código e aviso, sem HTML", () => {
    const b = blocosMarkdown("## Título\n\nTexto <b>cru</b>\ncontinua.\n\n1. um\n2. dois\n\n```\nnpm run x\n```\n\n> Atenção aqui\n\n|a|b|\n|-|-|\n|1|2|");
    expect(b.map((x) => x.tipo)).toEqual(["titulo", "paragrafo", "lista", "codigo", "aviso", "tabela"]);
    expect(b[1]).toEqual({ tipo: "paragrafo", trechos: [{ tipo: "texto", valor: "Texto <b>cru</b> continua." }] });
    expect(b[2]).toMatchObject({ tipo: "lista", ordenada: true });
    expect(b[5]).toMatchObject({ tipo: "tabela", linhas: [[[{ valor: "1" }], [{ valor: "2" }]]] });
  });

  it("separa negrito e código dentro da linha", () => {
    expect(trechosDe("use **sempre** o `install.sh` aqui")).toEqual([
      { tipo: "texto", valor: "use " },
      { tipo: "negrito", valor: "sempre" },
      { tipo: "texto", valor: " o " },
      { tipo: "codigo", valor: "install.sh" },
      { tipo: "texto", valor: " aqui" },
    ]);
  });
});

describe("documentação do Inora no admin", () => {
  it("liga a documentação no contrato, libera por e-mail, mostra leituras e passa no axe", async () => {
    const { Route, Routes } = await import("react-router");
    const { default: AreaInstrutor } = await import("./instrutor/Area");
    const { default: InoraDocsInstrutor } = await import("./instrutor/InoraDocs");
    const painel = {
      versoes: [{ versao: "1.0", titulo: "CyDef Inora 1.0", atual: false, publicada: false, secoes: 42 }],
      empresas: [{ id: "e1", nome: "Banco Exemplo", libera: false, fim: "2027-06-30", vigente: true, membros: 4 }],
      liberacoes: [],
      bloqueios: [{ user_id: "u9", email: "raspa@exemplo.com", ate: "2026-12-13T15:30:00Z" }],
      acessos: [{ em: "2026-12-13T15:00:00Z", email: "ana@banco.com", versao: "1.0", slug: "alertas" }],
    };
    const chamadas: Record<string, unknown[]> = {};
    const registra = (nome: string) => (a: Record<string, unknown>) => {
      (chamadas[nome] ??= []).push(a);
      return { data: painel };
    };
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
            academy_adm_inora_docs_empresa: registra("empresa"),
            academy_adm_inora_docs_liberar: registra("liberar"),
            academy_adm_inora_docs_publicar: registra("publicar"),
            academy_adm_inora_docs_desbloquear: registra("desbloquear"),
            academy_adm_inora_docs_imagens: [],
          } as never,
        }),
      },
    );
    expect(await screen.findByRole("heading", { level: 1, name: "Documentação do Inora" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Docs do Inora" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(await screen.findByRole("checkbox", { name: /Banco Exemplo/ }));
    await waitFor(() => expect(chamadas.empresa).toEqual([{ p_empresa: "e1", p_libera: true }]));
    await userEvent.click(screen.getByRole("button", { name: "Publicar" }));
    await waitFor(() => expect(chamadas.publicar).toEqual([{ p_versao: "1.0", p_publicar: true }]));
    await userEvent.click(screen.getByRole("button", { name: "Liberar agora" }));
    await waitFor(() => expect(chamadas.desbloquear).toEqual([{ p_user: "u9" }]));
    await userEvent.type(screen.getByLabelText("E-mail"), "parceiro@revenda.com");
    fireEvent.change(screen.getByLabelText("Até"), { target: { value: "2027-01-31" } });
    await userEvent.click(screen.getByRole("button", { name: "Liberar" }));
    await waitFor(() => expect(chamadas.liberar).toEqual([{ p_email: "parceiro@revenda.com", p_fim: "2027-01-31", p_motivo: "" }]));
    expect(screen.getByRole("table", { name: "Últimas leituras da documentação" })).toHaveTextContent("ana@banco.com");
    expect(await violacoesGraves(container)).toEqual([]);
  });
});

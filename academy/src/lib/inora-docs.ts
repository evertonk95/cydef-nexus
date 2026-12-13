import { useQuery } from "@tanstack/react-query";
import { usePortal } from "./portal";
import { chamar } from "./instrutor";

/**
 * Documentação do CyDef Inora (banco na 0040, fase 29). Só para clientes com
 * contrato ativo. O texto vem do banco uma seção por vez; nada fica salvo no
 * navegador (sem cache entre sessões, sem localStorage) e nada é baixável.
 */

export type GuiaDocs = "produto" | "instalacao" | "administrador" | "analista" | "api" | "notas";

export const GUIAS: Record<GuiaDocs, string> = {
  produto: "Documentação do produto",
  instalacao: "Guia de instalação",
  administrador: "Guia do administrador",
  analista: "Guia do analista",
  api: "Referência da API",
  notas: "Notas de versão",
};

export interface EstadoDocs {
  acesso: boolean;
  empresa?: string;
  termo_aceito?: boolean;
  termo?: { versao: string; texto: string };
  bloqueado_ate?: string | null;
  versao?: { versao: string; titulo: string } | null;
}

export interface ItemIndice {
  guia: GuiaDocs;
  slug: string;
  titulo: string;
}

export interface IndiceDocs {
  versao: string | null;
  secoes: ItemIndice[];
}

export interface MarcaDagua {
  nome: string;
  email: string;
  empresa: string;
  em: string;
}

export interface SecaoDocs {
  versao: string;
  guia: GuiaDocs;
  slug: string;
  titulo: string;
  corpo: string;
  anterior: string | null;
  proxima: string | null;
  marca: MarcaDagua;
}

/** A chamada que estoura o limite de leitura devolve só o fim do bloqueio. */
export type RespostaSecao = SecaoDocs | { bloqueado_ate: string };

export function estaBloqueada(r: RespostaSecao): r is { bloqueado_ate: string } {
  return "bloqueado_ate" in r && !("corpo" in r);
}

// Nada da documentação fica em cache depois que a tela sai (gcTime 0).
const SEM_CACHE = { gcTime: 0, staleTime: 0, refetchOnWindowFocus: false, retry: false } as const;

export function useEstadoDocs() {
  const { sb, sessao } = usePortal();
  return useQuery({
    queryKey: ["inora-docs", "estado", sessao?.user.id],
    enabled: !!sessao,
    queryFn: () => chamar<EstadoDocs>(sb, "academy_inora_docs_estado"),
    ...SEM_CACHE,
  });
}

export function useIndiceDocs(ativo: boolean) {
  const { sb, sessao } = usePortal();
  return useQuery({
    queryKey: ["inora-docs", "indice", sessao?.user.id],
    enabled: !!sessao && ativo,
    queryFn: () => chamar<IndiceDocs>(sb, "academy_inora_docs_indice"),
    ...SEM_CACHE,
  });
}

export function useSecaoDocs(slug: string | undefined, ativo: boolean) {
  const { sb, sessao } = usePortal();
  return useQuery({
    queryKey: ["inora-docs", "secao", sessao?.user.id, slug],
    enabled: !!sessao && ativo && !!slug,
    queryFn: () => chamar<RespostaSecao>(sb, "academy_inora_docs_secao", { p_slug: slug }),
    ...SEM_CACHE,
  });
}

// Markdown da documentação -------------------------------------------------------

/** Trecho de uma linha: texto, negrito ou código. */
export type Trecho = { tipo: "texto" | "negrito" | "codigo"; valor: string };

export type BlocoDoc =
  | { tipo: "titulo"; nivel: 2 | 3 | 4; trechos: Trecho[] }
  | { tipo: "paragrafo"; trechos: Trecho[] }
  | { tipo: "lista"; ordenada: boolean; itens: Trecho[][] }
  | { tipo: "tabela"; cabecalho: Trecho[][]; linhas: Trecho[][][] }
  | { tipo: "codigo"; valor: string }
  | { tipo: "aviso"; trechos: Trecho[] };

/** **negrito** e `código` dentro de uma linha. Não interpreta HTML nem links. */
export function trechosDe(linha: string): Trecho[] {
  const trechos: Trecho[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let ultimo = 0;
  for (const m of linha.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > ultimo) trechos.push({ tipo: "texto", valor: linha.slice(ultimo, i) });
    const t = m[0];
    trechos.push(t.startsWith("**") ? { tipo: "negrito", valor: t.slice(2, -2) } : { tipo: "codigo", valor: t.slice(1, -1) });
    ultimo = i + t.length;
  }
  if (ultimo < linha.length) trechos.push({ tipo: "texto", valor: linha.slice(ultimo) });
  return trechos;
}

const celulas = (linha: string) =>
  linha.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => trechosDe(c.trim()));

/**
 * Markdown restrito da documentação: títulos (##, ###, ####), parágrafos,
 * listas (- e 1.), tabelas com |, blocos de código (```) e aviso (> ).
 * Tudo vira elemento React com texto: nada de HTML vindo do banco.
 */
export function blocosMarkdown(md: string): BlocoDoc[] {
  const linhas = md.replace(/\r\n?/g, "\n").split("\n");
  const blocos: BlocoDoc[] = [];
  let i = 0;
  while (i < linhas.length) {
    const linha = linhas[i]!;
    const t = linha.trim();
    if (!t) {
      i += 1;
      continue;
    }
    if (t.startsWith("```")) {
      const corpo: string[] = [];
      i += 1;
      while (i < linhas.length && !linhas[i]!.trim().startsWith("```")) corpo.push(linhas[i++]!);
      i += 1;
      blocos.push({ tipo: "codigo", valor: corpo.join("\n") });
      continue;
    }
    const titulo = /^(#{2,4})\s+(.+)$/.exec(t);
    if (titulo) {
      blocos.push({ tipo: "titulo", nivel: titulo[1]!.length as 2 | 3 | 4, trechos: trechosDe(titulo[2]!) });
      i += 1;
      continue;
    }
    if (t.startsWith("|")) {
      const tabela: string[] = [];
      while (i < linhas.length && linhas[i]!.trim().startsWith("|")) tabela.push(linhas[i++]!);
      const semSeparador = tabela.filter((l) => !/^\|?[\s:|-]+\|?$/.test(l.trim()));
      const [cab, ...resto] = semSeparador;
      blocos.push({ tipo: "tabela", cabecalho: cab ? celulas(cab) : [], linhas: resto.map(celulas) });
      continue;
    }
    if (/^([-*]|\d+\.)\s+/.test(t)) {
      const ordenada = /^\d+\./.test(t);
      const itens: Trecho[][] = [];
      while (i < linhas.length && /^([-*]|\d+\.)\s+/.test(linhas[i]!.trim())) {
        itens.push(trechosDe(linhas[i]!.trim().replace(/^([-*]|\d+\.)\s+/, "")));
        i += 1;
      }
      blocos.push({ tipo: "lista", ordenada, itens });
      continue;
    }
    if (t.startsWith(">")) {
      const aviso: string[] = [];
      while (i < linhas.length && linhas[i]!.trim().startsWith(">")) aviso.push(linhas[i++]!.trim().replace(/^>\s?/, ""));
      blocos.push({ tipo: "aviso", trechos: trechosDe(aviso.join(" ")) });
      continue;
    }
    const paragrafo: string[] = [];
    while (i < linhas.length) {
      const l = linhas[i]!.trim();
      if (!l || /^(#{2,4}\s|```|\||>|[-*]\s|\d+\.\s)/.test(l)) break;
      paragrafo.push(l);
      i += 1;
    }
    blocos.push({ tipo: "paragrafo", trechos: trechosDe(paragrafo.join(" ")) });
  }
  return blocos;
}

/** Texto da marca d'água: quem está lendo, de qual empresa e quando. */
export function textoMarca(m: MarcaDagua): string {
  const quando = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(m.em));
  return `${m.nome} · ${m.email} · ${m.empresa} · ${quando}`;
}

// Admin -------------------------------------------------------------------------

export interface PainelDocsAdm {
  versoes: { versao: string; titulo: string; atual: boolean; publicada: boolean; secoes: number }[];
  empresas: { id: string; nome: string; libera: boolean; fim: string; vigente: boolean; membros: number }[];
  liberacoes: { email: string; fim: string; motivo: string }[];
  bloqueios: { user_id: string; email: string; ate: string }[];
  acessos: { em: string; email: string; versao: string; slug: string }[];
}

export function usePainelDocsAdm() {
  const { sb } = usePortal();
  return useQuery({
    queryKey: ["inora-docs", "adm"],
    queryFn: () => chamar<PainelDocsAdm>(sb, "academy_adm_inora_docs"),
  });
}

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

/** Imagem de uma seção (0041): bytes em base64, desenhados num canvas. */
export interface ImagemDoc {
  nome: string;
  mime: string;
  largura: number;
  altura: number;
  legenda: string;
  dados: string;
}

/** Prévia do admin (0041): qualquer versão, publicada ou não. */
export interface PreviaDocs {
  versao: string;
  titulo: string;
  publicada: boolean;
  secoes: ItemIndice[];
  secao: SecaoDocs | null;
}

/** De onde vem a imagem: a seção publicada que a cita ou a prévia do admin. */
export type FonteImagem = { slug: string } | { previa: string };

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

export function usePreviaDocs(versao: string | null, slug: string | undefined) {
  const { sb, sessao } = usePortal();
  return useQuery({
    queryKey: ["inora-docs", "previa", sessao?.user.id, versao, slug ?? ""],
    enabled: !!sessao && !!versao,
    queryFn: () => chamar<PreviaDocs>(sb, "academy_adm_inora_docs_previa", { p_versao: versao, p_slug: slug ?? null }),
    ...SEM_CACHE,
  });
}

export function useImagemDoc(fonte: FonteImagem, nome: string) {
  const { sb, sessao } = usePortal();
  const chave = "slug" in fonte ? `s:${fonte.slug}` : `p:${fonte.previa}`;
  return useQuery({
    queryKey: ["inora-docs", "imagem", sessao?.user.id, chave, nome],
    enabled: !!sessao,
    queryFn: () =>
      "slug" in fonte
        ? chamar<ImagemDoc>(sb, "academy_inora_docs_imagem", { p_slug: fonte.slug, p_nome: nome })
        : chamar<ImagemDoc>(sb, "academy_adm_inora_docs_imagem", { p_versao: fonte.previa, p_nome: nome }),
    ...SEM_CACHE,
  });
}

/** base64 (sem quebras) para bytes. */
export function bytesDeBase64(b64: string): Uint8Array {
  const bin = atob(b64.replace(/\s+/g, ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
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
  | { tipo: "aviso"; trechos: Trecho[] }
  | { tipo: "imagem"; nome: string; legenda: string };

/** Imagem numa linha própria: ![Legenda](img:nome-da-imagem). */
const IMAGEM = /^!\[([^\]]*)\]\(img:([a-z0-9]+(?:-[a-z0-9]+)*)\)$/;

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
 * listas (- e 1.), tabelas com |, blocos de código (```), aviso (> ) e
 * imagem da própria documentação (![legenda](img:nome), numa linha só).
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
    const imagem = IMAGEM.exec(t);
    if (imagem) {
      blocos.push({ tipo: "imagem", nome: imagem[2]!, legenda: imagem[1]!.trim() });
      i += 1;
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
      if (!l || /^(#{2,4}\s|```|\||>|[-*]\s|\d+\.\s)/.test(l) || IMAGEM.test(l)) break;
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

export interface ImagemAdm {
  nome: string;
  mime: string;
  largura: number;
  altura: number;
  tamanho: number;
  legenda: string;
  atualizado_em: string;
  secoes: string[];
}

/** Nome da imagem a partir do arquivo: minúsculas, números e hífen. */
export function nomeDeArquivo(arquivo: string): string {
  return arquivo
    .replace(/\.[a-z0-9]+$/i, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function useImagensAdm(versao: string | null) {
  const { sb } = usePortal();
  return useQuery({
    queryKey: ["inora-docs", "adm", "imagens", versao],
    enabled: !!versao,
    queryFn: () => chamar<ImagemAdm[]>(sb, "academy_adm_inora_docs_imagens", { p_versao: versao }),
  });
}

export function usePainelDocsAdm() {
  const { sb } = usePortal();
  return useQuery({
    queryKey: ["inora-docs", "adm"],
    queryFn: () => chamar<PainelDocsAdm>(sb, "academy_adm_inora_docs"),
  });
}

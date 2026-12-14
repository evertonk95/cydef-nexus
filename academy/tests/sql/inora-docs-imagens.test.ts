// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { como, criarAluno, novoBanco, publicarCatalogo } from "./banco";

/** PNG 16x16 válido (79 bytes), só para os testes. */
const PNG = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR4nGM4kSJHEmIY1TCqYfhqAAAatkoQQKS4EAAAAABJRU5ErkJggg==";

let db: PGlite;
let admin: string;

interface Imagem {
  nome: string;
  mime: string;
  largura: number;
  altura: number;
  legenda: string;
  dados: string;
}
interface ItemLista {
  nome: string;
  tamanho: number;
  legenda: string;
  secoes: string[];
}
interface Previa {
  versao: string;
  titulo: string;
  publicada: boolean;
  secoes: { slug: string }[];
  secao: { slug: string; corpo: string; proxima: string | null; marca: { empresa: string } } | null;
}

async function erroDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    return (e as Error).message;
  }
  return "";
}

async function rpc<T>(uid: string, sql: string, params: unknown[] = []): Promise<T> {
  const [r] = await como<{ r: T }>(db, "authenticated", `select ${sql} r`, params, uid);
  return r!.r;
}

const hoje = () => new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);
const dias = (n: number) => new Date(Date.now() - 3 * 3600_000 + n * 86_400_000).toISOString().slice(0, 10);

async function leitor(email = "ana@banco.com"): Promise<string> {
  const { userId } = await criarAluno(db, email);
  const [e] = (await db.query<{ id: string }>(
    `insert into public.academy_empresas (nome, tipo, escopo, inicio, fim, vagas, libera_docs_inora)
     values ('Banco Exemplo', 'plano', 'plataforma', $1, $2, 5, true) returning id`, [hoje(), dias(180)])).rows;
  await db.query(
    `insert into public.academy_empresa_membros (empresa_id, email, user_id, situacao, aceito_em, aviso_versao)
     values ($1, $2, $3, 'ativo', now(), 'v2026.9')`, [e!.id, email, userId]);
  await rpc(userId, `public.academy_inora_docs_aceitar_termo('v2026.1')`);
  return userId;
}

async function carregarDocs(publicar = true) {
  await db.exec(`
    insert into public.inora_docs_versoes (versao, titulo) values ('1.0', 'CyDef Inora 1.0');
    insert into public.inora_docs_secoes (versao, guia, ordem, slug, titulo, corpo) values
      ('1.0', 'produto', 1, 'visao-geral', 'Visão geral', E'## Visão geral\n\n![Tela inicial do Inora](img:tela-inicial)\n\nTexto.'),
      ('1.0', 'instalacao', 1, 'requisitos', 'Requisitos', 'Texto de requisitos.');
  `);
  await rpc(admin, `public.academy_adm_inora_docs_imagem_salvar('1.0', 'tela-inicial', 'image/png', $1, 16, 16, 'Tela inicial')`, [PNG]);
  if (publicar) await rpc(admin, `public.academy_adm_inora_docs_publicar('1.0', true)`);
}

beforeEach(async () => {
  db = await novoBanco();
  await publicarCatalogo(db);
  admin = (await criarAluno(db, "admin@exemplo.com")).userId;
  await db.query(`insert into public.academy_equipe (user_id, papel) values ($1, 'admin')`, [admin]);
}, 60_000);

describe("imagens da documentação do Inora: leitor", () => {
  it("a imagem só sai para quem abriu a seção que a cita, e volta íntegra", async () => {
    await carregarDocs();
    const ana = await leitor();
    expect(await erroDe(rpc(ana, `public.academy_inora_docs_imagem('visao-geral', 'tela-inicial')`))).toMatch(/imagem_inexistente/);

    await rpc(ana, `public.academy_inora_docs_secao('visao-geral')`);
    const img = await rpc<Imagem>(ana, `public.academy_inora_docs_imagem('visao-geral', 'tela-inicial')`);
    expect(img).toMatchObject({ nome: "tela-inicial", mime: "image/png", largura: 16, altura: 16, legenda: "Tela inicial" });
    expect(img.dados).toBe(PNG);

    // Seção que não cita a imagem não serve de porta, mesmo aberta.
    await rpc(ana, `public.academy_inora_docs_secao('requisitos')`);
    expect(await erroDe(rpc(ana, `public.academy_inora_docs_imagem('requisitos', 'tela-inicial')`))).toMatch(/imagem_inexistente/);
  });

  it("sem contrato, sem termo ou com a versão fora do ar, nada sai", async () => {
    await carregarDocs(false);
    const { userId } = await criarAluno(db, "aluno@exemplo.com");
    expect(await erroDe(rpc(userId, `public.academy_inora_docs_imagem('visao-geral', 'tela-inicial')`))).toMatch(/sem_acesso_docs/);
    const ana = await leitor();
    expect(await erroDe(rpc(ana, `public.academy_inora_docs_imagem('visao-geral', 'tela-inicial')`))).toMatch(/imagem_inexistente/);
    expect(await erroDe(como(db, "anon", `select public.academy_inora_docs_imagem('visao-geral', 'tela-inicial')`))).toMatch(/permission denied/);
  });

  it("ninguém lê a tabela de imagens direto", async () => {
    await carregarDocs();
    const ana = await leitor();
    expect(await erroDe(como(db, "authenticated", `select * from public.inora_docs_imagens`, [], ana))).toMatch(/permission denied/);
    expect(await erroDe(como(db, "anon", `select * from public.inora_docs_imagens`))).toMatch(/permission denied/);
  });
});

describe("imagens da documentação do Inora: admin", () => {
  it("salva, lista com as seções que citam, substitui e remove, tudo auditado", async () => {
    await carregarDocs(false);
    let lista = await rpc<ItemLista[]>(admin, `public.academy_adm_inora_docs_imagens('1.0')`);
    expect(lista).toEqual([expect.objectContaining({ nome: "tela-inicial", tamanho: 79, secoes: ["visao-geral"] })]);

    lista = await rpc<ItemLista[]>(admin,
      `public.academy_adm_inora_docs_imagem_salvar('1.0', 'Tela-Inicial', 'image/png', $1, 16, 16, 'Nova legenda')`, [PNG]);
    expect(lista).toHaveLength(1);
    expect(lista[0]!.legenda).toBe("Nova legenda");

    lista = await rpc<ItemLista[]>(admin, `public.academy_adm_inora_docs_imagem_remover('1.0', 'tela-inicial')`);
    expect(lista).toEqual([]);
    expect(await erroDe(rpc(admin, `public.academy_adm_inora_docs_imagem_remover('1.0', 'tela-inicial')`))).toMatch(/imagem_inexistente/);

    const acoes = (await db.query<{ acao: string }>(`select acao from public.academy_auditoria`)).rows.map((r) => r.acao);
    expect(acoes).toEqual(expect.arrayContaining(["inora_docs_imagem_salva", "inora_docs_imagem_removida"]));
  });

  it("recusa tipo que não bate com os bytes, nome inválido e dimensões fora da faixa", async () => {
    await carregarDocs(false);
    const salvar = (nome: string, mime: string, dados: string, l = 16, a = 16) =>
      erroDe(rpc(admin, `public.academy_adm_inora_docs_imagem_salvar('1.0', $1, $2, $3, $4, $5)`, [nome, mime, dados, l, a]));
    expect(await salvar("ok", "image/jpeg", PNG)).toMatch(/imagem_invalida/);
    expect(await salvar("ok", "image/svg+xml", PNG)).toMatch(/imagem_invalida/);
    expect(await salvar("ok", "image/png", Buffer.from("<svg>".repeat(30)).toString("base64"))).toMatch(/imagem_invalida/);
    expect(await salvar("nome com espaço", "image/png", PNG)).toMatch(/imagem_nome_invalido/);
    expect(await salvar("ok", "image/png", PNG, 8, 16)).toMatch(/imagem_invalida/);
    expect(await salvar("ok", "image/png", PNG, 16, 16)).toBe("");
    expect(await erroDe(rpc(admin, `public.academy_adm_inora_docs_imagem_salvar('9.9', 'ok', 'image/png', $1, 16, 16)`, [PNG]))).toMatch(/versao_inexistente/);
  });

  it("a prévia lê a versão não publicada, com a imagem, e é só do admin", async () => {
    await carregarDocs(false);
    const previa = await rpc<Previa>(admin, `public.academy_adm_inora_docs_previa('1.0')`);
    expect(previa).toMatchObject({ versao: "1.0", titulo: "CyDef Inora 1.0", publicada: false });
    expect(previa.secoes.map((s) => s.slug)).toEqual(["visao-geral", "requisitos"]);
    expect(previa.secao).toMatchObject({ slug: "visao-geral", proxima: "requisitos", marca: { empresa: "CyDef (prévia)" } });
    expect((await rpc<Previa>(admin, `public.academy_adm_inora_docs_previa('1.0', 'requisitos')`)).secao?.slug).toBe("requisitos");
    expect(await erroDe(rpc(admin, `public.academy_adm_inora_docs_previa('1.0', 'nao-existe')`))).toMatch(/secao_inexistente/);

    const img = await rpc<Imagem>(admin, `public.academy_adm_inora_docs_imagem('1.0', 'tela-inicial')`);
    expect(img.dados).toBe(PNG);

    const ana = await leitor();
    expect(await erroDe(rpc(ana, `public.academy_adm_inora_docs_previa('1.0')`))).toMatch(/sem_permissao/);
    expect(await erroDe(rpc(ana, `public.academy_adm_inora_docs_imagem('1.0', 'tela-inicial')`))).toMatch(/sem_permissao/);
    expect(await erroDe(rpc(ana, `public.academy_adm_inora_docs_imagens('1.0')`))).toMatch(/sem_permissao/);
  });
});

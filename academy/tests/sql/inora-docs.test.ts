// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { como, criarAluno, novoBanco, publicarCatalogo, uuid } from "./banco";

let db: PGlite;
let admin: string;

interface Estado {
  acesso: boolean;
  empresa?: string;
  termo_aceito?: boolean;
  termo?: { versao: string; texto: string };
  bloqueado_ate?: string | null;
  versao?: { versao: string; titulo: string } | null;
}
interface Indice {
  versao: string | null;
  secoes: { guia: string; slug: string; titulo: string }[];
}
interface Secao {
  versao: string;
  guia: string;
  slug: string;
  titulo: string;
  corpo: string;
  anterior: string | null;
  proxima: string | null;
  marca: { nome: string; email: string; empresa: string; em: string };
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

/** Empresa com membro ativo (sem passar pelo convite: isso a empresas.test.ts cobre). */
async function membroDeEmpresa(email: string, libera: boolean, fim = dias(180)): Promise<{ user: string; empresa: string }> {
  const { userId } = await criarAluno(db, email);
  const [e] = (await db.query<{ id: string }>(
    `insert into public.academy_empresas (nome, tipo, escopo, inicio, fim, vagas, libera_docs_inora)
     values ('Banco Exemplo', 'plano', 'plataforma', $1, $2, 5, $3) returning id`, [hoje(), fim, libera])).rows;
  await db.query(
    `insert into public.academy_empresa_membros (empresa_id, email, user_id, situacao, aceito_em, aviso_versao)
     values ($1, $2, $3, 'ativo', now(), 'v2026.9')`, [e!.id, email, userId]);
  return { user: userId, empresa: e!.id };
}

async function carregarDocs(publicar = true) {
  await db.exec(`
    insert into public.inora_docs_versoes (versao, titulo) values ('1.0', 'CyDef Inora 1.0');
    insert into public.inora_docs_secoes (versao, guia, ordem, slug, titulo, corpo) values
      ('1.0', 'produto', 1, 'visao-geral', 'Visão geral', '## Visão geral\n\nTexto da visão geral.'),
      ('1.0', 'produto', 2, 'alertas', 'Alertas e triagem', 'Texto de alertas.'),
      ('1.0', 'instalacao', 1, 'requisitos', 'Requisitos', 'Texto de requisitos.');
  `);
  if (publicar) await rpc(admin, `public.academy_adm_inora_docs_publicar('1.0', true)`);
}

async function aceitar(user: string) {
  const e = await rpc<Estado>(user, `public.academy_inora_docs_estado()`);
  return rpc<Estado>(user, `public.academy_inora_docs_aceitar_termo($1)`, [e.termo!.versao]);
}

beforeEach(async () => {
  db = await novoBanco();
  await publicarCatalogo(db);
  admin = (await criarAluno(db, "admin@exemplo.com")).userId;
  await db.query(`insert into public.academy_equipe (user_id, papel) values ($1, 'admin')`, [admin]);
}, 60_000);

describe("documentação do Inora: quem lê", () => {
  it("aluno sem contrato não tem acesso e é recusado no índice e na seção", async () => {
    await carregarDocs();
    const { userId } = await criarAluno(db, "aluno@exemplo.com");
    expect(await rpc<Estado>(userId, `public.academy_inora_docs_estado()`)).toEqual({ acesso: false });
    expect(await erroDe(rpc(userId, `public.academy_inora_docs_indice()`))).toMatch(/sem_acesso_docs/);
    expect(await erroDe(rpc(userId, `public.academy_inora_docs_secao('visao-geral')`))).toMatch(/sem_acesso_docs/);
    expect(await erroDe(rpc(userId, `public.academy_inora_docs_aceitar_termo('v2026.1')`))).toMatch(/sem_acesso_docs/);
  });

  it("membro de empresa sem a marca não lê; com a marca lê depois de aceitar o termo", async () => {
    await carregarDocs();
    const sem = await membroDeEmpresa("sem@banco.com", false);
    expect((await rpc<Estado>(sem.user, `public.academy_inora_docs_estado()`)).acesso).toBe(false);

    const com = await membroDeEmpresa("com@banco.com", true);
    const e = await rpc<Estado>(com.user, `public.academy_inora_docs_estado()`);
    expect(e).toMatchObject({ acesso: true, empresa: "Banco Exemplo", termo_aceito: false, versao: { versao: "1.0" } });
    expect(await erroDe(rpc(com.user, `public.academy_inora_docs_indice()`))).toMatch(/termo_pendente/);

    const depois = await aceitar(com.user);
    expect(depois.termo_aceito).toBe(true);
    const [a] = (await db.query<{ termo_hash: string }>(`select termo_hash from public.inora_docs_aceites where user_id = $1`, [com.user])).rows;
    expect(a!.termo_hash).toMatch(/^[0-9a-f]{64}$/);

    const indice = await rpc<Indice>(com.user, `public.academy_inora_docs_indice()`);
    expect(indice.secoes.map((s) => s.slug)).toEqual(["visao-geral", "alertas", "requisitos"]);
  });

  it("contrato vencido ou encerrado corta o acesso na hora", async () => {
    await carregarDocs();
    const m = await membroDeEmpresa("ana@banco.com", true);
    await aceitar(m.user);
    expect((await rpc<Indice>(m.user, `public.academy_inora_docs_indice()`)).secoes).toHaveLength(3);
    await db.query(`update public.academy_empresas set encerrada_em = now() where id = $1`, [m.empresa]);
    expect((await rpc<Estado>(m.user, `public.academy_inora_docs_estado()`)).acesso).toBe(false);
    expect(await erroDe(rpc(m.user, `public.academy_inora_docs_secao('alertas')`))).toMatch(/sem_acesso_docs/);
  });

  it("liberação manual por e-mail vale até o fim e pode ser revogada", async () => {
    await carregarDocs();
    const { userId } = await criarAluno(db, "parceiro@revenda.com");
    await rpc(admin, `public.academy_adm_inora_docs_liberar('Parceiro@Revenda.com', $1::date, 'parceiro')`, [dias(30)]);
    expect(await rpc<Estado>(userId, `public.academy_inora_docs_estado()`)).toMatchObject({ acesso: true, empresa: "CyDef" });
    await rpc(admin, `public.academy_adm_inora_docs_liberar('parceiro@revenda.com', null)`);
    expect((await rpc<Estado>(userId, `public.academy_inora_docs_estado()`)).acesso).toBe(false);
  });

  it("versão não publicada não aparece no índice", async () => {
    await carregarDocs(false);
    const m = await membroDeEmpresa("ana@banco.com", true);
    await aceitar(m.user);
    expect(await rpc<Indice>(m.user, `public.academy_inora_docs_indice()`)).toEqual({ versao: null, secoes: [] });
    expect(await erroDe(rpc(m.user, `public.academy_inora_docs_secao('alertas')`))).toMatch(/secao_inexistente/);
  });
});

describe("documentação do Inora: leitura e proteção", () => {
  it("a seção vem com navegação e marca d'água da pessoa, e o acesso fica registrado", async () => {
    await carregarDocs();
    const m = await membroDeEmpresa("ana@banco.com", true);
    await aceitar(m.user);
    const s = await rpc<Secao>(m.user, `public.academy_inora_docs_secao('alertas')`);
    expect(s).toMatchObject({ versao: "1.0", guia: "produto", titulo: "Alertas e triagem", anterior: "visao-geral", proxima: "requisitos" });
    expect(s.marca).toMatchObject({ nome: "Ana Teste", email: "ana@banco.com", empresa: "Banco Exemplo" });
    const [n] = (await db.query<{ n: number }>(`select count(*)::int n from public.inora_docs_acessos where user_id = $1 and slug = 'alertas'`, [m.user])).rows;
    expect(n!.n).toBe(1);
  });

  it("acima de 40 seções em 10 minutos a leitura bloqueia por 30 minutos, e o admin desbloqueia", async () => {
    await carregarDocs();
    const m = await membroDeEmpresa("ana@banco.com", true);
    await aceitar(m.user);
    await db.query(
      `insert into public.inora_docs_acessos (user_id, versao, slug) select $1, '1.0', 'alertas' from generate_series(1, 40)`, [m.user]);
    const estouro = await rpc<{ bloqueado_ate?: string; corpo?: string }>(m.user, `public.academy_inora_docs_secao('alertas')`);
    expect(estouro.bloqueado_ate).toBeTruthy();
    expect(estouro.corpo).toBeUndefined();
    expect(await erroDe(rpc(m.user, `public.academy_inora_docs_secao('alertas')`))).toMatch(/leitura_bloqueada/);
    expect(await erroDe(rpc(m.user, `public.academy_inora_docs_indice()`))).toMatch(/leitura_bloqueada/);
    expect((await rpc<Estado>(m.user, `public.academy_inora_docs_estado()`)).bloqueado_ate).toBeTruthy();
    const [aud] = (await db.query<{ acao: string }>(`select acao from public.academy_auditoria where acao = 'inora_docs_bloqueio'`)).rows;
    expect(aud).toBeTruthy();

    await db.query(`delete from public.inora_docs_acessos where user_id = $1`, [m.user]);
    await rpc(admin, `public.academy_adm_inora_docs_desbloquear($1)`, [m.user]);
    expect((await rpc<Secao>(m.user, `public.academy_inora_docs_secao('alertas')`)).slug).toBe("alertas");
  });

  it("ninguém lê as tabelas direto, nem com login", async () => {
    await carregarDocs();
    const m = await membroDeEmpresa("ana@banco.com", true);
    await aceitar(m.user);
    for (const t of ["inora_docs_secoes", "inora_docs_versoes", "inora_docs_termos", "inora_docs_aceites", "inora_docs_acessos", "inora_docs_bloqueios", "inora_docs_liberacoes"]) {
      expect(await erroDe(como(db, "authenticated", `select * from public.${t}`, [], m.user))).toMatch(/permission denied/);
      expect(await erroDe(como(db, "anon", `select * from public.${t}`))).toMatch(/permission denied/);
    }
    expect(await erroDe(como(db, "anon", `select public.academy_inora_docs_secao('alertas')`))).toMatch(/permission denied/);
  });
});

describe("documentação do Inora: admin", () => {
  it("só admin usa a gestão, e cada mudança vai para a auditoria", async () => {
    await carregarDocs(false);
    const m = await membroDeEmpresa("ana@banco.com", false);
    expect(await erroDe(rpc(m.user, `public.academy_adm_inora_docs()`))).toMatch(/sem_permissao/);
    expect(await erroDe(rpc(m.user, `public.academy_adm_inora_docs_empresa($1, true)`, [m.empresa]))).toMatch(/sem_permissao/);

    const painel = await rpc<{ empresas: { id: string; libera: boolean }[] }>(admin, `public.academy_adm_inora_docs_empresa($1, true)`, [m.empresa]);
    expect(painel.empresas.find((e) => e.id === m.empresa)?.libera).toBe(true);
    await rpc(admin, `public.academy_adm_inora_docs_publicar('1.0', true)`);
    expect(await erroDe(rpc(admin, `public.academy_adm_inora_docs_publicar('9.9', true)`))).toMatch(/versao_inexistente/);
    expect(await erroDe(rpc(admin, `public.academy_adm_inora_docs_empresa($1, true)`, [uuid()]))).toMatch(/empresa_inexistente/);

    const acoes = (await db.query<{ acao: string }>(`select acao from public.academy_auditoria order by criado_em`)).rows.map((r) => r.acao);
    expect(acoes).toEqual(expect.arrayContaining(["inora_docs_empresa", "inora_docs_publicacao"]));
  });
});

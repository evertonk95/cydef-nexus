-- ============================================================================
-- 0040_academy_inora_docs.sql - documentação do CyDef Inora na Academy (fase 29)
--
-- Decisões do Everton (13/12/2026):
--   * A documentação do Inora fica só dentro da Academy, para clientes com
--     contrato ativo. Sem download, sem impressão, sem copiar.
--   * O texto nunca vai para o repositório (que é público): fica só no banco.
--
-- Modelo:
--   * academy_empresas ganha libera_docs_inora: o contrato da empresa libera a
--     documentação para os membros ativos, enquanto estiver vigente.
--   * inora_docs_liberacoes: liberação manual por e-mail, com fim (parceiro,
--     avaliação). Admin lê sempre.
--   * inora_docs_versoes e inora_docs_secoes: o conteúdo, por versão. Só uma
--     versão é a atual; o leitor mostra a atual se estiver publicada.
--   * inora_docs_termos e inora_docs_aceites: termo de confidencialidade, aceito
--     no primeiro acesso a cada versão do termo (versão e SHA-256 do texto).
--   * inora_docs_acessos: cada seção lida, por pessoa e horário (auditoria).
--   * inora_docs_bloqueios: acima de 40 seções em 10 minutos, a leitura fica
--     bloqueada por 30 minutos e o fato vai para a auditoria. A chamada que
--     estoura o limite devolve {bloqueado_ate} sem conteúdo; as seguintes são
--     recusadas com leitura_bloqueada até o fim do bloqueio.
--
-- Nenhuma tabela é lida pelo navegador. O aluno usa quatro funções (estado,
-- aceite do termo, índice e uma seção por vez), e cada chamada confere o
-- direito de acesso. O admin usa cinco funções de gestão, todas auditadas.
-- Idempotente. Não altera nem apaga dado existente.
-- ============================================================================

-- 1. Contrato da empresa ------------------------------------------------------------

alter table public.academy_empresas
  add column if not exists libera_docs_inora boolean not null default false;
comment on column public.academy_empresas.libera_docs_inora is
  'O contrato libera a documentação do CyDef Inora para os membros ativos, enquanto vigente.';

-- 2. Tabelas -------------------------------------------------------------------------

create table if not exists public.inora_docs_liberacoes (
  email       text primary key check (email = lower(btrim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$' and length(email) <= 254),
  fim         date not null,
  motivo      text not null default '' check (length(motivo) <= 200),
  criado_por  uuid,
  criado_em   timestamptz not null default now()
);
comment on table public.inora_docs_liberacoes is 'Liberação manual da documentação do Inora por e-mail, até o fim (data de Brasília).';

create table if not exists public.inora_docs_versoes (
  versao       text primary key check (versao ~ '^[0-9]{1,2}\.[0-9]{1,3}$'),
  titulo       text not null check (length(btrim(titulo)) between 2 and 120),
  atual        boolean not null default false,
  publicada    boolean not null default false,
  publicada_em timestamptz,
  criado_em    timestamptz not null default now()
);
create unique index if not exists inora_docs_versoes_atual_idx on public.inora_docs_versoes ((true)) where atual;
comment on table public.inora_docs_versoes is 'Versões da documentação do Inora. O leitor mostra a atual, se publicada.';

create table if not exists public.inora_docs_secoes (
  id            uuid primary key default gen_random_uuid(),
  versao        text not null references public.inora_docs_versoes(versao) on delete cascade,
  guia          text not null check (guia in ('produto', 'instalacao', 'administrador', 'analista', 'api', 'notas')),
  ordem         integer not null check (ordem between 1 and 9999),
  slug          text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  titulo        text not null check (length(btrim(titulo)) between 2 and 160),
  corpo         text not null check (length(corpo) between 1 and 60000),
  atualizado_em timestamptz not null default now(),
  unique (versao, slug),
  unique (versao, guia, ordem)
);
comment on table public.inora_docs_secoes is 'Seções da documentação do Inora, em Markdown (títulos, listas, tabelas, código). Nunca vai para o repositório.';

create table if not exists public.inora_docs_termos (
  versao     text primary key check (versao ~ '^v[0-9]{4}\.[0-9]{1,3}$'),
  texto      text not null check (length(btrim(texto)) between 50 and 6000),
  vigente    boolean not null default false,
  criado_em  timestamptz not null default now()
);
create unique index if not exists inora_docs_termos_vigente_idx on public.inora_docs_termos ((true)) where vigente;
comment on table public.inora_docs_termos is 'Termo de confidencialidade da documentação do Inora. Uma versão vigente.';

create table if not exists public.inora_docs_aceites (
  user_id      uuid not null references auth.users(id) on delete cascade,
  termo_versao text not null references public.inora_docs_termos(versao),
  termo_hash   text not null,
  aceito_em    timestamptz not null default now(),
  primary key (user_id, termo_versao)
);

create table if not exists public.inora_docs_acessos (
  id       bigint generated always as identity primary key,
  user_id  uuid not null references auth.users(id) on delete cascade,
  versao   text not null,
  slug     text not null,
  em       timestamptz not null default now()
);
create index if not exists inora_docs_acessos_user_idx on public.inora_docs_acessos (user_id, em desc);
create index if not exists inora_docs_acessos_em_idx on public.inora_docs_acessos (em desc);
comment on table public.inora_docs_acessos is 'Cada seção da documentação do Inora lida, por pessoa e horário.';

create table if not exists public.inora_docs_bloqueios (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  ate        timestamptz not null,
  motivo     text not null default 'limite_de_leitura',
  criado_em  timestamptz not null default now()
);
comment on table public.inora_docs_bloqueios is 'Leitura da documentação bloqueada até a data (padrão de raspagem).';

alter table public.inora_docs_liberacoes enable row level security;
alter table public.inora_docs_versoes enable row level security;
alter table public.inora_docs_secoes enable row level security;
alter table public.inora_docs_termos enable row level security;
alter table public.inora_docs_aceites enable row level security;
alter table public.inora_docs_acessos enable row level security;
alter table public.inora_docs_bloqueios enable row level security;
revoke all on table
  public.inora_docs_liberacoes, public.inora_docs_versoes, public.inora_docs_secoes, public.inora_docs_termos,
  public.inora_docs_aceites, public.inora_docs_acessos, public.inora_docs_bloqueios
from public, anon, authenticated;

-- Termo de confidencialidade inicial.
insert into public.inora_docs_termos (versao, texto, vigente)
select 'v2026.1',
  'A documentação do CyDef Inora é informação confidencial da CyDef, protegida pela licença do produto e pelo contrato da sua empresa. '
  || 'Ao continuar, você declara que: (1) vai usar o conteúdo só para instalar, operar e administrar o Inora contratado pela sua empresa; '
  || '(2) não vai copiar, reproduzir, fotografar, gravar, transcrever, publicar nem compartilhar o conteúdo, no todo ou em parte, com quem não tenha acesso próprio; '
  || '(3) sabe que cada tela mostra uma marca d''água com a sua identificação e que a CyDef registra as seções lidas, com data e hora; '
  || '(4) sabe que o descumprimento pode levar ao encerramento do acesso e às medidas previstas no contrato e na licença.',
  true
where not exists (select 1 from public.inora_docs_termos);

-- 3. Funções internas -----------------------------------------------------------------

-- Direito de leitura da pessoa logada: o nome da empresa que libera (ou
-- 'CyDef' para admin e liberação manual). Nulo: sem direito.
create or replace function public.academy__inora_docs_direito()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select 'CyDef' where public.academy__eh_admin()),
    (select e.nome
       from public.academy_empresa_membros m
       join public.academy_empresas e on e.id = m.empresa_id
      where m.user_id = auth.uid() and m.situacao = 'ativo'
        and e.libera_docs_inora and e.encerrada_em is null
        and e.inicio <= public.academy__hoje() and e.fim >= public.academy__hoje()
      order by e.fim desc
      limit 1),
    (select 'CyDef'
       from public.inora_docs_liberacoes l
       join auth.users u on lower(u.email) = l.email
      where u.id = auth.uid() and l.fim >= public.academy__hoje()
      limit 1)
  )
$$;

-- Exige direito, termo aceito e leitura não bloqueada. Devolve a empresa.
create or replace function public.academy__inora_docs_exigir()
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_empresa text;
begin
  if v_uid is null then
    raise exception 'nao_autenticado';
  end if;
  v_empresa := public.academy__inora_docs_direito();
  if v_empresa is null then
    raise exception 'sem_acesso_docs';
  end if;
  if not exists (
    select 1 from public.inora_docs_aceites a
      join public.inora_docs_termos t on t.versao = a.termo_versao and t.vigente
     where a.user_id = v_uid
  ) then
    raise exception 'termo_pendente';
  end if;
  if exists (select 1 from public.inora_docs_bloqueios b where b.user_id = v_uid and b.ate > now()) then
    raise exception 'leitura_bloqueada';
  end if;
  return v_empresa;
end $$;

-- 4. Funções do leitor ------------------------------------------------------------------

create or replace function public.academy_inora_docs_estado()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_empresa text;
  v_t public.inora_docs_termos%rowtype;
begin
  if v_uid is null then
    raise exception 'nao_autenticado';
  end if;
  v_empresa := public.academy__inora_docs_direito();
  if v_empresa is null then
    return json_build_object('acesso', false);
  end if;
  select * into v_t from public.inora_docs_termos where vigente;
  return json_build_object(
    'acesso', true,
    'empresa', v_empresa,
    'termo_aceito', exists (select 1 from public.inora_docs_aceites a where a.user_id = v_uid and a.termo_versao = v_t.versao),
    'termo', json_build_object('versao', v_t.versao, 'texto', v_t.texto),
    'bloqueado_ate', (select b.ate from public.inora_docs_bloqueios b where b.user_id = v_uid and b.ate > now()),
    'versao', (select json_build_object('versao', v.versao, 'titulo', v.titulo)
                 from public.inora_docs_versoes v where v.atual and v.publicada)
  );
end $$;

create or replace function public.academy_inora_docs_aceitar_termo(p_versao text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_t public.inora_docs_termos%rowtype;
  v_hash text;
begin
  if v_uid is null then
    raise exception 'nao_autenticado';
  end if;
  if public.academy__inora_docs_direito() is null then
    raise exception 'sem_acesso_docs';
  end if;
  select * into v_t from public.inora_docs_termos where vigente;
  if v_t.versao is null or v_t.versao <> p_versao then
    raise exception 'termo_desatualizado';
  end if;
  v_hash := encode(sha256(convert_to(v_t.texto, 'UTF8')), 'hex');
  insert into public.inora_docs_aceites (user_id, termo_versao, termo_hash)
  values (v_uid, v_t.versao, v_hash)
  on conflict (user_id, termo_versao) do nothing;
  perform public.academy__auditar('inora_docs_termo_aceito', v_t.versao, json_build_object('hash', v_hash)::jsonb);
  return public.academy_inora_docs_estado();
end $$;

create or replace function public.academy_inora_docs_indice()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_versao text;
begin
  perform public.academy__inora_docs_exigir();
  select versao into v_versao from public.inora_docs_versoes where atual and publicada;
  if v_versao is null then
    return json_build_object('versao', null, 'secoes', '[]'::json);
  end if;
  return json_build_object(
    'versao', v_versao,
    'secoes', coalesce((
      select json_agg(json_build_object('guia', s.guia, 'slug', s.slug, 'titulo', s.titulo)
               order by array_position(array['produto','instalacao','administrador','analista','api','notas'], s.guia), s.ordem)
        from public.inora_docs_secoes s where s.versao = v_versao), '[]'::json)
  );
end $$;

create or replace function public.academy_inora_docs_secao(p_slug text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_empresa text;
  v_versao text;
  v_s public.inora_docs_secoes%rowtype;
  v_lidas integer;
  v_email text;
  v_nome text;
  v_ordem text[];
  v_pos integer;
begin
  v_empresa := public.academy__inora_docs_exigir();
  select versao into v_versao from public.inora_docs_versoes where atual and publicada;
  select * into v_s from public.inora_docs_secoes where versao = v_versao and slug = p_slug;
  if v_s.id is null then
    raise exception 'secao_inexistente';
  end if;

  -- Limite de leitura: 40 seções em 10 minutos (admin fica de fora).
  if not public.academy__eh_admin() then
    select count(*) into v_lidas from public.inora_docs_acessos
     where user_id = v_uid and em > now() - interval '10 minutes';
    if v_lidas >= 40 then
      insert into public.inora_docs_bloqueios (user_id, ate) values (v_uid, now() + interval '30 minutes')
      on conflict (user_id) do update set ate = excluded.ate, motivo = 'limite_de_leitura', criado_em = now();
      perform public.academy__auditar('inora_docs_bloqueio', v_uid::text, json_build_object('secoes_10min', v_lidas)::jsonb);
      -- Devolve em vez de levantar erro: o erro desfaria o bloqueio e a auditoria.
      return json_build_object('bloqueado_ate', now() + interval '30 minutes');
    end if;
  end if;

  insert into public.inora_docs_acessos (user_id, versao, slug) values (v_uid, v_versao, v_s.slug);

  select array_agg(s.slug order by array_position(array['produto','instalacao','administrador','analista','api','notas'], s.guia), s.ordem)
    into v_ordem from public.inora_docs_secoes s where s.versao = v_versao;
  v_pos := array_position(v_ordem, v_s.slug);
  select lower(u.email) into v_email from auth.users u where u.id = v_uid;
  select nullif(btrim(a.nome), '') into v_nome from public.alunos a where a.user_id = v_uid;

  return json_build_object(
    'versao', v_versao,
    'guia', v_s.guia,
    'slug', v_s.slug,
    'titulo', v_s.titulo,
    'corpo', v_s.corpo,
    'anterior', case when v_pos > 1 then v_ordem[v_pos - 1] end,
    'proxima', case when v_pos < cardinality(v_ordem) then v_ordem[v_pos + 1] end,
    'marca', json_build_object('nome', coalesce(v_nome, v_email), 'email', v_email, 'empresa', v_empresa, 'em', now())
  );
end $$;

-- 5. Funções do admin ---------------------------------------------------------------------

create or replace function public.academy_adm_inora_docs()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  perform public.academy__exigir_admin();
  return json_build_object(
    'versoes', coalesce((select json_agg(json_build_object(
        'versao', v.versao, 'titulo', v.titulo, 'atual', v.atual, 'publicada', v.publicada,
        'secoes', (select count(*) from public.inora_docs_secoes s where s.versao = v.versao)) order by v.versao desc)
      from public.inora_docs_versoes v), '[]'::json),
    'empresas', coalesce((select json_agg(json_build_object(
        'id', e.id, 'nome', e.nome, 'libera', e.libera_docs_inora, 'fim', e.fim,
        'vigente', e.encerrada_em is null and e.inicio <= public.academy__hoje() and e.fim >= public.academy__hoje(),
        'membros', (select count(*) from public.academy_empresa_membros m where m.empresa_id = e.id and m.situacao = 'ativo'))
        order by e.nome)
      from public.academy_empresas e), '[]'::json),
    'liberacoes', coalesce((select json_agg(json_build_object('email', l.email, 'fim', l.fim, 'motivo', l.motivo) order by l.email)
      from public.inora_docs_liberacoes l), '[]'::json),
    'bloqueios', coalesce((select json_agg(json_build_object('user_id', b.user_id, 'email', lower(u.email), 'ate', b.ate) order by b.ate desc)
      from public.inora_docs_bloqueios b join auth.users u on u.id = b.user_id where b.ate > now()), '[]'::json),
    'acessos', coalesce((select json_agg(x order by x.em desc) from (
        select a.em, lower(u.email) as email, a.versao, a.slug
          from public.inora_docs_acessos a join auth.users u on u.id = a.user_id
         order by a.em desc limit 100) x), '[]'::json)
  );
end $$;

create or replace function public.academy_adm_inora_docs_empresa(p_empresa uuid, p_libera boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.academy__exigir_admin();
  update public.academy_empresas set libera_docs_inora = coalesce(p_libera, false), atualizado_em = now() where id = p_empresa;
  if not found then
    raise exception 'empresa_inexistente';
  end if;
  perform public.academy__auditar('inora_docs_empresa', p_empresa::text, json_build_object('libera', coalesce(p_libera, false))::jsonb);
  return public.academy_adm_inora_docs();
end $$;

create or replace function public.academy_adm_inora_docs_liberar(p_email text, p_fim date, p_motivo text default '')
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  perform public.academy__exigir_admin();
  if v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$' or length(v_email) > 254 then
    raise exception 'email_invalido';
  end if;
  if p_fim is null then
    -- Sem fim: revoga.
    delete from public.inora_docs_liberacoes where email = v_email;
    perform public.academy__auditar('inora_docs_liberacao_revogada', v_email, '{}'::jsonb);
  else
    if p_fim < public.academy__hoje() then
      raise exception 'data_invalida';
    end if;
    insert into public.inora_docs_liberacoes (email, fim, motivo, criado_por)
    values (v_email, p_fim, left(coalesce(p_motivo, ''), 200), auth.uid())
    on conflict (email) do update set fim = excluded.fim, motivo = excluded.motivo;
    perform public.academy__auditar('inora_docs_liberacao', v_email, json_build_object('fim', p_fim)::jsonb);
  end if;
  return public.academy_adm_inora_docs();
end $$;

create or replace function public.academy_adm_inora_docs_desbloquear(p_user uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.academy__exigir_admin();
  delete from public.inora_docs_bloqueios where user_id = p_user;
  perform public.academy__auditar('inora_docs_desbloqueio', p_user::text, '{}'::jsonb);
  return public.academy_adm_inora_docs();
end $$;

create or replace function public.academy_adm_inora_docs_publicar(p_versao text, p_publicar boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.academy__exigir_admin();
  if not exists (select 1 from public.inora_docs_versoes where versao = p_versao) then
    raise exception 'versao_inexistente';
  end if;
  if coalesce(p_publicar, false) then
    if not exists (select 1 from public.inora_docs_secoes where versao = p_versao) then
      raise exception 'versao_vazia';
    end if;
    update public.inora_docs_versoes set atual = false where atual and versao <> p_versao;
    update public.inora_docs_versoes set atual = true, publicada = true, publicada_em = coalesce(publicada_em, now()) where versao = p_versao;
  else
    update public.inora_docs_versoes set publicada = false where versao = p_versao;
  end if;
  perform public.academy__auditar('inora_docs_publicacao', p_versao, json_build_object('publicada', coalesce(p_publicar, false))::jsonb);
  return public.academy_adm_inora_docs();
end $$;

-- 6. Privilégios --------------------------------------------------------------------------

revoke all on function
  public.academy__inora_docs_direito(),
  public.academy__inora_docs_exigir()
from public, anon, authenticated;
grant execute on function
  public.academy__inora_docs_direito(),
  public.academy__inora_docs_exigir()
to service_role;

revoke all on function
  public.academy_inora_docs_estado(),
  public.academy_inora_docs_aceitar_termo(text),
  public.academy_inora_docs_indice(),
  public.academy_inora_docs_secao(text),
  public.academy_adm_inora_docs(),
  public.academy_adm_inora_docs_empresa(uuid, boolean),
  public.academy_adm_inora_docs_liberar(text, date, text),
  public.academy_adm_inora_docs_desbloquear(uuid),
  public.academy_adm_inora_docs_publicar(text, boolean)
from public, anon;
grant execute on function
  public.academy_inora_docs_estado(),
  public.academy_inora_docs_aceitar_termo(text),
  public.academy_inora_docs_indice(),
  public.academy_inora_docs_secao(text),
  public.academy_adm_inora_docs(),
  public.academy_adm_inora_docs_empresa(uuid, boolean),
  public.academy_adm_inora_docs_liberar(text, date, text),
  public.academy_adm_inora_docs_desbloquear(uuid),
  public.academy_adm_inora_docs_publicar(text, boolean)
to authenticated, service_role;

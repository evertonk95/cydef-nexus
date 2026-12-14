-- ============================================================================
-- 0041_academy_inora_docs_imagens.sql - imagens da documentação do Inora (fase 29b)
--
-- Pedido do Everton (13/12/2026): a documentação do Inora ilustrada com o máximo
-- de imagens possível, inclusive o guia de instalação.
--
-- Modelo:
--   * inora_docs_imagens: a imagem fica no próprio banco (bytea, até 1 MiB,
--     PNG, JPEG ou WebP conferidos pelos bytes iniciais), por versão e nome.
--     Nada em bucket nem em CDN: a imagem segue o mesmo regime do texto.
--   * No Markdown da seção, a imagem entra numa linha própria:
--       ![Legenda da imagem](img:nome-da-imagem)
--   * O leitor pede uma imagem por vez, pela seção. Ela só sai se a seção for
--     da versão publicada, se a seção citar a imagem e se a pessoa abriu essa
--     seção nos últimos 30 minutos (a leitura da seção já passa pelo limite de
--     40 seções em 10 minutos e fica registrada). Admin não tem essas travas.
--   * Prévia do admin: ler qualquer versão, publicada ou não, antes de publicar.
--   * Gestão pelo admin: listar, salvar (inclui substituir) e remover, auditado.
--
-- Nenhuma tabela é lida pelo navegador. Idempotente. Não altera nem apaga dado
-- existente.
-- ============================================================================

-- 1. Tabela ---------------------------------------------------------------------------

create table if not exists public.inora_docs_imagens (
  id            uuid primary key default gen_random_uuid(),
  versao        text not null references public.inora_docs_versoes(versao) on delete cascade,
  nome          text not null check (nome ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(nome) <= 80),
  mime          text not null check (mime in ('image/png', 'image/jpeg', 'image/webp')),
  largura       integer not null check (largura between 16 and 4096),
  altura        integer not null check (altura between 16 and 4096),
  bytes         bytea not null check (octet_length(bytes) between 64 and 1048576),
  sha256        text not null,
  legenda       text not null default '' check (length(legenda) <= 200),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (versao, nome)
);
comment on table public.inora_docs_imagens is
  'Imagens da documentação do Inora (até 1 MiB, PNG, JPEG ou WebP). Citadas no Markdown por ![legenda](img:nome). Nunca vão para o repositório.';

alter table public.inora_docs_imagens enable row level security;
revoke all on table public.inora_docs_imagens from public, anon, authenticated;

-- 2. Funções internas -------------------------------------------------------------------

-- A seção cita a imagem? Linha própria no formato ![legenda](img:nome).
create or replace function public.academy__inora_docs_cita(p_corpo text, p_nome text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select position('](img:' || p_nome || ')' in coalesce(p_corpo, '')) > 0
$$;

create or replace function public.academy__inora_docs_imagem_json(p_i public.inora_docs_imagens)
returns json
language sql
stable
set search_path = public
as $$
  select json_build_object(
    'nome', p_i.nome,
    'mime', p_i.mime,
    'largura', p_i.largura,
    'altura', p_i.altura,
    'legenda', p_i.legenda,
    'dados', translate(encode(p_i.bytes, 'base64'), E'\n\r', '')
  )
$$;

-- 3. Leitor -------------------------------------------------------------------------------

create or replace function public.academy_inora_docs_imagem(p_slug text, p_nome text)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_versao text;
  v_s public.inora_docs_secoes%rowtype;
  v_i public.inora_docs_imagens%rowtype;
begin
  perform public.academy__inora_docs_exigir();
  select versao into v_versao from public.inora_docs_versoes where atual and publicada;
  select * into v_s from public.inora_docs_secoes where versao = v_versao and slug = p_slug;
  if v_s.id is null or not public.academy__inora_docs_cita(v_s.corpo, p_nome) then
    raise exception 'imagem_inexistente';
  end if;
  -- A imagem acompanha a leitura da seção: só para quem abriu a seção há pouco.
  if not public.academy__eh_admin() and not exists (
    select 1 from public.inora_docs_acessos a
     where a.user_id = v_uid and a.versao = v_versao and a.slug = v_s.slug and a.em > now() - interval '30 minutes'
  ) then
    raise exception 'imagem_inexistente';
  end if;
  select * into v_i from public.inora_docs_imagens where versao = v_versao and nome = p_nome;
  if v_i.id is null then
    raise exception 'imagem_inexistente';
  end if;
  return public.academy__inora_docs_imagem_json(v_i);
end $$;

-- 4. Prévia do admin -----------------------------------------------------------------------

create or replace function public.academy_adm_inora_docs_previa(p_versao text, p_slug text default null)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_v public.inora_docs_versoes%rowtype;
  v_ordem text[];
  v_slug text;
  v_pos integer;
  v_s public.inora_docs_secoes%rowtype;
  v_email text;
  v_nome text;
begin
  perform public.academy__exigir_admin();
  select * into v_v from public.inora_docs_versoes where versao = p_versao;
  if v_v.versao is null then
    raise exception 'versao_inexistente';
  end if;
  select array_agg(s.slug order by array_position(array['produto','instalacao','administrador','analista','api','notas'], s.guia), s.ordem)
    into v_ordem from public.inora_docs_secoes s where s.versao = v_v.versao;
  v_slug := coalesce(nullif(btrim(coalesce(p_slug, '')), ''), v_ordem[1]);
  if v_slug is not null then
    select * into v_s from public.inora_docs_secoes where versao = v_v.versao and slug = v_slug;
    if v_s.id is null then
      raise exception 'secao_inexistente';
    end if;
  end if;
  v_pos := array_position(v_ordem, v_slug);
  select lower(u.email) into v_email from auth.users u where u.id = auth.uid();
  select nullif(btrim(a.nome), '') into v_nome from public.alunos a where a.user_id = auth.uid();

  return json_build_object(
    'versao', v_v.versao,
    'titulo', v_v.titulo,
    'publicada', v_v.atual and v_v.publicada,
    'secoes', coalesce((
      select json_agg(json_build_object('guia', s.guia, 'slug', s.slug, 'titulo', s.titulo)
               order by array_position(array['produto','instalacao','administrador','analista','api','notas'], s.guia), s.ordem)
        from public.inora_docs_secoes s where s.versao = v_v.versao), '[]'::json),
    'secao', case when v_s.id is null then null else json_build_object(
      'versao', v_v.versao,
      'guia', v_s.guia,
      'slug', v_s.slug,
      'titulo', v_s.titulo,
      'corpo', v_s.corpo,
      'anterior', case when v_pos > 1 then v_ordem[v_pos - 1] end,
      'proxima', case when v_pos < cardinality(v_ordem) then v_ordem[v_pos + 1] end,
      'marca', json_build_object('nome', coalesce(v_nome, v_email), 'email', v_email, 'empresa', 'CyDef (prévia)', 'em', now())
    ) end
  );
end $$;

create or replace function public.academy_adm_inora_docs_imagem(p_versao text, p_nome text)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_i public.inora_docs_imagens%rowtype;
begin
  perform public.academy__exigir_admin();
  select * into v_i from public.inora_docs_imagens where versao = p_versao and nome = p_nome;
  if v_i.id is null then
    raise exception 'imagem_inexistente';
  end if;
  return public.academy__inora_docs_imagem_json(v_i);
end $$;

-- 5. Gestão das imagens ----------------------------------------------------------------------

create or replace function public.academy_adm_inora_docs_imagens(p_versao text)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  perform public.academy__exigir_admin();
  if not exists (select 1 from public.inora_docs_versoes where versao = p_versao) then
    raise exception 'versao_inexistente';
  end if;
  return coalesce((
    select json_agg(json_build_object(
        'nome', i.nome, 'mime', i.mime, 'largura', i.largura, 'altura', i.altura,
        'tamanho', octet_length(i.bytes), 'legenda', i.legenda, 'atualizado_em', i.atualizado_em,
        'secoes', coalesce((select json_agg(s.slug order by s.guia, s.ordem) from public.inora_docs_secoes s
                             where s.versao = i.versao and public.academy__inora_docs_cita(s.corpo, i.nome)), '[]'::json))
      order by i.nome)
      from public.inora_docs_imagens i where i.versao = p_versao), '[]'::json);
end $$;

create or replace function public.academy_adm_inora_docs_imagem_salvar(
  p_versao text, p_nome text, p_mime text, p_dados text, p_largura integer, p_altura integer, p_legenda text default ''
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nome text := lower(btrim(coalesce(p_nome, '')));
  v_bytes bytea;
  v_ok boolean;
  v_hash text;
begin
  perform public.academy__exigir_admin();
  if not exists (select 1 from public.inora_docs_versoes where versao = p_versao) then
    raise exception 'versao_inexistente';
  end if;
  if v_nome !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(v_nome) > 80 then
    raise exception 'imagem_nome_invalido';
  end if;
  if coalesce(p_largura, 0) not between 16 and 4096 or coalesce(p_altura, 0) not between 16 and 4096 then
    raise exception 'imagem_invalida';
  end if;
  begin
    v_bytes := decode(coalesce(p_dados, ''), 'base64');
  exception when others then
    raise exception 'imagem_invalida';
  end;
  if octet_length(v_bytes) > 1048576 then
    raise exception 'imagem_grande';
  end if;
  if octet_length(v_bytes) < 64 then
    raise exception 'imagem_invalida';
  end if;
  -- O tipo declarado tem de bater com os bytes iniciais do arquivo.
  v_ok := case p_mime
    when 'image/png' then substring(v_bytes from 1 for 8) = '\x89504e470d0a1a0a'::bytea
    when 'image/jpeg' then substring(v_bytes from 1 for 3) = '\xffd8ff'::bytea
    when 'image/webp' then substring(v_bytes from 1 for 4) = '\x52494646'::bytea and substring(v_bytes from 9 for 4) = '\x57454250'::bytea
    else false
  end;
  if not v_ok then
    raise exception 'imagem_invalida';
  end if;
  v_hash := encode(sha256(v_bytes), 'hex');
  insert into public.inora_docs_imagens (versao, nome, mime, largura, altura, bytes, sha256, legenda)
  values (p_versao, v_nome, p_mime, p_largura, p_altura, v_bytes, v_hash, left(btrim(coalesce(p_legenda, '')), 200))
  on conflict (versao, nome) do update
    set mime = excluded.mime, largura = excluded.largura, altura = excluded.altura, bytes = excluded.bytes,
        sha256 = excluded.sha256, legenda = excluded.legenda, atualizado_em = now();
  perform public.academy__auditar('inora_docs_imagem_salva', p_versao || '/' || v_nome,
    json_build_object('sha256', v_hash, 'bytes', octet_length(v_bytes))::jsonb);
  return public.academy_adm_inora_docs_imagens(p_versao);
end $$;

create or replace function public.academy_adm_inora_docs_imagem_remover(p_versao text, p_nome text)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.academy__exigir_admin();
  delete from public.inora_docs_imagens where versao = p_versao and nome = p_nome;
  if not found then
    raise exception 'imagem_inexistente';
  end if;
  perform public.academy__auditar('inora_docs_imagem_removida', p_versao || '/' || p_nome, '{}'::jsonb);
  return public.academy_adm_inora_docs_imagens(p_versao);
end $$;

-- 6. Privilégios ----------------------------------------------------------------------------

revoke all on function
  public.academy__inora_docs_cita(text, text),
  public.academy__inora_docs_imagem_json(public.inora_docs_imagens)
from public, anon, authenticated;
grant execute on function
  public.academy__inora_docs_cita(text, text),
  public.academy__inora_docs_imagem_json(public.inora_docs_imagens)
to service_role;

revoke all on function
  public.academy_inora_docs_imagem(text, text),
  public.academy_adm_inora_docs_previa(text, text),
  public.academy_adm_inora_docs_imagem(text, text),
  public.academy_adm_inora_docs_imagens(text),
  public.academy_adm_inora_docs_imagem_salvar(text, text, text, text, integer, integer, text),
  public.academy_adm_inora_docs_imagem_remover(text, text)
from public, anon;
grant execute on function
  public.academy_inora_docs_imagem(text, text),
  public.academy_adm_inora_docs_previa(text, text),
  public.academy_adm_inora_docs_imagem(text, text),
  public.academy_adm_inora_docs_imagens(text),
  public.academy_adm_inora_docs_imagem_salvar(text, text, text, text, integer, integer, text),
  public.academy_adm_inora_docs_imagem_remover(text, text)
to authenticated, service_role;

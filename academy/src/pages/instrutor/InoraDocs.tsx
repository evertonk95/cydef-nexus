import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { chamar, useAcao, useEu } from "@/lib/instrutor";
import { dia } from "@/lib/empresas";
import { nomeDeArquivo, useImagensAdm, usePainelDocsAdm, type ImagemAdm, type PainelDocsAdm } from "@/lib/inora-docs";
import { Botao } from "@/components/ui/Botao";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { Campo, ErroFormulario, Marcador, Selecao } from "@/components/instrutor/Campos";
import { FalhaCarregamento, NaoEncontrado } from "../Estados";

const quando = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(iso));

/**
 * Documentação do Inora (só admin, fase 29): quais contratos liberam, quem tem
 * liberação manual, quem está com a leitura pausada, versões e as últimas
 * leituras. O conteúdo é carregado direto no banco, com auditoria.
 */
export default function InoraDocsInstrutor() {
  const eu = useEu();
  const painel = usePainelDocsAdm();
  if (eu.papel !== "admin") return <NaoEncontrado />;

  return (
    <>
      <h1 className="m-0 mb-3 font-display text-[clamp(28px,3vw,40px)] leading-tight font-semibold tracking-tight">Documentação do Inora</h1>
      <p className="m-0 mb-10 max-w-2xl text-muted">
        Só clientes com contrato ativo leem, dentro da Academy, sem download, sem impressão e sem copiar. Cada leitura fica registrada.
      </p>
      {painel.isError ? (
        <FalhaCarregamento tentar={() => void painel.refetch()} />
      ) : !painel.data ? (
        <div aria-busy="true" aria-label="Carregando a documentação" className="flex flex-col gap-2">
          <Esqueleto className="h-40 w-full" />
          <Esqueleto className="h-40 w-full" />
        </div>
      ) : (
        <div className="flex max-w-4xl flex-col gap-8">
          <Versoes dados={painel.data} />
          <Imagens dados={painel.data} />
          <Contratos dados={painel.data} />
          <Liberacoes dados={painel.data} />
          <Bloqueios dados={painel.data} />
          <Acessos dados={painel.data} />
        </div>
      )}
    </>
  );
}

function Secao({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="painel-card p-6">
      <h2 id={id} className="m-0 mb-4 font-display text-[20px] font-semibold tracking-tight">{titulo}</h2>
      {children}
    </section>
  );
}

function Versoes({ dados }: { dados: PainelDocsAdm }) {
  const publicar = useAcao((sb, a: { versao: string; publicar: boolean }) =>
    chamar<PainelDocsAdm>(sb, "academy_adm_inora_docs_publicar", { p_versao: a.versao, p_publicar: a.publicar }));
  return (
    <Secao id="h-versoes" titulo="Versões">
      <ErroFormulario erro={publicar.error} />
      {dados.versoes.length === 0 ? (
        <p className="m-0 text-muted">Nenhuma versão carregada ainda.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {dados.versoes.map((v) => (
            <li key={v.versao} className="flex flex-wrap items-center gap-3">
              <span className="font-semibold">{v.titulo}</span>
              <span className="text-sm text-muted">{v.secoes} seções{v.atual && v.publicada ? ", publicada para os clientes" : ", não publicada"}</span>
              <Link
                to={`/inora/docs?previa=${encodeURIComponent(v.versao)}`}
                className="ml-auto text-sm font-medium text-orange-hi hover:underline"
              >
                Pré-visualizar
              </Link>
              <Botao
                variante="contorno"
                className="h-9 px-3 text-sm"
                disabled={publicar.isPending}
                onClick={() => publicar.mutate({ versao: v.versao, publicar: !(v.atual && v.publicada) })}
              >
                {v.atual && v.publicada ? "Tirar do ar" : "Publicar"}
              </Botao>
            </li>
          ))}
        </ul>
      )}
    </Secao>
  );
}

const LIMITE_IMAGEM = 1024 * 1024;
const TIPOS_IMAGEM = ["image/png", "image/jpeg", "image/webp"];

const tamanhoKb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

async function lerArquivo(arquivo: File): Promise<{ dados: string; largura: number; altura: number }> {
  const bmp = await createImageBitmap(arquivo);
  const { width: largura, height: altura } = bmp;
  bmp.close();
  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { dados: btoa(bin), largura, altura };
}

class ErroArquivo extends Error {}

/**
 * Imagens da documentação (fase 29b). Ficam no banco, por versão; a seção cita
 * com ![Legenda](img:nome). Salvar com um nome que já existe substitui.
 */
function Imagens({ dados }: { dados: PainelDocsAdm }) {
  const [versao, setVersao] = useState(dados.versoes[0]?.versao ?? "");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [nome, setNome] = useState("");
  const [legenda, setLegenda] = useState("");
  const [erroLocal, setErroLocal] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const imagens = useImagensAdm(versao || null);

  const salvar = useAcao(
    async (sb, a: { versao: string; arquivo: File; nome: string; legenda: string }) => {
      const lido = await lerArquivo(a.arquivo).catch(() => {
        throw new ErroArquivo("Não foi possível ler esse arquivo como imagem.");
      });
      return chamar<ImagemAdm[]>(sb, "academy_adm_inora_docs_imagem_salvar", {
        p_versao: a.versao,
        p_nome: a.nome,
        p_mime: a.arquivo.type,
        p_dados: lido.dados,
        p_largura: lido.largura,
        p_altura: lido.altura,
        p_legenda: a.legenda,
      });
    },
    () => {
      setArquivo(null);
      setNome("");
      setLegenda("");
    },
  );
  const remover = useAcao(
    (sb, a: { versao: string; nome: string }) =>
      chamar<ImagemAdm[]>(sb, "academy_adm_inora_docs_imagem_remover", { p_versao: a.versao, p_nome: a.nome }),
    () => setConfirmar(null),
  );

  const escolher = (ev: ChangeEvent<HTMLInputElement>) => {
    const f = ev.currentTarget.files?.[0] ?? null;
    setErroLocal(null);
    if (f && !TIPOS_IMAGEM.includes(f.type)) {
      setErroLocal("Use uma imagem PNG, JPEG ou WebP.");
      setArquivo(null);
      return;
    }
    if (f && f.size > LIMITE_IMAGEM) {
      setErroLocal("A imagem passa de 1 MB. Reduza ou converta para WebP.");
      setArquivo(null);
      return;
    }
    setArquivo(f);
    if (f && !nome) setNome(nomeDeArquivo(f.name));
  };

  const enviar = (ev: FormEvent) => {
    ev.preventDefault();
    if (!arquivo) {
      setErroLocal("Escolha a imagem.");
      return;
    }
    salvar.mutate({ versao, arquivo, nome, legenda });
  };

  if (dados.versoes.length === 0) {
    return (
      <Secao id="h-imagens" titulo="Imagens">
        <p className="m-0 text-muted">Carregue uma versão antes de enviar imagens.</p>
      </Secao>
    );
  }

  const erroSalvar = salvar.error instanceof ErroArquivo ? null : salvar.error;
  return (
    <Secao id="h-imagens" titulo="Imagens">
      <p className="m-0 mb-4 text-sm text-muted">
        PNG, JPEG ou WebP até 1 MB. Na seção, a imagem entra numa linha própria: <code className="font-mono text-ink">![Legenda](img:nome)</code>. Enviar um nome que já existe substitui a imagem.
      </p>
      {dados.versoes.length > 1 && (
        <div className="mb-4 max-w-xs">
          <Selecao rotulo="Versão" value={versao} onChange={(e) => setVersao(e.currentTarget.value)}>
            {dados.versoes.map((v) => (
              <option key={v.versao} value={v.versao}>{v.titulo}</option>
            ))}
          </Selecao>
        </div>
      )}
      <form onSubmit={enviar} className="mb-5 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-[2_1_240px]">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Arquivo
            <input
              type="file"
              accept={TIPOS_IMAGEM.join(",")}
              onChange={escolher}
              className="text-sm text-muted file:mr-3 file:rounded-lg file:border file:border-line-hi file:bg-panel-2 file:px-3 file:py-2 file:text-ink"
            />
          </label>
        </div>
        <div className="min-w-0 flex-[1_1_180px]"><Campo rotulo="Nome" required limite={80} value={nome} onChange={(e) => setNome(e.currentTarget.value)} /></div>
        <div className="min-w-0 flex-[2_1_220px]"><Campo rotulo="Legenda" limite={200} value={legenda} onChange={(e) => setLegenda(e.currentTarget.value)} /></div>
        <Botao type="submit" className="h-11 px-4" disabled={salvar.isPending}>Enviar imagem</Botao>
      </form>
      {(erroLocal || salvar.error instanceof ErroArquivo) && (
        <p role="alert" className="m-0 mb-4 text-sm text-warn">{erroLocal ?? (salvar.error as Error).message}</p>
      )}
      <ErroFormulario erro={erroSalvar ?? remover.error} />
      {imagens.isError ? (
        <FalhaCarregamento tentar={() => void imagens.refetch()} />
      ) : !imagens.data ? (
        <Esqueleto className="h-20 w-full" />
      ) : imagens.data.length === 0 ? (
        <p className="m-0 text-muted">Nenhuma imagem nessa versão ainda.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-label="Imagens da versão">
          {imagens.data.map((img) => (
            <li key={img.nome} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line pb-2 text-sm last:border-b-0">
              <span className="font-mono font-medium">{img.nome}</span>
              <span className="text-muted">
                {img.largura}×{img.altura}, {tamanhoKb(img.tamanho)}
                {img.secoes.length > 0 ? `, em ${img.secoes.join(", ")}` : ", ainda sem seção"}
              </span>
              {img.legenda && <span className="basis-full text-muted">{img.legenda}</span>}
              {confirmar === img.nome ? (
                <span className="ml-auto flex items-center gap-2">
                  <span className="text-warn">Remover de vez?</span>
                  <Botao className="h-8 px-3 text-sm" disabled={remover.isPending} onClick={() => remover.mutate({ versao, nome: img.nome })}>
                    Confirmar
                  </Botao>
                  <Botao variante="contorno" className="h-8 px-3 text-sm" onClick={() => setConfirmar(null)}>Cancelar</Botao>
                </span>
              ) : (
                <Botao variante="contorno" className="ml-auto h-8 px-3 text-sm" onClick={() => setConfirmar(img.nome)}>
                  Remover
                </Botao>
              )}
            </li>
          ))}
        </ul>
      )}
    </Secao>
  );
}

function Contratos({ dados }: { dados: PainelDocsAdm }) {
  const marcar = useAcao((sb, a: { id: string; libera: boolean }) =>
    chamar<PainelDocsAdm>(sb, "academy_adm_inora_docs_empresa", { p_empresa: a.id, p_libera: a.libera }));
  return (
    <Secao id="h-contratos" titulo="Contratos que liberam a documentação">
      <ErroFormulario erro={marcar.error} />
      {dados.empresas.length === 0 ? (
        <p className="m-0 text-muted">Nenhuma empresa cadastrada. Cadastre em Empresas.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {dados.empresas.map((e) => (
            <li key={e.id}>
              <Marcador
                rotulo={e.nome}
                ajuda={`${e.membros} ${e.membros === 1 ? "membro ativo" : "membros ativos"}, contrato até ${dia(e.fim)}${e.vigente ? "" : " (fora do período)"}`}
                checked={e.libera}
                disabled={marcar.isPending}
                onChange={(ev) => marcar.mutate({ id: e.id, libera: ev.currentTarget.checked })}
              />
            </li>
          ))}
        </ul>
      )}
    </Secao>
  );
}

function Liberacoes({ dados }: { dados: PainelDocsAdm }) {
  const [email, setEmail] = useState("");
  const [fim, setFim] = useState("");
  const [motivo, setMotivo] = useState("");
  const liberar = useAcao(
    (sb, a: { email: string; fim: string | null; motivo?: string }) =>
      chamar<PainelDocsAdm>(sb, "academy_adm_inora_docs_liberar", { p_email: a.email, p_fim: a.fim, p_motivo: a.motivo ?? "" }),
    () => {
      setEmail("");
      setFim("");
      setMotivo("");
    },
  );
  const enviar = (ev: FormEvent) => {
    ev.preventDefault();
    liberar.mutate({ email, fim, motivo });
  };
  return (
    <Secao id="h-liberacoes" titulo="Liberação manual">
      <p className="m-0 mb-4 text-sm text-muted">Para parceiro ou avaliação, por e-mail e com data de fim.</p>
      <form onSubmit={enviar} className="mb-5 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-[2_1_240px]"><Campo rotulo="E-mail" type="email" required value={email} onChange={(e) => setEmail(e.currentTarget.value)} /></div>
        <div className="min-w-0 flex-[1_1_160px]"><Campo rotulo="Até" type="date" required value={fim} onChange={(e) => setFim(e.currentTarget.value)} /></div>
        <div className="min-w-0 flex-[2_1_200px]"><Campo rotulo="Motivo" limite={200} value={motivo} onChange={(e) => setMotivo(e.currentTarget.value)} /></div>
        <Botao type="submit" className="h-11 px-4" disabled={liberar.isPending}>Liberar</Botao>
      </form>
      <ErroFormulario erro={liberar.error} />
      {dados.liberacoes.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {dados.liberacoes.map((l) => (
            <li key={l.email} className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium">{l.email}</span>
              <span className="text-muted">até {dia(l.fim)}{l.motivo ? `, ${l.motivo}` : ""}</span>
              <Botao variante="contorno" className="ml-auto h-8 px-3 text-sm" disabled={liberar.isPending} onClick={() => liberar.mutate({ email: l.email, fim: null })}>
                Revogar
              </Botao>
            </li>
          ))}
        </ul>
      )}
    </Secao>
  );
}

function Bloqueios({ dados }: { dados: PainelDocsAdm }) {
  const desbloquear = useAcao((sb, id: string) => chamar<PainelDocsAdm>(sb, "academy_adm_inora_docs_desbloquear", { p_user: id }));
  return (
    <Secao id="h-bloqueios" titulo="Leitura pausada">
      <ErroFormulario erro={desbloquear.error} />
      {dados.bloqueios.length === 0 ? (
        <p className="m-0 text-muted">Ninguém com a leitura pausada agora.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {dados.bloqueios.map((b) => (
            <li key={b.user_id} className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium">{b.email}</span>
              <span className="text-muted">até {quando(b.ate)}</span>
              <Botao variante="contorno" className="ml-auto h-8 px-3 text-sm" disabled={desbloquear.isPending} onClick={() => desbloquear.mutate(b.user_id)}>
                Liberar agora
              </Botao>
            </li>
          ))}
        </ul>
      )}
    </Secao>
  );
}

function Acessos({ dados }: { dados: PainelDocsAdm }) {
  return (
    <Secao id="h-acessos" titulo="Últimas leituras">
      {dados.acessos.length === 0 ? (
        <p className="m-0 text-muted">Nenhuma leitura ainda.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm" aria-label="Últimas leituras da documentação">
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2 pr-4 font-medium">Quando</th>
                <th scope="col" className="py-2 pr-4 font-medium">Quem</th>
                <th scope="col" className="py-2 font-medium">Seção</th>
              </tr>
            </thead>
            <tbody>
              {dados.acessos.map((a, i) => (
                <tr key={i} className="border-b border-line last:border-b-0">
                  <td className="py-2 pr-4 whitespace-nowrap">{quando(a.em)}</td>
                  <td className="py-2 pr-4">{a.email}</td>
                  <td className="py-2">{a.versao} / {a.slug}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Secao>
  );
}

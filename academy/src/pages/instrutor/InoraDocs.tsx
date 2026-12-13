import { useState, type FormEvent, type ReactNode } from "react";
import { chamar, useAcao, useEu } from "@/lib/instrutor";
import { dia } from "@/lib/empresas";
import { usePainelDocsAdm, type PainelDocsAdm } from "@/lib/inora-docs";
import { Botao } from "@/components/ui/Botao";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { Campo, ErroFormulario, Marcador } from "@/components/instrutor/Campos";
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
              <Botao
                variante="contorno"
                className="ml-auto h-9 px-3 text-sm"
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

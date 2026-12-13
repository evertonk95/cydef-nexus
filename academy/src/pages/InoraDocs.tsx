import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight, FileLock2, ShieldAlert } from "lucide-react";
import { chamar, useAcao } from "@/lib/instrutor";
import {
  estaBloqueada,
  GUIAS,
  useEstadoDocs,
  useIndiceDocs,
  useSecaoDocs,
  type EstadoDocs,
  type GuiaDocs,
  type ItemIndice,
} from "@/lib/inora-docs";
import { Botao } from "@/components/ui/Botao";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { ErroFormulario } from "@/components/instrutor/Campos";
import { ConteudoProtegido } from "@/components/docs/ConteudoProtegido";
import { TextoDoc } from "@/components/docs/TextoDoc";
import { FalhaCarregamento, NaoEncontrado } from "./Estados";

const hora = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso));

/**
 * Documentação do CyDef Inora (fase 29). Só para quem tem contrato ativo; quem
 * não tem vê a mesma página de "não encontrada" de qualquer endereço inexistente.
 */
export default function InoraDocs() {
  const estado = useEstadoDocs();
  if (estado.isError) return <FalhaCarregamento tentar={() => void estado.refetch()} />;
  if (!estado.data) return <Carregando />;
  const e = estado.data;
  if (!e.acesso) return <NaoEncontrado />;
  if (!e.termo_aceito) return <Termo estado={e} />;
  if (e.bloqueado_ate) return <Bloqueio ate={e.bloqueado_ate} />;
  if (!e.versao) {
    return (
      <Moldura titulo="Documentação do CyDef Inora">
        <p className="m-0 text-muted">A documentação ainda não foi publicada. Volte em breve.</p>
      </Moldura>
    );
  }
  return <Leitor titulo={e.versao.titulo} />;
}

function Carregando() {
  return (
    <div aria-busy="true" aria-label="Carregando a documentação" className="flex flex-col gap-4">
      <Esqueleto className="h-9 w-72" />
      <Esqueleto className="h-96 w-full max-w-4xl" />
    </div>
  );
}

function Moldura({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <h1 className="m-0 mb-6 font-display text-[clamp(28px,3vw,40px)] leading-tight font-semibold tracking-tight">{titulo}</h1>
      <div className="painel-card max-w-3xl p-6 sm:p-8">{children}</div>
    </>
  );
}

function Termo({ estado }: { estado: EstadoDocs }) {
  // useAcao invalida as consultas: o estado volta com o termo aceito.
  const aceitar = useAcao((sb, versao: string) => chamar<EstadoDocs>(sb, "academy_inora_docs_aceitar_termo", { p_versao: versao }));
  return (
    <Moldura titulo="Documentação do CyDef Inora">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line-hi bg-bg">
          <FileLock2 className="size-5 text-orange-hi" aria-hidden="true" />
        </span>
        <h2 className="m-0 font-display text-[22px] font-semibold tracking-tight">Termo de confidencialidade</h2>
      </div>
      <p className="m-0 mb-2 text-muted">Acesso liberado pelo contrato da {estado.empresa}.</p>
      <p className="m-0 mb-6 leading-relaxed whitespace-pre-line">{estado.termo?.texto}</p>
      <ErroFormulario erro={aceitar.error} />
      <Botao className="px-6 py-3" disabled={aceitar.isPending} onClick={() => estado.termo && aceitar.mutate(estado.termo.versao)}>
        Li e aceito
      </Botao>
    </Moldura>
  );
}

function Bloqueio({ ate }: { ate: string }) {
  return (
    <section role="alert" className="painel-card mx-auto mt-10 max-w-xl p-8 text-center">
      <ShieldAlert className="mx-auto mb-4 size-10 text-warn" aria-hidden="true" />
      <h1 className="m-0 mb-3 font-display text-2xl font-semibold">Leitura pausada</h1>
      <p className="m-0 leading-relaxed text-muted">
        Muitas seções foram abertas em pouco tempo, e a leitura foi pausada por segurança até {hora(ate)}. Se foi um engano, fale com a CyDef.
      </p>
    </section>
  );
}

function agrupar(secoes: ItemIndice[]): [GuiaDocs, ItemIndice[]][] {
  const grupos = new Map<GuiaDocs, ItemIndice[]>();
  for (const s of secoes) grupos.set(s.guia, [...(grupos.get(s.guia) ?? []), s]);
  return [...grupos.entries()];
}

function Leitor({ titulo }: { titulo: string }) {
  const { slug: slugRota } = useParams();
  const indice = useIndiceDocs(true);
  const slug = slugRota ?? indice.data?.secoes[0]?.slug;
  const secao = useSecaoDocs(slug, !!indice.data);

  if (indice.isError) return <FalhaCarregamento tentar={() => void indice.refetch()} />;
  if (!indice.data) return <Carregando />;
  if (secao.data && estaBloqueada(secao.data)) return <Bloqueio ate={secao.data.bloqueado_ate} />;
  if (secao.isError) return <NaoEncontrado />;

  return (
    <>
      <h1 className="m-0 mb-8 font-display text-[clamp(28px,3vw,40px)] leading-tight font-semibold tracking-tight">{titulo}</h1>
      <div className="flex flex-wrap items-start gap-8">
        <nav aria-label="Índice da documentação" className="flex min-w-0 flex-[1_1_240px] flex-col gap-6 lg:max-w-[280px]">
          {agrupar(indice.data.secoes).map(([guia, itens]) => (
            <div key={guia} className="flex flex-col gap-1">
              <p className="rotulo m-0 mb-1 font-semibold">{GUIAS[guia]}</p>
              <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                {itens.map((s) => (
                  <li key={s.slug}>
                    <Link
                      to={`/inora/docs/${s.slug}`}
                      aria-current={s.slug === slug ? "page" : undefined}
                      className={`block rounded-lg px-3 py-2 text-[14.5px] leading-snug transition-colors ${
                        s.slug === slug ? "bg-orange/10 text-ink" : "text-muted hover:bg-panel-2 hover:text-ink"
                      }`}
                    >
                      {s.titulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <article className="painel-card min-w-0 flex-[999_1_560px] p-6 sm:p-10" aria-busy={!secao.data || undefined}>
          {!secao.data ? (
            <div className="flex flex-col gap-4">
              <Esqueleto className="h-8 w-80" />
              <Esqueleto className="h-64 w-full" />
            </div>
          ) : estaBloqueada(secao.data) ? null : (
            <ConteudoProtegido marca={secao.data.marca}>
              <p className="rotulo m-0 mb-2">{GUIAS[secao.data.guia]}</p>
              <h2 className="m-0 mb-6 font-display text-[clamp(24px,2.4vw,32px)] leading-tight font-semibold tracking-tight">{secao.data.titulo}</h2>
              <TextoDoc corpo={secao.data.corpo} />
              <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-line pt-6">
                {secao.data.anterior ? (
                  <Link to={`/inora/docs/${secao.data.anterior}`} className="inline-flex items-center gap-2 text-muted hover:text-ink">
                    <ArrowLeft className="size-4" aria-hidden="true" /> Seção anterior
                  </Link>
                ) : <span />}
                {secao.data.proxima && (
                  <Link to={`/inora/docs/${secao.data.proxima}`} className="inline-flex items-center gap-2 font-medium text-orange-hi hover:underline">
                    Próxima seção <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </ConteudoProtegido>
          )}
        </article>
      </div>
    </>
  );
}

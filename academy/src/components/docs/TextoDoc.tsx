import { Fragment, type ReactNode } from "react";
import { blocosMarkdown, type Trecho } from "@/lib/inora-docs";

function Trechos({ trechos }: { trechos: Trecho[] }) {
  return (
    <>
      {trechos.map((t, i) =>
        t.tipo === "negrito" ? (
          <strong key={i} className="font-semibold text-ink">{t.valor}</strong>
        ) : t.tipo === "codigo" ? (
          <code key={i} className="rounded bg-panel-2 px-1.5 py-0.5 font-mono text-[0.9em] text-orange-hi">{t.valor}</code>
        ) : (
          <Fragment key={i}>{t.valor}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Corpo de uma seção da documentação. Só texto: nada de HTML vindo do banco.
 * Imagens (![legenda](img:nome)) são desenhadas por quem chama, que sabe de
 * onde buscar os bytes; sem essa função, aparece só a legenda.
 */
export function TextoDoc({ corpo, imagem }: { corpo: string; imagem?: (nome: string, legenda: string) => ReactNode }) {
  return (
    <div className="flex max-w-[78ch] flex-col gap-5 leading-relaxed text-[#d4d4d4]">
      {blocosMarkdown(corpo).map((b, i) => {
        switch (b.tipo) {
          case "titulo": {
            const Tag = (`h${b.nivel}` as "h2" | "h3" | "h4");
            const tamanho = b.nivel === 2 ? "text-[24px] mt-4" : b.nivel === 3 ? "text-[19px] mt-2" : "text-[16px]";
            return (
              <Tag key={i} className={`m-0 font-display font-semibold tracking-tight text-ink ${tamanho}`}>
                <Trechos trechos={b.trechos} />
              </Tag>
            );
          }
          case "imagem":
            return imagem ? (
              <Fragment key={i}>{imagem(b.nome, b.legenda)}</Fragment>
            ) : (
              <p key={i} className="m-0 text-sm text-muted">{b.legenda || "Imagem da documentação"}</p>
            );
          case "paragrafo":
            return <p key={i} className="m-0"><Trechos trechos={b.trechos} /></p>;
          case "aviso":
            return (
              <p key={i} className="m-0 rounded-xl border border-line-hi bg-panel-2 px-5 py-4 text-ink">
                <Trechos trechos={b.trechos} />
              </p>
            );
          case "codigo":
            return (
              <pre key={i} className="m-0 overflow-x-auto rounded-xl border border-line bg-bg px-5 py-4 font-mono text-[13.5px] leading-relaxed text-ink">
                {b.valor}
              </pre>
            );
          case "lista": {
            const Lista = b.ordenada ? "ol" : "ul";
            return (
              <Lista key={i} className={`m-0 flex flex-col gap-2 pl-6 ${b.ordenada ? "list-decimal" : "list-disc"} marker:text-muted`}>
                {b.itens.map((item, j) => (
                  <li key={j}><Trechos trechos={item} /></li>
                ))}
              </Lista>
            );
          }
          case "tabela":
            return (
              <div key={i} className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full border-collapse text-left text-[14.5px]">
                  {b.cabecalho.length > 0 && (
                    <thead className="bg-panel-2">
                      <tr>
                        {b.cabecalho.map((c, j) => (
                          <th key={j} scope="col" className="border-b border-line px-4 py-3 font-semibold text-ink"><Trechos trechos={c} /></th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {b.linhas.map((l, j) => (
                      <tr key={j} className="border-b border-line last:border-b-0">
                        {l.map((c, k) => (
                          <td key={k} className="px-4 py-3 align-top"><Trechos trechos={c} /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}

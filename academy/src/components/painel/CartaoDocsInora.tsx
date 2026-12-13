import { Link } from "react-router";
import { BookLock } from "lucide-react";
import { useEstadoDocs } from "@/lib/inora-docs";

/** Atalho para a documentação do Inora, só para quem tem acesso pelo contrato. */
export function CartaoDocsInora() {
  const estado = useEstadoDocs();
  if (!estado.data?.acesso) return null;
  return (
    <section aria-labelledby="h-docs-inora" className="painel-card flex flex-col gap-3 p-7">
      <p className="m-0 flex items-center gap-2 text-sm text-muted">
        <BookLock className="size-4 flex-none" aria-hidden="true" /> Liberado pelo contrato da {estado.data.empresa}
      </p>
      <h2 id="h-docs-inora" className="m-0 font-display text-[22px] leading-tight font-semibold tracking-tight">
        Documentação do CyDef Inora
      </h2>
      <p className="m-0 max-w-[70ch] leading-relaxed text-muted">
        Guias de instalação, administração e operação, com as notas de cada versão. A leitura é só aqui na Academy.
      </p>
      <Link
        to="/inora/docs"
        className="mt-1 inline-flex w-fit items-center rounded-[10px] bg-orange px-5 py-3 font-semibold text-orange-ink transition-colors duration-150 hover:bg-orange-hi"
      >
        Abrir a documentação
      </Link>
    </section>
  );
}

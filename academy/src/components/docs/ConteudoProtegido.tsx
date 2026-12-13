import { useEffect, useState, type ReactNode, type SyntheticEvent } from "react";
import { textoMarca, type MarcaDagua } from "@/lib/inora-docs";

const TECLAS_BLOQUEADAS = new Set(["p", "s", "c", "x", "a", "u"]);

function impedir(e: SyntheticEvent) {
  e.preventDefault();
}

/**
 * Proteção da documentação do Inora (decisão do Everton, 13/12/2026): o
 * conteúdo só existe dentro da plataforma.
 *   * Sem copiar, recortar, selecionar, arrastar nem menu de contexto.
 *   * Ctrl/Cmd + P, S, C, X, A e U bloqueados enquanto a tela está aberta.
 *   * Impressão sai em branco (CSS em styles.css, classe docs-protegido no body).
 *   * Quando a janela perde o foco (ferramenta de recorte, troca de app), o
 *     texto fica desfocado até a pessoa voltar.
 *   * Marca d'água com nome, e-mail, empresa e horário sobre todo o texto.
 * Nada disso impede a foto da tela com outro aparelho; a marca d'água e o termo
 * de confidencialidade tratam esse caso.
 */
export function ConteudoProtegido({ marca, children }: { marca: MarcaDagua; children: ReactNode }) {
  const [oculto, setOculto] = useState(false);

  useEffect(() => {
    document.body.classList.add("docs-protegido");
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && TECLAS_BLOQUEADAS.has(e.key.toLowerCase())) e.preventDefault();
    };
    const esconder = () => setOculto(true);
    const mostrar = () => setOculto(false);
    const visibilidade = () => setOculto(document.visibilityState !== "visible");
    window.addEventListener("keydown", tecla, true);
    window.addEventListener("blur", esconder);
    window.addEventListener("focus", mostrar);
    window.addEventListener("beforeprint", esconder);
    window.addEventListener("afterprint", mostrar);
    document.addEventListener("visibilitychange", visibilidade);
    return () => {
      document.body.classList.remove("docs-protegido");
      window.removeEventListener("keydown", tecla, true);
      window.removeEventListener("blur", esconder);
      window.removeEventListener("focus", mostrar);
      window.removeEventListener("beforeprint", esconder);
      window.removeEventListener("afterprint", mostrar);
      document.removeEventListener("visibilitychange", visibilidade);
    };
  }, []);

  const texto = textoMarca(marca);

  return (
    <div
      data-protegido
      className="relative select-none"
      style={{ WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
      onCopy={impedir}
      onCut={impedir}
      onContextMenu={impedir}
      onDragStart={impedir}
    >
      <div
        className="transition-[filter] duration-150"
        style={oculto ? { filter: "blur(14px)" } : undefined}
        aria-hidden={oculto || undefined}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ zIndex: 1 }}
      >
        <div className="absolute -inset-[40%] flex flex-wrap content-start gap-x-24 gap-y-20" style={{ transform: "rotate(-24deg)" }}>
          {Array.from({ length: 60 }, (_, i) => (
            <span key={i} className="font-mono text-[13px] whitespace-nowrap text-ink opacity-[0.07]">
              {texto}
            </span>
          ))}
        </div>
      </div>
      {oculto && (
        <p role="status" className="absolute inset-x-0 top-24 z-[2] m-0 text-center font-semibold text-ink">
          Volte para esta janela para continuar lendo.
        </p>
      )}
    </div>
  );
}

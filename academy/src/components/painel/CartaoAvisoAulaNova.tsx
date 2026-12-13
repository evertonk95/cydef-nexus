import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellRing } from "lucide-react";
import { usePortal } from "@/lib/portal";
import { chaveConviteDispensado, definirAvisoAulaNova, meusAvisos, type ErroConta, type MeusAvisos } from "@/lib/conta";
import { Botao } from "@/components/ui/Botao";
import { ErroFormulario } from "@/components/instrutor/Campos";

function lerDispensado(chave: string): boolean {
  try {
    return window.localStorage.getItem(chave) === "1";
  } catch {
    return false;
  }
}

function gravarDispensado(chave: string) {
  try {
    window.localStorage.setItem(chave, "1");
  } catch {
    // Sem armazenamento (modo privado restrito): o convite só some nesta visita.
  }
}

/**
 * Convite para ligar o aviso de aula nova. O aviso continua opt-in (começa
 * desligado, como diz o Aviso de Privacidade): o painel só pergunta, uma vez,
 * a quem ainda não ligou. "Agora não" esconde o convite nesta conta e neste
 * navegador; a escolha continua em Minha conta.
 */
export function CartaoAvisoAulaNova() {
  const { sb, sessao } = usePortal();
  const qc = useQueryClient();
  const usuario = sessao?.user.id ?? "";
  const chave = ["meus-avisos", sessao?.user.id];
  const chaveLocal = chaveConviteDispensado(usuario);
  const [dispensado, setDispensado] = useState(() => (usuario ? lerDispensado(chaveLocal) : true));
  const [ligadoAgora, setLigadoAgora] = useState(false);

  const atual = useQuery({ queryKey: chave, queryFn: () => meusAvisos(sb), enabled: Boolean(sessao), retry: false });
  const ligar = useMutation<MeusAvisos, ErroConta>({
    mutationFn: () => definirAvisoAulaNova(sb, true),
    onSuccess: (dados) => {
      qc.setQueryData(chave, dados);
      setLigadoAgora(true);
    },
  });

  if (ligadoAgora) {
    return (
      <section aria-labelledby="h-convite-aviso" className="painel-card flex flex-col gap-2 p-7" role="status">
        <h2 id="h-convite-aviso" className="m-0 font-display text-[20px] leading-tight font-semibold tracking-tight">
          Aviso de aula nova ligado
        </h2>
        <p className="m-0 leading-relaxed text-muted">
          Quando sair aula nova nos seus cursos, você recebe um e-mail por curso, no máximo uma vez por dia. Para desligar, vá em{" "}
          <Link to="/conta" className="text-ink underline underline-offset-4">Minha conta</Link>.
        </p>
      </section>
    );
  }

  if (dispensado || !atual.data || atual.data.aula_nova !== false) return null;

  const agoraNao = () => {
    gravarDispensado(chaveLocal);
    setDispensado(true);
  };

  return (
    <section aria-labelledby="h-convite-aviso" className="painel-card flex flex-col gap-3 p-7">
      <p className="m-0 flex items-center gap-2 text-sm text-muted">
        <BellRing className="size-4 flex-none" aria-hidden="true" /> Avisos por e-mail
      </p>
      <h2 id="h-convite-aviso" className="m-0 font-display text-[22px] leading-tight font-semibold tracking-tight">
        Quer saber quando sair aula nova?
      </h2>
      <p className="m-0 max-w-[70ch] leading-relaxed text-muted">
        Ligue o aviso e receba um e-mail por curso, no máximo uma vez por dia, quando sair aula nova nos cursos em que você está matriculado. Você desliga quando quiser em Minha conta.
      </p>
      <div className="mt-1 flex flex-wrap gap-3">
        <Botao className="h-11 px-5" disabled={ligar.isPending} onClick={() => ligar.mutate()}>
          Ligar aviso
        </Botao>
        <Botao variante="contorno" className="h-11 px-5" disabled={ligar.isPending} onClick={agoraNao}>
          Agora não
        </Botao>
      </div>
      <ErroFormulario erro={ligar.error} />
    </section>
  );
}

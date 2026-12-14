import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { bytesDeBase64, textoMarca, useImagemDoc, type FonteImagem, type MarcaDagua } from "@/lib/inora-docs";
import { Esqueleto } from "@/components/ui/Esqueleto";

/**
 * Imagem da documentação do Inora (fase 29b). Os bytes chegam pela função do
 * banco, uma imagem por vez, e são desenhados num canvas com a marca d'água
 * gravada nos próprios pixels (nome, e-mail, empresa e horário). Não existe
 * endereço de imagem para abrir em outra aba nem arquivo para salvar; o canvas
 * fica dentro do ConteudoProtegido, sem menu de contexto e sem arrastar.
 */
export function ImagemProtegida({ fonte, nome, legenda, marca }: { fonte: FonteImagem; nome: string; legenda: string; marca: MarcaDagua }) {
  const imagem = useImagemDoc(fonte, nome);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [desenhada, setDesenhada] = useState(false);
  const texto = textoMarca(marca);

  useEffect(() => {
    const dados = imagem.data;
    const c = canvas.current;
    // Sem createImageBitmap (navegador antigo, ambiente de teste) o quadro fica vazio.
    if (!dados || !c || typeof createImageBitmap !== "function") return;
    let cancelado = false;
    const blob = new Blob([bytesDeBase64(dados.dados) as BlobPart], { type: dados.mime });
    void createImageBitmap(blob)
      .then((bmp) => {
        if (cancelado) return bmp.close();
        const ctx = c.getContext("2d");
        if (!ctx) return bmp.close();
        c.width = dados.largura;
        c.height = dados.altura;
        ctx.drawImage(bmp, 0, 0, dados.largura, dados.altura);
        bmp.close();
        gravarMarca(ctx, dados.largura, dados.altura, texto);
        setDesenhada(true);
      })
      .catch(() => setDesenhada(false));
    return () => {
      cancelado = true;
    };
  }, [imagem.data, texto]);

  const descricao = legenda || imagem.data?.legenda || "Imagem da documentação";

  if (imagem.isError) {
    return (
      <figure className="m-0 flex items-center gap-3 rounded-xl border border-line bg-panel-2 px-5 py-4 text-muted">
        <ImageOff className="size-5 shrink-0" aria-hidden="true" />
        <figcaption>Não foi possível carregar a imagem: {descricao}.</figcaption>
      </figure>
    );
  }

  return (
    <figure className="m-0 flex flex-col gap-2">
      <div
        className="overflow-hidden rounded-xl border border-line bg-bg"
        style={imagem.data ? { aspectRatio: `${imagem.data.largura} / ${imagem.data.altura}` } : undefined}
      >
        {!imagem.data && <Esqueleto className="h-64 w-full" />}
        <canvas
          ref={canvas}
          role="img"
          aria-label={descricao}
          aria-busy={!desenhada || undefined}
          draggable={false}
          className={imagem.data ? "block h-auto w-full" : "hidden"}
        />
      </div>
      {legenda && <figcaption className="text-sm text-muted">{legenda}</figcaption>}
    </figure>
  );
}

/** Marca d'água gravada nos pixels: o texto em diagonal, repetido, bem discreto. */
function gravarMarca(ctx: CanvasRenderingContext2D, largura: number, altura: number, texto: string) {
  const fonte = Math.max(12, Math.round(largura / 70));
  ctx.save();
  ctx.font = `${fonte}px ui-monospace, monospace`;
  ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
  ctx.strokeStyle = "rgba(0, 0, 0, 0.10)";
  ctx.lineWidth = 1;
  ctx.translate(largura / 2, altura / 2);
  ctx.rotate((-24 * Math.PI) / 180);
  const passoX = ctx.measureText(texto).width + fonte * 6;
  const passoY = fonte * 7;
  const raio = Math.hypot(largura, altura);
  for (let y = -raio; y < raio; y += passoY) {
    const deslocamento = (Math.round(y / passoY) % 2) * (passoX / 2);
    for (let x = -raio - deslocamento; x < raio; x += passoX) {
      ctx.strokeText(texto, x, y);
      ctx.fillText(texto, x, y);
    }
  }
  ctx.restore();
}

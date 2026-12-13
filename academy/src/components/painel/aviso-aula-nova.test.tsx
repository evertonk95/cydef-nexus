import { afterEach, describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Painel from "@/pages/Painel";
import { painelTeste, renderizar, sbFalso, sessaoTeste } from "@/test/utilidades";
import { violacoesGraves } from "@/test/axe";
import { chaveConviteDispensado } from "@/lib/conta";

const desligado = { aula_nova: false, aula_nova_desde: null };
const ligado = { aula_nova: true, aula_nova_desde: "2026-12-12T22:00:00Z" };

afterEach(() => window.localStorage.clear());

describe("Convite do aviso de aula nova no painel", () => {
  it("aparece para quem está com o aviso desligado e liga com um clique", async () => {
    const chamadas: unknown[] = [];
    const sb = sbFalso({
      painel: painelTeste(),
      rpcs: {
        academy_meus_avisos: desligado,
        academy_definir_aviso_aula_nova: (args) => {
          chamadas.push(args);
          return { data: ligado };
        },
      },
    });
    const { container } = renderizar(<Painel />, { sb });
    expect(await screen.findByRole("heading", { name: "Quer saber quando sair aula nova?" })).toBeInTheDocument();
    expect(await violacoesGraves(container)).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "Ligar aviso" }));
    expect(await screen.findByRole("heading", { name: "Aviso de aula nova ligado" })).toBeInTheDocument();
    expect(chamadas).toEqual([{ p_ligado: true }]);
    expect(screen.getByRole("link", { name: "Minha conta" })).toHaveAttribute("href", "/conta");
  });

  it("não aparece para quem já ligou o aviso", async () => {
    const sb = sbFalso({ painel: painelTeste(), rpcs: { academy_meus_avisos: ligado } });
    renderizar(<Painel />, { sb });
    await screen.findByRole("heading", { level: 1, name: /, Ana\.$/ });
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Quer saber quando sair aula nova?" })).not.toBeInTheDocument());
  });

  it("'Agora não' esconde o convite e ele não volta no próximo acesso", async () => {
    const sb = sbFalso({ painel: painelTeste(), rpcs: { academy_meus_avisos: desligado } });
    const primeira = renderizar(<Painel />, { sb });
    await userEvent.click(await screen.findByRole("button", { name: "Agora não" }));
    expect(screen.queryByRole("heading", { name: "Quer saber quando sair aula nova?" })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(chaveConviteDispensado(sessaoTeste.user.id))).toBe("1");
    primeira.unmount();

    renderizar(<Painel />, { sb });
    await screen.findByRole("heading", { level: 1, name: /, Ana\.$/ });
    expect(screen.queryByRole("heading", { name: "Quer saber quando sair aula nova?" })).not.toBeInTheDocument();
  });

  it("não aparece quando o banco ainda não tem os avisos", async () => {
    const sb = sbFalso({ painel: painelTeste(), rpcs: { academy_meus_avisos: () => ({ error: { message: "função inexistente" } }) } });
    renderizar(<Painel />, { sb });
    await screen.findByRole("heading", { level: 1, name: /, Ana\.$/ });
    expect(screen.queryByRole("button", { name: "Ligar aviso" })).not.toBeInTheDocument();
  });
});

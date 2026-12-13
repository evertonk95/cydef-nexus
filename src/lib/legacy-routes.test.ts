// @vitest-environment node
/**
 * Redirecionamentos físicos gravados pelo postbuild. Os casos abaixo são as
 * URLs que o Search Console marcou como 404 em 12/12/2026.
 */
import { describe, expect, it } from "vitest";
import { loadLegacyRoutes } from "../../scripts/lib/load-legacy-routes.mjs";

describe("redirecionamentos de endereços antigos", () => {
  it("cobre as URLs em 404 do Search Console", async () => {
    const rotas: { from: string; to: string }[] = await loadLegacyRoutes();
    const mapa = new Map(rotas.map((r) => [r.from, r.to]));
    const esperado: Record<string, string> = {
      "/blog/": "/pt/blog/",
      "/academy/": "/pt/academy/",
      "/sobre/": "/pt/sobre/",
      "/servicos/": "/pt/consultoria/",
      "/cursos/soc-analyst/": "/pt/cursos/soc-analyst/",
      "/cursos/blue-team-advanced/": "/pt/academy/catalogo/",
      "/cursos/cybersecurity-fundamentals/": "/pt/academy/gratuito/",
      "/pt/cursos/": "/pt/academy/catalogo/",
      "/es/cursos/": "/es/academy/catalogo/",
      "/en/courses/": "/en/academy/catalogo/",
    };
    for (const [de, para] of Object.entries(esperado)) expect(mapa.get(de), de).toBe(para);
  });

  it("nenhuma origem se repete e nenhuma origem é página publicada", async () => {
    const rotas: { from: string; to: string }[] = await loadLegacyRoutes();
    const origens = rotas.map((r) => r.from);
    expect(new Set(origens).size).toBe(origens.length);
    for (const de of origens) expect(de).not.toMatch(/^\/(pt|en|es)\/$/);
  });
});

/**
 * Cursos que saem da vitrine da Academy (situação "oculto") somem do site no
 * próximo build. As URLs que o Google já indexou não podem virar 404: cada
 * curso removido entra em `legacyCoursePaths` e ganha página física de
 * redirecionamento. Um curso nunca pode estar nos dois lugares, senão o
 * postbuild grava o redirecionamento por cima da página do curso.
 */
import { describe, expect, it } from "vitest";
import { catalogoAcademy } from "@/lib/academy/catalogo";
import { cursosMeta } from "@/lib/academy/catalogo-meta";
import { legacyCoursePaths } from "@/lib/routes";

const OCULTOS_EM_12_12 = ["blue-team-advanced", "incident-investigation", "malware-analysis"];

describe("cursos fora da vitrine", () => {
  it("nenhum curso do catálogo está na lista de redirecionamento", () => {
    for (const slug of Object.keys(legacyCoursePaths)) {
      expect(catalogoAcademy.cursos.some((c) => c.slug === slug), slug).toBe(false);
      expect(cursosMeta.some((c) => c.slug === slug), slug).toBe(false);
    }
  });

  it("os cursos ocultos em 12/12/2026 redirecionam para o catálogo", () => {
    for (const slug of OCULTOS_EM_12_12) expect(legacyCoursePaths[slug]).toBe("/academy/catalogo");
  });

  it("trilhas só citam cursos que estão no catálogo", () => {
    const slugs = new Set(catalogoAcademy.cursos.map((c) => c.slug));
    for (const t of catalogoAcademy.trilhas) for (const s of t.cursos) expect(slugs.has(s), `${t.slug}: ${s}`).toBe(true);
  });
});

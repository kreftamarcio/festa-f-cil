import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROTAS = [
  "src/routes/__root.tsx",
  "src/routes/index.tsx",
  "src/routes/app.tsx",
  "src/routes/admin.tsx",
  "src/routes/marketplace.tsx",
  "src/routes/product.$handle.tsx",
  "src/routes/sitemap.tsx",
] as const;

describe("Rotas no Design System v2", () => {
  it("não usa hex literal, texto abaixo de 14px ou telas de erro em inglês", () => {
    for (const relativo of ROTAS) {
      const conteudo = readFileSync(path.resolve(process.cwd(), relativo), "utf8");
      expect(conteudo, `${relativo} contém hex literal`).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(conteudo, `${relativo} contém text-xs`).not.toContain("text-xs");
      expect(conteudo, `${relativo} contém text-[11px]`).not.toContain("text-[11px]");
      expect(conteudo, `${relativo} contém backdrop-blur`).not.toContain("backdrop-blur");
      expect(conteudo, `${relativo} contém texto de erro em inglês`).not.toContain(
        "Page not found",
      );
      expect(conteudo, `${relativo} contém texto de erro em inglês`).not.toContain(
        "This page didn't load",
      );
    }
  });
});

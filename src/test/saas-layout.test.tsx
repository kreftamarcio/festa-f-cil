import { readFileSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SaasCommercialSections } from "@/components/SaasCommercialSections";

describe("Layout Editorial PhD Festa Facil (DESIGN.md WCAG 2.2 AA)", () => {
  it("renderiza heroi com peca viva interativa conectada ao motor real", () => {
    render(<SaasCommercialSections />);

    expect(
      screen.getByRole("heading", {
        name: /Gerencie suas decorações, reservas, clientes, estoque e financeiro/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Disponível")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clássico" }));

    expect(screen.getByText("Conflito bloqueado")).toBeInTheDocument();
    expect(screen.getByText(/Bloqueio automático:/i)).toBeInTheDocument();
  });

  it("alterna precos mensais e anuais com aria-pressed acessivel", () => {
    render(<SaasCommercialSections />);

    const monthlyBtn = screen.getByRole("button", { name: "Mensal" });
    const annualBtn = screen.getByRole("button", { name: /Anual/i });

    expect(monthlyBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("R$ 149")).toBeInTheDocument();

    fireEvent.click(annualBtn);

    expect(annualBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("R$ 119")).toBeInTheDocument();
  });

  it("respeita proibicoes do DESIGN.md (sem hex inline, blur ou shadow-soft)", () => {
    const files = [
      "src/components/SaasCommercialSections.tsx",
      "src/components/WeekendAvailabilityDemo.tsx",
      "src/components/SiteHeader.tsx",
      "src/components/ProductCard.tsx",
    ];

    for (const relPath of files) {
      const content = readFileSync(path.resolve(process.cwd(), relPath), "utf8");
      expect(content).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(content).not.toContain("backdrop-blur");
      expect(content).not.toContain("shadow-soft");
    }
  });
});

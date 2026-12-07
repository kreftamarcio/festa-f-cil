import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EstoqueAoVivo } from "@/components/home/EstoqueAoVivo";
import { HomeDuvidas } from "@/components/home/HomeDuvidas";
import { HomeModulos } from "@/components/home/HomeModulos";
import { HomePlanos } from "@/components/home/HomePlanos";

describe("Home v2 (grade de fios)", () => {
  it("estoque do sábado: trocar de sábado mostra o conflito e oferece a data livre", () => {
    render(<EstoqueAoVivo />);

    const sabados = screen.getAllByRole("radio");
    expect(sabados).toHaveLength(8);
    expect(sabados[0]).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/Tudo livre em/)).toBeInTheDocument();

    const segundo = sabados[1];
    if (!segundo) {
      throw new Error("faltou o segundo sábado no trilho");
    }
    fireEvent.click(segundo);

    expect(segundo).toHaveAttribute("aria-checked", "true");
    expect(sabados[0]).toHaveAttribute("aria-checked", "false");
    expect(screen.getByText(/Conflito bloqueado em/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /que está livre/ })).toBeInTheDocument();
  });

  it("estoque do sábado: reservar tira as peças do estoque da data", () => {
    render(<EstoqueAoVivo />);

    fireEvent.click(screen.getByRole("button", { name: /^Reservar sáb/ }));

    expect(screen.getByText(/Reservado\. 6 peças saíram do estoque/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Reservar sáb/ })).toBeDisabled();
  });

  it("módulos: abas com aria-selected e navegação por seta", () => {
    render(<HomeModulos />);

    const abas = screen.getAllByRole("tab");
    expect(abas).toHaveLength(4);
    expect(abas[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);

    fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowRight" });

    expect(abas[1]).toHaveAttribute("aria-selected", "true");
    expect(abas[0]).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("button", { name: "Assinar na tela" })).toBeInTheDocument();
  });

  it("planos: alterna mensal e anual com aria-pressed e preço de STRIPE_PLANS", () => {
    render(<HomePlanos />);

    const mensal = screen.getByRole("button", { name: "Mensal" });
    const anual = screen.getByRole("button", { name: "Anual" });
    expect(mensal).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("49")).toBeInTheDocument();

    fireEvent.click(anual);

    expect(anual).toHaveAttribute("aria-pressed", "true");
    expect(mensal).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("39")).toBeInTheDocument();
  });

  it("dúvidas: uma aberta por vez, com aria-expanded", () => {
    render(<HomeDuvidas />);

    const perguntas = screen.getAllByRole("button");
    expect(perguntas).toHaveLength(3);
    expect(perguntas[0]).toHaveAttribute("aria-expanded", "true");

    const segunda = perguntas[1];
    if (!segunda) {
      throw new Error("faltou a segunda dúvida");
    }
    fireEvent.click(segunda);

    expect(segunda).toHaveAttribute("aria-expanded", "true");
    expect(perguntas[0]).toHaveAttribute("aria-expanded", "false");
  });

  it("respeita as proibições do DESIGN.md em todos os arquivos da home", () => {
    const pasta = path.resolve(process.cwd(), "src/components/home");
    const arquivos = [
      ...readdirSync(pasta).map((nome) => path.join(pasta, nome)),
      path.resolve(process.cwd(), "src/routes/index.tsx"),
      path.resolve(process.cwd(), "src/components/SiteHeader.tsx"),
    ];

    expect(arquivos.length).toBeGreaterThan(8);
    for (const arquivo of arquivos) {
      const conteudo = readFileSync(arquivo, "utf8");
      expect(conteudo).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(conteudo).not.toContain("backdrop-blur");
      expect(conteudo).not.toContain("shadow-soft");
      expect(conteudo).not.toContain("gradient");
    }
  });
});

import { describe, expect, it } from "vitest";
import { STRIPE_PLANS } from "@/lib/stripe";
import {
  ORDEM_DOS_PLANOS,
  TEXTO_DOS_PLANOS,
  descontoAnualPct,
  precoPorMesCents,
  reaisSemSimbolo,
} from "@/components/home/planos-home";

describe("Planos da home (preço vem de STRIPE_PLANS)", () => {
  it("mostra todos os planos de STRIPE_PLANS, sem tabela de preço paralela", () => {
    expect([...ORDEM_DOS_PLANOS].sort()).toEqual(Object.keys(STRIPE_PLANS).sort());
    for (const codigo of ORDEM_DOS_PLANOS) {
      expect(TEXTO_DOS_PLANOS[codigo].itens.length).toBeGreaterThan(0);
    }
  });

  it("usa o preço mensal ou o preço por mês do plano anual", () => {
    for (const codigo of ORDEM_DOS_PLANOS) {
      expect(precoPorMesCents(codigo, "mensal")).toBe(STRIPE_PLANS[codigo].monthlyPriceCents);
      expect(precoPorMesCents(codigo, "anual")).toBe(STRIPE_PLANS[codigo].annualPriceCents);
    }
  });

  it("calcula o desconto do anual a partir dos dois preços", () => {
    for (const codigo of ORDEM_DOS_PLANOS) {
      const plano = STRIPE_PLANS[codigo];
      const esperado = Math.round((1 - plano.annualPriceCents / plano.monthlyPriceCents) * 100);
      expect(descontoAnualPct(codigo)).toBe(esperado);
      expect(descontoAnualPct(codigo)).toBeGreaterThan(0);
    }
  });

  it("escreve o número grande do card sem o símbolo da moeda", () => {
    expect(reaisSemSimbolo(4900)).toBe("49");
    expect(reaisSemSimbolo(4990)).toBe("49,90");
    expect(reaisSemSimbolo(11905)).toBe("119,05");
  });
});

import { STRIPE_PLANS, type StripePlanConfig } from "@/lib/stripe";

/*
 * Planos da home. O preço vem de STRIPE_PLANS (src/lib/stripe.ts), a única fonte.
 * annualPriceCents é lido como "valor por mês no plano anual".
 * [DEFINIR] no PR 3: o que entra em cada plano, dias de teste e meio de cobrança.
 */

export type CodigoDoPlano = StripePlanConfig["code"];
export type Cobranca = "mensal" | "anual";

export const ORDEM_DOS_PLANOS: ReadonlyArray<CodigoDoPlano> = [
  "starter",
  "pro_studio",
  "enterprise",
];

export const TEXTO_DOS_PLANOS: Readonly<
  Record<
    CodigoDoPlano,
    {
      resumo: string;
      paraQuem: string;
      indicado?: boolean;
      itens: ReadonlyArray<string>;
    }
  >
> = {
  starter: {
    resumo: "Para quem está começando no Pegue e Monte.",
    paraQuem: "Para operações com até 25 festas por mês.",
    itens: ["Até 25 eventos por mês", "Catálogo digital", "Checklist automático"],
  },
  pro_studio: {
    resumo: "Operação completa, com estoque por período e contratos.",
    paraQuem: "Para agendas cheias todo sábado, sem risco de conflito.",
    indicado: true,
    itens: [
      "Eventos ilimitados",
      "Estoque por data sem conflito",
      "Orçamento e contrato na mesma tela",
      "Financeiro e fluxo de caixa",
    ],
  },
  enterprise: {
    resumo: "Várias unidades, equipe e API dedicada.",
    paraQuem: "Para redes com equipe de galpão e mais de uma unidade.",
    itens: ["Múltiplas lojas e galpões", "Permissões por colaborador", "Suporte prioritário"],
  },
};

/** Quanto o plano custa por mês, em centavos, na cobrança escolhida. */
export function precoPorMesCents(codigo: CodigoDoPlano, cobranca: Cobranca): number {
  const plano = STRIPE_PLANS[codigo];
  return cobranca === "anual" ? plano.annualPriceCents : plano.monthlyPriceCents;
}

/** Desconto do anual sobre o mensal, em pontos percentuais inteiros (0 se não houver). */
export function descontoAnualPct(codigo: CodigoDoPlano): number {
  const plano = STRIPE_PLANS[codigo];
  if (plano.monthlyPriceCents <= 0 || plano.annualPriceCents >= plano.monthlyPriceCents) {
    return 0;
  }
  return Math.round((1 - plano.annualPriceCents / plano.monthlyPriceCents) * 100);
}

/** "49" para 4900 e "49,90" para 4990: o número grande do card, sem o R$. */
export function reaisSemSimbolo(cents: number): string {
  const reais = cents / 100;
  return Number.isInteger(reais) ? String(reais) : reais.toFixed(2).replace(".", ",");
}

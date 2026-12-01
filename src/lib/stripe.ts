/**
 * Integração Stripe SaaS (Checkout & Assinaturas Multi-Tenant) para Vercel.
 * Requer STRIPE_SECRET_KEY nas Environment Variables da Vercel.
 */

export interface StripePlanConfig {
  code: "starter" | "pro_studio" | "enterprise";
  name: string;
  monthlyPriceCents: number;
  annualPriceCents: number;
}

export const STRIPE_PLANS: Record<StripePlanConfig["code"], StripePlanConfig> = {
  starter: {
    code: "starter",
    name: "Starter",
    monthlyPriceCents: 4900,
    annualPriceCents: 3900,
  },
  pro_studio: {
    code: "pro_studio",
    name: "Pro Studio",
    monthlyPriceCents: 11900,
    annualPriceCents: 9500,
  },
  enterprise: {
    code: "enterprise",
    name: "Enterprise",
    monthlyPriceCents: 24900,
    annualPriceCents: 19900,
  },
};

export function buildStripeCheckoutPayload(
  planCode: StripePlanConfig["code"],
  billing: "monthly" | "annual",
  tenantId: string
) {
  const plan = STRIPE_PLANS[planCode];
  const unitAmount =
    billing === "annual" ? plan.annualPriceCents : plan.monthlyPriceCents;
  return {
    mode: "subscription" as const,
    client_reference_id: tenantId,
    line_items: [
      {
        price_data: {
          currency: "brl",
          unit_amount: unitAmount,
          recurring: { interval: billing === "annual" ? "year" : "month" },
          product_data: { name: `Festa Fácil — ${plan.name}` },
        },
        quantity: 1,
      },
    ],
  };
}

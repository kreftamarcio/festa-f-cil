import type { BookingFinancialSummary, FinancialStatus, PaymentRecord } from "./types";

export function reaisToCents(valueReais: number): number {
  if (!Number.isFinite(valueReais) || valueReais < 0) {
    throw new Error("Valor em reais invalido.");
  }
  return Math.round(valueReais * 100);
}

export function formatCentsBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function calculateBookingFinancials(
  contractedCents: number,
  payments: ReadonlyArray<PaymentRecord>,
): BookingFinancialSummary {
  if (!Number.isInteger(contractedCents) || contractedCents < 0) {
    throw new Error("Valor contratado deve ser um inteiro em centavos >= 0.");
  }

  let depositPaidCents = 0;
  let balancePaidCents = 0;
  let securityDepositHeldCents = 0;
  let damageFeesPaidCents = 0;
  let refundedCents = 0;

  for (const payment of payments) {
    if (!Number.isInteger(payment.amountCents) || payment.amountCents < 0) {
      throw new Error(`Pagamento ${payment.id} possui valor em centavos invalido.`);
    }

    const isRefunded =
      payment.status === "refunded" || (payment.kind === "refund" && payment.status === "paid");
    if (isRefunded) {
      refundedCents += payment.amountCents;
      continue;
    }

    if (payment.status !== "paid") {
      continue;
    }

    switch (payment.kind) {
      case "deposit":
        depositPaidCents += payment.amountCents;
        break;
      case "balance":
        balancePaidCents += payment.amountCents;
        break;
      case "security_deposit":
        securityDepositHeldCents += payment.amountCents;
        break;
      case "damage_fee":
        damageFeesPaidCents += payment.amountCents;
        break;
      case "refund":
        refundedCents += payment.amountCents;
        break;
    }
  }

  // Caucoes reembolsaveis nao entram como receita contratada da locacao.
  const grossRevenueCents = depositPaidCents + balancePaidCents;
  const receivedRevenueCents = Math.max(0, grossRevenueCents - refundedCents);
  const pendingBalanceCents = Math.max(0, contractedCents - receivedRevenueCents);

  let financialStatus: FinancialStatus = "unpaid";
  if (refundedCents > 0 && receivedRevenueCents === 0) {
    financialStatus = "refunded";
  } else if (contractedCents > 0 && pendingBalanceCents === 0) {
    financialStatus = "paid";
  } else if (depositPaidCents > 0 && balancePaidCents === 0) {
    financialStatus = "deposit_paid";
  } else if (receivedRevenueCents > 0) {
    financialStatus = "partially_paid";
  }

  return {
    contractedCents,
    receivedRevenueCents,
    pendingBalanceCents,
    securityDepositHeldCents,
    damageFeesPaidCents,
    refundedCents,
    financialStatus,
  };
}

export function processWebhookIdempotent(
  processedKeys: Set<string>,
  provider: string,
  eventId: string,
): { processed: boolean; duplicate: boolean; key: string } {
  const key = `${provider.trim().toLowerCase()}:${eventId.trim()}`;
  if (processedKeys.has(key)) {
    return { processed: false, duplicate: true, key };
  }
  processedKeys.add(key);
  return { processed: true, duplicate: false, key };
}

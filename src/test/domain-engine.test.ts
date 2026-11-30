import { describe, expect, it } from "vitest";
import {
  assertContractMutable,
  assertSameOrganization,
  calculateBookingFinancials,
  getAvailableQuantity,
  hasRolePermission,
  processWebhookIdempotent,
  reaisToCents,
  validateBookingAvailability,
  type BookingAllocation,
  type InventoryItem,
  type KitDefinition,
  type PaymentRecord,
  type ReservationHold,
} from "@/lib/domain";

const ORG_A = "org-a";
const ORG_B = "org-b";

function makeRoundPanel(overrides: Partial<InventoryItem> = {}): InventoryItem {
  return {
    id: "item-painel-redondo",
    organizationId: ORG_A,
    name: "Estrutura de Painel Redondo",
    kind: "reusable",
    totalQty: 5,
    maintenanceQty: 0,
    damagedQty: 0,
    lostQty: 0,
    prepHours: 4,
    cleanupHours: 12,
    active: true,
    ...overrides,
  };
}

function makeCover(id: string, name: string): InventoryItem {
  return {
    id,
    organizationId: ORG_A,
    name,
    kind: "reusable",
    totalQty: 20,
    maintenanceQty: 0,
    damagedQty: 0,
    lostQty: 0,
    prepHours: 2,
    cleanupHours: 8,
    active: true,
  };
}

describe("Motor de Dominio Festa Facil SaaS (Criterios Secao 33)", () => {
  it("criterio 1: bloqueia acesso cross-tenant entre empresas", () => {
    expect(() => assertSameOrganization(ORG_A, ORG_B)).toThrow(/outra organizacao/i);
  });

  it("criterios 2 e 3: kits compartilhando 5 paineis bloqueiam a 6a reserva", () => {
    const panel = makeRoundPanel({ totalQty: 5 });
    const safariCover = makeCover("item-capa-safari", "Capa Safari");
    const gardenCover = makeCover("item-capa-jardim", "Capa Jardim");

    const itemsById = new Map<string, InventoryItem>([
      [panel.id, panel],
      [safariCover.id, safariCover],
      [gardenCover.id, gardenCover],
    ]);

    const kitsById = new Map<string, KitDefinition>([
      [
        "kit-safari",
        {
          id: "kit-safari",
          organizationId: ORG_A,
          name: "Kit Safari",
          components: [
            { itemId: panel.id, qtyRequired: 1 },
            { itemId: safariCover.id, qtyRequired: 1 },
          ],
        },
      ],
      [
        "kit-jardim",
        {
          id: "kit-jardim",
          organizationId: ORG_A,
          name: "Kit Jardim",
          components: [
            { itemId: panel.id, qtyRequired: 1 },
            { itemId: gardenCover.id, qtyRequired: 1 },
          ],
        },
      ],
    ]);

    const weekendWindow = {
      pickupAt: new Date("2026-12-04T14:00:00Z"),
      returnAt: new Date("2026-12-07T12:00:00Z"),
    };

    const existingBookings: BookingAllocation[] = [
      {
        bookingId: "b-1",
        organizationId: ORG_A,
        status: "confirmed",
        ...weekendWindow,
        lines: [{ kitId: "kit-safari", quantity: 3 }],
      },
      {
        bookingId: "b-2",
        organizationId: ORG_A,
        status: "confirmed",
        ...weekendWindow,
        lines: [{ kitId: "kit-jardim", quantity: 2 }],
      },
    ];

    const sixthAttempt = validateBookingAvailability({
      organizationId: ORG_A,
      lines: [{ kitId: "kit-safari", quantity: 1 }],
      window: weekendWindow,
      itemsById,
      kitsById,
      bookings: existingBookings,
    });

    expect(sixthAttempt.ok).toBe(false);
    expect(sixthAttempt.conflicts).toHaveLength(1);
    expect(sixthAttempt.conflicts[0]?.itemId).toBe(panel.id);
    expect(sixthAttempt.conflicts[0]?.availableQty).toBe(0);
  });

  it("criterio 4: reserva de sexta a segunda bloqueia todo o periodo", () => {
    const panel = makeRoundPanel({ totalQty: 1, prepHours: 4, cleanupHours: 12 });
    const kitsById = new Map<string, KitDefinition>();
    const bookings: BookingAllocation[] = [
      {
        bookingId: "b-weekend",
        organizationId: ORG_A,
        status: "confirmed",
        pickupAt: new Date("2026-12-04T14:00:00Z"),
        returnAt: new Date("2026-12-07T10:00:00Z"),
        lines: [{ itemId: panel.id, quantity: 1 }],
      },
    ];

    const mondayAfternoon = getAvailableQuantity({
      item: panel,
      window: {
        pickupAt: new Date("2026-12-07T16:00:00Z"),
        returnAt: new Date("2026-12-08T16:00:00Z"),
      },
      bookings,
      kitsById,
    });
    expect(mondayAfternoon).toBe(0);

    const tuesdayAfternoon = getAvailableQuantity({
      item: panel,
      window: {
        pickupAt: new Date("2026-12-08T14:00:00Z"),
        returnAt: new Date("2026-12-09T14:00:00Z"),
      },
      bookings,
      kitsById,
    });
    expect(tuesdayAfternoon).toBe(1);
  });

  it("consumiveis (baloes) permanecem baixados definitivamente apos devolucao", () => {
    const balloons: InventoryItem = {
      id: "item-baloes-latex",
      organizationId: ORG_A,
      name: "Pacote de Baloes Latex",
      kind: "consumable",
      totalQty: 100,
      maintenanceQty: 0,
      damagedQty: 0,
      lostQty: 0,
      prepHours: 0,
      cleanupHours: 0,
      active: true,
    };

    const bookings: BookingAllocation[] = [
      {
        bookingId: "b-passada",
        organizationId: ORG_A,
        status: "returned",
        pickupAt: new Date("2026-11-20T10:00:00Z"),
        returnAt: new Date("2026-11-23T10:00:00Z"),
        lines: [{ itemId: balloons.id, quantity: 40 }],
      },
      {
        bookingId: "b-futura",
        organizationId: ORG_A,
        status: "confirmed",
        pickupAt: new Date("2026-12-10T10:00:00Z"),
        returnAt: new Date("2026-12-12T10:00:00Z"),
        lines: [{ itemId: balloons.id, quantity: 35 }],
      },
    ];

    const available = getAvailableQuantity({
      item: balloons,
      window: {
        pickupAt: new Date("2026-12-20T10:00:00Z"),
        returnAt: new Date("2026-12-22T10:00:00Z"),
      },
      bookings,
      kitsById: new Map(),
    });

    expect(available).toBe(25);
  });

  it("criterios 8, 9 e 16: cancelamento e hold expirado liberam; avaria bloqueia", () => {
    const panel = makeRoundPanel({ totalQty: 3, damagedQty: 1, maintenanceQty: 1 });
    const kitsById = new Map<string, KitDefinition>();
    const window = {
      pickupAt: new Date("2026-12-11T12:00:00Z"),
      returnAt: new Date("2026-12-14T12:00:00Z"),
    };

    const cancelledBooking: BookingAllocation = {
      bookingId: "b-cancelled",
      organizationId: ORG_A,
      status: "cancelled",
      ...window,
      lines: [{ itemId: panel.id, quantity: 1 }],
    };

    const activeHold: ReservationHold = {
      id: "hold-1",
      organizationId: ORG_A,
      itemId: panel.id,
      quantity: 1,
      ...window,
      expiresAt: new Date("2026-11-30T15:00:00Z"),
    };

    const duringHold = getAvailableQuantity({
      item: panel,
      window,
      bookings: [cancelledBooking],
      kitsById,
      holds: [activeHold],
      now: new Date("2026-11-30T14:30:00Z"),
    });
    expect(duringHold).toBe(0);

    const afterExpiration = getAvailableQuantity({
      item: panel,
      window,
      bookings: [cancelledBooking],
      kitsById,
      holds: [activeHold],
      now: new Date("2026-11-30T15:05:00Z"),
    });
    expect(afterExpiration).toBe(1);
  });

  it("criterios 5 e 6: sinal e saldo atualizam sem duplicar receita e caucao devolvida nao abate receita", () => {
    const contracted = reaisToCents(157);
    const partialPayments: PaymentRecord[] = [
      { id: "p-1", kind: "deposit", status: "paid", amountCents: reaisToCents(50) },
      {
        id: "p-caucao",
        kind: "security_deposit",
        status: "refunded",
        amountCents: reaisToCents(100),
      },
    ];

    const partialSummary = calculateBookingFinancials(contracted, partialPayments);
    expect(partialSummary.contractedCents).toBe(15700);
    expect(partialSummary.receivedRevenueCents).toBe(5000);
    expect(partialSummary.pendingBalanceCents).toBe(10700);
    expect(partialSummary.securityDepositHeldCents).toBe(0);
    expect(partialSummary.securityDepositRefundedCents).toBe(10000);
    expect(partialSummary.refundedCents).toBe(0);
    expect(partialSummary.financialStatus).toBe("deposit_paid");

    const finalSummary = calculateBookingFinancials(contracted, [
      ...partialPayments,
      { id: "p-2", kind: "balance", status: "paid", amountCents: reaisToCents(107) },
    ]);
    expect(finalSummary.receivedRevenueCents).toBe(15700);
    expect(finalSummary.pendingBalanceCents).toBe(0);
    expect(finalSummary.financialStatus).toBe("paid");

    const refundedDepositSummary = calculateBookingFinancials(contracted, [
      { id: "p-dep", kind: "deposit", status: "paid", amountCents: reaisToCents(50) },
      { id: "p-ref", kind: "refund", status: "paid", amountCents: reaisToCents(50) },
    ]);
    expect(refundedDepositSummary.receivedRevenueCents).toBe(0);
    expect(refundedDepositSummary.pendingBalanceCents).toBe(15700);
    expect(refundedDepositSummary.financialStatus).toBe("refunded");
  });

  it("criterio 7: webhooks repetidos sao ignorados com idempotencia", () => {
    const processed = new Set<string>();
    const first = processWebhookIdempotent(processed, "asaas", "evt_001");
    const duplicate = processWebhookIdempotent(processed, "asaas", "evt_001");

    expect(first.processed).toBe(true);
    expect(first.duplicate).toBe(false);
    expect(duplicate.processed).toBe(false);
    expect(duplicate.duplicate).toBe(true);
  });

  it("criterio 10: estoquista, montador e motorista nao acessam financeiro", () => {
    expect(hasRolePermission("stock_clerk", "inventory", "view")).toBe(true);
    expect(hasRolePermission("stock_clerk", "picking", "edit")).toBe(true);
    expect(hasRolePermission("stock_clerk", "financial", "view")).toBe(false);
    expect(hasRolePermission("assembler", "financial", "view")).toBe(false);
    expect(hasRolePermission("driver", "financial", "view")).toBe(false);
    expect(hasRolePermission("financial", "financial", "view")).toBe(true);
    expect(hasRolePermission("owner", "financial", "export")).toBe(true);
  });

  it("criterio 12: contrato assinado bloqueia alteracao silenciosa", () => {
    expect(() => assertContractMutable(null)).not.toThrow();
    const signedAt = new Date("2026-11-30T14:00:00Z");
    expect(() => assertContractMutable(signedAt)).toThrow(/aditivo/i);
  });
});

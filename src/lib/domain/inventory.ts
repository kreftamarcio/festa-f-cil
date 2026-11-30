import type {
  AvailabilityCheckResult,
  AvailabilityConflict,
  BookingAllocation,
  InventoryItem,
  KitDefinition,
  OrderLine,
  ReservationHold,
  TimeWindow,
} from "./types";

const MS_PER_HOUR = 60 * 60 * 1000;

export function assertSameOrganization(expectedOrgId: string, resourceOrgId: string): void {
  if (expectedOrgId !== resourceOrgId) {
    throw new Error("Acesso negado: recurso pertence a outra organizacao.");
  }
}

export function intervalsOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
  prepHours = 0,
  cleanupHours = 0,
): boolean {
  const prepMs = Math.max(0, prepHours) * MS_PER_HOUR;
  const cleanupMs = Math.max(0, cleanupHours) * MS_PER_HOUR;

  const aStartAdj = aStart.getTime() - prepMs;
  const aEndAdj = aEnd.getTime() + cleanupMs;
  const bStartAdj = bStart.getTime() - prepMs;
  const bEndAdj = bEnd.getTime() + cleanupMs;

  return aStartAdj < bEndAdj && bStartAdj < aEndAdj;
}

export function explodeKitRequirements(
  lines: ReadonlyArray<OrderLine>,
  kitsById: ReadonlyMap<string, KitDefinition>,
): Record<string, number> {
  const required: Record<string, number> = {};

  for (const line of lines) {
    if (line.quantity <= 0) {
      continue;
    }

    if (line.itemId && line.kitId) {
      throw new Error("Linha de reserva nao pode referenciar item e kit ao mesmo tempo.");
    }

    if (line.itemId) {
      const current = required[line.itemId] ?? 0;
      required[line.itemId] = current + line.quantity;
      continue;
    }

    if (line.kitId) {
      const kit = kitsById.get(line.kitId);
      if (!kit) {
        throw new Error(`Kit nao encontrado: ${line.kitId}`);
      }
      for (const component of kit.components) {
        const current = required[component.itemId] ?? 0;
        required[component.itemId] = current + line.quantity * component.qtyRequired;
      }
    }
  }

  return required;
}

export function getAvailableQuantity(params: {
  item: InventoryItem;
  window: TimeWindow;
  bookings: ReadonlyArray<BookingAllocation>;
  kitsById: ReadonlyMap<string, KitDefinition>;
  holds?: ReadonlyArray<ReservationHold>;
  now?: Date;
  excludeBookingId?: string;
}): number {
  const {
    item,
    window,
    bookings,
    kitsById,
    holds = [],
    now = new Date(),
    excludeBookingId,
  } = params;

  if (!item.active) {
    return 0;
  }

  if (window.returnAt.getTime() <= window.pickupAt.getTime()) {
    throw new Error("Data de devolucao deve ser posterior a data de retirada.");
  }

  const unavailableQty = item.maintenanceQty + item.damagedQty + item.lostQty;
  const usableQty = Math.max(0, item.totalQty - unavailableQty);
  let reservedQty = 0;

  for (const booking of bookings) {
    if (booking.organizationId !== item.organizationId) {
      continue;
    }
    if (excludeBookingId && booking.bookingId === excludeBookingId) {
      continue;
    }
    if (booking.status !== "confirmed" && booking.status !== "out") {
      continue;
    }
    const overlaps = intervalsOverlap(
      booking.pickupAt,
      booking.returnAt,
      window.pickupAt,
      window.returnAt,
      item.prepHours,
      item.cleanupHours,
    );
    if (!overlaps) {
      continue;
    }

    const exploded = explodeKitRequirements(booking.lines, kitsById);
    reservedQty += exploded[item.id] ?? 0;
  }

  for (const hold of holds) {
    if (hold.organizationId !== item.organizationId || hold.itemId !== item.id) {
      continue;
    }
    if (excludeBookingId && hold.bookingId === excludeBookingId) {
      continue;
    }
    if (hold.releasedAt) {
      continue;
    }
    if (hold.expiresAt.getTime() <= now.getTime()) {
      continue;
    }
    const overlaps = intervalsOverlap(
      hold.pickupAt,
      hold.returnAt,
      window.pickupAt,
      window.returnAt,
      item.prepHours,
      item.cleanupHours,
    );
    if (overlaps) {
      reservedQty += hold.quantity;
    }
  }

  return Math.max(0, usableQty - reservedQty);
}

export function validateBookingAvailability(params: {
  organizationId: string;
  lines: ReadonlyArray<OrderLine>;
  window: TimeWindow;
  itemsById: ReadonlyMap<string, InventoryItem>;
  kitsById: ReadonlyMap<string, KitDefinition>;
  bookings: ReadonlyArray<BookingAllocation>;
  holds?: ReadonlyArray<ReservationHold>;
  now?: Date;
  excludeBookingId?: string;
}): AvailabilityCheckResult {
  const {
    organizationId,
    lines,
    window,
    itemsById,
    kitsById,
    bookings,
    holds = [],
    now = new Date(),
    excludeBookingId,
  } = params;

  const requiredByItem = explodeKitRequirements(lines, kitsById);
  const conflicts: AvailabilityConflict[] = [];

  for (const [itemId, requiredQty] of Object.entries(requiredByItem)) {
    const item = itemsById.get(itemId);
    if (!item) {
      conflicts.push({
        itemId,
        itemName: "Item desconhecido",
        requiredQty,
        availableQty: 0,
      });
      continue;
    }

    assertSameOrganization(organizationId, item.organizationId);

    const availableQty = getAvailableQuantity({
      item,
      window,
      bookings,
      kitsById,
      holds,
      now,
      ...(excludeBookingId ? { excludeBookingId } : {}),
    });

    if (availableQty < requiredQty) {
      conflicts.push({
        itemId: item.id,
        itemName: item.name,
        requiredQty,
        availableQty,
      });
    }
  }

  return {
    ok: conflicts.length === 0,
    requiredByItem,
    conflicts,
  };
}

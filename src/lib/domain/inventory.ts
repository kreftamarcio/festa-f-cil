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

function bookingConsumesItem(
  item: InventoryItem,
  booking: BookingAllocation,
  window: TimeWindow,
): boolean {
  if (item.kind === "consumable") {
    return (
      booking.status === "confirmed" || booking.status === "out" || booking.status === "returned"
    );
  }

  if (booking.status !== "confirmed" && booking.status !== "out") {
    return false;
  }

  return intervalsOverlap(
    booking.pickupAt,
    booking.returnAt,
    window.pickupAt,
    window.returnAt,
    item.prepHours,
    item.cleanupHours,
  );
}

function sumBookedQuantity(params: {
  item: InventoryItem;
  window: TimeWindow;
  bookings: ReadonlyArray<BookingAllocation>;
  kitsById: ReadonlyMap<string, KitDefinition>;
  excludeBookingId?: string;
}): number {
  const { item, window, bookings, kitsById, excludeBookingId } = params;
  let reservedQty = 0;

  for (const booking of bookings) {
    if (booking.organizationId !== item.organizationId) {
      continue;
    }
    if (excludeBookingId && booking.bookingId === excludeBookingId) {
      continue;
    }
    if (!bookingConsumesItem(item, booking, window)) {
      continue;
    }

    const exploded = explodeKitRequirements(booking.lines, kitsById);
    reservedQty += exploded[item.id] ?? 0;
  }

  return reservedQty;
}

function sumActiveHoldQuantity(params: {
  item: InventoryItem;
  window: TimeWindow;
  holds: ReadonlyArray<ReservationHold>;
  now: Date;
  excludeBookingId?: string;
}): number {
  const { item, window, holds, now, excludeBookingId } = params;
  let heldQty = 0;

  for (const hold of holds) {
    if (hold.organizationId !== item.organizationId || hold.itemId !== item.id) {
      continue;
    }
    if (excludeBookingId && hold.bookingId === excludeBookingId) {
      continue;
    }
    if (hold.releasedAt || hold.expiresAt.getTime() <= now.getTime()) {
      continue;
    }

    const applies =
      item.kind === "consumable" ||
      intervalsOverlap(
        hold.pickupAt,
        hold.returnAt,
        window.pickupAt,
        window.returnAt,
        item.prepHours,
        item.cleanupHours,
      );

    if (applies) {
      heldQty += hold.quantity;
    }
  }

  return heldQty;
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

  const bookedQty = sumBookedQuantity({
    item,
    window,
    bookings,
    kitsById,
    ...(excludeBookingId ? { excludeBookingId } : {}),
  });

  const heldQty = sumActiveHoldQuantity({
    item,
    window,
    holds,
    now,
    ...(excludeBookingId ? { excludeBookingId } : {}),
  });

  return Math.max(0, usableQty - bookedQty - heldQty);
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

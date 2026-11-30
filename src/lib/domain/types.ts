export type StaffRole =
  | "owner"
  | "admin"
  | "manager"
  | "seller"
  | "attendant"
  | "stock_clerk"
  | "assembler"
  | "driver"
  | "financial";

export type PermissionModule =
  | "dashboard"
  | "agenda"
  | "bookings"
  | "crm"
  | "inventory"
  | "picking"
  | "logistics"
  | "contracts"
  | "financial"
  | "reports"
  | "team"
  | "settings";

export type PermissionAction = "view" | "create" | "edit" | "delete" | "export";

export type ItemKind = "reusable" | "consumable" | "service" | "outsourced";

export type BookingLegacyStatus =
  | "draft"
  | "quoted"
  | "confirmed"
  | "out"
  | "returned"
  | "cancelled";

export type CommercialStatus =
  | "draft"
  | "quoted"
  | "awaiting_approval"
  | "approved"
  | "lost"
  | "cancelled";

export type OperationalStatus =
  | "pending_picking"
  | "picking"
  | "picked"
  | "dispatched"
  | "in_use"
  | "returned_pending_inspection"
  | "completed"
  | "overdue";

export type FinancialStatus =
  | "unpaid"
  | "deposit_paid"
  | "partially_paid"
  | "paid"
  | "overdue"
  | "refunded";

export type ContractStatus = "not_generated" | "sent" | "signed" | "amended" | "voided";

export type PaymentKind = "deposit" | "balance" | "security_deposit" | "damage_fee" | "refund";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface TimeWindow {
  pickupAt: Date;
  returnAt: Date;
}

export interface InventoryItem {
  id: string;
  organizationId: string;
  name: string;
  kind: ItemKind;
  totalQty: number;
  maintenanceQty: number;
  damagedQty: number;
  lostQty: number;
  prepHours: number;
  cleanupHours: number;
  active: boolean;
}

export interface KitComponent {
  itemId: string;
  qtyRequired: number;
}

export interface KitDefinition {
  id: string;
  organizationId: string;
  name: string;
  components: ReadonlyArray<KitComponent>;
}

export interface OrderLine {
  itemId?: string;
  kitId?: string;
  quantity: number;
}

export interface BookingAllocation {
  bookingId: string;
  organizationId: string;
  status: BookingLegacyStatus;
  pickupAt: Date;
  returnAt: Date;
  lines: ReadonlyArray<OrderLine>;
}

export interface ReservationHold {
  id: string;
  organizationId: string;
  bookingId?: string;
  itemId: string;
  quantity: number;
  pickupAt: Date;
  returnAt: Date;
  expiresAt: Date;
  releasedAt?: Date;
}

export interface AvailabilityConflict {
  itemId: string;
  itemName: string;
  requiredQty: number;
  availableQty: number;
}

export interface AvailabilityCheckResult {
  ok: boolean;
  requiredByItem: Record<string, number>;
  conflicts: ReadonlyArray<AvailabilityConflict>;
}

export interface PaymentRecord {
  id: string;
  kind: PaymentKind;
  status: PaymentStatus;
  amountCents: number;
}

export interface BookingFinancialSummary {
  contractedCents: number;
  receivedRevenueCents: number;
  pendingBalanceCents: number;
  securityDepositHeldCents: number;
  securityDepositRefundedCents: number;
  damageFeesPaidCents: number;
  refundedCents: number;
  financialStatus: FinancialStatus;
}

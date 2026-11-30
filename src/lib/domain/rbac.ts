import type { PermissionAction, PermissionModule, StaffRole } from "./types";

type ModuleRule = Record<PermissionAction, boolean>;
type RoleMatrix = Record<PermissionModule, ModuleRule>;

const FULL_ACCESS: ModuleRule = {
  view: true,
  create: true,
  edit: true,
  delete: true,
  export: true,
};

const READ_ONLY: ModuleRule = {
  view: true,
  create: false,
  edit: false,
  delete: false,
  export: false,
};

const OPERATIONAL_WRITE: ModuleRule = {
  view: true,
  create: true,
  edit: true,
  delete: false,
  export: true,
};

const NO_ACCESS: ModuleRule = {
  view: false,
  create: false,
  edit: false,
  delete: false,
  export: false,
};

const ROLE_PERMISSION_MATRIX: Record<StaffRole, RoleMatrix> = {
  owner: {
    dashboard: FULL_ACCESS,
    agenda: FULL_ACCESS,
    bookings: FULL_ACCESS,
    crm: FULL_ACCESS,
    inventory: FULL_ACCESS,
    picking: FULL_ACCESS,
    logistics: FULL_ACCESS,
    contracts: FULL_ACCESS,
    financial: FULL_ACCESS,
    reports: FULL_ACCESS,
    team: FULL_ACCESS,
    settings: FULL_ACCESS,
  },
  admin: {
    dashboard: FULL_ACCESS,
    agenda: FULL_ACCESS,
    bookings: FULL_ACCESS,
    crm: FULL_ACCESS,
    inventory: FULL_ACCESS,
    picking: FULL_ACCESS,
    logistics: FULL_ACCESS,
    contracts: FULL_ACCESS,
    financial: FULL_ACCESS,
    reports: FULL_ACCESS,
    team: FULL_ACCESS,
    settings: FULL_ACCESS,
  },
  manager: {
    dashboard: READ_ONLY,
    agenda: OPERATIONAL_WRITE,
    bookings: OPERATIONAL_WRITE,
    crm: OPERATIONAL_WRITE,
    inventory: FULL_ACCESS,
    picking: OPERATIONAL_WRITE,
    logistics: OPERATIONAL_WRITE,
    contracts: OPERATIONAL_WRITE,
    financial: OPERATIONAL_WRITE,
    reports: OPERATIONAL_WRITE,
    team: READ_ONLY,
    settings: READ_ONLY,
  },
  seller: {
    dashboard: READ_ONLY,
    agenda: READ_ONLY,
    bookings: OPERATIONAL_WRITE,
    crm: OPERATIONAL_WRITE,
    inventory: READ_ONLY,
    picking: READ_ONLY,
    logistics: READ_ONLY,
    contracts: OPERATIONAL_WRITE,
    financial: NO_ACCESS,
    reports: NO_ACCESS,
    team: NO_ACCESS,
    settings: NO_ACCESS,
  },
  attendant: {
    dashboard: READ_ONLY,
    agenda: READ_ONLY,
    bookings: OPERATIONAL_WRITE,
    crm: OPERATIONAL_WRITE,
    inventory: READ_ONLY,
    picking: READ_ONLY,
    logistics: READ_ONLY,
    contracts: READ_ONLY,
    financial: NO_ACCESS,
    reports: NO_ACCESS,
    team: NO_ACCESS,
    settings: NO_ACCESS,
  },
  stock_clerk: {
    dashboard: NO_ACCESS,
    agenda: READ_ONLY,
    bookings: READ_ONLY,
    crm: NO_ACCESS,
    inventory: OPERATIONAL_WRITE,
    picking: OPERATIONAL_WRITE,
    logistics: READ_ONLY,
    contracts: NO_ACCESS,
    financial: NO_ACCESS,
    reports: NO_ACCESS,
    team: NO_ACCESS,
    settings: NO_ACCESS,
  },
  assembler: {
    dashboard: NO_ACCESS,
    agenda: READ_ONLY,
    bookings: READ_ONLY,
    crm: NO_ACCESS,
    inventory: READ_ONLY,
    picking: OPERATIONAL_WRITE,
    logistics: READ_ONLY,
    contracts: NO_ACCESS,
    financial: NO_ACCESS,
    reports: NO_ACCESS,
    team: NO_ACCESS,
    settings: NO_ACCESS,
  },
  driver: {
    dashboard: NO_ACCESS,
    agenda: READ_ONLY,
    bookings: READ_ONLY,
    crm: NO_ACCESS,
    inventory: READ_ONLY,
    picking: READ_ONLY,
    logistics: OPERATIONAL_WRITE,
    contracts: NO_ACCESS,
    financial: NO_ACCESS,
    reports: NO_ACCESS,
    team: NO_ACCESS,
    settings: NO_ACCESS,
  },
  financial: {
    dashboard: READ_ONLY,
    agenda: READ_ONLY,
    bookings: READ_ONLY,
    crm: READ_ONLY,
    inventory: READ_ONLY,
    picking: NO_ACCESS,
    logistics: READ_ONLY,
    contracts: READ_ONLY,
    financial: OPERATIONAL_WRITE,
    reports: OPERATIONAL_WRITE,
    team: NO_ACCESS,
    settings: NO_ACCESS,
  },
};

export function hasRolePermission(
  role: StaffRole,
  module: PermissionModule,
  action: PermissionAction,
): boolean {
  return ROLE_PERMISSION_MATRIX[role][module][action];
}

export function assertContractMutable(signedAt: Date | null): void {
  if (signedAt !== null) {
    throw new Error("Contrato assinado nao pode ser alterado. Crie uma nova versao ou aditivo.");
  }
}

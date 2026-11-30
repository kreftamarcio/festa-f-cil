import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import {
  calculateBookingFinancials,
  formatCentsBRL,
  getAvailableQuantity,
  reaisToCents,
  validateBookingAvailability,
  type BookingAllocation,
  type InventoryItem,
  type KitDefinition,
  type PaymentRecord,
} from "@/lib/domain";

const ORG_ID = "org-demo-festa-facil";
const PANEL_ID = "item-painel-redondo-150";
const CYLINDER_ID = "item-trio-cilindros";

const PANEL_ITEM: InventoryItem = {
  id: PANEL_ID,
  organizationId: ORG_ID,
  name: "Estrutura Painel Redondo 1,5m",
  kind: "reusable",
  totalQty: 5,
  maintenanceQty: 0,
  damagedQty: 0,
  lostQty: 0,
  prepHours: 4,
  cleanupHours: 12,
  active: true,
};

const CYLINDER_ITEM: InventoryItem = {
  id: CYLINDER_ID,
  organizationId: ORG_ID,
  name: "Trio de Cilindros MDF",
  kind: "reusable",
  totalQty: 6,
  maintenanceQty: 1,
  damagedQty: 0,
  lostQty: 0,
  prepHours: 4,
  cleanupHours: 12,
  active: true,
};

const DEMO_ITEMS: ReadonlyArray<InventoryItem> = [PANEL_ITEM, CYLINDER_ITEM];

interface DemoKitOption extends KitDefinition {
  themeLabel: string;
  priceReais: number;
  depositReais: number;
  requestedQty: number;
}

const SAFARI_KIT: DemoKitOption = {
  id: "kit-safari",
  organizationId: ORG_ID,
  name: "Kit Safari Pegue e Monte",
  themeLabel: "Safari",
  priceReais: 157,
  depositReais: 50,
  requestedQty: 1,
  components: [
    { itemId: PANEL_ID, qtyRequired: 1 },
    { itemId: CYLINDER_ID, qtyRequired: 1 },
  ],
};

const DEMO_KITS: ReadonlyArray<DemoKitOption> = [
  SAFARI_KIT,
  {
    id: "kit-jardim",
    organizationId: ORG_ID,
    name: "Kit Jardim Encantado",
    themeLabel: "Jardim",
    priceReais: 189,
    depositReais: 60,
    requestedQty: 1,
    components: [
      { itemId: PANEL_ID, qtyRequired: 1 },
      { itemId: CYLINDER_ID, qtyRequired: 1 },
    ],
  },
  {
    id: "kit-classico",
    organizationId: ORG_ID,
    name: "Kit Clássico Duplo (2 painéis)",
    themeLabel: "Clássico",
    priceReais: 320,
    depositReais: 100,
    requestedQty: 2,
    components: [
      { itemId: PANEL_ID, qtyRequired: 1 },
      { itemId: CYLINDER_ID, qtyRequired: 1 },
    ],
  },
];

const EXISTING_WEEKEND_BOOKINGS: ReadonlyArray<BookingAllocation> = [
  {
    bookingId: "bk-sexta-01",
    organizationId: ORG_ID,
    status: "confirmed",
    pickupAt: new Date("2026-12-04T14:00:00Z"),
    returnAt: new Date("2026-12-07T12:00:00Z"),
    lines: [{ kitId: "kit-safari", quantity: 4 }],
  },
];

const DEMO_WINDOW = {
  pickupAt: new Date("2026-12-04T15:00:00Z"),
  returnAt: new Date("2026-12-07T11:00:00Z"),
};

export function WeekendAvailabilityDemo() {
  const [selectedKitId, setSelectedKitId] = useState<string>(SAFARI_KIT.id);

  const itemsById = useMemo(
    () => new Map<string, InventoryItem>(DEMO_ITEMS.map((item) => [item.id, item])),
    [],
  );

  const kitsById = useMemo(
    () => new Map<string, KitDefinition>(DEMO_KITS.map((kit) => [kit.id, kit])),
    [],
  );

  const activeKit = useMemo(
    () => DEMO_KITS.find((kit) => kit.id === selectedKitId) ?? SAFARI_KIT,
    [selectedKitId],
  );

  const check = useMemo(
    () =>
      validateBookingAvailability({
        organizationId: ORG_ID,
        lines: [{ kitId: activeKit.id, quantity: activeKit.requestedQty }],
        window: DEMO_WINDOW,
        itemsById,
        kitsById,
        bookings: EXISTING_WEEKEND_BOOKINGS,
      }),
    [activeKit, itemsById, kitsById],
  );

  const panelFree = useMemo(
    () =>
      getAvailableQuantity({
        item: PANEL_ITEM,
        window: DEMO_WINDOW,
        bookings: EXISTING_WEEKEND_BOOKINGS,
        kitsById,
      }),
    [kitsById],
  );

  const financials = useMemo(() => {
    const payments: PaymentRecord[] = [
      {
        id: "demo-sinal",
        kind: "deposit",
        status: "paid",
        amountCents: reaisToCents(activeKit.depositReais),
      },
    ];
    return calculateBookingFinancials(reaisToCents(activeKit.priceReais), payments);
  }, [activeKit]);

  const firstConflict = check.conflicts[0];

  return (
    <aside
      aria-label="Simulador de disponibilidade de fim de semana"
      className="rounded-md border border-border bg-card p-6 text-foreground"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Motor de disponibilidade ao vivo
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-foreground">
            Fim de semana Sex 14h → Seg 12h
          </h2>
        </div>
        {check.ok ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-primary bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Disponível
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-destructive bg-secondary px-2.5 py-1 text-xs font-bold text-destructive">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Conflito bloqueado
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Teste a explosão de kits no mesmo acervo
        </p>
        <div
          role="group"
          aria-label="Escolher tema de kit"
          className="mt-2 grid grid-cols-3 gap-2"
        >
          {DEMO_KITS.map((kit) => {
            const selected = kit.id === activeKit.id;
            const btnStyle = selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-background text-foreground hover:bg-secondary";
            return (
              <button
                key={kit.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedKitId(kit.id)}
                className={`touch-target rounded-md border px-2 text-sm font-bold transition-colors ${btnStyle}`}
              >
                {kit.themeLabel}
              </button>
            );
          })}
        </div>
      </div>

      <dl className="mt-5 divide-y divide-border border-y border-border text-sm">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-muted-foreground">Kit selecionado</dt>
          <dd className="font-semibold text-foreground">{activeKit.name}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-muted-foreground">Estrutura Painel Redondo 1,5m</dt>
          <dd className="tabular font-semibold text-foreground">
            5 total · 4 reservadas · {panelFree} livre
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Buffer preparo + limpeza
          </dt>
          <dd className="tabular font-semibold text-foreground">4h + 12h (16h)</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-muted-foreground">Pedido vs saldo real</dt>
          <dd className="tabular font-semibold text-foreground">
            Precisa {activeKit.requestedQty} · Livre {panelFree}
          </dd>
        </div>
      </dl>

      {!check.ok && firstConflict ? (
        <p className="mt-3 text-sm font-semibold text-destructive">
          Bloqueio automático: {firstConflict.itemName} pede {firstConflict.requiredQty} unidades,
          mas só resta {firstConflict.availableQty} livre neste período.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-md bg-secondary p-3 text-left">
          <div>
            <p className="text-xs text-muted-foreground">Contratado</p>
            <p className="tabular text-sm font-bold text-foreground">
              {formatCentsBRL(financials.contractedCents)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Sinal pago</p>
            <p className="tabular text-sm font-bold text-primary">
              {formatCentsBRL(financials.receivedRevenueCents)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Saldo</p>
            <p className="tabular text-sm font-bold text-foreground">
              {formatCentsBRL(financials.pendingBalanceCents)}
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}

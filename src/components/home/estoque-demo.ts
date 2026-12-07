import {
  getAvailableQuantity,
  validateBookingAvailability,
  type AvailabilityCheckResult,
  type BookingAllocation,
  type InventoryItem,
  type KitDefinition,
  type OrderLine,
  type TimeWindow,
} from "@/lib/domain";

/*
 * Dados de demonstração do "estoque do sábado" da home.
 * Só os dados são de exemplo: toda conta de disponibilidade passa pelo motor real de
 * src/lib/domain (getAvailableQuantity e validateBookingAvailability).
 */

export const ORG_DEMO = "org-demo-festa-facil";

const HORA_MS = 60 * 60 * 1000;
const DIA_MS = 24 * HORA_MS;
// São Paulo está em UTC-3 o ano inteiro desde 2019 (sem horário de verão).
const SAO_PAULO_OFFSET_MS = 3 * HORA_MS;
const MESES = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
] as const;

function peca(id: string, name: string, totalQty: number): InventoryItem {
  return {
    id,
    organizationId: ORG_DEMO,
    name,
    kind: "reusable",
    totalQty,
    maintenanceQty: 0,
    damagedQty: 0,
    lostQty: 0,
    prepHours: 4,
    cleanupHours: 12,
    active: true,
  };
}

export const ITENS_DEMO: ReadonlyArray<InventoryItem> = [
  peca("painel", "Painel redondo 2 m", 6),
  peca("cilindros", "Trio de cilindros", 8),
  peca("arco", "Arco desconstruído", 4),
  peca("cavalete", "Mesa cavalete", 5),
  peca("capa", "Capa temática Safari", 3),
  peca("boleira", "Boleira de vidro", 12),
];

export const PRECO_CENTS: Readonly<Record<string, number>> = {
  painel: 8500,
  cilindros: 9500,
  arco: 22000,
  cavalete: 14000,
  capa: 4500,
  boleira: 1800,
};

// Unidades já reservadas por outras festas em cada um dos próximos sábados.
const RESERVADO_POR_SABADO: Readonly<Record<string, ReadonlyArray<number>>> = {
  painel: [4, 6, 2, 1, 3, 5, 2, 0],
  cilindros: [5, 7, 3, 2, 6, 8, 4, 1],
  arco: [2, 4, 1, 0, 2, 3, 1, 0],
  cavalete: [3, 4, 2, 1, 2, 5, 1, 1],
  capa: [1, 3, 0, 0, 2, 2, 1, 0],
  boleira: [6, 10, 4, 2, 7, 11, 5, 3],
};

export const PEDIDO_INICIAL: Readonly<Record<string, number>> = {
  painel: 1,
  cilindros: 2,
  boleira: 3,
};

const SEM_KITS: ReadonlyMap<string, KitDefinition> = new Map();
const ITENS_POR_ID: ReadonlyMap<string, InventoryItem> = new Map(
  ITENS_DEMO.map((item) => [item.id, item]),
);

export interface SabadoDemo {
  /** Data do sábado em ISO (AAAA-MM-DD), no relógio de São Paulo. */
  id: string;
  dia: string;
  mes: string;
  /** Retirada na sexta às 14h, devolução na segunda às 12h (horário de São Paulo). */
  janela: TimeWindow;
}

export interface LinhaEstoque {
  item: InventoryItem;
  precoCents: number;
  livre: number;
  reservado: number;
  quer: number;
  seu: number;
  falta: number;
}

export interface EstoqueDoSabado {
  linhas: ReadonlyArray<LinhaEstoque>;
  check: AvailabilityCheckResult;
  totalCents: number;
  pecas: number;
}

/** Os próximos sábados a partir de `agora`, sempre no futuro, no relógio de São Paulo. */
export function proximosSabados(agora: Date, quantos: number): SabadoDemo[] {
  // Campos UTC desta data equivalem ao relógio de parede de São Paulo.
  const relogio = new Date(agora.getTime() - SAO_PAULO_OFFSET_MS);
  const meiaNoite = Date.UTC(
    relogio.getUTCFullYear(),
    relogio.getUTCMonth(),
    relogio.getUTCDate(),
  );
  const ateSabado = (6 - relogio.getUTCDay() + 7) % 7 || 7;

  const lista: SabadoDemo[] = [];
  for (let i = 0; i < quantos; i += 1) {
    const sabadoNoRelogio = meiaNoite + (ateSabado + i * 7) * DIA_MS;
    const data = new Date(sabadoNoRelogio);
    const instante = sabadoNoRelogio + SAO_PAULO_OFFSET_MS;
    lista.push({
      id: data.toISOString().slice(0, 10),
      dia: String(data.getUTCDate()).padStart(2, "0"),
      mes: MESES[data.getUTCMonth()] ?? "",
      janela: {
        pickupAt: new Date(instante - 10 * HORA_MS),
        returnAt: new Date(instante + 2 * DIA_MS + 12 * HORA_MS),
      },
    });
  }
  return lista;
}

/** Uma reserva confirmada por sábado, com as unidades já tomadas por outras festas. */
export function reservasDemo(sabados: ReadonlyArray<SabadoDemo>): BookingAllocation[] {
  return sabados.map((sabado, indice) => {
    const lines: OrderLine[] = [];
    for (const item of ITENS_DEMO) {
      const serie = RESERVADO_POR_SABADO[item.id] ?? [];
      const quantity = serie.length > 0 ? (serie[indice % serie.length] ?? 0) : 0;
      if (quantity > 0) {
        lines.push({ itemId: item.id, quantity });
      }
    }
    return {
      bookingId: `demo-${sabado.id}`,
      organizationId: ORG_DEMO,
      status: "confirmed" as const,
      pickupAt: sabado.janela.pickupAt,
      returnAt: sabado.janela.returnAt,
      lines,
    };
  });
}

export function linhasDoPedido(pedido: Readonly<Record<string, number>>): OrderLine[] {
  const lines: OrderLine[] = [];
  for (const item of ITENS_DEMO) {
    const quantity = pedido[item.id] ?? 0;
    if (quantity > 0) {
      lines.push({ itemId: item.id, quantity });
    }
  }
  return lines;
}

export function estoqueDoSabado(params: {
  sabado: SabadoDemo;
  reservas: ReadonlyArray<BookingAllocation>;
  pedido: Readonly<Record<string, number>>;
}): EstoqueDoSabado {
  const { sabado, reservas, pedido } = params;

  const linhas = ITENS_DEMO.map((item): LinhaEstoque => {
    const livre = getAvailableQuantity({
      item,
      window: sabado.janela,
      bookings: reservas,
      kitsById: SEM_KITS,
    });
    const quer = pedido[item.id] ?? 0;
    return {
      item,
      precoCents: PRECO_CENTS[item.id] ?? 0,
      livre,
      reservado: Math.max(0, item.totalQty - livre),
      quer,
      seu: Math.min(quer, livre),
      falta: Math.max(0, quer - livre),
    };
  });

  const check = validateBookingAvailability({
    organizationId: ORG_DEMO,
    lines: linhasDoPedido(pedido),
    window: sabado.janela,
    itemsById: ITENS_POR_ID,
    kitsById: SEM_KITS,
    bookings: reservas,
  });

  return {
    linhas,
    check,
    totalCents: linhas.reduce((soma, linha) => soma + linha.quer * linha.precoCents, 0),
    pecas: linhas.reduce((soma, linha) => soma + linha.quer, 0),
  };
}

/** Fração do acervo já reservada no sábado, de 0 a 1. */
export function ocupacaoDoSabado(
  sabado: SabadoDemo,
  reservas: ReadonlyArray<BookingAllocation>,
): number {
  let total = 0;
  let livre = 0;
  for (const item of ITENS_DEMO) {
    total += item.totalQty;
    livre += getAvailableQuantity({
      item,
      window: sabado.janela,
      bookings: reservas,
      kitsById: SEM_KITS,
    });
  }
  return total === 0 ? 0 : (total - livre) / total;
}

/** Índice do sábado mais próximo de `atual` em que o pedido inteiro cabe, ou null. */
export function sabadoLivreMaisProximo(params: {
  sabados: ReadonlyArray<SabadoDemo>;
  atual: number;
  reservas: ReadonlyArray<BookingAllocation>;
  pedido: Readonly<Record<string, number>>;
}): number | null {
  const { sabados, atual, reservas, pedido } = params;
  const lines = linhasDoPedido(pedido);

  const cabe = (indice: number): boolean => {
    const sabado = sabados[indice];
    if (!sabado) {
      return false;
    }
    return validateBookingAvailability({
      organizationId: ORG_DEMO,
      lines,
      window: sabado.janela,
      itemsById: ITENS_POR_ID,
      kitsById: SEM_KITS,
      bookings: reservas,
    }).ok;
  };

  for (let distancia = 1; distancia < sabados.length; distancia += 1) {
    if (cabe(atual + distancia)) {
      return atual + distancia;
    }
    if (cabe(atual - distancia)) {
      return atual - distancia;
    }
  }
  return null;
}

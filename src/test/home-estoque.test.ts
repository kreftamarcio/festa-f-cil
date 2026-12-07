import { describe, expect, it } from "vitest";
import { intervalsOverlap } from "@/lib/domain";
import {
  ITENS_DEMO,
  ORG_DEMO,
  PEDIDO_INICIAL,
  estoqueDoSabado,
  linhasDoPedido,
  ocupacaoDoSabado,
  proximosSabados,
  reservasDemo,
  sabadoLivreMaisProximo,
} from "@/components/home/estoque-demo";

// Segunda-feira, 7 de dezembro de 2026, 18h em São Paulo.
const AGORA = new Date("2026-12-07T21:00:00Z");

describe("Estoque do sábado da home (motor real de src/lib/domain)", () => {
  const sabados = proximosSabados(AGORA, 8);
  const reservas = reservasDemo(sabados);

  it("lista os próximos 8 sábados, com retirada na sexta 14h e devolução na segunda 12h", () => {
    expect(sabados.map((s) => `${s.dia} ${s.mes}`)).toEqual([
      "12 dez",
      "19 dez",
      "26 dez",
      "02 jan",
      "09 jan",
      "16 jan",
      "23 jan",
      "30 jan",
    ]);
    expect(sabados[0]?.id).toBe("2026-12-12");
    expect(sabados[0]?.janela.pickupAt.toISOString()).toBe("2026-12-11T17:00:00.000Z");
    expect(sabados[0]?.janela.returnAt.toISOString()).toBe("2026-12-14T15:00:00.000Z");
  });

  it("nunca devolve o próprio dia quando hoje é sábado", () => {
    const sabado = new Date("2026-12-12T15:00:00Z");
    expect(proximosSabados(sabado, 1)[0]?.id).toBe("2026-12-19");
  });

  it("mantém fins de semana vizinhos independentes mesmo com preparo e limpeza", () => {
    const [primeiro, segundo] = sabados;
    expect(primeiro).toBeDefined();
    expect(segundo).toBeDefined();
    if (!primeiro || !segundo) {
      return;
    }
    expect(
      intervalsOverlap(
        primeiro.janela.pickupAt,
        primeiro.janela.returnAt,
        segundo.janela.pickupAt,
        segundo.janela.returnAt,
        4,
        12,
      ),
    ).toBe(false);
  });

  it("deixa o pedido inicial caber no primeiro sábado", () => {
    const primeiro = sabados[0];
    expect(primeiro).toBeDefined();
    if (!primeiro) {
      return;
    }
    const estoque = estoqueDoSabado({ sabado: primeiro, reservas, pedido: PEDIDO_INICIAL });

    expect(estoque.check.ok).toBe(true);
    expect(estoque.pecas).toBe(6);
    expect(estoque.totalCents).toBe(32900);
    const painel = estoque.linhas.find((l) => l.item.id === "painel");
    expect(painel).toMatchObject({ livre: 2, reservado: 4, quer: 1, seu: 1, falta: 0 });
  });

  it("barra o conflito no segundo sábado e aponta o que falta", () => {
    const segundo = sabados[1];
    expect(segundo).toBeDefined();
    if (!segundo) {
      return;
    }
    const estoque = estoqueDoSabado({ sabado: segundo, reservas, pedido: PEDIDO_INICIAL });

    expect(estoque.check.ok).toBe(false);
    expect(
      estoque.check.conflicts.map((c) => [c.itemId, c.requiredQty - c.availableQty]),
    ).toEqual([
      ["painel", 1],
      ["cilindros", 1],
      ["boleira", 1],
    ]);
    expect(sabadoLivreMaisProximo({ sabados, atual: 1, reservas, pedido: PEDIDO_INICIAL })).toBe(2);
  });

  it("tira do estoque o que foi reservado na sessão", () => {
    const primeiro = sabados[0];
    expect(primeiro).toBeDefined();
    if (!primeiro) {
      return;
    }
    const comReserva = [
      ...reservas,
      {
        bookingId: "sessao-1",
        organizationId: ORG_DEMO,
        status: "confirmed" as const,
        pickupAt: primeiro.janela.pickupAt,
        returnAt: primeiro.janela.returnAt,
        lines: linhasDoPedido(PEDIDO_INICIAL),
      },
    ];
    const antes = estoqueDoSabado({ sabado: primeiro, reservas, pedido: {} });
    const depois = estoqueDoSabado({ sabado: primeiro, reservas: comReserva, pedido: {} });

    const livre = (estoque: typeof antes, id: string) =>
      estoque.linhas.find((l) => l.item.id === id)?.livre;
    expect(livre(antes, "cilindros")).toBe(3);
    expect(livre(depois, "cilindros")).toBe(1);
    expect(ocupacaoDoSabado(primeiro, comReserva)).toBeGreaterThan(
      ocupacaoDoSabado(primeiro, reservas),
    );
  });

  it("mantém cada peça do acervo com preço e série de reservas", () => {
    const primeiro = sabados[0];
    expect(primeiro).toBeDefined();
    if (!primeiro) {
      return;
    }
    const estoque = estoqueDoSabado({ sabado: primeiro, reservas, pedido: {} });
    expect(estoque.linhas).toHaveLength(ITENS_DEMO.length);
    for (const linha of estoque.linhas) {
      expect(linha.precoCents).toBeGreaterThan(0);
      expect(linha.reservado + linha.livre).toBe(linha.item.totalQty);
    }
  });
});

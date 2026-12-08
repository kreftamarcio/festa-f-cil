import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { AlertTriangle, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { formatCentsBRL, type BookingAllocation } from "@/lib/domain";
import {
  ORG_DEMO,
  PEDIDO_INICIAL,
  estoqueDoSabado,
  linhasDoPedido,
  ocupacaoDoSabado,
  proximosSabados,
  reservasDemo,
  sabadoLivreMaisProximo,
  type LinhaEstoque,
  type SabadoDemo,
} from "./estoque-demo";

const CELULA = {
  reservado: "border-caneta bg-caneta",
  seu: "border-foreground bg-field",
  livre: "border-input bg-card",
  falta: "border-dashed border-destructive bg-transparent",
} as const;

type TipoCelula = keyof typeof CELULA;

/** Um quadrado por unidade do acervo. A contagem escrita fica ao lado, fora daqui. */
function Celulas({ linha }: { linha: LinhaEstoque }) {
  const tipos: TipoCelula[] = [];
  for (let i = 0; i < linha.item.totalQty; i += 1) {
    if (i < linha.reservado) {
      tipos.push("reservado");
    } else if (i < linha.reservado + linha.seu) {
      tipos.push("seu");
    } else {
      tipos.push("livre");
    }
  }
  for (let i = 0; i < linha.falta; i += 1) {
    tipos.push("falta");
  }

  return (
    <div aria-hidden="true" className="flex flex-wrap gap-1">
      {tipos.map((tipo, i) => (
        <span
          key={i}
          className={`h-5 w-5 rounded-md border transition-colors duration-200 ease-[var(--ease-spring)] md:h-6 md:w-6 ${CELULA[tipo]}`}
        />
      ))}
    </div>
  );
}

function plural(quantidade: number, um: string, varios: string): string {
  return `${quantidade} ${quantidade === 1 ? um : varios}`;
}

/**
 * O estoque do sábado: escolha a data no trilho e veja o acervo ficar livre ou reservado.
 * Os dados são de demonstração; a conta de disponibilidade é do motor de src/lib/domain.
 */
export function EstoqueAoVivo() {
  const [sabados] = useState<SabadoDemo[]>(() => proximosSabados(new Date(), 8));
  const reservasBase = useMemo(() => reservasDemo(sabados), [sabados]);
  const [reservasDaSessao, setReservasDaSessao] = useState<BookingAllocation[]>([]);
  const reservas = useMemo(
    () => [...reservasBase, ...reservasDaSessao],
    [reservasBase, reservasDaSessao],
  );
  const [indice, setIndice] = useState(0);
  const [pedido, setPedido] = useState<Readonly<Record<string, number>>>(PEDIDO_INICIAL);
  const [feito, setFeito] = useState<{ data: string; pecas: number } | null>(null);
  const arrastando = useRef(false);

  useEffect(() => {
    const solta = () => {
      arrastando.current = false;
    };
    window.addEventListener("pointerup", solta);
    return () => window.removeEventListener("pointerup", solta);
  }, []);

  const sabado = sabados[indice];
  if (!sabado) {
    return null;
  }

  const estoque = estoqueDoSabado({ sabado, reservas, pedido });
  const conflitos = estoque.check.conflicts;
  const data = `${sabado.dia} ${sabado.mes}`;
  const proximoLivre =
    conflitos.length > 0
      ? sabadoLivreMaisProximo({ sabados, atual: indice, reservas, pedido })
      : null;
  const sabadoLivre = proximoLivre === null ? undefined : sabados[proximoLivre];

  const escolhe = (novo: number) => {
    setFeito(null);
    setIndice(novo);
  };

  const muda = (itemId: string, delta: number, maximo: number) => {
    setFeito(null);
    setPedido((atual) => ({
      ...atual,
      [itemId]: Math.max(0, Math.min(maximo, (atual[itemId] ?? 0) + delta)),
    }));
  };

  const reserva = () => {
    const lines = linhasDoPedido(pedido);
    if (lines.length === 0 || conflitos.length > 0) {
      return;
    }
    setReservasDaSessao((atuais) => [
      ...atuais,
      {
        bookingId: `sessao-${atuais.length + 1}`,
        organizationId: ORG_DEMO,
        status: "confirmed",
        pickupAt: sabado.janela.pickupAt,
        returnAt: sabado.janela.returnAt,
        lines,
      },
    ]);
    setFeito({ data, pecas: estoque.pecas });
    setPedido({});
  };

  const teclaNoTrilho = (evento: KeyboardEvent<HTMLDivElement>) => {
    let novo = indice;
    if (evento.key === "ArrowRight" || evento.key === "ArrowDown") {
      novo = Math.min(sabados.length - 1, indice + 1);
    } else if (evento.key === "ArrowLeft" || evento.key === "ArrowUp") {
      novo = Math.max(0, indice - 1);
    } else {
      return;
    }
    evento.preventDefault();
    escolhe(novo);
    const alvo = evento.currentTarget.children.item(novo);
    if (alvo instanceof HTMLElement) {
      alvo.focus();
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 md:px-8">
        <h2 className="rotulo font-normal tracking-normal text-foreground">Estoque do sábado</h2>
        <p className="rotulo">Dados de demonstração. Arraste pelos sábados ou use as setas.</p>
      </div>

      <div
        role="radiogroup"
        aria-label="Sábado da festa"
        className="grid touch-none select-none grid-cols-4 border-y border-border md:grid-cols-8"
        onKeyDown={teclaNoTrilho}
      >
        {sabados.map((s, i) => {
          const ativo = i === indice;
          const ocupacao = ocupacaoDoSabado(s, reservas);
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={ativo}
              aria-label={`Sábado, ${s.dia} de ${s.mes}: ${Math.round(ocupacao * 100)}% do acervo reservado`}
              tabIndex={ativo ? 0 : -1}
              onPointerDown={() => {
                arrastando.current = true;
                escolhe(i);
              }}
              onPointerEnter={() => {
                if (arrastando.current) {
                  escolhe(i);
                }
              }}
              onClick={() => escolhe(i)}
              className="relative border-r border-border px-3 py-3 text-left transition-colors duration-150 last:border-r-0 hover:bg-secondary md:py-4"
            >
              {ativo ? (
                <motion.span
                  layoutId="sabado-escolhido"
                  className="absolute inset-0 border-t-2 border-foreground bg-field"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              ) : null}
              <span className="relative block text-foreground">
                <span className="rotulo block">sáb</span>
                <span
                  className={`tabular block font-display text-3xl md:text-4xl ${ativo ? "font-bold" : "font-light"}`}
                >
                  {s.dia}
                </span>
                <span className="rotulo block text-foreground">{s.mes}</span>
                <span className="mt-2 block h-1 w-full bg-input">
                  <span
                    className="block h-1 bg-caneta transition-[width] duration-250 ease-[var(--ease-spring)]"
                    style={{ width: `${Math.round(ocupacao * 100)}%` }}
                  />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <ul>
        {estoque.linhas.map((linha) => (
          <li
            key={linha.item.id}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b border-border px-4 py-3 md:grid-cols-[14rem_1fr_9rem_auto] md:px-8"
          >
            <div>
              <p className="text-base text-foreground">{linha.item.name}</p>
              <p className="rotulo">{formatCentsBRL(linha.precoCents)}</p>
            </div>
            <div className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto">
              <Celulas linha={linha} />
            </div>
            <p
              className={`rotulo col-span-2 row-start-3 md:col-span-1 md:row-start-auto ${linha.falta > 0 ? "text-destructive" : ""}`}
            >
              {linha.falta > 0
                ? `${linha.falta === 1 ? "falta" : "faltam"} ${linha.falta}`
                : `${plural(linha.livre - linha.seu, "livre", "livres")} de ${linha.item.totalQty}`}
            </p>
            <div className="col-start-2 row-start-1 flex items-center gap-1 md:col-start-auto md:row-start-auto">
              <button
                type="button"
                aria-label={`Tirar um: ${linha.item.name}`}
                disabled={linha.quer === 0}
                onClick={() => muda(linha.item.id, -1, linha.item.totalQty)}
                className="touch-target extend-touch-target grid place-items-center rounded-md border border-input text-foreground transition-colors duration-150 hover:bg-secondary disabled:opacity-40"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="tabular w-8 text-center text-base text-foreground">
                {linha.quer}
              </span>
              <button
                type="button"
                aria-label={`Pôr um: ${linha.item.name}`}
                disabled={linha.quer >= linha.item.totalQty}
                onClick={() => muda(linha.item.id, 1, linha.item.totalQty)}
                className="touch-target extend-touch-target grid place-items-center rounded-md border border-input text-foreground transition-colors duration-150 hover:bg-secondary disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 px-4 py-6 md:grid-cols-[1fr_auto] md:items-end md:px-8">
        <div>
          <ul className="rotulo flex flex-wrap gap-x-5 gap-y-1">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 rounded-md bg-caneta" />
              reservado por outras festas
            </li>
            <li className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-md border border-foreground bg-field"
              />
              na sua festa
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 rounded-md border border-input bg-card" />
              livre
            </li>
          </ul>

          <div role="status" className="mt-4 min-h-14 text-base">
            {feito ? (
              <p className="flex items-start gap-2 text-livre">
                <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Reservado. {plural(feito.pecas, "peça saiu", "peças saíram")} do estoque de{" "}
                  {feito.data}.
                </span>
              </p>
            ) : conflitos.length > 0 ? (
              <p className="flex items-start gap-2 text-destructive">
                <AlertTriangle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Conflito bloqueado em {data}:{" "}
                  {conflitos
                    .map((c) => `${c.requiredQty - c.availableQty} × ${c.itemName}`)
                    .join(", ")}
                  .
                </span>
              </p>
            ) : estoque.pecas === 0 ? (
              <p className="text-muted-foreground">
                Ponha uma peça na festa para ver o estoque reagir.
              </p>
            ) : (
              <p className="flex items-start gap-2 text-livre">
                <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tudo livre em {data}. Dá para confirmar.</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 md:items-end">
          <p className="text-base text-muted-foreground">
            {plural(estoque.pecas, "peça", "peças")} ·{" "}
            <span className="tabular font-mono text-2xl text-foreground">
              {formatCentsBRL(estoque.totalCents)}
            </span>
          </p>
          {conflitos.length > 0 && proximoLivre !== null && sabadoLivre ? (
            <button
              type="button"
              onClick={() => escolhe(proximoLivre)}
              className="touch-target extend-touch-target inline-flex items-center justify-center gap-2 rounded-md border border-foreground px-5 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
            >
              Ir para {sabadoLivre.dia} {sabadoLivre.mes}, que está livre
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={estoque.pecas === 0 || conflitos.length > 0}
              onClick={reserva}
              className="touch-target extend-touch-target rounded-md border border-foreground bg-field px-5 text-base text-field-foreground transition-opacity duration-150 hover:opacity-90 disabled:opacity-40"
            >
              Reservar sáb {data}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Check } from "lucide-react";
import { STRIPE_PLANS } from "@/lib/stripe";
import {
  ORDEM_DOS_PLANOS,
  TEXTO_DOS_PLANOS,
  descontoAnualPct,
  precoPorMesCents,
  reaisSemSimbolo,
  type Cobranca,
} from "./planos-home";

const COBRANCAS: ReadonlyArray<{ id: Cobranca; nome: string }> = [
  { id: "mensal", nome: "Mensal" },
  { id: "anual", nome: "Anual" },
];

/** Planos com preço na página. O botão de assinar entra no PR 3, junto com o checkout. */
export function HomePlanos() {
  const [cobranca, setCobranca] = useState<Cobranca>("mensal");

  return (
    <div>
      <div className="px-4 pb-6 md:px-8">
        <div role="group" aria-label="Cobrança" className="inline-flex border border-input">
          {COBRANCAS.map((opcao) => {
            const ativa = cobranca === opcao.id;
            return (
              <button
                key={opcao.id}
                type="button"
                aria-pressed={ativa}
                onClick={() => setCobranca(opcao.id)}
                className={`touch-target inline-flex items-center gap-2 px-5 text-base ${ativa ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary"}`}
              >
                {ativa ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                {opcao.nome}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="grid border-t border-border md:grid-cols-3">
        {ORDEM_DOS_PLANOS.map((codigo) => {
          const plano = STRIPE_PLANS[codigo];
          const texto = TEXTO_DOS_PLANOS[codigo];
          const desconto = descontoAnualPct(codigo);
          return (
            <li
              key={codigo}
              className="flex flex-col border-b border-border p-4 last:border-b-0 md:border-b-0 md:border-r md:p-8 md:last:border-r-0"
            >
              <h3 className="text-xl font-normal text-foreground">{plano.name}</h3>
              <p className="mt-1 text-base text-muted-foreground md:min-h-14">{texto.resumo}</p>
              <p className="mt-6 flex items-baseline gap-2 text-foreground">
                <span className="rotulo">R$</span>
                <span className="tabular font-display text-6xl font-light">
                  {reaisSemSimbolo(precoPorMesCents(codigo, cobranca))}
                </span>
                <span className="text-base text-muted-foreground">por mês</span>
              </p>
              <p className="rotulo mt-2 min-h-10">
                {cobranca === "mensal"
                  ? "Cobrança mensal."
                  : desconto > 0
                    ? `No plano anual: ${desconto}% a menos que no mensal.`
                    : "No plano anual."}
              </p>
              <ul className="mt-6 space-y-2 text-base text-foreground">
                {texto.itens.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-6 md:px-8">
        <p className="max-w-xl text-base text-muted-foreground">
          A assinatura online ainda não abriu nesta página. Enquanto isso, o estoque de
          demonstração está liberado.
        </p>
        <a
          href="#estoque"
          className="touch-target inline-flex items-center justify-center rounded-md border border-foreground px-5 text-base text-foreground hover:bg-secondary"
        >
          Testar um sábado
        </a>
      </div>
    </div>
  );
}

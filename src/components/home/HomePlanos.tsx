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

/** Planos com preço na página. O checkout online entra no PR 3, após definir cobrança e teste. */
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
                className={`touch-target extend-touch-target inline-flex items-center gap-2 px-5 text-base transition-colors duration-150 ${ativa ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary"}`}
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
          const indicado = Boolean(texto.indicado);

          return (
            <li
              key={codigo}
              className={`flex flex-col border-b border-border p-4 last:border-b-0 md:border-b-0 md:border-r md:p-8 md:last:border-r-0 ${indicado ? "border-t-2 border-t-foreground md:border-t-2" : ""}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xl font-normal text-foreground">{plano.name}</h3>
                {indicado ? <span className="rotulo text-foreground">Plano indicado</span> : null}
              </div>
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

              <div className="mt-auto pt-8">
                <a
                  href="#estoque"
                  className={`touch-target extend-touch-target inline-flex w-full items-center justify-center rounded-md px-5 text-base transition-colors duration-150 ${indicado ? "border border-foreground bg-field text-field-foreground hover:opacity-90" : "border border-foreground text-foreground hover:bg-secondary"}`}
                >
                  Testar no estoque
                </a>
                <p className="mt-3 text-base text-muted-foreground">{texto.paraQuem}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-6 md:px-8">
        <p className="max-w-xl text-base text-muted-foreground">
          A assinatura online abre na próxima etapa. Enquanto isso, o estoque de demonstração está
          liberado sem cadastro.
        </p>
        <a
          href="#estoque"
          className="touch-target extend-touch-target inline-flex items-center justify-center rounded-md border border-foreground px-5 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
        >
          Testar um sábado
        </a>
      </div>
    </div>
  );
}

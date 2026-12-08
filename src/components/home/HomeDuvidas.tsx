import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";

const DUVIDAS = [
  {
    pergunta: "Como o estoque por período evita reserva duplicada?",
    resposta:
      "Cada peça fica bloqueada na janela inteira: retirada, evento, devolução e limpeza. Se outro pedido cair na mesma janela, o sistema recusa antes de você confirmar.",
  },
  {
    pergunta: "Funciona no celular, no meio do atendimento?",
    resposta:
      "Sim. A tela foi pensada para o polegar: você consulta o sábado, monta o orçamento e envia pelo WhatsApp sem abrir o computador.",
  },
  {
    pergunta: "Posso trazer meus dados da planilha?",
    resposta: "Sim. Você importa clientes e acervo de uma planilha e mantém o histórico.",
  },
  {
    pergunta: "Posso trocar entre mensal e anual ou cancelar quando quiser?",
    resposta:
      "Quando a assinatura online abrir na próxima etapa, você poderá mudar de plano, alternar entre mensal e anual ou cancelar direto na conta, sem falar com vendedor e com exportação dos seus dados.",
  },
  {
    pergunta: "Como os planos acompanham o crescimento do meu acervo?",
    resposta:
      "Cada plano define o limite mensal de eventos e os módulos liberados. Quando o faturamento online estiver ativo, você começa no plano que cabe hoje e sobe quando o volume pedir.",
  },
] as const;

/** Dúvidas em sanfona: primeira aberta, uma aberta por vez e sinal + / -. */
export function HomeDuvidas() {
  const base = useId();
  const [aberta, setAberta] = useState(0);

  return (
    <ul className="border-t border-border">
      {DUVIDAS.map((duvida, i) => {
        const estaAberta = aberta === i;
        return (
          <li key={duvida.pergunta} className="border-b border-border last:border-b-0">
            <h3 className="font-sans text-lg font-normal tracking-normal">
              <button
                type="button"
                id={`${base}-pergunta-${i}`}
                aria-expanded={estaAberta}
                aria-controls={`${base}-resposta-${i}`}
                onClick={() => setAberta(estaAberta ? -1 : i)}
                className="extend-touch-target flex min-h-16 w-full items-center justify-between gap-4 px-4 py-4 text-left text-foreground transition-colors duration-200 hover:bg-secondary md:px-8"
              >
                <span>{duvida.pergunta}</span>
                {estaAberta ? (
                  <Minus className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                ) : (
                  <Plus className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
              </button>
            </h3>
            <div
              id={`${base}-resposta-${i}`}
              role="region"
              aria-labelledby={`${base}-pergunta-${i}`}
              hidden={!estaAberta}
            >
              <p className="max-w-2xl px-4 pb-6 text-base leading-relaxed text-muted-foreground md:px-8">
                {duvida.resposta}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

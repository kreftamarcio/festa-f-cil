import { useId, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { formatCentsBRL } from "@/lib/domain";
import { ITENS_DEMO, PEDIDO_INICIAL, PRECO_CENTS } from "./estoque-demo";

/*
 * Os quatro módulos, cada um com uma telinha de exemplo que dá para mexer.
 * Os números são de demonstração e saem do mesmo pedido do estoque do sábado.
 */

const ENTREGA_CENTS = 4000;

const LINHAS_DO_ORCAMENTO = [
  ...ITENS_DEMO.flatMap((item) => {
    const quantidade = PEDIDO_INICIAL[item.id] ?? 0;
    const preco = PRECO_CENTS[item.id] ?? 0;
    return quantidade > 0 ? [{ nome: item.name, quantidade, cents: quantidade * preco }] : [];
  }),
  { nome: "Entrega", quantidade: 1, cents: ENTREGA_CENTS },
];

const TOTAL_DO_ORCAMENTO = LINHAS_DO_ORCAMENTO.reduce((soma, linha) => soma + linha.cents, 0);

function Orcamento() {
  const [sinal, setSinal] = useState(30);
  const entrada = Math.round((TOTAL_DO_ORCAMENTO * sinal) / 100);

  return (
    <div>
      <p className="rotulo">Orçamento 0142 · Aniversário da Lia</p>
      <table className="mt-4 w-full text-base text-foreground">
        <caption className="sr-only">Itens do orçamento de exemplo</caption>
        <tbody>
          {LINHAS_DO_ORCAMENTO.map((linha) => (
            <tr key={linha.nome} className="border-b border-border">
              <th scope="row" className="py-2 text-left font-normal">
                {linha.nome}
              </th>
              <td className="rotulo py-2 text-right">{linha.quantidade} ×</td>
              <td className="tabular py-2 text-right font-mono">{formatCentsBRL(linha.cents)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row" className="py-3 text-left text-lg font-normal">
              Total
            </th>
            <td />
            <td className="tabular py-3 text-right font-mono text-lg">
              {formatCentsBRL(TOTAL_DO_ORCAMENTO)}
            </td>
          </tr>
        </tbody>
      </table>
      <label className="mt-2 block text-base text-foreground">
        <span className="flex flex-wrap justify-between gap-x-4">
          <span>Sinal de {sinal}%</span>
          <span className="tabular font-mono">
            {formatCentsBRL(entrada)} agora · {formatCentsBRL(TOTAL_DO_ORCAMENTO - entrada)} na
            retirada
          </span>
        </span>
        <input
          type="range"
          min={20}
          max={50}
          step={5}
          value={sinal}
          onChange={(evento: ChangeEvent<HTMLInputElement>) =>
            setSinal(Number(evento.target.value))
          }
          className="mt-2 h-12 w-full accent-foreground"
        />
      </label>
    </div>
  );
}

const RABISCO =
  "M8 48 C 22 10, 40 10, 38 44 S 60 20, 70 40 S 86 58, 96 30 S 112 8, 118 44 S 140 52, 150 34 S 170 20, 182 42 S 214 50, 232 30 S 262 26, 306 40";

function Contrato() {
  const [assinado, setAssinado] = useState(false);
  const semMovimento = useReducedMotion();

  return (
    <div>
      <p className="rotulo">Contrato de locação · reserva 0142</p>
      <ol className="mt-4 list-inside list-decimal space-y-2 text-base text-foreground">
        <li>Retirada na sexta, das 14h às 18h. Devolução na segunda, até 12h.</li>
        <li>Peça avariada é cobrada pelo valor de reposição da tabela anexa.</li>
        <li>O sinal confirma a reserva e bloqueia o acervo na data.</li>
      </ol>
      <div className="mt-6 border-t border-border pt-4">
        <svg
          viewBox="0 0 320 70"
          role="img"
          aria-label={assinado ? "Assinatura da cliente" : "Linha da assinatura, ainda vazia"}
          className="h-16 w-full max-w-xs"
        >
          <line x1="8" y1="62" x2="312" y2="62" stroke="var(--input)" strokeWidth="1" />
          {assinado ? (
            <motion.path
              d={RABISCO}
              fill="none"
              stroke="var(--caneta)"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={semMovimento ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
          ) : null}
        </svg>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="rotulo">
            {assinado
              ? "Mariana S. · assinado na tela do celular"
              : "Aguardando a assinatura da cliente"}
          </p>
          <button
            type="button"
            onClick={() => setAssinado((atual) => !atual)}
            className="touch-target extend-touch-target rounded-md border border-foreground px-4 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
          >
            {assinado ? "Limpar assinatura" : "Assinar na tela"}
          </button>
        </div>
      </div>
    </div>
  );
}

const ESTADOS_DA_CARGA = ["A separar", "Separado", "Carregado"] as const;
const ESTILO_DA_CARGA = [
  "border-input text-foreground",
  "border-foreground bg-secondary text-foreground",
  "border-primary bg-primary text-primary-foreground",
] as const;
const CARGA = [
  "Painel redondo 2 m",
  "Trio de cilindros (1 de 2)",
  "Trio de cilindros (2 de 2)",
  "Boleira de vidro × 3",
  "Capas e bolsas",
] as const;

function Romaneio() {
  const [estados, setEstados] = useState<number[]>([2, 1, 1, 0, 0]);
  const carregados = estados.filter((estado) => estado === 2).length;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="rotulo">Romaneio de saída · sexta</p>
        <p role="status" className="rotulo text-foreground">
          {carregados} de {CARGA.length} carregados
        </p>
      </div>
      <ul className="mt-4 border-t border-border">
        {CARGA.map((peca, i) => {
          const estado = estados[i] ?? 0;
          return (
            <li key={peca}>
              <button
                type="button"
                onClick={() =>
                  setEstados((atuais) =>
                    atuais.map((valor, k) => (k === i ? (valor + 1) % 3 : valor)),
                  )
                }
                className="extend-touch-target flex min-h-14 w-full items-center justify-between gap-3 border-b border-border py-2 text-left text-base text-foreground transition-colors duration-150 hover:bg-secondary"
              >
                <span className={estado === 2 ? "text-muted-foreground line-through" : ""}>
                  {peca}
                </span>
                <span
                  className={`rotulo inline-flex h-9 min-w-28 items-center justify-center gap-1 rounded-md border px-3 transition-colors duration-150 ${ESTILO_DA_CARGA[estado] ?? ESTILO_DA_CARGA[0]}`}
                >
                  {estado === 2 ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                  {ESTADOS_DA_CARGA[estado] ?? ESTADOS_DA_CARGA[0]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-base text-muted-foreground">
        Toque na linha para avançar: a separar, separado, carregado.
      </p>
    </div>
  );
}

const CONTRATADO_CENTS = 438000;
const RECEBIDO_CENTS = 162000;
const RESERVAS_DO_MES = [
  { nome: "Aniversário da Lia", cents: 25830 },
  { nome: "Chá revelação Souza", cents: 18000 },
  { nome: "15 anos da Bia", cents: 64000 },
] as const;

function Financeiro() {
  const recebidoPct = Math.round((RECEBIDO_CENTS / CONTRATADO_CENTS) * 100);
  const numeros = [
    { rotulo: "Contratado", cents: CONTRATADO_CENTS },
    { rotulo: "Recebido", cents: RECEBIDO_CENTS },
    { rotulo: "A receber", cents: CONTRATADO_CENTS - RECEBIDO_CENTS },
  ];

  return (
    <div>
      <p className="rotulo">Este mês · por reserva</p>
      <dl className="mt-4 grid grid-cols-3 border-y border-border">
        {numeros.map((numero, i) => (
          <div key={numero.rotulo} className={`py-4 ${i > 0 ? "border-l border-border pl-4" : ""}`}>
            <dt className="text-sm text-muted-foreground">{numero.rotulo}</dt>
            <dd className="tabular mt-1 font-mono text-base text-foreground md:text-xl">
              {formatCentsBRL(numero.cents)}
            </dd>
          </div>
        ))}
      </dl>
      <div
        role="img"
        aria-label={`${recebidoPct}% do contratado já foi recebido`}
        className="mt-4 h-3 w-full bg-secondary"
      >
        <div className="h-3 bg-caneta" style={{ width: `${recebidoPct}%` }} />
      </div>
      <p className="rotulo mt-2">{recebidoPct}% recebido</p>
      <ul className="mt-4 text-base text-foreground">
        {RESERVAS_DO_MES.map((reserva) => (
          <li key={reserva.nome} className="flex justify-between gap-3 border-b border-border py-2">
            <span>{reserva.nome}</span>
            <span className="tabular font-mono">{formatCentsBRL(reserva.cents)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ABAS = [
  {
    id: "orcamento",
    nome: "Orçamento",
    frase: "Itens, frete e sinal saem prontos para o WhatsApp.",
    Painel: Orcamento,
  },
  {
    id: "contrato",
    nome: "Contrato",
    frase: "A cliente assina na tela e o contrato fica preso à reserva.",
    Painel: Contrato,
  },
  {
    id: "romaneio",
    nome: "Romaneio",
    frase: "O galpão sabe o que separar, carregar e conferir na volta.",
    Painel: Romaneio,
  },
  {
    id: "financeiro",
    nome: "Financeiro",
    frase: "Sinal e saldo de cada festa, sem caçar no extrato.",
    Painel: Financeiro,
  },
] as const;

/** Abas dos módulos: trilho rolável no celular e coluna no desktop; setas, Home e End navegam. */
export function HomeModulos() {
  const base = useId();
  const [ativa, setAtiva] = useState(0);

  const teclaNasAbas = (evento: KeyboardEvent<HTMLDivElement>) => {
    const ultima = ABAS.length - 1;
    let nova = ativa;
    if (evento.key === "ArrowRight" || evento.key === "ArrowDown") {
      nova = ativa === ultima ? 0 : ativa + 1;
    } else if (evento.key === "ArrowLeft" || evento.key === "ArrowUp") {
      nova = ativa === 0 ? ultima : ativa - 1;
    } else if (evento.key === "Home") {
      nova = 0;
    } else if (evento.key === "End") {
      nova = ultima;
    } else {
      return;
    }
    evento.preventDefault();
    setAtiva(nova);
    const alvo = evento.currentTarget.children.item(nova);
    if (alvo instanceof HTMLElement) {
      alvo.focus();
    }
  };

  return (
    <div className="grid md:grid-cols-[18rem_1fr]">
      <div
        role="tablist"
        aria-label="Módulos do Festa Fácil"
        className="flex snap-x snap-proximity overflow-x-auto border-b border-border md:block md:overflow-x-visible md:border-b-0 md:border-r"
        onKeyDown={teclaNasAbas}
      >
        {ABAS.map((aba, i) => {
          const selecionada = i === ativa;
          return (
            <button
              key={aba.id}
              type="button"
              role="tab"
              id={`${base}-aba-${aba.id}`}
              aria-selected={selecionada}
              aria-controls={`${base}-painel-${aba.id}`}
              tabIndex={selecionada ? 0 : -1}
              onClick={() => setAtiva(i)}
              className={`extend-touch-target relative min-w-44 shrink-0 snap-start border-r border-border px-4 py-4 text-left transition-colors duration-150 last:border-r-0 hover:bg-secondary md:block md:min-w-0 md:w-full md:border-b md:border-r-0 md:px-8 md:py-5 ${selecionada ? "bg-secondary" : ""}`}
            >
              {selecionada ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground md:inset-x-auto md:inset-y-0 md:left-0 md:h-auto md:w-0.5"
                />
              ) : null}
              <span className="rotulo block">0{i + 1}</span>
              <span
                className={`block text-lg ${selecionada ? "font-bold text-foreground" : "text-muted-foreground"}`}
              >
                {aba.nome}
              </span>
              <span className="mt-1 hidden text-base text-muted-foreground md:block">
                {aba.frase}
              </span>
            </button>
          );
        })}
      </div>
      <div className="pontos p-4 md:p-8">
        {ABAS.map((aba, i) => (
          <div
            key={aba.id}
            role="tabpanel"
            id={`${base}-painel-${aba.id}`}
            aria-labelledby={`${base}-aba-${aba.id}`}
            hidden={i !== ativa}
            className="mx-auto max-w-xl border border-border bg-card p-5 md:p-8"
          >
            <p className="mb-4 text-base text-muted-foreground md:hidden">{aba.frase}</p>
            <aba.Painel />
          </div>
        ))}
      </div>
    </div>
  );
}

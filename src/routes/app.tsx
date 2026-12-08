import { createFileRoute, Link } from "@tanstack/react-router";
import { useId, useState, type KeyboardEvent } from "react";
import { Calendar, Check, FileText, Package, Plus, Store, Wallet } from "lucide-react";
import { EstoqueAoVivo } from "@/components/home/EstoqueAoVivo";
import { Cruzetas } from "@/components/home/Secao";
import { formatCentsBRL } from "@/lib/domain";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "App operacional | Festa Fácil" },
      {
        name: "description",
        content: "Prévia operacional do workspace multi-tenant do Festa Fácil.",
      },
    ],
  }),
  component: DecoratorAppPage,
});

const ABAS = [
  { id: "hoje", nome: "Hoje" },
  { id: "agenda", nome: "Agenda e estoque" },
  { id: "reservas", nome: "Funil de reservas" },
  { id: "acervo", nome: "Acervo e kits" },
  { id: "contratos", nome: "Contratos" },
  { id: "financeiro", nome: "Financeiro" },
  { id: "loja", nome: "Loja pública" },
] as const;

type AbaId = (typeof ABAS)[number]["id"];

const ETAPAS_RESERVA = [
  {
    id: "novo",
    titulo: "Novo contato",
    descricao: "Pedido recebido pelo WhatsApp ou link da vitrine.",
  },
  {
    id: "atendimento",
    titulo: "Em atendimento",
    descricao: "Checagem de disponibilidade por data e ajuste de peças.",
  },
  {
    id: "orcamento",
    titulo: "Orçamento enviado",
    descricao: "Itens, frete e percentual de sinal calculados em centavos.",
  },
  {
    id: "sinal",
    titulo: "Aguardando sinal",
    descricao: "Pré-reserva aguardando confirmação de entrada.",
  },
  {
    id: "confirmada",
    titulo: "Reserva confirmada",
    descricao: "Estoque bloqueado na janela e romaneio pronto para o galpão.",
  },
] as const;

const RESUMO_DEMO = [
  {
    rotulo: "Sinal de exemplo (30%)",
    valor: formatCentsBRL(7749),
    detalhe: "Calculado em centavos inteiros",
  },
  {
    rotulo: "Pedido de referência",
    valor: formatCentsBRL(25830),
    detalhe: "6 peças + entrega",
  },
  {
    rotulo: "Conflitos permitidos",
    valor: "0",
    detalhe: "Bloqueio na janela inteira",
  },
  {
    rotulo: "Estado da conta",
    valor: "Demonstração",
    detalhe: "Sem banco conectado nesta rota",
  },
] as const;

function DecoratorAppPage() {
  const baseId = useId();
  const [abaAtiva, setAbaAtiva] = useState<AbaId>("hoje");

  const teclaNasAbas = (evento: KeyboardEvent<HTMLDivElement>) => {
    const atual = ABAS.findIndex((item) => item.id === abaAtiva);
    const ultima = ABAS.length - 1;
    let proximo = atual;

    if (evento.key === "ArrowRight") {
      proximo = atual === ultima ? 0 : atual + 1;
    } else if (evento.key === "ArrowLeft") {
      proximo = atual === 0 ? ultima : atual - 1;
    } else if (evento.key === "Home") {
      proximo = 0;
    } else if (evento.key === "End") {
      proximo = ultima;
    } else {
      return;
    }

    evento.preventDefault();
    const escolhido = ABAS[proximo];
    if (!escolhido) {
      return;
    }
    setAbaAtiva(escolhido.id);
    const botao = evento.currentTarget.children.item(proximo);
    if (botao instanceof HTMLElement) {
      botao.focus();
    }
  };

  return (
    <main className="px-3 pb-12 md:px-6">
      <div className="mx-auto max-w-6xl border-x border-b border-border bg-card">
        <header className="relative px-4 py-10 md:px-8 md:py-12">
          <Cruzetas />
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="rotulo">[ App · Demonstração ] Operação multi-tenant</p>
              <h1 className="type-title mt-3 max-w-3xl text-balance text-foreground">
                Operação da semana na grade de fios.
              </h1>
              <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                Prévia do painel operacional do Festa Fácil. Os números abaixo são de demonstração
                até a conexão da conta multi-tenant.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAbaAtiva("agenda")}
              className="touch-target extend-touch-target inline-flex items-center justify-center gap-2 rounded-md border border-foreground bg-field px-5 text-base text-field-foreground transition-opacity duration-150 hover:opacity-90"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Simular reserva
            </button>
          </div>
        </header>

        <div
          role="tablist"
          aria-label="Áreas do painel operacional"
          className="flex snap-x snap-proximity overflow-x-auto border-y border-border"
          onKeyDown={teclaNasAbas}
        >
          {ABAS.map((aba) => {
            const selecionada = aba.id === abaAtiva;
            return (
              <button
                key={aba.id}
                type="button"
                role="tab"
                id={`${baseId}-aba-${aba.id}`}
                aria-selected={selecionada}
                aria-controls={`${baseId}-painel-${aba.id}`}
                tabIndex={selecionada ? 0 : -1}
                onClick={() => setAbaAtiva(aba.id)}
                className={`extend-touch-target relative min-h-14 shrink-0 snap-start border-r border-border px-5 text-base transition-colors duration-150 last:border-r-0 hover:bg-secondary ${selecionada ? "bg-secondary font-bold text-foreground" : "text-muted-foreground"}`}
              >
                {selecionada ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground"
                  />
                ) : null}
                {aba.nome}
              </button>
            );
          })}
        </div>

        <section
          role="tabpanel"
          id={`${baseId}-painel-${abaAtiva}`}
          aria-labelledby={`${baseId}-aba-${abaAtiva}`}
        >
          {abaAtiva === "hoje" ? (
            <div>
              <dl className="grid border-b border-border sm:grid-cols-2 lg:grid-cols-4">
                {RESUMO_DEMO.map((card) => (
                  <div
                    key={card.rotulo}
                    className="border-b border-border p-4 last:border-b-0 sm:border-r sm:even:border-r-0 lg:border-b-0 lg:even:border-r lg:last:border-r-0 md:p-6"
                  >
                    <dt className="rotulo">{card.rotulo}</dt>
                    <dd className="tabular mt-2 font-mono text-2xl text-foreground">
                      {card.valor}
                    </dd>
                    <p className="mt-1 text-base text-muted-foreground">{card.detalhe}</p>
                  </div>
                ))}
              </dl>

              <div className="grid md:grid-cols-2">
                <div className="border-b border-border p-4 md:border-b-0 md:border-r md:p-8">
                  <p className="rotulo flex items-center gap-2 text-foreground">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    Próximo passo operacional
                  </p>
                  <p className="mt-3 text-base text-muted-foreground">
                    Abra a aba Agenda e estoque para testar conflito por período usando o motor real
                    de disponibilidade em tempo real.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAbaAtiva("agenda")}
                    className="touch-target extend-touch-target mt-6 inline-flex items-center justify-center rounded-md border border-foreground px-5 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
                  >
                    Abrir agenda e estoque
                  </button>
                </div>
                <div className="p-4 md:p-8">
                  <p className="rotulo flex items-center gap-2 text-foreground">
                    <Store className="h-4 w-4" aria-hidden="true" />
                    Vitrine pública
                  </p>
                  <p className="mt-3 text-base text-muted-foreground">
                    Veja como o catálogo filtrado aparece para clientes montarem pedidos sem gerar
                    reserva duplicada.
                  </p>
                  <Link
                    to="/marketplace"
                    className="touch-target extend-touch-target mt-6 inline-flex items-center justify-center rounded-md border border-foreground px-5 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
                  >
                    Abrir vitrine
                  </Link>
                </div>
              </div>
            </div>
          ) : null}

          {abaAtiva === "agenda" ? <EstoqueAoVivo /> : null}

          {abaAtiva === "reservas" ? (
            <ul className="grid md:grid-cols-5">
              {ETAPAS_RESERVA.map((etapa, indice) => (
                <li
                  key={etapa.id}
                  className="border-b border-border p-4 last:border-b-0 md:border-b-0 md:border-r md:p-6 md:last:border-r-0"
                >
                  <p className="rotulo">0{indice + 1}</p>
                  <h2 className="mt-2 font-sans text-lg font-bold text-foreground">
                    {etapa.titulo}
                  </h2>
                  <p className="mt-2 text-base text-muted-foreground">{etapa.descricao}</p>
                </li>
              ))}
            </ul>
          ) : null}

          {abaAtiva === "acervo" ? (
            <div className="p-4 md:p-8">
              <p className="rotulo flex items-center gap-2 text-foreground">
                <Package className="h-4 w-4" aria-hidden="true" />
                Acervo, kits e modo galpão
              </p>
              <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                Kits são compostos por peças reais do acervo. Quando um kit é reservado, cada peça
                filha é bloqueada na janela completa de retirada, evento, devolução e limpeza.
              </p>
            </div>
          ) : null}

          {abaAtiva === "contratos" ? (
            <div className="p-4 md:p-8">
              <p className="rotulo flex items-center gap-2 text-foreground">
                <FileText className="h-4 w-4" aria-hidden="true" />
                Orçamentos e contratos
              </p>
              <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                Orçamento e contrato saem da mesma reserva, com assinatura na tela do celular e
                cláusulas de retirada, devolução e reposição por avaria.
              </p>
            </div>
          ) : null}

          {abaAtiva === "financeiro" ? (
            <div className="p-4 md:p-8">
              <p className="rotulo flex items-center gap-2 text-foreground">
                <Wallet className="h-4 w-4" aria-hidden="true" />
                Financeiro em centavos
              </p>
              <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                Todos os valores monetários são armazenados e calculados em centavos inteiros, sem
                arredondamento de ponto flutuante, separando sinal e saldo por reserva.
              </p>
            </div>
          ) : null}

          {abaAtiva === "loja" ? (
            <div className="p-4 md:p-8">
              <p className="rotulo flex items-center gap-2 text-foreground">
                <Check className="h-4 w-4" aria-hidden="true" />
                Vitrine conectada ao acervo
              </p>
              <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                Cada empresa publica seu catálogo com disponibilidade real por data.
              </p>
              <Link
                to="/marketplace"
                className="touch-target extend-touch-target mt-6 inline-flex items-center justify-center rounded-md border border-foreground px-5 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
              >
                Ver vitrine de referência
              </Link>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}

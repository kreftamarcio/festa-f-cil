import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Search, Truck } from "lucide-react";
import { Cruzetas } from "@/components/home/Secao";
import { formatCentsBRL } from "@/lib/domain";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Vitrine de referência | Festa Fácil" },
      {
        name: "description",
        content: "Catálogo de demonstração com busca e filtros por categoria e preço.",
      },
    ],
  }),
  component: MarketplacePage,
});

const CATEGORIAS = [
  "Todos",
  "Pegue e Monte",
  "Painéis e Capas",
  "Cilindros",
  "Balões",
  "Mobiliário",
] as const;

const CATALOGO_DEMO = [
  {
    id: "kit-safari",
    titulo: "Kit Safari Completo (Painel + 3 Cilindros + Boleiras)",
    categoria: "Pegue e Monte",
    precoCents: 15700,
    retiradaGratis: true,
  },
  {
    id: "arco-organico",
    titulo: "Arco Desconstruído 120 Balões Orgânicos",
    categoria: "Balões",
    precoCents: 22000,
    retiradaGratis: false,
  },
  {
    id: "trio-cilindros",
    titulo: "Trio Cilindros MDF + Capas Temáticas",
    categoria: "Cilindros",
    precoCents: 9500,
    retiradaGratis: true,
  },
  {
    id: "painel-redondo",
    titulo: "Painel Redondo 2 m Estrutura Metálica",
    categoria: "Painéis e Capas",
    precoCents: 8500,
    retiradaGratis: true,
  },
  {
    id: "mesa-cavalete",
    titulo: "Mesa Cavalete Industrial Madeira e Ferro",
    categoria: "Mobiliário",
    precoCents: 14000,
    retiradaGratis: false,
  },
  {
    id: "kit-15-anos",
    titulo: "Kit 15 Anos Completo com Iluminação",
    categoria: "Pegue e Monte",
    precoCents: 32000,
    retiradaGratis: true,
  },
] as const;

function MarketplacePage() {
  const [busca, setBusca] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>("Todos");
  const [precoMaximoCents, setPrecoMaximoCents] = useState(40000);
  const [selecionados, setSelecionados] = useState<string[]>([]);

  const filtrados = useMemo(
    () =>
      CATALOGO_DEMO.filter(
        (item) =>
          (categoriaAtiva === "Todos" || item.categoria === categoriaAtiva) &&
          item.precoCents <= precoMaximoCents &&
          item.titulo.toLowerCase().includes(busca.toLowerCase()),
      ),
    [busca, categoriaAtiva, precoMaximoCents],
  );

  const alternarSelecao = (id: string) => {
    setSelecionados((atuais) =>
      atuais.includes(id) ? atuais.filter((item) => item !== id) : [...atuais, id],
    );
  };

  const totalSelecionadoCents = CATALOGO_DEMO.filter((item) =>
    selecionados.includes(item.id),
  ).reduce((soma, item) => soma + item.precoCents, 0);

  return (
    <main className="px-3 pb-12 md:px-6">
      <div className="mx-auto max-w-6xl border-x border-b border-border bg-card">
        <header className="relative px-4 py-10 md:px-8 md:py-12">
          <Cruzetas />
          <p className="rotulo">[ Vitrine · Demonstração ] Catálogo público</p>
          <h1 className="type-title mt-3 max-w-3xl text-balance text-foreground">
            Kits e peças com preço aberto e filtro direto.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            Catálogo de exemplo para testar busca, categoria e montagem rápida de lista.
          </p>
        </header>

        <div className="flex flex-col gap-4 border-y border-border px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
          <label className="relative flex-1">
            <span className="sr-only">Buscar kits, painéis, cilindros ou temas</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              placeholder="Buscar kits, painéis, cilindros ou temas..."
              className="min-h-12 w-full rounded-md border border-input bg-background py-2 pl-10 pr-4 text-base text-foreground placeholder:text-muted-foreground"
            />
          </label>
          <p role="status" className="rotulo shrink-0 text-foreground">
            {filtrados.length} itens · {selecionados.length} na lista (
            {formatCentsBRL(totalSelecionadoCents)})
          </p>
        </div>

        <div className="grid md:grid-cols-[16rem_1fr]">
          <aside className="border-b border-border p-4 md:border-b-0 md:border-r md:p-6">
            <div>
              <h2 className="rotulo text-foreground">Categorias</h2>
              <ul className="mt-3 flex flex-wrap gap-2 md:flex-col">
                {CATEGORIAS.map((categoria) => {
                  const ativa = categoriaAtiva === categoria;
                  return (
                    <li key={categoria}>
                      <button
                        type="button"
                        aria-pressed={ativa}
                        onClick={() => setCategoriaAtiva(categoria)}
                        className={`touch-target extend-touch-target inline-flex w-full items-center justify-between rounded-md border px-3 text-left text-base transition-colors duration-150 ${ativa ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground hover:bg-secondary"}`}
                      >
                        <span>{categoria}</span>
                        {ativa ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <label className="block text-base text-foreground">
                <span className="rotulo block text-foreground">
                  Até {formatCentsBRL(precoMaximoCents)}
                </span>
                <input
                  type="range"
                  min={5000}
                  max={40000}
                  step={1000}
                  value={precoMaximoCents}
                  onChange={(evento) => setPrecoMaximoCents(Number(evento.target.value))}
                  className="mt-3 h-12 w-full accent-foreground"
                />
              </label>
            </div>
          </aside>

          <div>
            {filtrados.length === 0 ? (
              <div className="p-6 md:p-8">
                <p className="text-lg text-foreground">Nenhum item encontrado com esse filtro.</p>
                <p className="mt-2 text-base text-muted-foreground">
                  Limpe a busca ou aumente o limite de valor para ver todo o catálogo.
                </p>
              </div>
            ) : (
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
                {filtrados.map((item) => {
                  const escolhido = selecionados.includes(item.id);
                  return (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between border-b border-r border-border p-4 md:p-6"
                    >
                      <div>
                        <p className="rotulo">{item.categoria}</p>
                        <h3 className="mt-2 font-sans text-lg font-normal text-foreground">
                          {item.titulo}
                        </h3>
                      </div>

                      <div className="mt-6 space-y-4">
                        <p className="tabular font-mono text-2xl text-foreground">
                          {formatCentsBRL(item.precoCents)}
                        </p>
                        <p className="rotulo flex items-center gap-2 text-livre">
                          <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {item.retiradaGratis ? "Retirada grátis no galpão" : "Frete calculado"}
                        </p>
                        <button
                          type="button"
                          aria-pressed={escolhido}
                          onClick={() => alternarSelecao(item.id)}
                          className={`touch-target extend-touch-target inline-flex w-full items-center justify-center gap-2 rounded-md border px-4 text-base transition-colors duration-150 ${escolhido ? "border-foreground bg-field text-field-foreground" : "border-foreground text-foreground hover:bg-secondary"}`}
                        >
                          {escolhido ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              Na lista do orçamento
                            </>
                          ) : (
                            "Adicionar ao orçamento"
                          )}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

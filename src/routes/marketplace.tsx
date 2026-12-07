import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ShieldCheck, Star, Truck } from "lucide-react";
import { FloatingBentoCard, MotionSection } from "@/components/motion";

export const Route = createFileRoute("/marketplace")({
  component: MarketplacePage,
});

const CATEGORIES = [
  "Todos",
  "Pegue e Monte",
  "Painéis & Capas",
  "Cilindros",
  "Balões",
  "Mobiliário",
];

const MOCK_CATALOG = [
  {
    id: "1",
    title: "Kit Safari Completo (Painel + 3 Cilindros + Boleiras)",
    category: "Pegue e Monte",
    price: 157,
    rating: 4.9,
    freePickup: true,
  },
  {
    id: "2",
    title: "Arco Desconstruído 120 Balões Orgânicos",
    category: "Balões",
    price: 220,
    rating: 4.8,
    freePickup: false,
  },
  {
    id: "3",
    title: "Trio Cilindros MDF + Capas Temáticas",
    category: "Cilindros",
    price: 95,
    rating: 4.9,
    freePickup: true,
  },
  {
    id: "4",
    title: "Painel Redondo 2m Estrutura Metálica",
    category: "Painéis & Capas",
    price: 85,
    rating: 4.7,
    freePickup: true,
  },
  {
    id: "5",
    title: "Mesa Cavalete Industrial Madeira + Ferro",
    category: "Mobiliário",
    price: 140,
    rating: 4.9,
    freePickup: false,
  },
  {
    id: "6",
    title: "Kit 15 Anos Neon Luxo Completo",
    category: "Pegue e Monte",
    price: 320,
    rating: 5.0,
    freePickup: true,
  },
];

function MarketplacePage() {
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("Todos");
  const [maxPrice, setMaxPrice] = useState(400);

  const filtered = useMemo(
    () =>
      MOCK_CATALOG.filter(
        (item) =>
          (selectedCat === "Todos" || item.category === selectedCat) &&
          item.price <= maxPrice &&
          item.title.toLowerCase().includes(query.toLowerCase()),
      ),
    [query, selectedCat, maxPrice],
  );

  return (
    <main className="min-h-screen bg-[#f5f5f5] px-6 py-8 text-[#111827] dark:bg-[#0b0f17] dark:text-white">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Barra de Busca Estilo Mercado Livre */}
        <div className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm dark:bg-[#141923] sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar kits, painéis, cilindros, temas..."
              className="w-full rounded-lg border border-black/10 bg-[#f9f9f9] py-2 pl-9 pr-4 text-sm outline-none focus:border-[#e11d48] dark:border-white/10 dark:bg-[#0b0f17]"
            />
          </div>
          <span className="font-mono text-xs text-neutral-500 tabular-nums">
            {filtered.length} resultados disponíveis
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          {/* Sidebar de Filtros Facetados */}
          <aside className="space-y-5 rounded-xl bg-white p-4 shadow-sm dark:bg-[#141923]">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Categorias
              </h2>
              <ul className="mt-2 space-y-1">
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => setSelectedCat(cat)}
                      className={`w-full rounded-md px-2.5 py-1.5 text-left text-xs font-medium ${
                        selectedCat === cat
                          ? "bg-[#e11d48] text-white"
                          : "hover:bg-black/5 dark:hover:bg-white/5"
                      }`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Preço máximo: R$ {maxPrice}
              </label>
              <input
                type="range"
                min={50}
                max={400}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-2 w-full accent-[#e11d48]"
              />
            </div>
          </aside>

          {/* Grid de Produtos */}
          <MotionSection className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <FloatingBentoCard key={item.id} className="flex flex-col justify-between">
                <div>
                  <span className="font-mono text-[11px] text-[#e11d48]">{item.category}</span>
                  <h3 className="mt-1 text-sm font-semibold leading-snug">{item.title}</h3>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="font-mono text-2xl font-bold tabular-nums">
                    R$ {item.price},00
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <Truck className="h-3.5 w-3.5" />
                      {item.freePickup ? "Retirada Grátis" : "Frete Calculado"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {item.rating}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#e11d48] py-2 text-xs font-semibold text-white hover:bg-[#be123c]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Reservar na Data
                  </button>
                </div>
              </FloatingBentoCard>
            ))}
          </MotionSection>
        </div>
      </div>
    </main>
  );
}

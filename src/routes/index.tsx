import { createFileRoute } from "@tanstack/react-router";
import { MotionConfig } from "motion/react";
import { HomeAntesDepois } from "@/components/home/HomeAntesDepois";
import { HomeCatalogo } from "@/components/home/HomeCatalogo";
import { HomeDuvidas } from "@/components/home/HomeDuvidas";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeModulos } from "@/components/home/HomeModulos";
import { HomePlanos } from "@/components/home/HomePlanos";
import { Cruzetas, Secao } from "@/components/home/Secao";

const TITULO = "Festa Fácil: gestão para decoração, Pegue e Monte e locação de festas";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITULO },
      {
        name: "description",
        content:
          "Gerencie decorações, reservas, clientes, estoque por período, contratos e financeiro em um único lugar.",
      },
      { property: "og:title", content: TITULO },
      {
        property: "og:description",
        content:
          "Controle total da sua empresa de decoração, Pegue e Monte e locação de festas no computador ou celular.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const RODAPE = [
  { href: "#estoque", nome: "Estoque do sábado" },
  { href: "#modulos", nome: "Módulos" },
  { href: "#planos", nome: "Planos" },
  { href: "#vitrine", nome: "Vitrine" },
  { href: "#duvidas", nome: "Dúvidas" },
] as const;

function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="px-3 pb-12 md:px-6">
        <div className="mx-auto max-w-6xl border-x border-b border-border bg-card">
          <main>
            <HomeHero />

            <Secao
              id="modulos"
              numero="02"
              rotulo="Módulos"
              titulo="Do primeiro áudio à devolução, na mesma reserva."
            >
              <div className="border-t border-border">
                <HomeModulos />
              </div>
            </Secao>

            <Secao
              id="antes-e-depois"
              numero="03"
              rotulo="Antes e depois"
              titulo="O que muda na segunda-feira."
            >
              <HomeAntesDepois />
            </Secao>

            <Secao
              id="planos"
              numero="04"
              rotulo="Planos"
              titulo="Preço na página, sem falar com vendedor."
            >
              <HomePlanos />
            </Secao>

            <Secao
              id="vitrine"
              numero="05"
              rotulo="Vitrine"
              titulo="A loja pública, com os itens da loja conectada."
            >
              <HomeCatalogo />
            </Secao>

            <Secao
              id="duvidas"
              numero="06"
              rotulo="Dúvidas"
              titulo="O que perguntam antes de trocar a planilha."
            >
              <HomeDuvidas />
            </Secao>
          </main>

          <footer className="relative border-t border-border">
            <Cruzetas />
            <div aria-hidden="true" className="pontos h-16 border-b border-border" />
            <div className="px-4 py-10 md:px-8">
              <p className="type-display text-foreground">Festa Fácil</p>
              <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <p className="max-w-xl text-base text-muted-foreground">
                  Plataforma para empresas de decoração, Pegue e Monte, balões e locação de
                  mobiliário para eventos.
                </p>
                <nav aria-label="Links do rodapé">
                  <ul className="flex flex-wrap gap-x-6 gap-y-2 text-base text-foreground">
                    {RODAPE.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          className="extend-touch-target inline-flex min-h-12 items-center underline-offset-4 hover:underline"
                        >
                          {link.nome}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}

import { BalaoPontos } from "./BalaoPontos";
import { EstoqueAoVivo } from "./EstoqueAoVivo";
import { Cruzetas } from "./Secao";

/** Herói da home: a promessa em uma frase e, logo abaixo, o produto funcionando. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-titulo" className="relative">
      <Cruzetas />
      <div className="grid lg:grid-cols-[1.5fr_1fr]">
        <div className="px-4 py-12 md:px-8 md:py-20">
          <p className="rotulo flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full border border-foreground" />
            Para decoração, Pegue e Monte e locação
          </p>
          <h1
            id="hero-titulo"
            className="mt-5 max-w-2xl text-5xl leading-[1.04] text-foreground md:text-6xl lg:text-7xl"
          >
            Nenhuma peça alugada duas vezes no mesmo sábado.
          </h1>
          <p className="type-lead mt-6 max-w-xl text-muted-foreground">
            O Festa Fácil bloqueia o acervo por período, monta o orçamento e emite o contrato. Você
            atende pelo celular e o galpão recebe o romaneio pronto.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#estoque"
              className="touch-target inline-flex items-center justify-center rounded-md bg-primary px-6 text-base text-primary-foreground hover:opacity-90"
            >
              Testar um sábado
            </a>
            <a
              href="#planos"
              className="touch-target inline-flex items-center justify-center rounded-md border border-foreground px-6 text-base text-foreground hover:bg-secondary"
            >
              Ver planos
            </a>
          </div>
        </div>
        <div className="pontos relative hidden place-items-center overflow-hidden border-l border-border lg:grid">
          <BalaoPontos />
          <p className="rotulo absolute bottom-4 left-4">Balão, 1 un. · livre</p>
        </div>
      </div>
      <div id="estoque" className="relative scroll-mt-16 border-t border-border">
        <Cruzetas />
        <EstoqueAoVivo />
      </div>
    </section>
  );
}

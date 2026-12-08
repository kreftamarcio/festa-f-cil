import { BalaoPontos } from "./BalaoPontos";
import { EstoqueAoVivo } from "./EstoqueAoVivo";
import { Cruzetas } from "./Secao";

/** Herói da home: a promessa em uma frase e, logo abaixo, o produto funcionando. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-titulo" className="relative">
      <Cruzetas />
      <div className="grid lg:grid-cols-[1.5fr_1fr]">
        <div className="px-4 py-10 md:px-8 md:py-16">
          <p className="rotulo flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full border border-foreground" />
            Para decoração, Pegue e Monte e locação
          </p>
          <h1
            id="hero-titulo"
            className="mt-5 max-w-3xl text-balance text-3xl leading-[1.1] tracking-[-0.025em] text-foreground sm:text-4xl lg:text-5xl xl:text-6xl"
          >
            Nenhuma peça alugada duas vezes no mesmo sábado.
          </h1>
          <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-foreground sm:text-lg">
            O Festa Fácil bloqueia o acervo por período, monta o orçamento e emite o contrato. Você
            atende pelo celular e o galpão recebe o romaneio pronto.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#estoque"
              className="touch-target extend-touch-target inline-flex items-center justify-center rounded-md bg-primary px-6 text-base text-primary-foreground transition-opacity duration-150 hover:opacity-90"
            >
              Testar um sábado
            </a>
            <a
              href="#planos"
              className="touch-target extend-touch-target inline-flex items-center justify-center rounded-md border border-foreground px-6 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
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
      <div id="estoque" className="relative border-t border-border">
        <Cruzetas />
        <EstoqueAoVivo />
      </div>
    </section>
  );
}

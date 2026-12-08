import type { ReactNode } from "react";

/** Cruzeta nos dois cantos de cima de uma seção. O pai precisa de `relative`. */
export function Cruzetas() {
  return (
    <>
      <span aria-hidden="true" className="cruzeta -left-1.5 -top-1.5" />
      <span aria-hidden="true" className="cruzeta -right-1.5 -top-1.5" />
    </>
  );
}

interface SecaoProps {
  id: string;
  numero: string;
  rotulo: string;
  titulo: string;
  children: ReactNode;
}

/** Seção da grade de fios: fio no topo, cruzetas, rótulo em mono e título. */
export function Secao({ id, numero, rotulo, titulo, children }: SecaoProps) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="relative border-t border-border">
      <Cruzetas />
      <header className="px-4 pb-8 pt-12 sm:pt-16 md:px-8 lg:pt-20">
        <p className="rotulo">
          [ {numero} / 06 ] <span className="text-foreground">{rotulo}</span>
        </p>
        <h2
          id={`${id}-titulo`}
          className="type-title mt-3 max-w-3xl text-balance text-foreground"
        >
          {titulo}
        </h2>
      </header>
      {children}
    </section>
  );
}

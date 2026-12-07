const LINHAS = [
  {
    momento: "O pedido chega",
    antes: "Áudio no WhatsApp, anotado no caderno",
    depois: "Orçamento com itens, frete e sinal",
  },
  {
    momento: "O sábado enche",
    antes: "O conflito aparece na hora da retirada",
    depois: "O conflito é barrado antes de confirmar",
  },
  {
    momento: "O contrato",
    antes: "Foto de um papel assinado",
    depois: "Assinatura na tela, presa à reserva",
  },
  {
    momento: "O dinheiro",
    antes: "Sinal perdido no extrato do banco",
    depois: "Sinal e saldo de cada festa",
  },
] as const;

/** Quatro momentos da semana, lado a lado: como é hoje e como fica. */
export function HomeAntesDepois() {
  return (
    <div className="border-t border-border">
      <div
        aria-hidden="true"
        className="rotulo hidden grid-cols-[12rem_1fr_1fr] border-b border-border px-8 py-3 md:grid"
      >
        <span />
        <span>Hoje, na planilha</span>
        <span className="text-foreground">Com o Festa Fácil</span>
      </div>
      <ul>
        {LINHAS.map((linha) => (
          <li
            key={linha.momento}
            className="grid gap-1 border-b border-border px-4 py-4 last:border-b-0 md:grid-cols-[12rem_1fr_1fr] md:gap-0 md:px-8 md:py-5"
          >
            <h3 className="rotulo font-normal tracking-normal md:pt-1">{linha.momento}</h3>
            <p className="text-base text-muted-foreground md:pr-8">
              <span className="rotulo md:sr-only">Hoje: </span>
              {linha.antes}
            </p>
            <p className="text-lg text-foreground">
              <span className="rotulo md:sr-only">Com o Festa Fácil: </span>
              {linha.depois}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

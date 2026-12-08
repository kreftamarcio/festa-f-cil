---
name: Festa Fácil
version: 2.1.0
description: Papel, caneta e balão sobre uma grade de fios. Chão de papel, branco só no painel, tinta no texto e no botão reto, amarelo-balão como único acento.
source_of_truth: src/styles.css
colors:
  chao: "oklch(95.5% 0.004 250)"         # background / surface: o chão da página
  painel: "oklch(100% 0 0)"              # card / popover: branco só em painel
  papel-sombra: "oklch(92.5% 0.006 250)" # secondary / muted / accent: hover e superfície quieta
  tinta: "oklch(20% 0.03 262)"           # foreground, primary, ring
  tinta-suave: "oklch(43% 0.02 262)"     # muted-foreground
  papel: "oklch(98.5% 0.004 250)"        # primary-foreground: texto sobre tinta
  balao: "oklch(87% 0.17 92)"            # field / selection: o único acento
  caneta: "oklch(50% 0.17 258)"          # dado: reservado
  livre: "oklch(50% 0.1 160)"            # status: livre
  avaria: "oklch(52% 0.19 27)"           # destructive: conflito, erro, avaria
  fio: "oklch(20% 0.03 262 / 12%)"       # border: fio de 1px da grade
  borda-campo: "oklch(60% 0.015 255)"    # input (3:1 não textual)
dark:
  chao: "oklch(19% 0.02 262)"
  surface: "oklch(21.5% 0.022 262)"
  painel: "oklch(24% 0.025 262)"
  papel-sombra: "oklch(28% 0.025 262)"
  tinta: "oklch(96% 0.005 250)"
  tinta-suave: "oklch(76% 0.015 250)"
  balao: "oklch(87% 0.17 92)"
  caneta: "oklch(70% 0.14 255)"
  livre: "oklch(74% 0.11 160)"
  avaria: "oklch(70% 0.16 27)"
  fio: "oklch(100% 0 0 / 14%)"
  borda-campo: "oklch(60% 0.02 255)"
typography:
  display:
    fontFamily: '"Aleo", Georgia, "Times New Roman", serif'
    weights: [300, 400]
  text:
    fontFamily: '"Atkinson Hyperlegible Next", ui-sans-serif, system-ui, sans-serif'
    weights: [400, 500, 700]
  mono:
    fontFamily: '"Atkinson Hyperlegible Mono", ui-monospace, "SF Mono", Menlo, monospace'
    weights: [400, 700]
    use: "só rótulo curto e número"
  scale:
    type-display: "clamp(2.75rem, 1.6rem + 5.2vw, 6.5rem) / 1.04 / -0.025em / 300"
    type-title: "clamp(2rem, 1.4rem + 2.6vw, 3.5rem) / 1.06 / -0.025em / 300"
    type-heading: "clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem) / 1.12 / -0.02em / 400"
    type-lead: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem) / 1.45"
    body: "1.0625rem / 1.55 (parágrafos em 1.6, sem font-synthesis-weight)"
    rotulo: "0.875rem / 1.45 / mono / tabular-nums"
  minimum: "16px no corpo, 14px em interface"
rounded:
  base: "2px"      # --radius: controles, painéis, campos
  media: "0px"     # fotos ficam quadradas
spacing:
  unit: "4px"
  steps: [4, 8, 12, 16, 24, 32, 48, 64, 96]
  margin: "16px mobile / 32px desktop"
  header: "4rem (--header-height, com scroll-padding-top global)"
  section: "clamp(3rem, 2rem + 4vw, 6rem)"   # utility: section-y (48px / 64px / 96px)
grid:
  frame: "uma moldura por página, border-x em fio"
  rule: "seções separadas por border-t em fio"
  mark: "cruzeta de 11px nos cantos (utility: cruzeta)"
  texture: "matriz de pontos a cada 8px (utility: pontos)"
elevation:
  rest: "none"
  overlay: "0 1px 2px tinta/8%, 0 12px 32px -8px tinta/24%"   # menus, diálogos, CartDrawer
motion:
  ease: "cubic-bezier(0.2, 0, 0, 1)"
  ease-spring: "cubic-bezier(0.22, 1, 0.36, 1)"
  ease-smooth: "cubic-bezier(0.4, 0, 0.2, 1)"
  fast: "120ms"
  base: "200ms"
  spring: "250ms (mola curta em seleção, total e aba)"
  slow: "320ms"
  reduced: "obrigatório (prefers-reduced-motion zera viagem, mantém conteúdo)"
touch:
  minimum: "24px (WCAG 2.2, 2.5.8)"
  default: "48px (utility: touch-target; extend-touch-target adiciona 8px em pointer: coarse)"
  feedback: "opacity 60% em a:active / button:active para pointer: coarse"
  galpao: "64px de altura nos botões de ação"
---

# Design System: Festa Fácil v2

## Norte criativo: "Papel, caneta e balão, sobre uma grade de fios"

O mundo da festa já tem as suas cores e os seus objetos: o **papel** do pedido e do contrato, a **caneta azul** que anota a reserva e o **balão** amarelo que todo mundo enxerga de longe. A v2 mantém esses objetos e troca a estrutura: a página vira uma **grade de fios**, como um romaneio bem diagramado.

- **O produto é o herói.** A primeira tela mostra o estoque do sábado respondendo, ligado ao motor real de `src/lib/domain`. Promessa vem depois.
- **Um acento só.** O balão marca a data escolhida e a ação principal. Mais nada é amarelo.
- **Fio, não card.** Seções e colunas se separam por fios de 1px dentro de uma moldura única.
- **Acessível por padrão.** WCAG 2.2 AA em tudo, porque a LBI (Lei 13.146/2015, art. 63) exige acessibilidade em sites de empresas com sede no Brasil, e porque é o certo.

Referência de estrutura: firecrawl.dev (grade de fios, rótulos mono, produto no herói). Referência, não cópia: a cor, a tipografia e o assunto são do Festa Fácil.

## Cores

### Regras nomeadas

**Regra do Balão é Acento.** `balao` (`bg-field`) aparece em dois lugares: na data escolhida e no botão da ação principal da tela. Texto em cima dele é sempre `tinta` (`text-field-foreground`). Balão sobre painel tem só 1,48:1, então **estado selecionado nunca depende só do amarelo**: leva também um fio de tinta de 2px ou o texto em peso 700.

**Regra da Tinta é o Botão Reto.** `tinta` (`primary`) é o botão secundário de destaque ("Começar agora" na navegação), o link e o foco. Uma tela tem no máximo um botão balão; os demais são tinta ou contorno.

**Regra do Dado.** `caneta` (reservado), `livre` e `avaria` existem só como dado ou status, sempre com texto e ícone ao lado ("1 de 6 livres", "faltam 2", "conflito"). Nunca como decoração, nunca em botão.

**Regra do Fio.** `fio` (`border`) separa seções, colunas e linhas de tabela. É agrupamento, não controle: campo de formulário e botão de contorno usam `borda-campo` (`input`) ou `tinta`, que passam 3:1.

**Regra do Branco.** `painel` (`bg-card`) é branco puro e só aparece dentro da moldura e em painéis. O chão da página é `chao` (`bg-background`).

**Regra da Superfície Mais Escura.** `papel-sombra` (`bg-secondary`, `bg-muted`, `bg-accent`) é a superfície clara mais escura do sistema. Toda cor de texto nova é conferida contra ela antes de entrar: se passa ali, passa no chão e no painel.

### Recibo de contraste (calculado em OKLCH para sRGB linear, WCAG 2.x)

| Par | Contraste | Veredito |
| --- | --- | --- |
| tinta sobre chão | 15,90:1 | AAA |
| tinta sobre painel | 18,12:1 | AAA |
| tinta sobre papel-sombra | 14,53:1 | AAA |
| tinta-suave sobre chão | 7,11:1 | AAA |
| tinta-suave sobre painel | 8,11:1 | AAA |
| tinta-suave sobre papel-sombra | 6,50:1 | AA |
| papel sobre tinta (botão reto) | 17,36:1 | AAA |
| tinta sobre balão (botão principal) | 12,20:1 | AAA |
| tinta-suave sobre balão | 5,46:1 | AA |
| livre sobre painel | 5,70:1 | AA |
| livre sobre chão | 5,00:1 | AA |
| livre sobre papel-sombra | 4,57:1 | AA |
| avaria sobre painel | 6,08:1 | AA |
| avaria sobre chão | 5,33:1 | AA |
| avaria sobre papel-sombra | 4,87:1 | AA |
| papel sobre avaria | 5,82:1 | AA |
| caneta sobre painel | 6,14:1 | AA |
| caneta sobre chão | 5,38:1 | AA |
| caneta sobre papel-sombra | 4,92:1 | AA |
| borda-campo sobre chão | 3,46:1 | AA (1.4.11) |
| borda-campo sobre painel | 3,94:1 | AA (1.4.11) |
| balão sobre painel | 1,48:1 | **nunca como único sinal** |
| fio sobre painel | 1,28:1 | decoração, não controle |
| escuro: tinta sobre chão | 16,45:1 | AAA |
| escuro: tinta sobre painel | 14,66:1 | AAA |
| escuro: tinta-suave sobre chão | 8,62:1 | AAA |
| escuro: tinta-suave sobre painel | 7,68:1 | AAA |
| escuro: chão sobre tinta (botão reto) | 16,45:1 | AAA |
| escuro: livre sobre painel | 7,48:1 | AAA |
| escuro: avaria sobre painel | 5,75:1 | AA |
| escuro: avaria sobre papel-sombra | 5,10:1 | AA |
| escuro: caneta sobre painel | 6,15:1 | AA |
| escuro: borda-campo sobre painel | 4,18:1 | AA (1.4.11) |

Todos os tokens estão dentro do gamut sRGB.

A `avaria` começou a v2 em 55% de luminosidade e ficava em 4,28:1 sobre papel-sombra, abaixo do AA. A revisão do PR apontou o selo "Conflito bloqueado" do `WeekendAvailabilityDemo` nesse par, e o token desceu para 52%.

## Tipografia

- **Aleo 300** nos títulos: grande e quieto. O caráter vem do tamanho e do peso leve, não de uma fonte excêntrica.
- **Atkinson Hyperlegible Next** no texto: criada pelo Braille Institute para leitores com baixa visão. Diferencia `I l 1` e `O 0`, o que importa em preço, quantidade e CPF.
- **Atkinson Hyperlegible Mono** só em rótulo curto e número: rótulo de seção, preço em tabela, contagem, data. Use a utility `rotulo` ou `font-mono tabular`. Nunca em parágrafo, nunca em caixa alta com espaçamento aberto.
- **Corpo com 16px no mínimo, interface com 14px no mínimo.** `text-[11px]` e `text-xs` em texto que precisa ser lido estão fora.
- Título com no máximo duas linhas em qualquer largura (mire em ~32 caracteres). Texto corrido com 45 a 75 caracteres por linha, alinhado à esquerda.
- `font-synthesis-weight: none` e `text-rendering: optimizeLegibility` no `body` evitam negrito sintético sobre Aleo 300 e Atkinson.
- Enquanto telas antigas usarem `font-bold` em título, o peso 700 da Aleo fica carregado em `__root.tsx`. Remover quando a última tela migrar.

## Forma, espaço e profundidade

- **Raio de 2px em tudo que é controle e superfície, 0px em foto.** Decidido uma vez.
- **Uma moldura por página.** `max-w-6xl`, `border-x` em fio, fundo `painel`. Cada seção abre com `border-t` em fio e uma `cruzeta` em cada canto superior.
- **Colunas dividem fio.** Três planos, três métricas ou três módulos ficam numa linha com `border-l` entre eles, não em três cards.
- **Textura de pontos** (`pontos`) só em faixa quieta: atrás de um painel de demonstração, numa faixa do rodapé. Nunca atrás de texto corrido.
- **Ritmo:** margem de 16px no celular e 32px no desktop; `section-y` (48px / 64px / 96px) entre seções, sempre maior que qualquer espaço interno.
- **Plano em repouso.** Sem sombra, sem brilho, sem vidro. Só o que flutua de verdade (menu, diálogo, `CartDrawer`) usa `--shadow-overlay`.

## Movimento

- Só em mudança de estado: o estoque quando a data troca, o total quando o pedido cresce, a aba quando alguém toca, a dúvida quando abre.
- **Nada de fade de entrada por seção** e nada de `filter: blur()` animado.
- 120ms para feedback de toque, 200ms para transição, 250ms com `--ease-spring` (`cubic-bezier(0.22, 1, 0.36, 1)`) para resposta de estado, 320ms para gaveta e diálogo.
- Apenas `transform` e `opacity`. `prefers-reduced-motion` já é global no CSS.

## Componentes

- **Botão principal:** fundo `field`, texto `field-foreground`, 48px de altura, raio 2px, verbo que diz o que acontece ("Reservar sáb 12 dez"). Um por tela.
- **Botão reto:** fundo `primary`, texto `primary-foreground`. **Contorno:** borda `foreground`, fundo transparente. **Perigo:** fundo `destructive`.
- **Rótulo de seção:** `rotulo`, no formato `[ 02 / 05 ] Módulos`, só quando as seções são uma sequência de verdade.
- **Trilho de datas:** grupo de rádio com setas do teclado; a data ativa leva `field` e um segundo sinal (fio de tinta ou peso 700).
- **Células de estoque:** um quadrado por unidade. Reservado em `caneta`, na sua festa em `field` com borda `foreground`, livre com contorno, falta em `destructive` tracejado. Sempre com a contagem escrita ao lado.
- **Campo de formulário:** rótulo sempre visível acima, 48px de altura, borda `input`, erro com ícone e texto em `destructive` dizendo como corrigir.
- **Status de pedido ou reserva:** sempre texto e ícone, nunca só cor.
- **Sacola (CartDrawer):** único lugar com sombra, foco preso dentro enquanto aberta, `Esc` fecha, total em `tabular`.
- **Romaneio:** lista densa com linhas em fio, colunas de peça, quantidade, separado e conferido. Imprime em A4 e em bobina de 80mm.
- **Modo Galpão:** botões de 64px (`Separado`, `Carregado`, `Devolvido`, `Avaria`), contraste AAA, funciona com uma mão e luva.

## Padrões de página

**Home:** navegação de uma linha; herói com título em duas linhas, uma frase, dois botões e o estoque ao vivo; módulos em abas com tela real em miniatura; antes e depois em tabela; planos numa linha com fios compartilhados; dúvidas; rodapé com a marca em largura total.

**App (painel):** densidade calma. Informação ocupa a tela, decoração não. O número mais útil para o papel do usuário vem primeiro. Estado vazio sempre convida a uma ação ("Cadastre a primeira peça").

## Voz e texto

- Português do Brasil, frase em caixa normal, verbo ativo, sem enchimento.
- A ação mantém o nome no fluxo inteiro: o botão "Adicionar à sacola" gera o aviso "Adicionado à sacola".
- Erro não pede desculpa e nunca é vago: diz o que aconteceu e como resolver.
- Nunca inventar prova social (depoimento, logo, número de clientes), métrica ou "IA" que o produto não tem.
- Tela de cliente não fala de tecnologia: nada de JSON, "SOTA" ou nome de biblioteca.

## Faça e não faça

### Faça
- Ler toda cor, fonte, raio e sombra dos tokens. Nunca digitar oklch ou hex solto num componente.
- Usar foto real do produto (Shopify) grande e quadrada.
- Testar cada tela em 390px, 768px e 1440px, com teclado e com leitor de tela.
- Conferir toda cor de texto nova contra `papel-sombra` antes de registrar o token.

### Não faça
- Gradiente, brilho, vidro com desfoque, confete decorativo, emoji como ícone.
- Selo em pílula acima do título. Palavra de destaque em itálico, cor ou sublinhado dentro do título.
- Card flutuante com sombra e grade de cards idênticos com ícone em cima.
- Mono em parágrafo, em caixa alta ou abaixo de 14px.
- Segundo acento: rosa, violeta, ciano ou verde como cor de marca.
- Amarelo como único sinal de seleção.

## O que mudou da v1 para a v2

| Tema | v1 | v2 |
| --- | --- | --- |
| Ação | verde muro-inglês (`primary`) | tinta (`primary`) no botão reto, balão (`field`) na ação principal |
| Balão | campo de cor de uma seção inteira | acento: data escolhida e ação principal |
| Verde | cor de ação | só status "livre" (`livre`) |
| Avaria | 55% de luminosidade | 52%, para passar AA também sobre papel-sombra |
| Fundo | papel 98,5% | chão 95,5%, com branco puro nos painéis |
| Separação | degrau de tom, sem fio fino | fio de 1px e cruzeta, dentro de uma moldura |
| Títulos | Bricolage Grotesque 700 | Aleo 300 |
| Mono | proibida fora de código | permitida em rótulo curto e número |
| Rótulo acima do título | proibido | permitido só como rótulo de seção em mono; pílula segue proibida |
| Raio | 4px | 2px |

## Onde vive

- `src/styles.css`: tokens, base, utilitários (`type-*`, `tabular`, `rotulo`, `cruzeta`, `pontos`, `section-y`, `touch-target`, `extend-touch-target`, `chip-rail`).
- `src/routes/__root.tsx`: carregamento das fontes no `head()`.
- `AGENTS.md`: regras curtas que todo agente lê antes de editar.
- Este arquivo: a fonte de verdade para qualquer agente (Antigravity, Hub Python).

## Fontes

Princípios destilados e adaptados de: taste-skill v2, frontend-design (Anthropic), impeccable (formato DESIGN.md), ui-ux-pro-max-skill, shadcn-ui/ui, vercel/chatbot, midday-ai/midday, WCAG 2.2 e LBI art. 63. Referência de estrutura da v2: firecrawl.dev.

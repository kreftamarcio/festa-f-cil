---
name: Festa Fácil
version: 1.0.0
description: Papel, caneta e balão. Fundo de papel, tinta azul-caneta, verde muro-inglês na ação e amarelo-balão como campo de cor inteiro.
source_of_truth: src/styles.css
colors:
  papel: "oklch(98.5% 0.004 250)"        # ground
  cartao: "oklch(100% 0 0)"              # card / popover
  papel-fundo: "oklch(95.5% 0.006 250)"  # secondary / muted surface
  caneta: "oklch(22% 0.03 262)"          # ink, foreground, ring
  caneta-suave: "oklch(45% 0.02 262)"    # muted-foreground
  muro-ingles: "oklch(46% 0.09 160)"     # primary: action colour
  muro-ingles-claro: "oklch(93% 0.03 160)" # accent: hover / selected surface
  balao: "oklch(86% 0.17 92)"            # field: whole sections, ink text only
  avaria: "oklch(55% 0.19 27)"           # destructive: errors and damage only
  linha: "oklch(89% 0.008 250)"          # border (tables, data dividers)
  borda-campo: "oklch(62% 0.015 255)"    # input (3:1 non-text contrast)
dark:
  papel: "oklch(19% 0.02 262)"
  cartao: "oklch(23% 0.025 262)"
  papel-fundo: "oklch(27% 0.025 262)"
  caneta: "oklch(96% 0.005 250)"
  caneta-suave: "oklch(76% 0.015 250)"
  muro-ingles: "oklch(74% 0.11 160)"
  muro-ingles-claro: "oklch(30% 0.04 160)"
  balao: "oklch(86% 0.17 92)"
  avaria: "oklch(70% 0.16 27)"
  borda-campo: "oklch(56% 0.02 255)"
typography:
  display:
    fontFamily: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif'
    weights: [500, 600, 700, 800]
  text:
    fontFamily: '"Atkinson Hyperlegible Next", ui-sans-serif, system-ui, sans-serif'
    weights: [400, 500, 700]
  scale:
    type-display: "clamp(2.75rem, 1.6rem + 5.2vw, 6.5rem) / 0.95 / -0.035em / 700"
    type-title: "clamp(2rem, 1.4rem + 2.6vw, 3.5rem) / 1.0 / -0.025em / 700"
    type-heading: "clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem) / 1.1 / -0.02em / 600"
    type-lead: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem) / 1.45"
    body: "1.0625rem / 1.55"
    small: "0.875rem / 1.45"
  app_scale: ["13px", "14px", "16px", "20px", "28px"]
rounded:
  base: "4px"      # --radius: controls, cards, inputs
  media: "0px"     # photos stay square
spacing:
  unit: "4px"
  steps: [4, 8, 12, 16, 24, 32, 48, 64, 96]
  margin: "16px mobile / 32px desktop"
  section: "clamp(4rem, 2.5rem + 7vw, 11rem)"   # utility: section-y
elevation:
  rest: "none"
  overlay: "0 1px 2px caneta/8%, 0 12px 32px -8px caneta/24%"   # menus, dialogs, CartDrawer only
motion:
  ease: "cubic-bezier(0.2, 0, 0, 1)"
  fast: "120ms"
  base: "200ms"
  slow: "320ms"
  reduced: "obrigatório (prefers-reduced-motion zera viagem, mantém conteúdo)"
touch:
  minimum: "24px (WCAG 2.2, 2.5.8)"
  default: "48px (utility: touch-target)"
  galpao: "64px de altura nos botões de ação"
---

# Design System: Festa Fácil

## Norte criativo: "Papel, caneta e balão"

O mundo da festa já tem as suas cores e os seus objetos: o **papel** do pedido e do contrato, a **caneta azul** que assina, o **muro inglês** (painel de folhagem) atrás da mesa do bolo e o **balão** amarelo que todo mundo enxerga de longe. O sistema não inventa enfeite, ele usa esses quatro.

- **Uma base, uma tinta, um acento, um campo.** Papel no fundo, caneta no texto, muro-inglês em toda ação, balão como campo de cor de uma seção inteira.
- **A peça viva vem do assunto.** Na loja: "Monte sua festa" (diga quantos convidados, veja a lista de pratos, copos e decoração com quantidade e preço). No app de locação: o **romaneio de saída** com o que está livre no sábado escolhido.
- **Acessível por padrão.** WCAG 2.2 AA em tudo, porque a LBI (Lei 13.146/2015, art. 63) exige acessibilidade em sites de empresas com sede no Brasil, e porque é o certo.

## Cores

### Regras nomeadas

**Regra do Balão é Campo.** `balao` (`bg-field` / `bg-festive`) pinta uma seção inteira ou um bloco grande. Texto em cima dele é sempre `caneta` (`text-field-foreground`). Nunca texto amarelo sobre papel (falha contraste) e nunca texto verde sobre balão (4,44:1, reprova AA).

**Regra do Verde é Ação.** `muro-ingles` (`primary`) aparece no botão principal, em links e no estado selecionado. Se tudo é verde, nada é ação.

**Regra da Avaria.** `avaria` (`destructive`) só para erro, avaria, cancelamento e saldo devedor. Nunca como decoração.

**Regra da Linha que Informa.** `linha` (`border`) só existe dentro de dados: tabelas, listas densas, romaneio. Campos de formulário usam `borda-campo` (`input`), que passa 3:1. Fora disso, separe superfícies com um degrau de tom (`papel` para `papel-fundo`), nunca com fio fino.

### Recibo de contraste (calculado em OKLCH para sRGB linear, WCAG 2.x)

| Par | Contraste | Veredito |
| --- | --- | --- |
| caneta sobre papel | 16,60:1 | AAA |
| caneta-suave sobre papel | 7,13:1 | AAA |
| caneta-suave sobre papel-fundo | 6,53:1 | AA |
| papel sobre muro-inglês (botão) | 6,52:1 | AA |
| muro-inglês sobre papel (link) | 6,52:1 | AA |
| caneta sobre balão | 11,30:1 | AAA |
| caneta-suave sobre balão | 4,85:1 | AA |
| muro-inglês sobre balão | 4,44:1 | **proibido** |
| papel sobre avaria | 5,12:1 | AA |
| borda-campo sobre papel | 3,49:1 | AA (1.4.11) |
| escuro: caneta sobre papel | 16,45:1 | AAA |
| escuro: caneta-suave sobre papel | 8,62:1 | AAA |
| escuro: papel sobre muro-inglês | 8,40:1 | AAA |
| escuro: borda-campo sobre cartão | 3,64:1 | AA (1.4.11) |

Todos os tokens estão dentro do gamut sRGB.

## Tipografia

- **Bricolage Grotesque** nos títulos: grotesca com personalidade, corta o ar de template sem perder seriedade.
- **Atkinson Hyperlegible Next** no texto: criada pelo Braille Institute para leitores com baixa visão. Diferencia `I l 1` e `O 0`, o que importa em preço, quantidade e CPF.
- **Duas famílias, nunca três.** Sem monospace fora de bloco de código real. Números alinhados usam `tabular` (tabular-nums) na fonte de texto.
- **Escala da vitrine:** `type-display` (um momento por página), `type-title`, `type-heading`, `type-lead`, corpo 17px. No máximo cinco tamanhos por página.
- **Escala do app (densidade calma):** 13, 14, 16, 20 e 28px, dois pesos (400 e 700).
- Título com no máximo duas linhas em qualquer largura (mire em ~32 caracteres). Texto corrido com 45 a 75 caracteres por linha, alinhado à esquerda. Centralizar no máximo um momento por página.

## Forma, espaço e profundidade

- **Raio de 4px em tudo que é controle e superfície, 0px em foto.** Decidido uma vez. Nada de raio "fofo" de 10 a 16px, nada de pílula misturada.
- **Ritmo:** margem de 16px no celular e 32px no desktop; `section-y` entre seções, sempre maior que qualquer espaço interno.
- **Plano em repouso.** Sem sombra em card parado, sem brilho, sem vidro. Só o que flutua de verdade (menu, diálogo, `CartDrawer`) usa `--shadow-overlay`.

## Movimento

- Só o que explica: abrir a sacola, confirmar "Adicionado", mostrar o estoque mudando. Nada de fade em toda seção.
- 120ms para feedback, 200ms para transição, 320ms para gaveta e diálogo, curva `cubic-bezier(0.2, 0, 0, 1)`.
- Apenas `transform` e `opacity`. `prefers-reduced-motion` já é global no CSS.
- Em pagamento (PIX, cartão), uma batida visível de confirmação passa confiança. Em ação repetida do galpão, velocidade vence.

## Componentes

- **Botão primário:** fundo `primary`, texto `primary-foreground`, 48px de altura no mobile, raio 4px, verbo que diz o que acontece ("Adicionar à sacola", "Pagar sinal com PIX"). Sem seta no texto.
- **Botão secundário:** fundo `secondary`, texto `foreground`. **Perigo:** fundo `destructive`.
- **Card de produto:** foto quadrada sem borda e sem sombra, nome em `type-heading` pequeno ou 20px, preço em `tabular` com peso 700. Sem selo flutuante, sem ícone decorativo.
- **Campo de formulário:** rótulo sempre visível acima (nunca só placeholder), 48px de altura, borda `input`, erro com ícone + texto em `destructive` dizendo como corrigir.
- **Status de pedido ou reserva:** sempre texto + ícone, nunca só cor. Rascunho (neutro), Orçado (caneta), Confirmado (muro-inglês), Saiu para entrega (balão com texto caneta), Devolvido (caneta-suave), Cancelado (avaria).
- **Sacola (CartDrawer):** único lugar com sombra, foco preso dentro enquanto aberta, `Esc` fecha, total em `tabular`.
- **Romaneio (app de locação):** lista densa com linhas `border`, colunas de peça, quantidade, separado e conferido. Imprime em A4 e em bobina 80mm.
- **Modo Galpão:** botões de 64px (`Separado`, `Carregado`, `Devolvido`, `Avaria`), contraste AAA, funciona com uma mão e luva.

## Padrões de página

**Vitrine (loja):** herói em campo `balao` com título curto em `type-display`, uma frase em `type-lead`, um botão. A peça viva "Monte sua festa" logo abaixo. Depois categorias reais com foto, nunca uma grade de cards com ícone. Rodapé com o nome Festa Fácil em largura total.

**App (painel):** densidade calma. Informação ocupa a tela, decoração não. O número mais útil para o papel do usuário vem primeiro. Estado vazio sempre convida a uma ação ("Cadastre a primeira peça").

## Voz e texto

- Português do Brasil, frase em caixa normal, verbo ativo, sem enchimento.
- A ação mantém o nome no fluxo inteiro: o botão "Adicionar à sacola" gera o aviso "Adicionado à sacola".
- Erro não pede desculpa e nunca é vago: diz o que aconteceu e como resolver.
- Nunca inventar prova social (depoimento, logo, número de clientes).

## Faça e não faça

### Faça
- Ler toda cor, fonte, raio e sombra dos tokens. Nunca digitar oklch ou hex solto num componente.
- Usar foto real do produto (Shopify) grande e quadrada.
- Testar cada tela em 390px, 768px e 1440px, com teclado e com leitor de tela.

### Não faça
- Selo em pílula ou rótulo miúdo acima do título (o "eyebrow").
- Palavra de destaque em itálico, cor ou sublinhado dentro do título.
- Gradiente, bolha, confete decorativo, vidro com desfoque, emoji como ícone.
- Numeração 01 / 02 / 03 quando o conteúdo não é sequência de verdade.
- Grade de cards idênticos com ícone em cima.
- Fundo creme com terracota, violeta ou índigo.
- Texto cinza claro em parágrafo (texto corrido é `foreground`).

## Onde vive

- `src/styles.css`: tokens, base, utilitários (`type-*`, `tabular`, `section-y`, `touch-target`, `bg-field`).
- `src/routes/__root.tsx`: carregamento das fontes no `head()`.
- `AGENTS.md`: regras curtas que a Lovable lê a cada edição.
- Este arquivo: a fonte de verdade para qualquer agente (Lovable, Antigravity, Hub Python) e para uma futura versão Jinja/HTMX.

## Fontes

Princípios destilados e adaptados de: taste-skill v2 (estudo de 247 sites premiados), frontend-design (Anthropic), impeccable (formato DESIGN.md), ui-ux-pro-max-skill, WCAG 2.2 e LBI art. 63.

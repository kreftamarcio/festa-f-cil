<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Store data comes from Shopify Storefront API (src/lib/shopify.ts, version 2026-10); never mock products. Why: real catalog and checkout.
- Cart lives in a persisted Zustand store (src/stores/cartStore.ts), synced via useCartSync in __root. Why: checkout URL must come from Shopify cartCreate.
- Design system v2 lives in DESIGN.md (tokens, rules, contrast receipts) and src/styles.css; read DESIGN.md before any UI change. Why: one source of truth for Lovable and the Python hub.
- Use only semantic tokens (bg-background, bg-card, text-foreground, bg-primary, bg-field, text-muted-foreground, border-border, border-input, bg-caneta, text-livre, text-destructive); never raw hex/oklch in components. Why: contrast was verified per token.
- Fonts: Aleo 300 for headings (font-display), Atkinson Hyperlegible Next for text (font-sans), Atkinson Hyperlegible Mono (font-mono or the rotulo utility) only for short labels and numbers; body text 16px minimum, interface text 14px minimum. Why: legibility for low-vision readers; mono signals data.
- One accent: amarelo-balao (bg-field) marks the chosen date and the one primary action per screen, always with ink text, and never as the only sign of a selected state (add a 2px ink rule or bold text). Why: yellow on white is 1.48:1.
- Blue (caneta), green (livre) and red (destructive) are data and status colours only, always with text plus icon. Why: status must not rely on colour.
- Any new text colour must pass 4.5:1 on bg-secondary (papel-sombra), the darkest light surface, before its token is added. Why: a colour that passes there passes on every light surface.
- Sections are split by 1px rules (border-border) inside one frame, with the cruzeta mark at the corners; no floating cards, no grid of identical cards with an icon on top. A mono section label in brackets ("[ 02 / 05 ] Módulos") is allowed; pill badges are not. Why: rules group related content, cards claim it stands alone.
- No gradients, glow, glass blur, confetti, emoji icons, italic/coloured accent word in headlines, or shadows on resting surfaces. Why: these read as templated AI design.
- Radius is 2px (--radius) for controls and surfaces, 0 for photos; only menus, dialogs and CartDrawer use shadow-overlay. Why: shape and depth decided once.
- Motion only on state change (stock, total, tab, FAQ); no per-section entrance fades, no animated blur; prefers-reduced-motion keeps content and stops travel. Why: motion must explain something.
- Every interactive element: visible focus, 48px touch target on mobile (touch-target), label above inputs, status shown with text plus icon. Why: WCAG 2.2 AA and LBI art. 63.
- Never invent social proof, metrics or AI claims, and keep dev jargon (JSON, SOTA, library names) out of customer screens. Why: the product must be able to keep every promise on the page.
- New route files need src/routeTree.gen.ts regenerated (run the dev server or a build); the CI autofix job does it on pull requests. Why: a stale route tree fails the typecheck with TS2345.
- When package.json changes, bun.lock must change with it (bun install); the CI autofix job repairs drift on pull requests. Why: the quality gate installs with --frozen-lockfile.

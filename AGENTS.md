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
- Design system lives in DESIGN.md (tokens, rules, contrast receipts) and src/styles.css; read DESIGN.md before any UI change. Why: one source of truth for Lovable and the Python hub.
- Use only semantic tokens (bg-background, text-foreground, bg-primary, bg-field, text-muted-foreground, border-input); never raw hex/oklch in components. Why: contrast was verified per token.
- Fonts: Bricolage Grotesque for headings (font-display), Atkinson Hyperlegible Next for text (font-sans); no third family, no monospace outside code. Why: legibility for low-vision readers.
- No eyebrow pills or small labels above headings, no italic/coloured accent word in headlines, no gradients, confetti, glass blur, emoji icons or shadows on resting cards. Why: these read as templated AI design.
- Amarelo-balao (bg-field) fills whole sections with ink text only; never green or yellow text on it. Why: green on yellow is 4.44:1 and fails WCAG AA.
- Radius is 4px (--radius) for controls and surfaces, 0 for photos; only menus, dialogs and CartDrawer use shadow-overlay. Why: shape and depth decided once.
- Every interactive element: visible focus, 48px touch target on mobile (touch-target), label above inputs, status shown with text plus icon. Why: WCAG 2.2 AA and LBI art. 63.

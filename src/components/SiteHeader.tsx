import { Link } from "@tanstack/react-router";
import { CartDrawer } from "@/components/CartDrawer";

const LINKS = [
  { hash: "modulos", nome: "Módulos" },
  { hash: "planos", nome: "Planos" },
  { hash: "duvidas", nome: "Dúvidas" },
] as const;

/** Cabeçalho único do site. Os links apontam para as seções da home a partir de qualquer rota. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background px-3 md:px-6">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 border-x border-transparent px-4 md:px-8">
        <Link
          to="/"
          className="touch-target extend-touch-target inline-flex items-center gap-2.5 text-lg text-foreground"
        >
          <span
            aria-hidden="true"
            className="h-3 w-3 rounded-full border border-foreground bg-field"
          />
          Festa Fácil
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-8 text-base md:flex"
        >
          {LINKS.map((link) => (
            <Link
              key={link.hash}
              to="/"
              hash={link.hash}
              className="extend-touch-target inline-flex min-h-12 items-center text-foreground underline-offset-4 hover:underline"
            >
              {link.nome}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            hash="planos"
            className="touch-target extend-touch-target inline-flex items-center justify-center rounded-md bg-primary px-4 text-base text-primary-foreground transition-opacity duration-150 hover:opacity-90"
          >
            Ver planos
          </Link>
          <CartDrawer />
        </div>
      </div>
    </header>
  );
}

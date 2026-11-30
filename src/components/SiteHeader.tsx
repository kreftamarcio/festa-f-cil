import { Link } from "@tanstack/react-router";
import { CalendarCheck2 } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
        <Link
          to="/"
          className="touch-target inline-flex items-center gap-2.5 text-foreground transition-colors hover:text-primary"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Festa Fácil</span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-6 text-sm md:flex">
          <a href="#dores" className="text-foreground transition-colors hover:text-primary">
            Por que usar
          </a>
          <a href="#modulos" className="text-foreground transition-colors hover:text-primary">
            Funcionalidades
          </a>
          <a href="#planos" className="text-foreground transition-colors hover:text-primary">
            Planos
          </a>
          <a href="#faq" className="text-foreground transition-colors hover:text-primary">
            Dúvidas
          </a>
          <a href="#catalogo" className="text-foreground transition-colors hover:text-primary">
            Catálogo
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#planos"
            className="touch-target inline-flex items-center justify-center rounded-md bg-primary px-4 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Testar grátis
          </a>
          <CartDrawer />
        </div>
      </div>
    </header>
  );
}

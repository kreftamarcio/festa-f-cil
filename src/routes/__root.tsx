import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { useCartSync } from "@/hooks/useCartSync";
import appCss from "../styles.css?url";
import { reportClientError } from "../lib/error-reporting";

function NotFoundComponent() {
  return (
    <main className="px-3 py-12 md:px-6">
      <div className="mx-auto max-w-3xl border border-border bg-card p-6 md:p-12">
        <p className="rotulo">[ 404 ] Página não encontrada</p>
        <h1 className="type-title mt-4 text-balance text-foreground">
          Esta página não existe ou mudou de endereço.
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          Volte para a página inicial para consultar o estoque de demonstração, os módulos e os
          planos do Festa Fácil.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="touch-target extend-touch-target inline-flex items-center justify-center rounded-md bg-primary px-6 text-base text-primary-foreground transition-opacity duration-150 hover:opacity-90"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportClientError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="px-3 py-12 md:px-6">
      <div className="mx-auto max-w-3xl border border-border bg-card p-6 md:p-12">
        <p className="rotulo text-destructive">[ Erro ] Falha ao carregar</p>
        <h1 className="type-title mt-4 text-balance text-foreground">
          Não deu para abrir esta página agora.
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          Aconteceu um erro inesperado. Tente recarregar ou volte para a página inicial.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="touch-target extend-touch-target inline-flex items-center justify-center rounded-md bg-primary px-6 text-base text-primary-foreground transition-opacity duration-150 hover:opacity-90"
          >
            Tentar de novo
          </button>
          <a
            href="/"
            className="touch-target extend-touch-target inline-flex items-center justify-center rounded-md border border-foreground px-6 text-base text-foreground transition-colors duration-150 hover:bg-secondary"
          >
            Voltar para o início
          </a>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, sets its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Festa Fácil" },
      {
        name: "description",
        content: "Gestão para empresas de decoração, Pegue e Monte e locação de festas.",
      },
      { property: "og:title", content: "Festa Fácil" },
      {
        property: "og:description",
        content: "Gestão para empresas de decoração, Pegue e Monte e locação de festas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        // Design system v2 (DESIGN.md): Aleo 300/400 for headings, Atkinson Hyperlegible Next for
        // text, Atkinson Hyperlegible Mono for short labels and numbers.
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Aleo:wght@300;400;700&family=Atkinson+Hyperlegible+Mono:wght@400;700&family=Atkinson+Hyperlegible+Next:wght@400;500;700&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useCartSync();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SiteHeader />
      <Outlet />
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}

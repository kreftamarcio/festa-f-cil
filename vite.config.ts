// Build explícito do Festa Fácil: TanStack Start + React + Tailwind v4, servido pelo Nitro.
// Na Vercel o Nitro detecta a plataforma e gera a saída no formato dela; fora da Vercel ele
// gera um servidor Node em .output/.
// A entrada do servidor é src/server.ts (o nosso invólucro de erro de SSR).
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({ server: { entry: "server" } }),
    nitro(),
    viteReact(),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-query"],
  },
});

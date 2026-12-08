import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// O nome é montado em pedaços para este arquivo não acusar a si mesmo.
const NOME = ["lov", "able"].join("");
const PADRAO = new RegExp(NOME, "i");

const PASTAS_IGNORADAS = new Set([
  "node_modules",
  ".git",
  ".output",
  ".vercel",
  ".nitro",
  ".tanstack",
  ".ci-logs",
  "dist",
]);

const EXTENSOES_DE_TEXTO = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".css",
  ".sql",
  ".yml",
  ".yaml",
  ".toml",
  ".html",
  ".txt",
  ".sh",
  ".lock",
  ".example",
]);

const TAMANHO_MAXIMO = 3_000_000;

function arquivosDeTexto(pasta: string): string[] {
  const achados: string[] = [];
  for (const nome of readdirSync(pasta)) {
    if (PASTAS_IGNORADAS.has(nome)) {
      continue;
    }
    const caminho = path.join(pasta, nome);
    const info = statSync(caminho);
    if (info.isDirectory()) {
      achados.push(...arquivosDeTexto(caminho));
    } else if (EXTENSOES_DE_TEXTO.has(path.extname(nome)) && info.size <= TAMANHO_MAXIMO) {
      achados.push(caminho);
    }
  }
  return achados;
}

describe("Repositório sem dependência do editor antigo", () => {
  it("não cita o editor antigo em código, configuração, SQL ou documento", () => {
    const raiz = process.cwd();
    const sobras: string[] = [];

    for (const arquivo of arquivosDeTexto(raiz)) {
      const linhas = readFileSync(arquivo, "utf8").split("\n");
      linhas.forEach((linha, indice) => {
        if (PADRAO.test(linha)) {
          const trecho = linha.trim().slice(0, 140);
          sobras.push(`${path.relative(raiz, arquivo)}:${indice + 1}: ${trecho}`);
        }
      });
    }

    expect(sobras).toEqual([]);
  });
});

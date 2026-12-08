import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const STYLES_PATH = path.resolve(process.cwd(), "src/styles.css");

describe("Design System v2 (PR U1: acabamento global em src/styles.css)", () => {
  const css = readFileSync(STYLES_PATH, "utf8");

  it("declara tokens de movimento, superficie, selecao e altura de cabecalho", () => {
    expect(css).toContain("--ease-spring: cubic-bezier(0.22, 1, 0.36, 1);");
    expect(css).toContain("--ease-smooth:");
    expect(css).toContain("--duration-spring: 250ms;");
    expect(css).toContain("--header-height: 4rem;");
    expect(css).toContain("--surface:");
    expect(css).toContain("--selection: var(--field);");
    expect(css).toContain("scroll-padding-top: var(--header-height);");
  });

  it("aplica acabamento tipografico, toque mobile, barra fina acessivel e reduced-motion", () => {
    expect(css).toContain("font-synthesis-weight: none;");
    expect(css).toContain("text-rendering: optimizeLegibility;");
    expect(css).toContain("@media (pointer: coarse)");
    expect(css).toContain(".extend-touch-target");
    expect(css).toContain(".chip-rail");
    expect(css).toContain("scrollbar-width: thin;");
    expect(css).toContain("scrollbar-color: var(--input) transparent;");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("mantem o CSS livre de cores hex literais e backdrop-filter", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toContain("backdrop-filter");
  });
});

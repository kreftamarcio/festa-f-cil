import { useEffect, useRef } from "react";

const LARGURA = 320;
const ALTURA = 440;
const PASSO = 7;
const INTERVALO_MS = 50;

/**
 * Balão em matriz de pontos: o único enfeite da home. Balança devagar, para quando sai da
 * tela e fica parado com prefers-reduced-motion. As cores vêm dos tokens --field e --foreground.
 */
export function BalaoPontos() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const estilo = getComputedStyle(canvas);
    const balao = estilo.getPropertyValue("--field").trim() || "currentColor";
    const tinta = estilo.getPropertyValue("--foreground").trim() || "currentColor";
    const escala = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LARGURA * escala;
    canvas.height = ALTURA * escala;
    ctx.scale(escala, escala);

    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cx = LARGURA / 2;
    const cy = 150;
    const rx = 112;
    const ry = 128;

    const desenha = (tempo: number) => {
      ctx.clearRect(0, 0, LARGURA, ALTURA);
      const fase = tempo * 0.0007;
      const dx = Math.sin(fase) * 7;
      const dy = Math.sin(fase * 1.3) * 4;

      ctx.fillStyle = balao;
      for (let y = PASSO; y < ALTURA; y += PASSO) {
        for (let x = PASSO; x < LARGURA; x += PASSO) {
          const px = x - cx - dx;
          const py = y - cy - dy;
          const ty = py / ry;
          const aperto = ty > 0 ? 1 - 0.3 * ty * ty : 1;
          const tx = px / (rx * aperto);
          if (tx * tx + ty * ty > 1) {
            continue;
          }
          // A luz vem de cima, pela esquerda: ponto menor no claro, maior na sombra.
          const luz = Math.max(0, Math.min(1, 0.55 - tx * 0.45 - ty * 0.5));
          ctx.beginPath();
          ctx.arc(x, y, 1 + (1 - luz) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = tinta;
      const topo = cy + dy + ry + 12;
      for (let y = topo; y < ALTURA - 6; y += 6) {
        const k = (y - topo) / (ALTURA - topo);
        const x = cx + dx * (1 - k) + Math.sin(k * 5 + fase * 2) * 28 * k * (1 - k);
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(x, y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    desenha(0);
    if (parado) {
      return;
    }

    let quadro = 0;
    let ultimo = 0;
    let visivel = true;
    const laco = (tempo: number) => {
      if (visivel && tempo - ultimo >= INTERVALO_MS) {
        ultimo = tempo;
        desenha(tempo);
      }
      quadro = requestAnimationFrame(laco);
    };
    quadro = requestAnimationFrame(laco);

    const observador = new IntersectionObserver((entradas) => {
      visivel = entradas.some((entrada) => entrada.isIntersecting);
    });
    observador.observe(canvas);

    return () => {
      cancelAnimationFrame(quadro);
      observador.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="h-auto max-w-full"
      style={{ width: LARGURA, height: ALTURA }}
    />
  );
}

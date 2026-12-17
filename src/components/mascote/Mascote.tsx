"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { falasDaMascote } from "@/lib/mascote-falas";
import { CartinhaViva } from "./CartinhaViva";

const ESCONDIDA = "mascote-escondida";
const JA_FALOU = "mascote-ja-falou";
const ALCANCE_OLHO = 2.8;

type Particula = { id: number; simbolo: string; x: number; y: number; giro: number; cor: string };

// Navegação privada pode bloquear o sessionStorage: aí a mascote só esquece, sem quebrar.
function lembrar(chave: string) {
  try { sessionStorage.setItem(chave, "1"); } catch {}
}
function lembra(chave: string) {
  try { return sessionStorage.getItem(chave) === "1"; } catch { return false; }
}
const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Mascote flutuante: segue o ponteiro com os olhos e dá uma dica quando tocada. */
export function Mascote({ faltam }: { faltam: number }) {
  const caminho = usePathname();
  const falas = falasDaMascote(caminho, faltam);
  const [visivel, setVisivel] = useState(false);
  const [fala, setFala] = useState<{ caminho: string; indice: number } | null>(null);
  const [pulo, setPulo] = useState(0);
  const [particulas, setParticulas] = useState<Particula[]>([]);
  const desenho = useRef<SVGSVGElement>(null);
  const proximo = useRef(0);

  // Aparece depois do conteúdo e se apresenta uma vez por visita.
  useEffect(() => {
    if (lembra(ESCONDIDA)) return;
    const entrar = setTimeout(() => setVisivel(true), 700);
    const falar = setTimeout(() => {
      if (lembra(JA_FALOU)) return;
      lembrar(JA_FALOU);
      proximo.current = 1;
      setFala({ caminho: window.location.pathname, indice: 0 });
    }, 2600);
    return () => { clearTimeout(entrar); clearTimeout(falar); };
  }, []);

  useEffect(() => {
    if (!fala) return;
    const t = setTimeout(() => setFala(null), 9000);
    return () => clearTimeout(t);
  }, [fala]);

  useEffect(() => {
    if (!particulas.length) return;
    const t = setTimeout(() => setParticulas([]), 1300);
    return () => clearTimeout(t);
  }, [particulas]);

  useEffect(() => {
    if (!visivel || semMovimento()) return;
    let quadro = 0;
    const olhar = (e: PointerEvent) => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const el = desenho.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.62);
        const d = Math.hypot(dx, dy) || 1;
        const forca = Math.min(1, d / 60) * ALCANCE_OLHO;
        el.style.setProperty("--olho-x", `${(dx / d) * forca}px`);
        el.style.setProperty("--olho-y", `${(dy / d) * forca}px`);
      });
    };
    window.addEventListener("pointermove", olhar, { passive: true });
    window.addEventListener("pointerdown", olhar, { passive: true });
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("pointermove", olhar);
      window.removeEventListener("pointerdown", olhar);
    };
  }, [visivel]);

  if (!visivel) return null;

  function tocar() {
    setFala({ caminho, indice: proximo.current % falas.length });
    proximo.current += 1;
    setPulo((n) => n + 1);
    if (semMovimento()) return;
    setParticulas(
      Array.from({ length: 12 }, (_, i) => ({
        id: Date.now() + i,
        simbolo: i % 2 ? "❄" : "♥",
        x: (Math.random() - 0.5) * 130,
        y: -50 - Math.random() * 70,
        giro: (Math.random() - 0.5) * 220,
        cor: i % 2 ? "#5c84ba" : "var(--color-vermelho)",
      })),
    );
  }

  function esconder() {
    lembrar(ESCONDIDA);
    setVisivel(false);
  }

  // Fala de outra página some ao navegar.
  const atual = fala && fala.caminho === caminho ? falas[fala.indice] : null;
  const naCarta = /^\/cartinhas\/.+/.test(caminho);

  return (
    <div
      data-testid="mascote"
      className={`mascote pointer-events-none fixed right-2 z-20 flex flex-col items-end md:right-auto md:left-6 md:items-start ${naCarta ? "mascote-na-carta" : ""}`}
    >
      <div role="status" className="w-60 max-w-[calc(100vw-2rem)]">
        {atual && (
          <div className="mascote-balao pointer-events-auto relative mb-2 rounded-2xl border border-dourado/40 bg-white p-3 pr-11 text-base leading-snug shadow-[var(--shadow-elevado)]">
            <p>{atual.texto}</p>
            <div className="-mb-2 flex items-center gap-4">
              {atual.link && (
                <Link href={atual.link.href} className="inline-flex min-h-11 items-center font-semibold text-vermelho underline underline-offset-4">
                  {atual.link.rotulo}
                </Link>
              )}
              <button type="button" onClick={esconder} className="min-h-11 text-sm text-tinta-suave hover:text-tinta">
                Esconder
              </button>
            </div>
            <button
              type="button"
              onClick={() => setFala(null)}
              aria-label="Fechar a dica"
              className="absolute top-0 right-0 flex size-11 items-center justify-center text-xl text-tinta-suave hover:text-tinta"
            >
              ×
            </button>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={tocar}
        aria-label="Cartinha, a mascote. Toque para ouvir uma dica"
        className="pointer-events-auto relative w-[4.5rem] cursor-pointer touch-manipulation md:w-24"
      >
        <span key={pulo} className={`block ${pulo ? "mascote-pulo" : ""}`}>
          <CartinhaViva ref={desenho} className="block w-full" />
        </span>
        {particulas.map((p) => (
          <span
            key={p.id}
            aria-hidden
            className="mascote-particula"
            style={{ "--px": `${p.x}px`, "--py": `${p.y}px`, "--pg": `${p.giro}deg`, color: p.cor } as React.CSSProperties}
          >
            {p.simbolo}
          </span>
        ))}
      </button>
    </div>
  );
}

import type { Ref } from "react";

/**
 * Desenho da mascote: um envelope com gorro de Papai Noel. Decorativo.
 * Os olhos seguem as variáveis CSS --olho-x e --olho-y (em unidades do SVG).
 */
export function CartinhaViva({ className = "", feliz = false, ref }: { className?: string; feliz?: boolean; ref?: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="0 0 120 132" aria-hidden className={`cartinha-viva ${feliz ? "cartinha-feliz" : ""} ${className}`}>
      <ellipse className="cv-sombra" cx="60" cy="127" rx="30" ry="3.5" fill="var(--color-tinta)" opacity="0.14" />
      <g className="cv-corpo">
        {/* pernas e botas */}
        <g className="cv-perna-esq">
          <path d="M47 108v11" stroke="var(--color-tinta)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M38 124q0-6 7-6h4v6z" fill="var(--color-tinta)" />
        </g>
        <g className="cv-perna-dir">
          <path d="M73 108v11" stroke="var(--color-tinta)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M82 124q0-6-7-6h-4v6z" fill="var(--color-tinta)" />
        </g>
        {/* braços */}
        <g className="cv-braco-esq">
          <path d="M19 82Q8 86 8 96" fill="none" stroke="var(--color-tinta)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="8" cy="98" r="5.5" fill="var(--color-pinheiro)" />
        </g>
        <g className="cv-braco-dir">
          <path d="M101 80Q112 74 111 62" fill="none" stroke="var(--color-tinta)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="111" cy="60" r="5.5" fill="var(--color-pinheiro)" />
        </g>
        {/* envelope */}
        <rect x="17" y="44" width="86" height="66" rx="9" fill="#fffdf8" stroke="var(--color-dourado)" strokeWidth="2.5" />
        <path d="M20 48L55 68Q60 71 65 68L100 48" fill="none" stroke="var(--color-dourado)" strokeWidth="2.5" strokeLinecap="round" />
        {/* rosto */}
        <g className="cv-olhos">
          <ellipse cx="44" cy="82" rx="7" ry="8" fill="#fff" stroke="var(--color-tinta)" strokeWidth="2" />
          <ellipse cx="76" cy="82" rx="7" ry="8" fill="#fff" stroke="var(--color-tinta)" strokeWidth="2" />
          <g className="cv-pupilas">
            <circle cx="44" cy="82" r="4" fill="var(--color-tinta)" />
            <circle cx="76" cy="82" r="4" fill="var(--color-tinta)" />
            <circle cx="45.5" cy="80.3" r="1.4" fill="#fff" />
            <circle cx="77.5" cy="80.3" r="1.4" fill="#fff" />
          </g>
        </g>
        <path className="cv-olhos-felizes" d="M37 84q7-9 14 0M69 84q7-9 14 0" fill="none" stroke="var(--color-tinta)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="94" r="4.5" fill="var(--color-vermelho)" opacity="0.22" />
        <circle cx="88" cy="94" r="4.5" fill="var(--color-vermelho)" opacity="0.22" />
        <path className="cv-boca" d="M53 93q7 8 14 0z" fill="var(--color-vermelho)" stroke="var(--color-tinta)" strokeWidth="2" strokeLinejoin="round" />
        {/* gorro */}
        <path d="M31 42Q36 10 66 9Q88 9 97 30Q84 24 78 27Q86 34 89 42z" fill="var(--color-vermelho)" />
        <path d="M66 14Q76 16 78 27" fill="none" stroke="var(--color-vermelho-escuro)" strokeWidth="2" strokeLinecap="round" />
        <rect x="25" y="36" width="70" height="13" rx="6.5" fill="#fff" stroke="var(--color-papel-escuro)" strokeWidth="1.5" />
        <circle className="cv-pompom" cx="98" cy="31" r="7" fill="#fff" stroke="var(--color-papel-escuro)" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

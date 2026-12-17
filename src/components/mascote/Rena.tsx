/** Rena olhando para a direita, com a sela a 40% da largura. Decorativa. */
export function Rena({ direcao, indoEmbora }: { direcao: 1 | -1; indoEmbora: boolean }) {
  return (
    <span
      aria-hidden
      className={`mascote-rena-desenho block ${indoEmbora ? "mascote-rena-embora" : ""}`}
      style={{ "--direcao": direcao } as React.CSSProperties}
    >
      <svg viewBox="0 0 150 120" className="block w-full overflow-visible" style={{ transform: `scaleX(${direcao})`, transformOrigin: "40% 100%" }}>
        <g stroke="#6b4423" strokeWidth="7" strokeLinecap="round">
          <path className="rena-patas-a" d="M38 84L34 112M86 84L90 112" />
          <path className="rena-patas-b" d="M48 86L50 112M76 86L74 112" stroke="#7d522c" />
        </g>
        <path d="M24 64q-10-4-11-12q10 0 14 7z" fill="#f1e8d2" />
        <path d="M84 66Q98 56 100 40L120 46Q116 74 94 86z" fill="#8f6035" />
        <ellipse cx="60" cy="72" rx="40" ry="20" fill="#8f6035" />
        <path d="M40 54Q60 48 80 54L78 74Q60 80 42 74z" fill="var(--color-vermelho)" stroke="var(--color-dourado)" strokeWidth="2" />
        <g fill="none" stroke="#6b4423" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M106 28Q98 18 100 5M101 18L91 12" />
          <path d="M116 27Q116 16 124 7M117 18L128 19" />
        </g>
        <path d="M101 33q-13-5-16 2q7 8 16 4z" fill="#7d522c" />
        <ellipse cx="114" cy="40" rx="17" ry="13" fill="#a06d3d" />
        <ellipse cx="126" cy="45" rx="11" ry="8.5" fill="#c49a6c" />
        <circle cx="114" cy="36" r="3" fill="var(--color-tinta)" />
        <circle cx="115" cy="35" r="1" fill="#fff" />
        <path d="M122 50q5 3 9-1" fill="none" stroke="var(--color-tinta)" strokeWidth="1.8" strokeLinecap="round" />
        <circle className="rena-nariz" cx="135" cy="41" r="5.5" fill="var(--color-vermelho)" />
        <path d="M97 58Q107 68 119 60" fill="none" stroke="var(--color-pinheiro)" strokeWidth="6" strokeLinecap="round" />
        <circle cx="108" cy="67" r="4.5" fill="var(--color-dourado)" />
      </svg>
    </span>
  );
}

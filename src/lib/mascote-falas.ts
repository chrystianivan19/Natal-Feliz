export type Fala = { texto: string; link?: { href: string; rotulo: string } };

const VER: Fala["link"] = { href: "/cartinhas", rotulo: "Ver cartinhas" };

/** Falas da mascote conforme a página e quantas cartinhas ainda estão sem padrinho. */
export function falasDaMascote(caminho: string, faltam: number): Fala[] {
  if (caminho.startsWith("/entrega")) {
    return [
      { texto: "Não esqueça de escrever o código da cartinha no pacote!" },
      { texto: "Escolha o ponto, o dia e o horário. O prazo é 23/12." },
    ];
  }
  if (faltam <= 0) {
    return [
      { texto: "Todas as cartinhas já têm padrinho. Obrigada!" },
      { texto: "Já comprou o presente? Marque a entrega até 23/12.", link: { href: "/entrega", rotulo: "Marcar entrega" } },
    ];
  }
  const chamada = faltam === 1 ? "Falta só 1 cartinha! Me ajuda?" : `Faltam ${faltam} cartinhas! Me ajuda?`;
  if (/^\/cartinhas\/.+/.test(caminho)) {
    return [
      { texto: "Cada cartinha foi escrita por uma criança de verdade." },
      { texto: chamada, link: VER },
    ];
  }
  if (caminho.startsWith("/cartinhas")) {
    return [
      { texto: chamada },
      { texto: "Toque em “Só disponíveis” para ver quem ainda espera um padrinho." },
    ];
  }
  return [
    { texto: chamada, link: VER },
    { texto: "Escolha uma cartinha, compre o presente e entregue até 23/12.", link: VER },
  ];
}

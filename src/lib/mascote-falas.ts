import { PRAZO_ENTREGA } from "@/lib/prazo";

export type Fala = { texto: string; link?: { href: string; rotulo: string } };

const VER: Fala["link"] = { href: "/cartinhas", rotulo: "Ver cartinhas" };

/** Falas da mascote conforme a página e quantas cartinhas ainda estão sem padrinho. */
export function falasDaMascote(caminho: string, faltam: number): Fala[] {
  if (caminho.startsWith("/entrega")) {
    return [
      { texto: "Não esqueça de escrever o código da cartinha no pacote!" },
      { texto: `Escolha o ponto, o dia e o horário. O prazo é ${PRAZO_ENTREGA}.` },
    ];
  }
  if (faltam <= 0) {
    return [
      { texto: "Todas as cartinhas já têm padrinho. Obrigada!" },
      { texto: `Já comprou o presente? Marque a entrega até ${PRAZO_ENTREGA}.`, link: { href: "/entrega", rotulo: "Marcar entrega" } },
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
    { texto: `Escolha uma cartinha, compre o presente e entregue até ${PRAZO_ENTREGA}.`, link: VER },
    { texto: "Me segura e me joga lá para cima! Quero ver uma coisa." },
  ];
}

/** A ordem importa: o primeiro que combinar com o pedido é usado. */
const COMENTARIOS: [RegExp, string][] = [
  [/homem-aranha/i, "Meu sentido aranha diz que esse presente vai fazer sucesso!"],
  [/buzz|toy story/i, "Ao infinito e além!"],
  [/mcqueen|hot wheels/i, "Vrum, vrum! Esse presente já está na pista!"],
  [/arduino|qu[ií]mica|ci[eê]ncia/i, "Temos cientista na área!"],
  [/dinossauro/i, "Roaaar! Que presente jurássico!"],
  [/pok[eé]mon/i, "Temos que pegar!"],
  [/trenzinho/i, "Piuí! Esse trenzinho quer chegar até o Natal."],
  [/caminh[aã]o|trator/i, "Bibi! Olha o carregamento de alegria chegando!"],
  [/controle remoto/i, "Acelera! Só não vale atropelar a mascote."],
  [/patins|patinete|bicicleta|rodinha/i, "Sobre rodas! Eu também queria dar uma voltinha."],
  [/v[oô]lei/i, "Saque certeiro! Que pedido legal."],
  [/chuteira|futebol|futsal|\bbola d[ae]|goleiro|penalty|flamengo|santos/i, "Esse presente é um golaço!"],
  [/beb[eê] reborn|baby alive|boneca beb[eê]/i, "Esse bebê vai ganhar muito colo!"],
  [/cozinha de brinquedo/i, "Hum, já estou sentindo o cheirinho da comida!"],
  [/boneca|barbie/i, "Já imagino as histórias que vão sair dessa brincadeira!"],
  [/squish|needoh|nee doh|slime|dumpling/i, "Dá vontade de apertar só de pensar!"],
  [/maquiagem|perfume|sombras|body splash/i, "Vai ficar um brilho só!"],
  [/c[aâ]mera|filmadora/i, "Digam “Natal Feliz”! Já estou fazendo pose."],
  [/flauta|microfone/i, "Esse Natal vai ter música!"],
  [/lanterna|abajur/i, "Um presente para iluminar o Natal!"],
  [/piscina/i, "Tchibum! Que diversão!"],
  [/photocard/i, "Temos fã de carteirinha aqui!"],
  [/escolar|mochila|caderno|caneta|bobbie|sketchbook|livro|beads/i, "Quanta criatividade vai sair daí!"],
  [/roupa|blusa|cal[cç]a|vestido|moletom|t[eê]nis|sapato|sand[aá]lia|crocs/i, "Vai ser o look mais bonito do Natal!"],
  [/pel[uú]cia|urso/i, "Que presente bom de abraçar!"],
];

export function comentarioDoPresente(pedido: string): string {
  return COMENTARIOS.find(([padrao]) => padrao.test(pedido))?.[1] ?? "Que pedido especial! Adorei.";
}

export type CartaNaTela = { codigo: string; nome: string; pedido: string; status: string };

/** Comentário sobre a cartinha que está à vista. Agradece quando ela já tem padrinho. */
export function falaDaCarta(c: CartaNaTela, naPaginaDela: boolean): Fala {
  const abertura = naPaginaDela ? "" : `${c.nome} (${c.codigo}): `;
  const comentario = comentarioDoPresente(c.pedido);
  if (c.status === "disponivel") {
    return {
      texto: `${abertura}${comentario} Quer apadrinhar?`,
      link: naPaginaDela ? undefined : { href: `/cartinhas/${c.codigo}`, rotulo: "Ler cartinha" },
    };
  }
  return { texto: `${abertura}${comentario} Obrigada a quem adotou essa cartinha!` };
}

export const EVENTO_OBRIGADA = "mascote:obrigada";

export function falaDeObrigada(nome: string): Fala {
  return {
    texto: `Obrigada por adotar a cartinha de ${nome}! Você fez o meu Natal.`,
    link: { href: "/entrega", rotulo: "Marcar entrega" },
  };
}

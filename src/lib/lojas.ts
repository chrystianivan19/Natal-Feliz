/** Sugestões de onde comprar o presente de cada cartinha. Retirada e preço conferidos nos sites das lojas em CONFERIDO_EM. */
export type Oferta = { produto: string; loja: string; url: string; onde: string; preco?: string };
export type OndeComprar = { ofertas: Oferta[]; dica?: string };

export const CONFERIDO_EM = "23/12";

const americanas = (produto: string, caminho: string, preco: string, onde: string): Oferta => ({
  produto, preco, onde, loja: "Americanas", url: `https://www.americanas.com.br/${caminho}/p`,
});
const riHappy = (produto: string, caminho: string, preco: string, onde: string): Oferta => ({
  produto, preco, loja: "Ri Happy", url: `https://www.rihappy.com.br/${caminho}/p`, onde: `Retirada em 1 dia útil: ${onde}`,
});
const centauro = (produto: string, busca: string): Oferta => ({
  produto, loja: "Centauro", url: `https://www.centauro.com.br/busca/${busca}`,
  onde: "Lojas no Taguatinga Shopping, ParkShopping e Valparaíso (Shopping Sul). Escolha “Clica e Retira”",
});

const GAMA = "Retirada em até 2 horas: Gama Centro e Gama Industrial";
const GAMA_INDUSTRIAL = "Retirada em até 2 horas: Gama Industrial (Quadra 1, Setor Leste Industrial)";

const FEIRA: Oferta = {
  produto: "Bancas de brinquedos e eletrônicos",
  loja: "Feira dos Importados",
  url: "https://feirabrasilia.com.br/",
  onde: "SIA Trecho 7, Brasília. Em dezembro abre todos os dias, das 9h às 18h (fecha dia 25)",
};
const MINISO: Oferta = {
  produto: "Loja de presentes e fofuras",
  loja: "Miniso",
  url: "https://www.loveminiso.com.br/lojas",
  onde: "JK Shopping, loja 250, Taguatinga Norte. Pergunte pelo squishy antes de ir",
};
const SQUISHY_STITCH = americanas("Squishy do Stitch ou da Angel", "boneco-squishy-de-apertar-stitch--angel", "R$ 14,99", GAMA_INDUSTRIAL);
const MALETA_BIBLICA = americanas("Minha Maleta de Histórias Bíblicas", "livro-minha-maleta-de-historias-biblicas", "R$ 69,99", "Retirada em até 2 horas: Gama Industrial e Santa Maria Shopping");
const DUMPLINGS: OndeComprar = {
  ofertas: [FEIRA, MINISO, SQUISHY_STITCH],
  dica: "O dumpling é um squishy em forma de bolinho, na cestinha. Pela internet ele só chega depois do dia 28, então o melhor é procurar em loja física. O do Stitch é parecido, caso não encontre.",
};

export const LOJAS: Record<string, OndeComprar> = {
  C117: {
    ofertas: [centauro("Tênis Nike infantil", "tenis-nike-infantil-34")],
    dica: "Escolha o número 34. Ela desenhou um tênis rosa.",
  },
  C118: {
    ofertas: [
      americanas("Boneca Laila com 4 pets e roupas extras", "boneca-miniatura-laila-com-pets-sortida-brink-7350786103", "R$ 19,99", "Retirada em até 2 horas: Gama Industrial, Novo Gama e Santa Maria Shopping"),
      americanas("Bíblia Sagrada com harpa, capa dura", "biblia-arc-com-harpa-e-corinhos-capa-dura-jardim-1a-ed-6322801492", "R$ 39,99", GAMA_INDUSTRIAL),
      americanas("Bíblia Thomas Nelson para crianças", "livro-biblia-thomas-nelson-para-criancas", "R$ 49,99", "Retirada em até 2 horas: Santa Maria Shopping e Shopping Sul (Valparaíso)"),
    ],
    dica: "São dois presentes: a boneca com roupinhas e a Bíblia.",
  },
  C119: {
    ofertas: [
      riHappy("Primeiro Kit de Maquiagem Style 4Ever", "conjunto-de-maquiagem-style-4ever-primeiro-kit-de-maquiagem-fun", "R$ 29,00", "Taguatinga Shopping e Conjunto Nacional"),
      riHappy("Paleta Diva My Style Beauty", "maquiagem-de-paleta---my-style-beauty---paleta-diva---multikids", "R$ 33,99", "Taguatinga Shopping"),
      riHappy("Maleta de Maquiagem My Style Beauty", "maleta-de-maquiagem-my-style-beauty-maleta-luxo-multikids", "R$ 125,99", "Taguatinga Shopping e ParkShopping"),
    ],
    dica: "Prefira maquiagem infantil, própria para a pele de criança.",
  },
  C120: DUMPLINGS,
  C121: {
    ofertas: [
      FEIRA,
      americanas("Cozinha infantil portátil Bag Kitchen (parecido)", "cozinha-infantil-bag-kitchen-821---bambola", "R$ 49,99", GAMA_INDUSTRIAL),
    ],
    dica: "As geladeirinhas que achamos pela internet só chegam depois do dia 28. Procure em loja física. A cozinha portátil é uma opção parecida, caso não encontre.",
  },
  C122: {
    ofertas: [
      {
        produto: "Crocs Classic preta e pingentes (Jibbitz)",
        loja: "Loja Crocs",
        url: "https://www.parkshopping.com.br/lojas/crocs/",
        onde: "ParkShopping, 1º piso, loja 117B. Telefone (61) 3967-0033",
      },
      centauro("Crocs feminina preta", "crocs-preto-feminino"),
    ],
    dica: "O número é 36. Pelo site da Crocs o prazo passa do dia 28: compre na loja.",
  },
  C123: {
    ofertas: [FEIRA],
    dica: "Procure por “Game Stick 4K” com 10.000 jogos e dois controles. Pela internet não achamos nenhum que chegue até o dia 28. Peça para testar na hora e guarde a nota.",
  },
  C124: {
    ofertas: [centauro("Tênis infantil", "tenis-infantil-masculino")],
    dica: "O número é 33/34. Se tiver só um deles, prefira o 34.",
  },
  C125: {
    ofertas: [
      SQUISHY_STITCH,
      riHappy("Bolinha Squishy Disney", "bolinha-squishy-disney-stitch-azul-toyng", "R$ 19,00", "ParkShopping, Conjunto Nacional, Brasília Shopping e Boulevard"),
    ],
  },
  C126: {
    ofertas: [
      americanas("Barbie Fashion", "boneca-barbie-fashion-t7439-sortida-106458722", "R$ 29,99", GAMA_INDUSTRIAL),
      americanas("Barbie Sereia Dreamtopia", "barbie-sereia-mattel-5877505030", "R$ 44,99", GAMA),
      centauro("Tênis feminino", "tenis-feminino-36"),
    ],
    dica: "São três presentes: a Barbie, a calça tamanho 14 e o tênis 36. A calça é mais fácil de achar nas lojas de roupa do Gama.",
  },
  C127: {
    ofertas: [
      americanas("Gelatina para cachos Skala", "gelatina-capilar-skala-uva-550g", "R$ 19,99", GAMA_INDUSTRIAL),
      americanas("Ativador de cachos Salon Line", "ativador-de-cachos-sos-coco-300ml-salon-line-22145175", "R$ 21,99", GAMA_INDUSTRIAL),
      americanas("Escova desembaraçadora", "escova-desembaracadora-unicornio-basic-", "R$ 4,98", "Retirada em até 2 horas: Santa Maria Shopping"),
    ],
    dica: "Monte o kit com pente largo, escovinha de baby hair, creme e gelatina. O pente e a escovinha você acha em perfumarias.",
  },
  C128: {
    ofertas: [
      americanas("Baby Alive Hora do Jantar", "baby-alive-hora-do-jantar-gigi-g2789", "R$ 149,99", GAMA),
      riHappy("Baby Alive Bebê Confeiteira", "boneca-baby-alive-bebe-confeiteira-loira-hasbro", "R$ 54,99", "Taguatinga Shopping e Boulevard"),
      riHappy("Baby Alive Alimentar o Bebê", "boneca-baby-alive-alimentar-o-bebe-gigi-hasbro", "R$ 93,99", "ParkShopping, Brasília Shopping e Boulevard"),
    ],
    dica: "Ela quer a Baby Alive ou o kit de comidinhas: basta um dos dois.",
  },
  C129: {
    ofertas: [
      americanas("Barbie Sereia Dreamtopia", "barbie-sereia-mattel-5877505030", "R$ 44,99", GAMA),
      riHappy("Boneca Emilly Vick", "boneca-articulada-emilly-vick-rosa-novabrink", "R$ 82,99", "ParkShopping, Conjunto Nacional, Brasília Shopping e Boulevard"),
    ],
  },
  C130: {
    ofertas: [
      americanas("Bíblia em Quadrinhos, capa dura", "livro-pro-games---biblia-em-quadrinhos", "R$ 29,99", "Retirada em até 2 horas: Gama Industrial e Taguatinga Shopping"),
      MALETA_BIBLICA,
      americanas("Bíblia Thomas Nelson para crianças", "livro-biblia-thomas-nelson-para-criancas", "R$ 49,99", "Retirada em até 2 horas: Santa Maria Shopping e Shopping Sul (Valparaíso)"),
    ],
    dica: "Ele não pediu brinquedo, só o amor de Jesus. A Bíblia infantil é uma sugestão da equipe.",
  },
  C131: DUMPLINGS,
  C132: {
    ofertas: [
      riHappy("Homem-Aranha Amazing Friends", "marvel-spider-man-figura-saf-supersized-spidey-hasbro", "R$ 73,99", "Taguatinga Shopping, ParkShopping, Conjunto Nacional, Brasília Shopping e Boulevard"),
      riHappy("Homem-Aranha Vingadores, 24 cm", "figura-de-acao-24-cm-disney-marvel-avenges-homem-aranha-hasbro", "R$ 45,99", "Conjunto Nacional e Boulevard"),
    ],
  },
};

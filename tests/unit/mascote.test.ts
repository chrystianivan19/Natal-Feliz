import { describe, expect, it } from "vitest";
import { comentarioDoPresente, falaDaCarta, falaDeObrigada, falasDaMascote } from "@/lib/mascote-falas";

describe("falasDaMascote", () => {
  it("usa a contagem real, no singular e no plural", () => {
    expect(falasDaMascote("/", 10)[0].texto).toContain("Faltam 10 cartinhas");
    expect(falasDaMascote("/", 1)[0].texto).toContain("Falta só 1 cartinha!");
  });
  it("não pede ajuda quando todas têm padrinho", () => {
    for (const f of falasDaMascote("/cartinhas", 0)) expect(f.texto).not.toMatch(/Falta/);
  });
  it("na entrega, lembra do código no pacote", () => {
    expect(falasDaMascote("/entrega", 10)[0].texto).toContain("código");
  });
});

describe("comentários sobre os presentes", () => {
  it.each([
    ["Bola de futebol", "golaço"],
    ["Patins", "rodas"],
    ["Carro robô transformável do Homem-Aranha", "aranha"],
    ["Carrinho de controle remoto", "Acelera"],
    ["Kit de photocards do Stray Kids", "fã"],
    ["Piscina de bolinhas de brinquedo", "Tchibum"],
    ["Algo nunca visto", "especial"],
  ])("%s", (pedido, trecho) => expect(comentarioDoPresente(pedido)).toContain(trecho));

  const carta = { codigo: "C999", nome: "Ana", pedido: "Patins", status: "disponivel" };
  it("convida quando está disponível e agradece quando já tem padrinho", () => {
    expect(falaDaCarta(carta, false).link?.href).toBe("/cartinhas/C999");
    const adotada = falaDaCarta({ ...carta, status: "apadrinhada" }, true).texto;
    expect(adotada).toContain("Obrigada");
    expect(adotada).not.toContain("Quer apadrinhar");
  });
  it("agradece quem acabou de adotar", () => {
    expect(falaDeObrigada("Ana").texto).toContain("Obrigada por adotar a cartinha de Ana");
  });
});

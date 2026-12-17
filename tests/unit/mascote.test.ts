import { describe, expect, it } from "vitest";
import { falasDaMascote } from "@/lib/mascote-falas";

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

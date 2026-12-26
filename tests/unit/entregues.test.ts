import { describe, expect, test } from "vitest";
import { filtrarPresentes, type Presente } from "@/lib/entrega/filtrar";

const p = (codigo: string, extra: Partial<Presente> = {}): Presente => ({
  id: codigo,
  codigo,
  crianca: "Ana",
  pedido: "Bola",
  padrinho: "José Souza",
  whatsapp: "61999990000",
  reserva: null,
  entregueEm: null,
  entreguePor: null,
  ...extra,
});

const lista = [
  p("C117", { crianca: "Íris", whatsapp: "61988887777" }),
  p("C002", { entregueEm: "2026-12-26T12:00:00Z", padrinho: "Márcia" }),
  p("C001"),
];
const codigos = (l: Presente[]) => l.map((x) => x.codigo);

describe("filtrarPresentes", () => {
  test("separa os que faltam dos entregues, em ordem de código", () => {
    expect(codigos(filtrarPresentes(lista, "faltam"))).toEqual(["C001", "C117"]);
    expect(codigos(filtrarPresentes(lista, "entregues"))).toEqual(["C002"]);
    expect(codigos(filtrarPresentes(lista, "todos"))).toEqual(["C001", "C002", "C117"]);
  });

  test("busca por código, criança e padrinho, sem ligar para acento", () => {
    expect(codigos(filtrarPresentes(lista, "todos", "c117"))).toEqual(["C117"]);
    expect(codigos(filtrarPresentes(lista, "todos", "iris"))).toEqual(["C117"]);
    expect(codigos(filtrarPresentes(lista, "todos", "marcia"))).toEqual(["C002"]);
  });

  test("acha o padrinho pelo WhatsApp formatado", () => {
    expect(codigos(filtrarPresentes(lista, "todos", "(61) 98888-7777"))).toEqual(["C117"]);
  });

  test("a busca respeita a situação escolhida", () => {
    expect(filtrarPresentes(lista, "faltam", "marcia")).toEqual([]);
  });
});

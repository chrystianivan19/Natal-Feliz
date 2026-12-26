import { normalizarTexto } from "@/lib/cartinhas/filtrar";

export type Presente = {
  id: string;
  codigo: string;
  crianca: string;
  pedido: string;
  padrinho: string;
  whatsapp: string;
  /** "Ponto · dia · hora" da reserva, se o padrinho marcou. */
  reserva: string | null;
  entregueEm: string | null;
  entreguePor: string | null;
};

export type SituacaoEntrega = "faltam" | "entregues" | "todos";

export function filtrarPresentes(lista: Presente[], situacao: SituacaoEntrega, busca = ""): Presente[] {
  const texto = normalizarTexto(busca);
  // "(61) 99999-0000" e "61999990000" acham o mesmo padrinho; "C117" não vira busca por telefone.
  const digitos = /^[\d\s()+-]+$/.test(texto) ? texto.replace(/\D/g, "") : "";
  return lista
    .filter((p) => situacao === "todos" || Boolean(p.entregueEm) === (situacao === "entregues"))
    .filter(
      (p) =>
        !texto ||
        [p.codigo, p.crianca, p.pedido, p.padrinho].some((campo) => normalizarTexto(campo).includes(texto)) ||
        (digitos.length >= 4 && p.whatsapp.includes(digitos)),
    )
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));
}

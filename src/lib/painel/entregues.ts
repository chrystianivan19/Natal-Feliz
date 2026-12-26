import "server-only";
import { rotuloDia, rotuloHora } from "@/lib/entrega/agenda";
import type { Presente } from "@/lib/entrega/filtrar";
import type { exigirVoluntario } from "./sessao";

type Supa = Awaited<ReturnType<typeof exigirVoluntario>>["supabase"];

/** Presentes das adoções ativas, entregues ou não. */
export async function listarPresentes(supabase: Supa): Promise<Presente[]> {
  const { data, error } = await supabase
    .from("adocoes")
    .select("id, padrinho_nome, padrinho_whatsapp, entregue_em, entregue_por, cartinhas(codigo, primeiro_nome, pedido), reservas_entrega(dia, hora, pontos_entrega(nome))")
    .eq("status", "aprovada");
  if (error) throw new Error(`Falha ao listar presentes: ${error.message}`);
  return (data ?? []).map((a) => {
    const r = a.reservas_entrega;
    return {
      id: a.id,
      codigo: a.cartinhas?.codigo ?? "",
      crianca: a.cartinhas?.primeiro_nome ?? "",
      pedido: a.cartinhas?.pedido ?? "",
      padrinho: a.padrinho_nome,
      whatsapp: a.padrinho_whatsapp,
      reserva: r ? [r.pontos_entrega?.nome, rotuloDia(r.dia).completo, rotuloHora(r.hora)].filter(Boolean).join(" · ") : null,
      entregueEm: a.entregue_em,
      entreguePor: a.entregue_por,
    };
  });
}
